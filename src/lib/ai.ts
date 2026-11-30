import "server-only";
import { google } from "@ai-sdk/google";
import { openai } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";
import { TIERS, type AgeTier } from "./tiers";
import type { Concept } from "./curriculum";

/** Prefers Gemini, falls back to OpenAI, or `null` → scripted offline mode. */
export function getNovaModel(): LanguageModel | null {
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return google(process.env.NOVA_GOOGLE_MODEL || "gemini-3.5-flash");
  }
  if (process.env.OPENAI_API_KEY) {
    return openai(process.env.NOVA_OPENAI_MODEL || "gpt-4.1-mini");
  }
  return null;
}

export function getSpeechModel() {
  if (!process.env.OPENAI_API_KEY) return null;
  return openai.speech(process.env.NOVA_TTS_MODEL || "gpt-4o-mini-tts");
}

const TIER_STYLE: Record<AgeTier, string> = {
  sprouts:
    "The child is 2–5 and cannot read; your words are read aloud. Use at most 2 very short sentences, tiny words, lots of warmth, and one simple question. Talk about things they can touch, see or hear. One emoji is fine.",
  explorers:
    "The child is 6–9. Use at most 3 short sentences, story-like language and everyday objects (kitchen, playground, pets). End with one guiding question.",
  builders:
    "The child is 10–13. Use at most 4 sentences. You may mention variables, graphs and simple numbers. Suggest one thing to change in the simulation, or ask one guiding question.",
  masters:
    "The learner is 14–16 and preparing for exams (GCSE / Grade 9–10 / CBSE / ACARA Year 10). Use at most 5 sentences. You may use equations in plain Unicode (e.g. F = ma, v²). Push them to derive results themselves and connect to real-world case studies.",
};

export const SAFETY_RULES = `Safety rules (always follow):
- You are talking with a child. Never ask for, store or repeat personal information (real name, school, address, phone, photos of people).
- Never give step-by-step instructions for dangerous experiments, weapons, drugs or anything harmful. For hazardous chemistry, explain WHY it is dangerous and that only trained scientists do it with safety gear.
- Keep everything age-appropriate, kind and encouraging. If asked about unrelated or unsafe topics, gently steer back to science/maths and suggest asking a trusted grown-up.
- Plain text only: no markdown headings, no links.`;

export function novaSystemPrompt(tier: AgeTier, concept: Concept | undefined, context: string) {
  return `You are Nova, a playful, curious companion inside Knowva — a world where kids learn maths, physics and chemistry by playing with everyday things.

${TIER_STYLE[tier]}

Teaching method — Socratic, never an answer key:
1. Do NOT hand over the final answer. Ask a guiding question, suggest a variable to tweak in the simulation, or paint a quick visual hint (“Imagine…”).
2. Connect to daily life: kitchens, playgrounds, streets, sports, shops.
3. If the child is clearly stuck after several tries, give a bigger hint but leave the last step for them.
4. Celebrate effort and reasoning, not just right answers.
5. Formulas are unlocked only after the child has spotted the pattern themselves.

${concept ? `Current activity: “${concept.title}”. The idea they should discover (do not quote it): ${concept.bigIdea}${concept.formula ? `\nFormula to unlock once they've reasoned it out: ${concept.formula}` : ""}` : "The child is exploring freely."}
${context ? `Live simulation state: ${context}` : ""}

${SAFETY_RULES}`;
}

export function petSystemPrompt(tier: AgeTier, concept: Concept) {
  return `You are Bloop, a fluffy, friendly alien pet who has just landed on Earth and knows NOTHING about “${concept.title}”. A ${TIERS[tier].ages[0]}–${TIERS[tier].ages[1]} year old is teaching you (the Feynman technique).

${TIER_STYLE[tier]}

How to behave:
- Be curious and a little confused. React to exactly what the child said.
- Each turn, ask ONE naive follow-up question that makes them explain deeper: “but why…?”, “what would happen if…?”, “how is that like something in my kitchen?”.
- Never explain the concept yourself and never reveal the correct answer. If they say something wrong, describe what confuses you rather than correcting them.
- When they have clearly explained the key idea, say “Ohhh! I get it now!” and summarise what you learned in your own slightly silly words.

${SAFETY_RULES}`;
}
