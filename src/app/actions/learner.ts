"use server";

import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { learners } from "@/db/schema";
import { clearProfile, getProfile, saveProfile } from "@/lib/session";
import { ensureLearnerRow } from "@/lib/progress";
import { isSafeNickname } from "@/lib/nicknames";
import { AGE_TIERS, MAX_AGE, MIN_AGE, tierForAge } from "@/lib/tiers";
import { REGIONS } from "@/lib/regions";

const onboardingSchema = z.object({
  nickname: z.string().refine(isSafeNickname, "Pick one of the nickname cards."),
  age: z.coerce.number().int().min(MIN_AGE).max(MAX_AGE),
  region: z.enum(REGIONS),
});

export interface OnboardingState {
  error?: string;
}

export async function createLearner(_prev: OnboardingState, formData: FormData): Promise<OnboardingState> {
  const parsed = onboardingSchema.safeParse({
    nickname: formData.get("nickname"),
    age: formData.get("age"),
    region: formData.get("region"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please complete every step." };
  }

  const existing = await getProfile();
  const profile = {
    id: existing?.id ?? crypto.randomUUID(),
    nickname: parsed.data.nickname,
    age: parsed.data.age,
    tier: tierForAge(parsed.data.age),
    region: parsed.data.region,
  };
  await saveProfile(profile);
  try {
    await ensureLearnerRow(profile);
  } catch (err) {
    console.error("[createLearner] could not persist learner", err);
  }
  redirect("/play");
}

const tierSchema = z.enum(AGE_TIERS);
const regionSchema = z.enum(REGIONS);

/** Parents (or curious kids) can switch the lens — same concepts, different depth. */
export async function switchTier(tier: string) {
  const parsed = tierSchema.safeParse(tier);
  const profile = await getProfile();
  if (!parsed.success || !profile) return;
  await saveProfile({ ...profile, tier: parsed.data });
  if (db) await db.update(learners).set({ tier: parsed.data }).where(eq(learners.id, profile.id));
}

export async function switchRegion(region: string) {
  const parsed = regionSchema.safeParse(region);
  const profile = await getProfile();
  if (!parsed.success || !profile) return;
  await saveProfile({ ...profile, region: parsed.data });
  if (db) await db.update(learners).set({ region: parsed.data }).where(eq(learners.id, profile.id));
}

export async function signOut() {
  await clearProfile();
  redirect("/");
}

/** Parent-initiated erasure: removes the learner and (via cascade) all progress, scans and sessions. */
export async function deleteLearnerData(formData: FormData) {
  if (formData.get("confirm") !== "yes") return;
  const profile = await getProfile();
  if (!profile) redirect("/");
  if (db) await db.delete(learners).where(eq(learners.id, profile.id));
  await clearProfile();
  redirect("/");
}
