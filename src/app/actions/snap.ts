"use server";

import { put } from "@vercel/blob";
import { generateText, NoObjectGeneratedError, Output, parsePartialJson, type LanguageModel } from "ai";
import { z } from "zod";
import { db } from "@/db";
import { snaps, type SnapBreakdown } from "@/db/schema";
import { getNovaModels, SAFETY_RULES, withAnyNovaModel } from "@/lib/ai";
import { rateLimit } from "@/lib/kv";
import { addXp, ensureLearnerRow } from "@/lib/progress";
import { getProfile } from "@/lib/session";
import { SNAP_PRESETS, snapLevel } from "@/lib/snap-presets";
import { XP } from "@/lib/spaced-repetition";
import { TIERS, type AgeTier } from "@/lib/tiers";

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_QUESTION = 300;

const SETUP_MESSAGE =
  process.env.NODE_ENV === "production"
    ? "Nova can't look at photos just yet — try one of the household items below!"
    : "For grown-ups: Nova needs an AI key to look at photos. Add a free GROQ_API_KEY to .env.local and restart the dev server.";
const BUSY_MESSAGE = "Nova is looking at lots of photos right now. Give it a moment and try again!";

// Every field is required (empty when it doesn't apply) so strict structured outputs work with every provider.
const breakdownSchema = z.object({
  object: z.string().describe("Short, specific name of the main object, e.g. 'Steam vaporizer'"),
  emoji: z.string().describe("One emoji for the object"),
  alsoCouldBe: z.string().describe("If you're not sure: the other likely thing it could be. Otherwise empty."),
  answer: z.string().describe("A direct, thorough answer to the child's question. Empty if they didn't ask one."),
  summary: z.string().describe("What it is and what it's for"),
  howItWorks: z.array(z.string()).describe("Ordered steps explaining how it works"),
  maths: z.string().describe("The maths hiding in this object"),
  physics: z.string().describe("The physics happening in or around it"),
  chemistry: z.string().describe("The chemistry of what it's made of or what happens inside it"),
  numbers: z.array(z.object({ label: z.string(), value: z.string() })).describe("2–4 key real-world numbers with units"),
  safety: z.string().describe("A safety tip if it can burn, cut, shock or harm, or isn't for children. Otherwise empty."),
  funFact: z.string().describe("One surprising, true fact"),
  tryThis: z.string().describe("One safe at-home mini experiment or observation"),
  questions: z.array(z.string()).describe("3 short follow-up questions the child might ask next"),
});

type Level = ReturnType<typeof snapLevel>;
type Image = { bytes: Uint8Array; mediaType: "image/jpeg" | "image/png" | "image/webp" };

export type SnapResult =
  | { ok: true; breakdown: SnapBreakdown; imageUrl: string | null }
  | { ok: false; error: string; reason: "input" | "limit" | "setup" | "busy" };

function sniffImage(bytes: Uint8Array): Image["mediaType"] | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const riff = String.fromCharCode(...bytes.slice(0, 4));
  const webp = String.fromCharCode(...bytes.slice(8, 12));
  if (riff === "RIFF" && webp === "WEBP") return "image/webp";
  return null;
}

/** Plain text only: drops hidden reasoning and stray markdown. */
function plain(text: unknown, max: number): string {
  if (typeof text !== "string") return "";
  return text
    .replace(/<think>[\s\S]*?<\/think>/g, "")
    .replace(/\*\*|__|`/g, "")
    .replace(/^#+\s*/gm, "")
    .trim()
    .slice(0, max);
}

const list = (items: unknown, n: number, max: number) => (Array.isArray(items) ? items.map((x) => plain(x, max)).filter(Boolean).slice(0, n) : []);
const steps = (items: unknown) => list(items, 5, 320).map((s) => s.replace(/^(?:step\s*)?\d+\s*(?:[.):]|\s-)\s*/i, "")).filter(Boolean);

function firstEmoji(text: unknown): string {
  const s = plain(text, 32);
  const first = [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(s)][0]?.segment;
  return first && /\p{Extended_Pictographic}/u.test(first) ? first : "🔍";
}

/** Cleans a (possibly partial) model reply into a breakdown, or null if there's nothing worth showing. */
function tidy(raw: Record<string, unknown>, question: string): SnapBreakdown | null {
  const name = (s: unknown) => plain(s, 60).replace(/^(a|an|the)\s+/i, "").replace(/^./, (c) => c.toUpperCase());
  const object = name(raw.object);
  const maybe = name(raw.alsoCouldBe);
  const same = (a: string, b: string) => a.toLowerCase().includes(b.toLowerCase()) || b.toLowerCase().includes(a.toLowerCase());
  const numbers = (Array.isArray(raw.numbers) ? raw.numbers : [])
    .map((n) =>
      n && typeof n === "object"
        ? { label: plain((n as Record<string, unknown>).label, 60), value: plain((n as Record<string, unknown>).value, 60) }
        : { label: plain(n, 90), value: "" },
    )
    .filter((n) => n.label)
    .slice(0, 4);
  const out: SnapBreakdown = {
    object,
    emoji: firstEmoji(raw.emoji),
    question: question || undefined,
    answer: plain(raw.answer, 1500) || undefined,
    alsoCouldBe: maybe && !same(object, maybe) ? maybe : undefined,
    summary: plain(raw.summary, 700) || undefined,
    howItWorks: steps(raw.howItWorks),
    maths: plain(raw.maths, 900),
    physics: plain(raw.physics, 900),
    chemistry: plain(raw.chemistry, 900),
    numbers,
    safety: plain(raw.safety, 450) || undefined,
    funFact: plain(raw.funFact, 400) || undefined,
    tryThis: plain(raw.tryThis, 500),
    questions: list(raw.questions, 3, 140),
  };
  return out.object && (out.summary || out.answer || out.physics) ? out : null;
}

/** Rescues a reply that is almost-but-not-quite valid JSON (extra text, missing fields, cut off mid-way…). */
async function salvage(text: string): Promise<Record<string, unknown> | null> {
  const clean = text.replace(/<think>[\s\S]*?<\/think>/g, "");
  const start = clean.indexOf("{");
  if (start < 0) return null;
  const { value } = await parsePartialJson(clean.slice(start));
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
}

/**
 * Output-token budget: Groq's free tier allows 1,000 output tokens a minute and rejects requests that could need
 * more; other providers' reasoning models spend part of the budget thinking, so they get more room.
 */
const outputBudget = (model: LanguageModel, groqBudget: number) =>
  typeof model !== "string" && model.provider.startsWith("groq") ? groqBudget : groqBudget * 4;

function snapPrompt(tier: AgeTier, level: Level, hasImage: boolean, hasQuestion: boolean) {
  const { ages, name } = TIERS[tier];
  const depth =
    level === "young"
      ? "Talk to a young child: short, vivid sentences, everyday comparisons and a sense of wonder. Only simple numbers (like 100 °C). answer: 2–3 sentences. maths, physics, chemistry: 1–2 sentences each. howItWorks: 3–4 tiny steps."
      : "Talk to a curious older student: precise vocabulary, real numbers with units, and equations where they genuinely help (e.g. P = V × I, Q = m × L, E = P × t). answer: 3–5 sentences. maths, physics, chemistry: 2–3 sentences each, showing cause → effect. howItWorks: 4 steps, one sentence each.";
  return `You are Nova, the science guide in Knowva's “Snap & Ask”. A ${ages[0]}–${ages[1]} year old (${name} tier) ${hasImage ? "has photographed something from everyday life" : "is asking about something from everyday life"}${hasQuestion ? " and asked a question" : ""}.

Your job: ${hasImage ? "look very carefully and work out exactly what the main object is" : "work out exactly which object or everyday happening they mean"}, then explain the real science inside it — deeply, accurately and at exactly the right level. Be specific to THIS object (its parts, materials and what it does), never generic.
${hasImage ? `How to look: use its shape, parts, materials, any labels or text, buttons, vents, cables, liquids, the setting and the scale. If you're genuinely unsure between two different kinds of thing, put your best guess in "object" and the other in "alsoCouldBe".\n` : ""}
${depth}
When answering their question, use solid general science knowledge — the photo shows just one moment, so don't assume it shows the situation they ask about. Accuracy matters more than length: every claim must be scientifically correct and consistent with the others. If you're unsure of a number, give a typical range rather than guessing.

What to write:
- object: a short, generic everyday name — no brand or model names and no "a"/"the" (e.g. "Ultrasonic humidifier"). Never mention brands anywhere.
- alsoCouldBe: empty unless you're genuinely unsure (see above).
- answer: ${hasQuestion ? "answer their question first — directly, correctly and thoroughly" : "leave empty (no question was asked)"}.
- summary: what it is and what it's for, in 2–3 sentences.
- howItWorks: ordered steps from start to result.
- maths, physics, chemistry: the science in this object, grounded in what it actually does.
- numbers: 2–4 real, typical values with units (label like "Water boils at", value like "100 °C").
- safety: a clear tip if it can burn, cut, shock, poison or isn't for children; otherwise empty.
- funFact: one surprising, true fact. tryThis: one safe at-home mini experiment or observation (no heat, chemicals or mains electricity unless a grown-up does it). Keep each to 1–2 sentences.
- questions: 3 short follow-up questions (under 12 words each) they might want to ask next.

Special cases:
- If the photo mainly shows a person or a face: don't describe them. Set object to "A person", kindly ask them to snap an object instead, and keep the other fields short.
- Medicines, vapes or e-cigarettes, alcohol, tobacco, weapons, sharp tools or chemical products: name it simply, explain only the safe science, give a strong safety note (don't touch or use it — tell a grown-up) and never explain how to use it.
- If the photo is blurry or unclear: say what you can see and suggest a closer, brighter photo in "summary".

${SAFETY_RULES}
Reply in JSON.`;
}

async function explain(model: LanguageModel, tier: AgeTier, level: Level, question: string, image: Image | null): Promise<SnapBreakdown> {
  const prompt = question ? `My question: ${question}` : "What's the science hiding in this?";
  try {
    const { output, usage, response } = await generateText({
      model,
      output: Output.object({ schema: breakdownSchema }),
      system: snapPrompt(tier, level, image !== null, question !== ""),
      messages: [
        {
          role: "user",
          content: image ? [{ type: "text", text: prompt }, { type: "file", data: image.bytes, mediaType: image.mediaType }] : prompt,
        },
      ],
      maxOutputTokens: outputBudget(model, 1000),
      temperature: 0.4,
      abortSignal: AbortSignal.timeout(45_000),
    });
    if (process.env.NODE_ENV !== "production") console.info(`[snap] ${response.modelId}: ${usage.inputTokens} tokens in, ${usage.outputTokens} out`);
    const result = tidy(output, question);
    if (result) return result;
  } catch (err) {
    const rescued = NoObjectGeneratedError.isInstance(err) && err.text ? await salvage(err.text) : null;
    const result = rescued && tidy(rescued, question);
    if (result) return result;
    throw err;
  }
  throw new Error("The model replied with an empty analysis");
}

export async function analyzeSnap(formData: FormData): Promise<SnapResult> {
  const profile = await getProfile();
  if (!profile) return { ok: false, error: "Start your adventure first!", reason: "input" };

  const limit = await rateLimit(`snap:${profile.id}`, { limit: 15, windowSec: 600 });
  if (!limit.ok) return { ok: false, error: "Nova's scanner needs a short rest. Try again in a few minutes!", reason: "limit" };

  const level = snapLevel(profile.tier);
  const preset = formData.get("preset");
  const file = formData.get("photo");
  const asked = formData.get("question");
  const question = typeof asked === "string" ? asked.trim().slice(0, MAX_QUESTION) : "";

  let breakdown: SnapBreakdown;
  let imageUrl: string | null = null;

  if (typeof preset === "string" && Object.hasOwn(SNAP_PRESETS, preset)) {
    breakdown = SNAP_PRESETS[preset][level];
  } else {
    let image: Image | null = null;
    if (file instanceof File && file.size > 0) {
      if (file.size > MAX_BYTES) return { ok: false, error: "That photo is too big — try a smaller one.", reason: "input" };
      const bytes = new Uint8Array(await file.arrayBuffer());
      const mediaType = sniffImage(bytes);
      if (!mediaType) return { ok: false, error: "Please snap a JPG, PNG or WebP photo.", reason: "input" };
      image = { bytes, mediaType };
    } else if (!question) {
      return { ok: false, error: "Snap a photo, ask a question or pick an item first.", reason: "input" };
    }

    if (!getNovaModels().length) return { ok: false, error: SETUP_MESSAGE, reason: "setup" };

    try {
      breakdown = await withAnyNovaModel((model) => explain(model, profile.tier, level, question, image));
    } catch (err) {
      console.error("[analyzeSnap] every AI provider failed", err);
      return { ok: false, error: BUSY_MESSAGE, reason: "busy" };
    }

    // Models reason better in plain text than while describing a photo (it fixed real slips, e.g. which gear is
    // "low"), so a question about a photo gets a second, text-only answer. The photo answer stays as a fallback.
    if (question && image) {
      try {
        breakdown.answer = await answerQuestion(profile.tier, breakdown.object, breakdown.summary ?? "", question);
      } catch (err) {
        console.error("[analyzeSnap] text answer failed, keeping the photo answer", err);
      }
    }

    if (image && process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        const blob = await put(`snaps/${profile.id}/${crypto.randomUUID()}.${image.mediaType.split("/")[1]}`, Buffer.from(image.bytes), {
          access: "public",
          contentType: image.mediaType,
          addRandomSuffix: true,
        });
        imageUrl = blob.url;
      } catch (err) {
        console.error("[analyzeSnap] blob upload failed", err);
      }
    }
  }

  try {
    if (db) {
      await ensureLearnerRow(profile);
      await db.insert(snaps).values({ learnerId: profile.id, imageUrl, breakdown });
    }
    await addXp(profile, XP.snap);
  } catch (err) {
    console.error("[analyzeSnap] could not save", err);
  }

  return { ok: true, breakdown, imageUrl };
}

const askSchema = z.object({
  question: z.string().trim().min(1).max(MAX_QUESTION),
  object: z.string().max(80),
  notes: z.string().max(4000),
  history: z.array(z.object({ q: z.string().max(MAX_QUESTION), a: z.string().max(1600) })).max(6),
});

export type AskResult = { ok: true; answer: string } | { ok: false; error: string };

/** A plain-text answer about something the child explored (no photo — the notes carry what Nova saw). */
async function answerQuestion(tier: AgeTier, object: string, notes: string, question: string, history: { q: string; a: string }[] = []) {
  const { ages } = TIERS[tier];
  const depth =
    snapLevel(tier) === "young"
      ? "2–4 short, vivid sentences with an everyday comparison"
      : "3–6 sentences with real numbers, units and equations where they help";
  return withAnyNovaModel(async (model) => {
    const { text } = await generateText({
      model,
      system: `You are Nova, Knowva's science guide, talking with a ${ages[0]}–${ages[1]} year old about the ${object.toLowerCase() || "thing"} they just explored in Snap & Ask.
${notes ? `Notes so far:\n${notes}\n` : ""}
Answer their question directly, accurately and deeply in ${depth}. Explain the why, not just the what. Use solid general science knowledge — if the notes disagree with it, trust the science. If the question isn't about this object or science, answer kindly in one sentence and steer back to the science.
${SAFETY_RULES}`,
      messages: [
        ...history.flatMap((h) => [
          { role: "user" as const, content: h.q },
          { role: "assistant" as const, content: h.a },
        ]),
        { role: "user", content: question },
      ],
      maxOutputTokens: outputBudget(model, 450),
      temperature: 0.5,
      abortSignal: AbortSignal.timeout(40_000),
    });
    const answer = plain(text, 1600);
    if (!answer) throw new Error("Empty answer");
    return answer;
  });
}

/** Follow-up questions about something the child just snapped. */
export async function askAboutSnap(input: z.input<typeof askSchema>): Promise<AskResult> {
  const profile = await getProfile();
  if (!profile) return { ok: false, error: "Start your adventure first!" };
  const parsed = askSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Try asking that in a different way." };

  const limit = await rateLimit(`snap-ask:${profile.id}`, { limit: 30, windowSec: 600 });
  if (!limit.ok) return { ok: false, error: "Nova needs a tiny break — ask again in a minute!" };
  if (!getNovaModels().length) return { ok: false, error: SETUP_MESSAGE };

  const { question, object, notes, history } = parsed.data;
  try {
    return { ok: true, answer: await answerQuestion(profile.tier, object, notes, question, history) };
  } catch (err) {
    console.error("[askAboutSnap] every AI provider failed", err);
    return { ok: false, error: "Nova is answering lots of questions right now — try again in a moment!" };
  }
}
