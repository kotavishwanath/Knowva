import { timingSafeEqual } from "node:crypto";
import { materializeDueReviews } from "@/lib/progress";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const header = req.headers.get("authorization") ?? "";
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(header);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/**
 * Vercel Cron (see vercel.json): every morning, copy all concepts due for
 * spaced-repetition review (3 / 14 / 30 days) into today's 60-second challenges.
 */
export async function GET(req: Request) {
  if (!authorized(req)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const started = Date.now();
  const created = await materializeDueReviews();
  return Response.json({ ok: true, created, ms: Date.now() - started });
}
