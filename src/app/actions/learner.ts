"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { clearProfile, getProfile, saveProfile } from "@/lib/session";
import { deleteLearner, ensureLearnerRow, updateLearnerSettings } from "@/lib/progress";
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
  const next = { ...profile, tier: parsed.data };
  await saveProfile(next);
  await updateLearnerSettings(next).catch((err) => console.error("[switchTier]", err));
}

export async function switchRegion(region: string) {
  const parsed = regionSchema.safeParse(region);
  const profile = await getProfile();
  if (!parsed.success || !profile) return;
  const next = { ...profile, region: parsed.data };
  await saveProfile(next);
  await updateLearnerSettings(next).catch((err) => console.error("[switchRegion]", err));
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
  await deleteLearner(profile.id);
  await clearProfile();
  redirect("/");
}
