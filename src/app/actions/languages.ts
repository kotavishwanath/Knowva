"use server";

import { z } from "zod";
import { LANGS, REVIEW_DAYS, getPack, isWordId, type LanguageState } from "@/lib/languages";
import { addXp, updateLanguageState } from "@/lib/progress";
import { getProfile } from "@/lib/session";
import { rateLimit } from "@/lib/kv";
import { isoDate } from "@/lib/spaced-repetition";

const DAY = 86_400_000;

export async function setTargetLanguage(lang: string): Promise<LanguageState | null> {
  const parsed = z.enum(LANGS).safeParse(lang);
  const profile = await getProfile();
  if (!parsed.success || !profile) return null;
  return updateLanguageState(profile, (s) => {
    s.target = parsed.data;
  }).catch((err) => {
    console.error("[setTargetLanguage]", err);
    return null;
  });
}

const lessonSchema = z.object({
  lang: z.enum(LANGS),
  packId: z.string().max(32),
  practice: z.boolean(),
  correct: z.int().min(0).max(200),
  total: z.int().min(1).max(200),
  results: z.array(z.object({ wordId: z.string().max(64), ok: z.boolean() })).max(80),
});

export type LessonInput = z.infer<typeof lessonSchema>;
export type LessonResult = { ok: false } | { ok: true; xp: number; passed: boolean; state: LanguageState };

/** Saves a finished Language Quest lesson: word strengths, crowns, streak and XP. */
export async function completeLanguageLesson(input: LessonInput): Promise<LessonResult> {
  const parsed = lessonSchema.safeParse(input);
  const profile = await getProfile();
  if (!parsed.success || !profile) return { ok: false };
  const limit = await rateLimit(`lang:${profile.id}`, { limit: 30, windowSec: 60 });
  if (!limit.ok) return { ok: false };

  const { lang, packId, practice, correct, total, results } = parsed.data;
  const now = new Date();
  const today = isoDate(now);
  const yesterday = isoDate(new Date(now.getTime() - DAY));
  const passed = correct / total >= 0.6;
  const xp = passed ? 10 + (correct === total ? 5 : 0) : 3;

  try {
    const state = await updateLanguageState(profile, (s) => {
      const p = (s.langs[lang] ??= { words: {}, crowns: {}, xp: 0, lessons: 0 });
      for (const r of results) {
        if (!isWordId(r.wordId)) continue;
        const wp = p.words[r.wordId] ?? { s: 0, due: today, seen: 0, ok: 0 };
        wp.seen += 1;
        if (r.ok) {
          wp.ok += 1;
          wp.s = Math.min(REVIEW_DAYS.length - 1, wp.s + 1);
        } else wp.s = Math.max(0, wp.s - 1);
        wp.due = isoDate(new Date(now.getTime() + REVIEW_DAYS[wp.s] * DAY));
        p.words[r.wordId] = wp;
      }
      if (passed && !practice && getPack(packId)) p.crowns[packId] = Math.min(3, (p.crowns[packId] ?? 0) + 1);
      p.xp += xp;
      p.lessons += 1;
      if (s.streak.last !== today) s.streak = { count: s.streak.last === yesterday ? s.streak.count + 1 : 1, last: today };
      s.target ??= lang;
    });
    await addXp(profile, xp);
    return { ok: true, xp, passed, state };
  } catch (err) {
    console.error("[completeLanguageLesson]", err);
    return { ok: false };
  }
}
