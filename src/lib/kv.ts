import "server-only";
import { Redis } from "@upstash/redis";

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

/** Vercel KV (Upstash Redis) over REST. `null` in local demo mode. */
export const kv = url && token ? new Redis({ url, token }) : null;

// ───────────────────────── Rate limiting ─────────────────────────

const memoryWindows = new Map<string, { count: number; resetAt: number }>();

export interface RateLimitResult {
  ok: boolean;
  remaining: number;
}

/** Fixed-window limiter. Falls back to per-instance memory when KV isn't configured. */
export async function rateLimit(
  id: string,
  { limit, windowSec }: { limit: number; windowSec: number },
): Promise<RateLimitResult> {
  const now = Date.now();
  const bucket = Math.floor(now / (windowSec * 1000));
  const key = `rl:${id}:${bucket}`;

  if (kv) {
    const count = await kv.incr(key);
    if (count === 1) await kv.expire(key, windowSec);
    return { ok: count <= limit, remaining: Math.max(0, limit - count) };
  }

  const entry = memoryWindows.get(key);
  const count = (entry?.count ?? 0) + 1;
  memoryWindows.set(key, { count, resetAt: now + windowSec * 1000 });
  if (memoryWindows.size > 5_000) {
    for (const [k, v] of memoryWindows) if (v.resetAt < now) memoryWindows.delete(k);
  }
  return { ok: count <= limit, remaining: Math.max(0, limit - count) };
}

// ───────────────────────── Leaderboard ─────────────────────────

function isoWeek(d: Date): string {
  const date = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((date.getTime() - yearStart.getTime()) / 86_400_000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(week).padStart(2, "0")}`;
}

const NAMES_KEY = "lb:names";

export async function addLeaderboardXp(learnerId: string, nickname: string, xp: number) {
  if (!kv || xp <= 0) return;
  const key = `lb:${isoWeek(new Date())}`;
  await Promise.all([
    kv.zincrby(key, xp, learnerId),
    kv.hset(NAMES_KEY, { [learnerId]: nickname }),
    kv.expire(key, 60 * 60 * 24 * 21),
  ]);
}

export interface LeaderboardEntry {
  nickname: string;
  xp: number;
  isYou: boolean;
}

export async function weeklyLeaderboard(viewerId?: string, limit = 10): Promise<LeaderboardEntry[]> {
  if (!kv) return [];
  const key = `lb:${isoWeek(new Date())}`;
  const raw = await kv.zrange<(string | number)[]>(key, 0, limit - 1, { rev: true, withScores: true });
  const pairs: { id: string; xp: number }[] = [];
  for (let i = 0; i + 1 < raw.length; i += 2) pairs.push({ id: String(raw[i]), xp: Number(raw[i + 1]) });
  if (pairs.length === 0) return [];
  const names = (await kv.hmget<Record<string, string>>(NAMES_KEY, ...pairs.map((p) => p.id))) ?? {};
  return pairs.map((p) => ({ nickname: names[p.id] ?? "Mystery Explorer", xp: p.xp, isYou: p.id === viewerId }));
}

// ───────────────────────── Generic JSON cache ─────────────────────────

export async function cached<T>(key: string, ttlSec: number, compute: () => Promise<T>): Promise<T> {
  if (!kv) return compute();
  const hit = await kv.get<T>(key);
  if (hit !== null && hit !== undefined) return hit;
  const value = await compute();
  await kv.set(key, value, { ex: ttlSec });
  return value;
}
