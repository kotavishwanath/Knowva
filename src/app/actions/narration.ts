"use server";

import { put } from "@vercel/blob";
import { generateSpeech } from "ai";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { assets } from "@/db/schema";
import { getSpeechModel } from "@/lib/ai";
import { kv, rateLimit } from "@/lib/kv";
import { getProfile } from "@/lib/session";

const MAX_CHARS = 280;

async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Returns a Blob URL for a narrated clip, generating + caching it on first use.
 * `null` means “use the browser's speech synthesis instead”.
 */
export async function getNarrationUrl(text: string): Promise<string | null> {
  const clean = typeof text === "string" ? text.trim().slice(0, MAX_CHARS) : "";
  if (!clean) return null;
  const model = getSpeechModel();
  if (!model || !process.env.BLOB_READ_WRITE_TOKEN) return null;

  const profile = await getProfile();
  if (!profile) return null;

  const hash = await sha256(clean);
  const kvKey = `tts:v1:${hash}`;

  try {
    const hit = kv ? await kv.get<string>(kvKey) : null;
    if (hit) return hit;

    if (db) {
      const [row] = await db.select({ url: assets.url }).from(assets).where(eq(assets.key, kvKey));
      if (row) {
        await kv?.set(kvKey, row.url, { ex: 60 * 60 * 24 * 30 });
        return row.url;
      }
    }

    const limit = await rateLimit(`tts:${profile.id}`, { limit: 20, windowSec: 60 });
    if (!limit.ok) return null;

    const { audio } = await generateSpeech({
      model,
      text: clean,
      voice: "nova",
      outputFormat: "mp3",
      instructions: "Warm, playful and slow, like a kind teacher talking to a young child.",
    });

    const blob = await put(`tts/${hash}.mp3`, Buffer.from(audio.uint8Array), {
      access: "public",
      contentType: "audio/mpeg",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60 * 60 * 24 * 365,
    });

    if (db) {
      await db
        .insert(assets)
        .values({ kind: "tts_clip", key: kvKey, url: blob.url, contentType: "audio/mpeg" })
        .onConflictDoNothing({ target: assets.key });
    }
    await kv?.set(kvKey, blob.url, { ex: 60 * 60 * 24 * 30 });
    return blob.url;
  } catch (err) {
    console.error("[getNarrationUrl]", err);
    return null;
  }
}
