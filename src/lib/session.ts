import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AGE_TIERS, MAX_AGE, MIN_AGE } from "./tiers";
import { REGIONS } from "./regions";
import { isSafeNickname } from "./nicknames";

const COOKIE = "knowva_learner";
const ONE_YEAR = 60 * 60 * 24 * 365;

export const profileSchema = z.object({
  id: z.uuid(),
  nickname: z.string().max(40).refine(isSafeNickname),
  age: z.int().min(MIN_AGE).max(MAX_AGE),
  tier: z.enum(AGE_TIERS),
  region: z.enum(REGIONS),
});

export type LearnerProfile = z.infer<typeof profileSchema>;

/**
 * Reads the learner profile cookie. The cookie is httpOnly and only carries
 * non-sensitive preferences plus an unguessable UUID; all progress lives in Postgres.
 */
export async function getProfile(): Promise<LearnerProfile | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = profileSchema.safeParse(JSON.parse(Buffer.from(raw, "base64url").toString("utf8")));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function requireProfile(): Promise<LearnerProfile> {
  const profile = await getProfile();
  if (!profile) redirect("/start");
  return profile;
}

export async function saveProfile(profile: LearnerProfile): Promise<void> {
  (await cookies()).set(COOKIE, Buffer.from(JSON.stringify(profile)).toString("base64url"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
  });
}

export async function clearProfile(): Promise<void> {
  (await cookies()).delete(COOKIE);
}
