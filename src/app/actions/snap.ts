"use server";

import { put } from "@vercel/blob";
import { generateText, Output } from "ai";
import { z } from "zod";
import { db } from "@/db";
import { snaps, type SnapBreakdown } from "@/db/schema";
import { getNovaModel, SAFETY_RULES } from "@/lib/ai";
import { rateLimit } from "@/lib/kv";
import { addXp, ensureLearnerRow } from "@/lib/progress";
import { getProfile } from "@/lib/session";
import { SNAP_PRESETS, snapLevel } from "@/lib/snap-presets";
import { XP } from "@/lib/spaced-repetition";
import { TIERS } from "@/lib/tiers";

const MAX_BYTES = 4 * 1024 * 1024;

const breakdownSchema = z.object({
  object: z.string().max(60).describe("Short name of the main object"),
  emoji: z.string().max(8).describe("One emoji for the object"),
  maths: z.string().max(450).describe("The maths hiding in this object"),
  physics: z.string().max(450).describe("The physics happening in/around it"),
  chemistry: z.string().max(450).describe("The chemistry of what it's made of or what happens to it"),
  tryThis: z.string().max(300).describe("One safe at-home mini experiment or observation"),
});

export type SnapResult = { ok: true; breakdown: SnapBreakdown; imageUrl: string | null } | { ok: false; error: string };

function sniffImage(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "image/png";
  const riff = String.fromCharCode(...bytes.slice(0, 4));
  const webp = String.fromCharCode(...bytes.slice(8, 12));
  if (riff === "RIFF" && webp === "WEBP") return "image/webp";
  return null;
}

export async function analyzeSnap(formData: FormData): Promise<SnapResult> {
  const profile = await getProfile();
  if (!profile) return { ok: false, error: "Start your adventure first!" };

  const limit = await rateLimit(`snap:${profile.id}`, { limit: 12, windowSec: 600 });
  if (!limit.ok) return { ok: false, error: "Nova's scanner needs a short rest. Try again in a few minutes!" };

  const level = snapLevel(profile.tier);
  const preset = formData.get("preset");
  const file = formData.get("photo");

  let breakdown: SnapBreakdown | null = null;
  let imageUrl: string | null = null;

  if (typeof preset === "string" && preset in SNAP_PRESETS) {
    breakdown = SNAP_PRESETS[preset][level];
  } else if (file instanceof File && file.size > 0) {
    if (file.size > MAX_BYTES) return { ok: false, error: "That photo is too big — try a smaller one." };
    const bytes = new Uint8Array(await file.arrayBuffer());
    const mediaType = sniffImage(bytes);
    if (!mediaType) return { ok: false, error: "Please snap a JPG, PNG or WebP photo." };

    const model = getNovaModel();
    if (!model) {
      return { ok: false, error: "Nova's photo scanner is offline right now — pick a household item below instead!" };
    }

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        const blob = await put(`snaps/${profile.id}/${crypto.randomUUID()}.${mediaType.split("/")[1]}`, Buffer.from(bytes), {
          access: "public",
          contentType: mediaType,
          addRandomSuffix: true,
        });
        imageUrl = blob.url;
      } catch (err) {
        console.error("[analyzeSnap] blob upload failed", err);
      }
    }

    try {
      const { output } = await generateText({
        model,
        output: Output.object({ schema: breakdownSchema }),
        maxOutputTokens: 900,
        system: `You are Nova's “Snap & Ask” scanner for a ${TIERS[profile.tier].ages[0]}–${TIERS[profile.tier].ages[1]} year old (${TIERS[profile.tier].name} tier). Identify the main everyday OBJECT in the photo and explain the maths, physics and chemistry inside it at exactly the right level: ${
          level === "young" ? "very simple words, wonder and everyday comparisons, one sentence each" : "precise vocabulary, real numbers and equations where helpful, two sentences each"
        }.
If the photo mainly shows a person or face, do not describe them: set object to "A person" and gently ask them to snap an object instead in every field. If the image is unsafe or unclear, say so kindly.
${SAFETY_RULES}`,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: "What maths, physics and chemistry are hiding in this?" },
              { type: "file", data: bytes, mediaType },
            ],
          },
        ],
      });
      breakdown = output;
    } catch (err) {
      console.error("[analyzeSnap] AI failed", err);
      return { ok: false, error: "Nova couldn't read that photo. Try another angle or a household item below." };
    }
  } else {
    return { ok: false, error: "Snap a photo or pick an item first." };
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
