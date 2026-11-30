"use server";

import { generateText, Output } from "ai";
import { z } from "zod";
import { db } from "@/db";
import { teachSessions } from "@/db/schema";
import { getNovaModel, SAFETY_RULES } from "@/lib/ai";
import { getConcept, isConceptId } from "@/lib/curriculum";
import { rateLimit } from "@/lib/kv";
import { addXp, ensureLearnerRow, markConceptTaught } from "@/lib/progress";
import { getProfile } from "@/lib/session";
import { XP } from "@/lib/spaced-repetition";
import { TIERS } from "@/lib/tiers";

const PASS_SCORE = 70;

const inputSchema = z.object({
  conceptId: z.string().max(64),
  explanations: z.array(z.string().max(1200)).min(1).max(20),
});

const gradeSchema = z.object({
  score: z.number().int().min(0).max(100).describe("How well the child explained the concept for their age"),
  understood: z.array(z.string().max(160)).max(4).describe("Ideas they explained well, in kid-friendly words"),
  gap: z.string().max(240).describe("One idea to explain better next time, phrased as a gentle question"),
  praise: z.string().max(200).describe("Warm, specific praise from Bloop the alien pet"),
});

export type TeachGrade = z.infer<typeof gradeSchema> & { passed: boolean; xp: number };

export async function gradeTeaching(input: { conceptId: string; explanations: string[] }): Promise<
  { ok: true; grade: TeachGrade } | { ok: false; error: string }
> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success || !isConceptId(parsed.data.conceptId)) return { ok: false, error: "Pick a topic to teach first." };
  const profile = await getProfile();
  if (!profile) return { ok: false, error: "Start your adventure first!" };
  const limit = await rateLimit(`grade:${profile.id}`, { limit: 10, windowSec: 300 });
  if (!limit.ok) return { ok: false, error: "Bloop needs a little nap. Try again soon!" };

  const concept = getConcept(parsed.data.conceptId)!;
  const childText = parsed.data.explanations.join("\n");
  const model = getNovaModel();

  let grade: z.infer<typeof gradeSchema>;
  if (model) {
    try {
      const { output } = await generateText({
        model,
        output: Output.object({ schema: gradeSchema }),
        maxOutputTokens: 500,
        temperature: 0.2,
        system: `You assess how well a ${TIERS[profile.tier].ages[0]}–${TIERS[profile.tier].ages[1]} year old explained “${concept.title}” using the Feynman technique. The target idea: ${concept.bigIdea}${concept.formula ? ` (formula: ${concept.formula})` : ""}. Judge understanding at their age level, not adult precision. 70+ means they genuinely explained the core idea in their own words.\n${SAFETY_RULES}`,
        prompt: `The child's explanations:\n"""\n${childText}\n"""`,
      });
      grade = output;
    } catch (err) {
      console.error("[gradeTeaching]", err);
      grade = keywordGrade(childText, concept.keywords);
    }
  } else {
    grade = keywordGrade(childText, concept.keywords);
  }

  const passed = grade.score >= PASS_SCORE;
  let xp = 0;
  try {
    await ensureLearnerRow(profile);
    if (db) {
      await db.insert(teachSessions).values({ learnerId: profile.id, conceptId: concept.id, score: grade.score, feedback: grade.gap });
    }
    if (passed) {
      await markConceptTaught(profile, concept.id);
      xp = XP.teach;
      await addXp(profile, xp);
    }
  } catch (err) {
    console.error("[gradeTeaching] save failed", err);
  }

  return { ok: true, grade: { ...grade, passed, xp } };
}

/** Offline fallback: rewards explanations that touch the concept's key ideas. */
function keywordGrade(text: string, keywords: readonly string[]): z.infer<typeof gradeSchema> {
  const lower = text.toLowerCase();
  const hits = keywords.filter((k) => lower.includes(k.toLowerCase()));
  const lengthBonus = Math.min(20, Math.floor(text.split(/\s+/).length / 4));
  const score = Math.min(100, Math.round((hits.length / Math.min(4, keywords.length)) * 80) + lengthBonus);
  const missing = keywords.find((k) => !hits.includes(k));
  return {
    score,
    understood: hits.slice(0, 4).map((h) => `You talked about “${h}”.`),
    gap: missing ? `Can you tell Bloop how “${missing}” fits in?` : "Can you give Bloop an example from your kitchen or playground?",
    praise: hits.length > 0 ? "Bloop's antennae are wiggling — you're a great teacher!" : "Bloop is still confused, but loves listening to you!",
  };
}
