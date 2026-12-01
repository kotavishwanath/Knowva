import "server-only";
import { and, asc, eq, isNull, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { dailyReviews, discoveries, learners, mastery, teachSessions, type MasteryRow } from "@/db/schema";
import { addLeaderboardXp } from "./kv";
import { readLocal, updateLocal, upsertLearner, type LocalData, type LocalLearner } from "./local-store";
import { emptyLanguageState, type LanguageState } from "./languages";
import type { LearnerProfile } from "./session";
import {
  LOCKED_IN_STAGE,
  endOfUtcDay,
  isoDate,
  nextReviewAt,
  retryReviewAt,
} from "./spaced-repetition";

// Every function below uses Postgres when DATABASE_URL is set, and the local file-backed store otherwise,
// so progress always survives page changes — even in zero-config demo mode.

export async function ensureLearnerRow(profile: LearnerProfile) {
  if (!db) {
    await updateLocal((d) => upsertLearner(d, profile));
    return;
  }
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
      : updateLocal((d) => {
          upsertLearner(d, profile).xp += amount;
        }),
    addLeaderboardXp(profile.id, profile.nickname, amount),
  ]);
}

/** Returns true when the concept is newly discovered (first time). */
export async function recordConceptDiscovery(profile: LearnerProfile, conceptId: string): Promise<boolean> {
  const now = new Date();
  if (!db) {
    return updateLocal((d) => {
      const learner = upsertLearner(d, profile, now);
      if (learner.mastery[conceptId]) return false;
      learner.mastery[conceptId] = {
        conceptId,
        level: 1,
        reviewStage: 0,
        discoveredAt: now.toISOString(),
        lastReviewedAt: null,
        nextReviewAt: nextReviewAt(0, now).toISOString(),
      };
      return true;
    });
  }
  const inserted = await db
    .insert(mastery)
    .values({ learnerId: profile.id, conceptId, level: 1, reviewStage: 0, discoveredAt: now, nextReviewAt: nextReviewAt(0, now) })
    .onConflictDoNothing({ target: [mastery.learnerId, mastery.conceptId] })
    .returning({ id: mastery.id });
  return inserted.length > 0;
}

export async function markConceptTaught(profile: LearnerProfile, conceptId: string): Promise<boolean> {
  const now = new Date();
  if (!db) {
    return updateLocal((d) => {
      const learner = upsertLearner(d, profile, now);
      const row = learner.mastery[conceptId];
      if (row) row.level = Math.max(row.level, 2);
      else
        learner.mastery[conceptId] = {
          conceptId,
          level: 2,
          reviewStage: 0,
          discoveredAt: now.toISOString(),
          lastReviewedAt: null,
          nextReviewAt: nextReviewAt(0, now).toISOString(),
        };
      return true;
    });
  }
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

/** Saves a Feynman “teach your AI pet” attempt. */
export async function recordTeachSession(profile: LearnerProfile, conceptId: string, score: number, feedback: string) {
  if (!db) {
    await updateLocal((d) => {
      const learner = upsertLearner(d, profile);
      learner.teach = [...learner.teach, { conceptId, score, feedback, createdAt: new Date().toISOString() }].slice(-50);
    });
    return;
  }
  await db.insert(teachSessions).values({ learnerId: profile.id, conceptId, score, feedback });
}

export async function recordCompound(profile: LearnerProfile, recipeId: string): Promise<boolean> {
  if (!db) {
    return updateLocal((d) => {
      const learner = upsertLearner(d, profile);
      if (learner.discoveries[recipeId]) return false;
      learner.discoveries[recipeId] = new Date().toISOString();
      return true;
    });
  }
  const inserted = await db
    .insert(discoveries)
    .values({ learnerId: profile.id, recipeId })
    .onConflictDoNothing({ target: [discoveries.learnerId, discoveries.recipeId] })
    .returning({ id: discoveries.id });
  return inserted.length > 0;
}

export async function listDiscoveries(learnerId: string): Promise<string[]> {
  if (!db) return Object.keys((await readLocal()).learners[learnerId]?.discoveries ?? {});
  const rows = await db.select({ recipeId: discoveries.recipeId }).from(discoveries).where(eq(discoveries.learnerId, learnerId));
  return rows.map((r) => r.recipeId);
}

function localMasteryRows(learner: LocalLearner | undefined): MasteryRow[] {
  if (!learner) return [];
  return Object.values(learner.mastery)
    .map((m) => ({
      id: `${learner.id}:${m.conceptId}`,
      learnerId: learner.id,
      conceptId: m.conceptId,
      level: m.level,
      reviewStage: m.reviewStage,
      discoveredAt: new Date(m.discoveredAt),
      lastReviewedAt: m.lastReviewedAt ? new Date(m.lastReviewedAt) : null,
      nextReviewAt: new Date(m.nextReviewAt),
    }))
    .sort((a, b) => a.discoveredAt.getTime() - b.discoveredAt.getTime());
}

export async function listMastery(learnerId: string): Promise<MasteryRow[]> {
  if (!db) return localMasteryRows((await readLocal()).learners[learnerId]);
  return db.select().from(mastery).where(eq(mastery.learnerId, learnerId)).orderBy(asc(mastery.discoveredAt));
}

export async function getLearnerXp(learnerId: string): Promise<number> {
  if (!db) return (await readLocal()).learners[learnerId]?.xp ?? 0;
  const [row] = await db.select({ xp: learners.xp }).from(learners).where(eq(learners.id, learnerId));
  return row?.xp ?? 0;
}

function materializeLocal(d: LocalData, learnerId: string | undefined, now: Date): number {
  const cutoff = endOfUtcDay(now).getTime();
  const dueOn = isoDate(now);
  // Forget review history older than ~2 months so the file stays small.
  const keepAfter = isoDate(new Date(now.getTime() - 60 * 86_400_000));
  let created = 0;
  for (const learner of Object.values(d.learners)) {
    if (learnerId && learner.id !== learnerId) continue;
    learner.reviews = learner.reviews.filter((r) => r.dueOn >= keepAfter);
    for (const m of Object.values(learner.mastery)) {
      if (new Date(m.nextReviewAt).getTime() > cutoff) continue;
      if (learner.reviews.some((r) => r.conceptId === m.conceptId && r.dueOn === dueOn)) continue;
      learner.reviews.push({ conceptId: m.conceptId, dueOn, completedAt: null, correct: null });
      created++;
    }
  }
  return created;
}

/**
 * Copies every mastery row that is due (by end of today) into `daily_reviews`.
 * Called by the Vercel Cron job for everyone, and lazily for one learner on page load.
 */
export async function materializeDueReviews(learnerId?: string, now = new Date()): Promise<number> {
  if (!db) return updateLocal((d) => materializeLocal(d, learnerId, now));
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

export async function getTodaysReviews(learnerId: string, now = new Date()): Promise<{ conceptId: string }[]> {
  await materializeDueReviews(learnerId, now);
  if (!db) {
    const learner = (await readLocal()).learners[learnerId];
    const today = isoDate(now);
    return (learner?.reviews ?? []).filter((r) => r.dueOn === today && !r.completedAt).map((r) => ({ conceptId: r.conceptId }));
  }
  return db
    .select({ conceptId: dailyReviews.conceptId })
    .from(dailyReviews)
    .where(and(eq(dailyReviews.learnerId, learnerId), eq(dailyReviews.dueOn, isoDate(now)), isNull(dailyReviews.completedAt)));
}

export async function completeReview(learnerId: string, conceptId: string, correct: boolean, now = new Date()) {
  if (!db) {
    return updateLocal((d) => {
      const learner = d.learners[learnerId];
      const row = learner?.mastery[conceptId];
      if (!learner || !row) return { stage: 0, lockedIn: false };
      const stage = correct ? Math.min(row.reviewStage + 1, LOCKED_IN_STAGE) : 0;
      row.reviewStage = stage;
      row.lastReviewedAt = now.toISOString();
      row.nextReviewAt = (correct ? nextReviewAt(stage, now) : retryReviewAt(now)).toISOString();
      const today = isoDate(now);
      for (const r of learner.reviews) {
        if (r.conceptId === conceptId && r.dueOn === today) Object.assign(r, { completedAt: now.toISOString(), correct });
      }
      return { stage, lockedIn: stage >= LOCKED_IN_STAGE };
    });
  }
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

/** Language Quest progress (learning language, streak, per-word spaced repetition). */
export async function getLanguageState(learnerId: string): Promise<LanguageState> {
  if (!db) return (await readLocal()).learners[learnerId]?.languages ?? emptyLanguageState();
  const [row] = await db.select({ lp: learners.languageProgress }).from(learners).where(eq(learners.id, learnerId));
  return row?.lp ?? emptyLanguageState();
}

/** Read-modify-write of a learner's language progress. `fn` may mutate the state it is given. */
export async function updateLanguageState(profile: LearnerProfile, fn: (s: LanguageState) => void): Promise<LanguageState> {
  if (!db) {
    return updateLocal((d) => {
      const learner = upsertLearner(d, profile);
      const state = learner.languages ?? emptyLanguageState();
      fn(state);
      learner.languages = state;
      return state;
    });
  }
  await ensureLearnerRow(profile);
  const state = structuredClone(await getLanguageState(profile.id));
  fn(state);
  await db.update(learners).set({ languageProgress: state }).where(eq(learners.id, profile.id));
  return state;
}

/** Saves a learner's lens / region change. */
export async function updateLearnerSettings(profile: LearnerProfile) {
  if (!db) {
    await updateLocal((d) => upsertLearner(d, profile));
    return;
  }
  await db.update(learners).set({ tier: profile.tier, region: profile.region }).where(eq(learners.id, profile.id));
}

/** Parent-initiated erasure of everything stored about a learner. */
export async function deleteLearner(learnerId: string) {
  if (!db) {
    await updateLocal((d) => {
      delete d.learners[learnerId];
    });
    return;
  }
  // Cascades to mastery, reviews, discoveries, scans and teaching sessions.
  await db.delete(learners).where(eq(learners.id, learnerId));
}
