/**
 * Client-side progress store — the single source of truth for what the
 * learner sees (XP, discoveries, mastery, tricks, languages, tutorials).
 *
 * Why this exists: progress used to live only on the server (Postgres when
 * DATABASE_URL is set, otherwise an in-memory store mirrored to a JSON file).
 * On Vercel serverless that file is per-instance and ephemeral, so each
 * lambda instance had its own divergent copy — the hub, /parents and Bloop
 * disagreed, toasts promised XP that was never saved, and progress zeroed
 * on navigation until a full reload. Knowva is local-only by design (no
 * account, no email), so the browser's localStorage is the right home for
 * display state: it is written atomically on every award, survives
 * navigation, and is identical everywhere it is read.
 *
 * Server actions are still called fire-and-forget as a backup (leaderboard
 * and Daily 60 due list), but nothing the learner sees waits on them, and
 * no toast ever claims XP that wasn't already saved locally.
 */
import { emptyLanguageState, type LanguageState } from "./languages";
import { LOCKED_IN_STAGE, nextReviewAt, retryReviewAt, XP } from "./spaced-repetition";
import { isConceptId } from "./curriculum";

export const CLIENT_PROGRESS_VERSION = 1;
export const TUTORIAL_XP = 30;

export interface MasteryEntry {
  level: number;
  reviewStage: number;
  lastReviewedAt: string | null;
  nextReviewAt: string | null;
  discoveredAt: string;
}

export interface ClientProgress {
  version: 1;
  xp: number;
  /** conceptId -> mastery (mirrors the server mastery row). */
  mastery: Record<string, MasteryEntry>;
  /** Compound ids discovered in the Reaction Chamber (e.g. "water"). */
  compounds: Record<string, true>;
  /** Trick id -> correct answers given (5 = mastered). */
  tricks: Record<string, number>;
  languages: LanguageState;
  tutorials: Record<string, { completedAt: string; score: number }>;
}

export function emptyClientProgress(): ClientProgress {
  return { version: 1, xp: 0, mastery: {}, compounds: {}, tricks: {}, languages: emptyLanguageState(), tutorials: {} };
}

export function progressKey(learnerId: string): string {
  return `knowva:progress:v1:${learnerId}`;
}

export function loadClientProgress(learnerId: string): ClientProgress {
  try {
    const raw = window.localStorage.getItem(progressKey(learnerId));
    if (!raw) return emptyClientProgress();
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || (parsed as { version?: unknown }).version !== 1) return emptyClientProgress();
    const p = parsed as Partial<ClientProgress>;
    if (typeof p.xp !== "number" || !p.mastery || typeof p.mastery !== "object" || !p.languages || typeof p.languages !== "object") {
      return emptyClientProgress();
    }
    return {
      version: 1,
      xp: p.xp,
      mastery: p.mastery,
      compounds: p.compounds ?? {},
      tricks: p.tricks ?? {},
      languages: p.languages,
      tutorials: p.tutorials ?? {},
    };
  } catch {
    return emptyClientProgress();
  }
}

export function saveClientProgress(learnerId: string, state: ClientProgress): void {
  try {
    window.localStorage.setItem(progressKey(learnerId), JSON.stringify(state));
  } catch {
    // Private mode / quota: progress still lives in memory for this session.
  }
}

/** First discovery of a concept: +50 XP (unless opts.awardXp is false). Idempotent. */
export function discoverConcept(
  state: ClientProgress,
  conceptId: string,
  opts: { awardXp?: boolean } = {},
): { isNew: boolean; xp: number } {
  if (!isConceptId(conceptId) || state.mastery[conceptId]) return { isNew: false, xp: 0 };
  const now = new Date();
  state.mastery[conceptId] = {
    level: 1,
    reviewStage: 0,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextReviewAt(0, now).toISOString(),
    discoveredAt: now.toISOString(),
  };
  const xp = opts.awardXp === false ? 0 : XP.discover;
  state.xp += xp;
  return { isNew: true, xp };
}

/** Teaching Bloop a concept raises it to level 2 (no extra XP — the grade awards that). */
export function markTaught(state: ClientProgress, conceptId: string): void {
  const entry = state.mastery[conceptId];
  if (entry && entry.level < 2) entry.level = 2;
}

export function recordCompound(state: ClientProgress, compoundId: string): boolean {
  if (state.compounds[compoundId]) return false;
  state.compounds[compoundId] = true;
  return true;
}

export function recordTrick(state: ClientProgress, trickId: string): number {
  const next = (state.tricks[trickId] ?? 0) + 1;
  state.tricks[trickId] = next;
  return next;
}

/** Mirrors the server's 3 → 14 → 30-day schedule; a miss resets to tomorrow. */
export function recordReview(state: ClientProgress, conceptId: string, correct: boolean): { lockedIn: boolean } {
  const entry = state.mastery[conceptId];
  if (!entry) return { lockedIn: false };
  const now = new Date();
  if (correct) {
    entry.reviewStage = Math.min(entry.reviewStage + 1, 3);
    entry.nextReviewAt = nextReviewAt(entry.reviewStage, now).toISOString();
  } else {
    entry.reviewStage = 0;
    entry.nextReviewAt = retryReviewAt(now).toISOString();
  }
  entry.lastReviewedAt = now.toISOString();
  return { lockedIn: entry.reviewStage >= LOCKED_IN_STAGE };
}

export function awardXp(state: ClientProgress, n: number): number {
  if (n > 0) state.xp += n;
  return n > 0 ? n : 0;
}

export function setLanguages(state: ClientProgress, next: LanguageState): void {
  state.languages = next;
}

/** Tutorial completion is once-only for XP; replays are free. */
export function completeTutorial(state: ClientProgress, tutorialId: string, score: number): { awarded: boolean; xp: number } {
  if (state.tutorials[tutorialId]) return { awarded: false, xp: 0 };
  state.tutorials[tutorialId] = { completedAt: new Date().toISOString(), score };
  state.xp += TUTORIAL_XP;
  return { awarded: true, xp: TUTORIAL_XP };
}
