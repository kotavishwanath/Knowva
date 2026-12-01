import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireProfile } from "@/lib/session";
import { getTodaysReviews } from "@/lib/progress";
import { weeklyLeaderboard } from "@/lib/kv";
import { safe } from "@/lib/safe";
import { HubStats } from "@/components/play/HubStats";

export const metadata: Metadata = { title: "Your worlds" };

export default function PlayHubPage() {
  return (
    <Suspense fallback={<HubSkeleton />}>
      <Hub />
    </Suspense>
  );
}

async function Hub() {
  const profile = await requireProfile();
  // Reviews and the weekly leaderboard depend on today's date.
  // XP and concept progress now come from the client store (HubStats) —
  // the server store is no longer read here, so the hub can't disagree
  // with /parents or show 0 XP for progress earned in this session.
  await connection();
  const [reviews, leaderboard] = await Promise.all([
    safe(getTodaysReviews(profile.id), [], "reviews"),
    safe(weeklyLeaderboard(profile.id), [], "leaderboard"),
  ]);

  return (
    <div className="space-y-8">
      <HubStats nickname={profile.nickname} tier={profile.tier} />

      <section className="grid gap-5 lg:grid-cols-[2fr_1fr]">
        <div className="grid gap-4 sm:grid-cols-2">
          <Booster href="/play/review" emoji="⏰" title="Daily 60" badge={reviews.length > 0 ? `${reviews.length} due` : undefined}>
            Quick puzzles on things you learned 3, 14 and 30 days ago.
          </Booster>
          <Booster href="/play/teach" emoji="👾" title="Teach Bloop">
            Explain a concept to a confused alien pet to prove you&apos;ve mastered it.
          </Booster>
          <Booster href="/play/snap" emoji="📸" title="Snap & Ask">
            Photograph something at home and discover the science inside.
          </Booster>
          <Booster href="/play/teach/languages" emoji="🗣️" title="Language Quest">
            Learn German, Spanish, Italian or English words for everything you play with.
          </Booster>
        </div>
        <aside className="card p-5">
          <h2 className="font-display text-xl font-semibold">🏆 This week&apos;s explorers</h2>
          {leaderboard.length === 0 ? (
            <p className="mt-2 text-sm text-ink-soft">Earn XP to appear on the weekly board!</p>
          ) : (
            <ol className="mt-3 space-y-1.5">
              {leaderboard.map((e, i) => (
                <li
                  key={`${e.nickname}-${i}`}
                  className={`flex items-center justify-between rounded-xl px-3 py-1.5 text-sm ${e.isYou ? "bg-sun/40 font-bold" : ""}`}
                >
                  <span>
                    <span className="mr-2 inline-block w-5 text-ink-soft">{["🥇", "🥈", "🥉"][i] ?? i + 1}</span>
                    {e.nickname}
                  </span>
                  <span className="font-mono">{e.xp}</span>
                </li>
              ))}
            </ol>
          )}
        </aside>
      </section>
    </div>
  );
}

function Booster({ href, emoji, title, badge, children }: { href: string; emoji: string; title: string; badge?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="card relative block p-5 transition hover:-translate-y-0.5">
      {badge && <span className="chip absolute right-4 top-4 bg-berry text-white">{badge}</span>}
      <div className="text-3xl" aria-hidden>{emoji}</div>
      <h3 className="mt-2 font-display text-lg font-semibold">{title}</h3>
      <p className="text-sm text-ink-soft">{children}</p>
    </Link>
  );
}

function HubSkeleton() {
  return (
    <div className="kv-skeleton space-y-8" aria-busy>
      <div className="h-24 w-2/3 animate-pulse rounded-3xl bg-ink/10" />
      <div className="grid gap-5 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-52 animate-pulse rounded-3xl bg-ink/10" />
        ))}
      </div>
    </div>
  );
}
