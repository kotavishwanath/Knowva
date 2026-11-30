/** Spaced-repetition schedule: resurface after 3, 14, then 30 days; then a 90-day maintenance loop. */
export const REVIEW_INTERVALS_DAYS = [3, 14, 30, 90] as const;
export const LOCKED_IN_STAGE = 3;

const DAY = 86_400_000;

export function nextReviewAt(stage: number, from: Date): Date {
  const idx = Math.min(Math.max(stage, 0), REVIEW_INTERVALS_DAYS.length - 1);
  return new Date(from.getTime() + REVIEW_INTERVALS_DAYS[idx] * DAY);
}

export function retryReviewAt(from: Date): Date {
  return new Date(from.getTime() + DAY);
}

export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Days since the Unix epoch (UTC) — used to rotate the daily question. */
export function dayNumber(d: Date = new Date()): number {
  return Math.floor(d.getTime() / DAY);
}

export function daysUntil(target: Date, from: Date = new Date()): number {
  return Math.max(0, Math.ceil((target.getTime() - from.getTime()) / DAY));
}

export function endOfUtcDay(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 23, 59, 59, 999));
}

export const XP = {
  discover: 50,
  craft: 15,
  teach: 80,
  review: 20,
  snap: 10,
} as const;

/** Stable small hash for picking a daily question deterministically. */
export function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}
