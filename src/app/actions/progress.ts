"use server";

import { z } from "zod";
import { getConcept, isConceptId } from "@/lib/curriculum";
import { addXp, completeReview, ensureLearnerRow, recordConceptDiscovery } from "@/lib/progress";
import { getProfile } from "@/lib/session";
import { rateLimit } from "@/lib/kv";
import { XP } from "@/lib/spaced-repetition";

export interface CelebrateResult {
  ok: boolean;
  isNew: boolean;
  xp: number;
  title?: string;
  formula?: string;
  bigIdea?: string;
}

/**
 * Called when a child reaches an activity's “Aha!” moment.
 * This is now only a server-side backup (leaderboard / Daily 60): the
 * learner's toast and XP are decided by the client progress store first,
 * so this action must never claim success when the write failed — it used
 * to return ok: true with isNew: true (and +50 XP) even when the write
 * threw, which is how toasts over-promised XP that was never saved.
 */
export async function celebrateConcept(conceptId: string): Promise<CelebrateResult> {
  const profile = await getProfile();
  if (!profile || !isConceptId(conceptId)) return { ok: false, isNew: false, xp: 0 };
  const limit = await rateLimit(`celebrate:${profile.id}`, { limit: 30, windowSec: 60 });
  if (!limit.ok) return { ok: false, isNew: false, xp: 0 };

  const concept = getConcept(conceptId)!;
  try {
    await ensureLearnerRow(profile);
    const isNew = await recordConceptDiscovery(profile, conceptId);
    if (isNew) await addXp(profile, XP.discover);
    return {
      ok: true,
      isNew,
      xp: isNew ? XP.discover : 0,
      title: concept.title,
      formula: concept.formula,
      bigIdea: concept.bigIdea,
    };
  } catch (err) {
    console.error("[celebrateConcept]", err);
    return { ok: false, isNew: false, xp: 0, title: concept.title, formula: concept.formula, bigIdea: concept.bigIdea };
  }
}

const reviewSchema = z.object({ conceptId: z.string().max(64), correct: z.boolean(), practice: z.boolean().optional() });

export async function submitReview(input: { conceptId: string; correct: boolean; practice?: boolean }) {
  const parsed = reviewSchema.safeParse(input);
  const profile = await getProfile();
  if (!parsed.success || !profile || !isConceptId(parsed.data.conceptId)) return { ok: false as const };
  const limit = await rateLimit(`review:${profile.id}`, { limit: 60, windowSec: 60 });
  if (!limit.ok) return { ok: false as const };

  // Practice rounds earn a little XP but never move the 3 → 14 → 30-day schedule.
  if (parsed.data.practice) {
    const xp = parsed.data.correct ? Math.round(XP.review / 2) : 0;
    if (xp) await addXp(profile, xp);
    return { ok: true as const, stage: 0, lockedIn: false, xp };
  }
  const result = await completeReview(profile.id, parsed.data.conceptId, parsed.data.correct);
  if (parsed.data.correct) await addXp(profile, XP.review);
  return { ok: true as const, ...result, xp: parsed.data.correct ? XP.review : 0 };
}
