import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import type { LearnerProfile } from "./session";
import type { LanguageState } from "./languages";

/**
 * Local progress store used when no Postgres database is configured (demo / local mode).
 *
 * Progress is kept in memory and mirrored to `.knowva/progress.json` (or `KNOWVA_DATA_DIR`), falling back to the OS temp
 * directory when the project folder is read-only — so XP, mastered concepts, reviews and discoveries survive page
 * changes and server restarts without any setup. Configure `DATABASE_URL` for real multi-device persistence.
 */

export interface LocalMastery {
  conceptId: string;
  level: number;
  reviewStage: number;
  discoveredAt: string;
  lastReviewedAt: string | null;
  nextReviewAt: string;
}

export interface LocalReview {
  conceptId: string;
  dueOn: string;
  completedAt: string | null;
  correct: boolean | null;
}

export interface LocalLearner {
  id: string;
  nickname: string;
  age: number;
  tier: string;
  region: string;
  xp: number;
  createdAt: string;
  lastSeenAt: string;
  mastery: Record<string, LocalMastery>;
  reviews: LocalReview[];
  discoveries: Record<string, string>;
  teach: { conceptId: string; score: number; feedback: string; createdAt: string }[];
  languages?: LanguageState;
}

export interface LocalData {
  version: 1;
  learners: Record<string, LocalLearner>;
}

interface StoreState {
  data: LocalData | null;
  loading: Promise<LocalData> | null;
  queue: Promise<unknown>;
  file: string | null;
}

// Kept on globalThis so hot reloads in development don't drop the in-memory copy.
const g = globalThis as typeof globalThis & { __knowvaLocalStore?: StoreState };
const state: StoreState = (g.__knowvaLocalStore ??= { data: null, loading: null, queue: Promise.resolve(), file: null });

function candidates(): string[] {
  const dirs = [
    process.env.KNOWVA_DATA_DIR,
    path.join(/* turbopackIgnore: true */ process.cwd(), ".knowva"),
    path.join(tmpdir(), "knowva"),
  ].filter((d): d is string => !!d);
  return dirs.map((d) => path.join(d, "progress.json"));
}

function load(): Promise<LocalData> {
  if (state.data) return Promise.resolve(state.data);
  state.loading ??= (async () => {
    for (const file of candidates()) {
      try {
        const parsed = JSON.parse(await readFile(file, "utf8")) as LocalData;
        if (parsed?.version === 1 && parsed.learners && typeof parsed.learners === "object") {
          state.file = file;
          return (state.data = parsed);
        }
      } catch {
        // Missing or unreadable — try the next location.
      }
    }
    return (state.data = { version: 1, learners: {} });
  })();
  return state.loading;
}

async function persist(data: LocalData) {
  const body = JSON.stringify(data);
  const files = state.file ? [state.file, ...candidates().filter((f) => f !== state.file)] : candidates();
  for (const file of files) {
    try {
      await mkdir(path.dirname(file), { recursive: true });
      const tmp = `${file}.${process.pid}.tmp`;
      await writeFile(tmp, body, "utf8");
      await rename(tmp, file);
      state.file = file;
      return;
    } catch {
      // Read-only location — try the next one.
    }
  }
  // Nowhere writable: progress stays in memory for this server process.
}

/** Read the store (no lock needed for reads). */
export function readLocal(): Promise<LocalData> {
  return load();
}

/** Read-modify-write under an in-process lock so concurrent server actions never lose updates. */
export function updateLocal<T>(fn: (data: LocalData) => T): Promise<T> {
  const run = state.queue.then(async () => {
    const data = await load();
    const result = fn(data);
    await persist(data);
    return result;
  });
  state.queue = run.catch(() => undefined);
  return run;
}

/** Finds (or creates) the learner record for a profile, keeping its details in sync. */
export function upsertLearner(data: LocalData, profile: LearnerProfile, now = new Date()): LocalLearner {
  const iso = now.toISOString();
  const existing = data.learners[profile.id];
  if (existing) {
    Object.assign(existing, { nickname: profile.nickname, age: profile.age, tier: profile.tier, region: profile.region, lastSeenAt: iso });
    return existing;
  }
  const created: LocalLearner = {
    id: profile.id,
    nickname: profile.nickname,
    age: profile.age,
    tier: profile.tier,
    region: profile.region,
    xp: 0,
    createdAt: iso,
    lastSeenAt: iso,
    mastery: {},
    reviews: [],
    discoveries: {},
    teach: [],
  };
  data.learners[profile.id] = created;
  return created;
}
