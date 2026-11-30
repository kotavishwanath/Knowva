"use server";

import { generateText } from "ai";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { ELEMENTS, ELEMENT_SYMBOLS, MAX_ELEMENTS, MIN_ELEMENTS } from "@/lib/chemistry/elements";
import { react, type ReactionOutcome } from "@/lib/chemistry/engine";
import { HEAT_LABEL, HIGH_PRESSURE_ATM, heatLevel } from "@/lib/chemistry/recipes";
import { getNovaModel, SAFETY_RULES } from "@/lib/ai";
import { cached, rateLimit } from "@/lib/kv";
import { addXp, ensureLearnerRow, listDiscoveries, recordCompound } from "@/lib/progress";
import { getProfile } from "@/lib/session";
import { XP } from "@/lib/spaced-repetition";
import { AGE_TIERS, TIERS, type AgeTier } from "@/lib/tiers";

const inputSchema = z.object({
  elements: z.array(z.enum(ELEMENT_SYMBOLS)).min(MIN_ELEMENTS).max(MAX_ELEMENTS),
  modifiers: z.object({
    heat: z.number().min(0).max(100),
    pressure: z.number().min(1).max(300),
    water: z.boolean(),
    catalyst: z.boolean(),
  }),
  lens: z.enum(AGE_TIERS),
});

export type ReactionInput = z.infer<typeof inputSchema>;

export type ReactionResponse =
  | { ok: false; error: string }
  | {
      ok: true;
      outcome: ReactionOutcome;
      discoveryId: string | null;
      isNewDiscovery: boolean;
      modelUrl: string | null;
      novaNote: string | null;
    };

export async function runReaction(input: ReactionInput): Promise<ReactionResponse> {
  const parsed = inputSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Those elements don't fit in the dome." };
  const profile = await getProfile();
  if (!profile) return { ok: false, error: "Start your adventure first!" };

  const limit = await rateLimit(`rxn:${profile.id}`, { limit: 60, windowSec: 60 });
  if (!limit.ok) return { ok: false, error: "The reactor is cooling down — try again in a moment." };

  const { elements, modifiers, lens } = parsed.data;
  const conditionKey = `${heatLevel(modifiers.heat)}:${modifiers.pressure >= HIGH_PRESSURE_ATM ? "hp" : "lp"}:${modifiers.water ? "w" : "d"}:${modifiers.catalyst ? "c" : "n"}`;
  const outcome = react(elements, modifiers);

  // Cache the computed reaction combination in Vercel KV (shared across all learners).
  const cacheKey = `rxn:v2:${outcome.key}:${conditionKey}`;
  const cachedOutcome = await cached(cacheKey, 60 * 60 * 24 * 30, async () => outcome);

  const recipe =
    cachedOutcome.kind === "success" || cachedOutcome.kind === "hazard" ? cachedOutcome.recipe : undefined;
  const discoveryId = recipe ? recipe.id : cachedOutcome.kind === "predicted" ? `pred:${cachedOutcome.key}` : null;

  let isNewDiscovery = false;
  if (discoveryId) {
    try {
      await ensureLearnerRow(profile);
      isNewDiscovery = await recordCompound(profile, discoveryId);
      if (isNewDiscovery) await addXp(profile, XP.craft);
    } catch (err) {
      console.error("[runReaction] could not record discovery", err);
    }
  }

  const [modelUrl, novaNote] = await Promise.all([
    recipe ? moleculeModelUrl(recipe.id) : Promise.resolve(null),
    cachedOutcome.kind === "none" || cachedOutcome.kind === "predicted"
      ? novaReactionNote(cachedOutcome.key, conditionKey, lens)
      : Promise.resolve(null),
  ]);

  return { ok: true, outcome: cachedOutcome, discoveryId, isNewDiscovery, modelUrl, novaNote };
}

export async function getMyDiscoveries(): Promise<string[]> {
  const profile = await getProfile();
  if (!profile) return [];
  try {
    return await listDiscoveries(profile.id);
  } catch {
    return [];
  }
}

async function moleculeModelUrl(recipeId: string): Promise<string | null> {
  if (!db) return null;
  const database = db;
  try {
    return await cached(`glb:${recipeId}`, 60 * 60, async () => {
      const [row] = await database.select({ url: assets.url }).from(assets).where(eq(assets.key, `glb:${recipeId}`));
      return row?.url ?? null;
    });
  } catch {
    return null;
  }
}

async function novaReactionNote(key: string, conditionKey: string, lens: AgeTier): Promise<string | null> {
  const model = getNovaModel();
  if (!model) return null;
  const names = key.split("+").map((s) => ELEMENTS[s as keyof typeof ELEMENTS]?.name ?? s);
  const [heat, pressure, water, catalyst] = conditionKey.split(":");
  try {
    return await cached(`rxn-note:v2:${key}:${conditionKey}:${lens}`, 60 * 60 * 24 * 30, async () => {
      const { text } = await generateText({
        model,
        maxOutputTokens: 220,
        temperature: 0.4,
        system: `You are Nova, a science companion for a ${TIERS[lens].ages[0]}–${TIERS[lens].ages[1]} year old. In at most 3 short sentences, explain what really happens (or why nothing everyday forms) when these elements meet, and end with one curious question. Be accurate; say so if real chemistry is more complicated.\n${SAFETY_RULES}`,
        prompt: `Elements: ${names.join(", ")}. Conditions: ${HEAT_LABEL[heat as keyof typeof HEAT_LABEL] ?? heat}, ${pressure === "hp" ? "high pressure" : "normal pressure"}, ${water === "w" ? "with water" : "dry"}, ${catalyst === "c" ? "with a catalyst" : "no catalyst"}.`,
      });
      return text.trim();
    });
  } catch (err) {
    console.error("[novaReactionNote]", err);
    return null;
  }
}
