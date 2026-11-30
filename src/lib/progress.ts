import "server-only";
import { and, asc, eq, isNull, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { dailyReviews, discoveries, learners, mastery } from "@/db/schema";
import { addLeaderboardXp } from "./kv";
import type { LearnerProfile } from "./session";
import {
  LOCKED_IN_STAGE,
  endOfUtcDay,
  isoDate,
  nextReviewAt,
  retryReviewAt,
} from "./spaced-repetition";

export async function ensureLearnerRow(profile: LearnerProfile) {
  if (!db) return;
  await db
    .insert(learners)
    .values({ id: profile.id, nickname: profile.nickname, age: profile.age, tier: profile.tier, region: profile.region })
    .onConflictDoUpdate({
      target: learners.id,
      set: { nickname: profile.nickname, age: profile.age, tier: profile.tier, region: profile.region, lastSeenAt: new Date() },
    });
}

export async function addXp(profile: LearnerProfile, amount: number) {
  if (amount <= 0) return;
  await Promise.all([
    db
      ? db.update(learners).set({ xp: sql`${learners.xp} + ${amount}`, lastSeenAt: new Date() }).where(eq(learners.id, profile.id))
      : null,
    addLeaderboardXp(profile.id, profile.nickname, amount),
  ]);
}

/** Returns true when the concept is newly discovered (first time). */
export async function recordConceptDiscovery(profile: LearnerProfile, conceptId: string): Promise<boolean> {
  if (!db) return true;
  const now = new Date();
  const inserted = await db
    .insert(mastery)
    .values({ learnerId: profile.id, conceptId, level: 1, reviewStage: 0, discoveredAt: now, nextReviewAt: nextReviewAt(0, now) })
    .onConflictDoNothing({ target: [mastery.learnerId, mastery.conceptId] })
    .returning({ id: mastery.id });
  return inserted.length > 0;
}

export async function markConceptTaught(profile: LearnerProfile, conceptId: string): Promise<boolean> {
  if (!db) return true;
  const now = new Date();
  const rows = await db
    .insert(mastery)
    .values({ learnerId: profile.id, conceptId, level: 2, reviewStage: 0, discoveredAt: now, nextReviewAt: nextReviewAt(0, now) })
    .onConflictDoUpdate({
      target: [mastery.learnerId, mastery.conceptId],
      set: { level: sql`greatest(${mastery.level}, 2)` },
    })
    .returning({ level: mastery.level });
  return rows.length > 0;
}

export async function recordCompound(profile: LearnerProfile, recipeId: string): Promise<boolean> {
  if (!db) return true;
  const inserted = await db
    .insert(discoveries)
    .values({ learnerId: profile.id, recipeId })
    .onConflictDoNothing({ target: [discoveries.learnerId, discoveries.recipeId] })
    .returning({ id: discoveries.id });
  return inserted.length > 0;
}

export async function listDiscoveries(learnerId: string): Promise<string[]> {
  if (!db) return [];
  const rows = await db.select({ recipeId: discoveries.recipeId }).from(discoveries).where(eq(discoveries.learnerId, learnerId));
  return rows.map((r) => r.recipeId);
}

export async function listMastery(learnerId: string) {
  if (!db) return [];
  return db.select().from(mastery).where(eq(mastery.learnerId, learnerId)).orderBy(asc(mastery.discoveredAt));
}

export async function getLearnerXp(learnerId: string): Promise<number> {
  if (!db) return 0;
  const [row] = await db.select({ xp: learners.xp }).from(learners).where(eq(learners.id, learnerId));
  return row?.xp ?? 0;
}

/**
 * Copies every mastery row that is due (by end of today) into `daily_reviews`.
 * Called by the Vercel Cron job for everyone, and lazily for one learner on page load.
 */
export async function materializeDueReviews(learnerId?: string, now = new Date()): Promise<number> {
  if (!db) return 0;
  const cutoff = endOfUtcDay(now);
  const due = await db
    .select({ learnerId: mastery.learnerId, conceptId: mastery.conceptId })
    .from(mastery)
    .where(learnerId ? and(eq(mastery.learnerId, learnerId), lte(mastery.nextReviewAt, cutoff)) : lte(mastery.nextReviewAt, cutoff));
  if (due.length === 0) return 0;

  const dueOn = isoDate(now);
  let created = 0;
  for (let i = 0; i < due.length; i += 500) {
    const chunk = due.slice(i, i + 500).map((d) => ({ ...d, dueOn }));
    const res = await db.insert(dailyReviews).values(chunk).onConflictDoNothing().returning({ id: dailyReviews.id });
    created += res.length;
  }
  return created;
}

export async function getTodaysReviews(learnerId: string, now = new Date()) {
  if (!db) return [];
  await materializeDueReviews(learnerId, now);
  return db
    .select({ conceptId: dailyReviews.conceptId })
    .from(dailyReviews)
    .where(and(eq(dailyReviews.learnerId, learnerId), eq(dailyReviews.dueOn, isoDate(now)), isNull(dailyReviews.completedAt)));
}

export async function completeReview(learnerId: string, conceptId: string, correct: boolean, now = new Date()) {
  if (!db) return { stage: correct ? 1 : 0, lockedIn: false };
  const [row] = await db
    .select({ stage: mastery.reviewStage })
    .from(mastery)
    .where(and(eq(mastery.learnerId, learnerId), eq(mastery.conceptId, conceptId)));
  if (!row) return { stage: 0, lockedIn: false };

  const stage = correct ? Math.min(row.stage + 1, LOCKED_IN_STAGE) : 0;
  await Promise.all([
    db
      .update(mastery)
      .set({ reviewStage: stage, lastReviewedAt: now, nextReviewAt: correct ? nextReviewAt(stage, now) : retryReviewAt(now) })
      .where(and(eq(mastery.learnerId, learnerId), eq(mastery.conceptId, conceptId))),
    db
      .update(dailyReviews)
      .set({ completedAt: now, correct })
      .where(and(eq(dailyReviews.learnerId, learnerId), eq(dailyReviews.conceptId, conceptId), eq(dailyReviews.dueOn, isoDate(now)))),
  ]);
  return { stage, lockedIn: stage >= LOCKED_IN_STAGE };
}
