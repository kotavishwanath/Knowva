import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireProfile } from "@/lib/session";
import { getLearnerXp, getTodaysReviews, listMastery } from "@/lib/progress";
import { weeklyLeaderboard } from "@/lib/kv";
import { safe } from "@/lib/safe";
import { CONCEPTS, WORLDS, WORLD_INFO, conceptsFor } from "@/lib/curriculum";
import { TIERS } from "@/lib/tiers";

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
  await connection();
  const [xp, mastery, reviews, leaderboard] = await Promise.all([
    safe(getLearnerXp(profile.id), 0, "xp"),
    safe(listMastery(profile.id), [], "mastery"),
    safe(getTodaysReviews(profile.id), [], "reviews"),
    safe(weeklyLeaderboard(profile.id), [], "leaderboard"),
  ]);
  const tier = TIERS[profile.tier];
  const masteredIds = new Set(mastery.map((m) => m.conceptId));

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`chip ${tier.accentSoft}`}>{tier.emoji} {tier.name} lens · {tier.paradigm}</p>
          <h1 className="mt-2 font-display text-4xl font-bold">Hi, {profile.nickname}! 👋</h1>
          <p className="text-ink-soft">Where shall we play today?</p>
        </div>
        <div className="flex gap-3">
          <Stat label="XP" value={xp} emoji="⭐" />
          <Stat label="Concepts" value={`${masteredIds.size}/${CONCEPTS.length}`} emoji="💡" />
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {WORLDS.map((w) => {
          const concepts = conceptsFor(w, profile.tier);
          const done = concepts.filter((c) => masteredIds.has(c.id)).length;
          return (
            <Link
              key={w}
              href={`/play/${w}`}
              className={`group relative overflow-hidden rounded-3xl bg-linear-to-br ${WORLD_INFO[w].gradient} p-6 text-white shadow-[0_6px_0_0_rgb(31_22_64/0.25)] transition hover:-translate-y-1`}
            >
              <div className="text-5xl transition group-hover:scale-110" aria-hidden>{WORLD_INFO[w].emoji}</div>
              <h2 className="mt-3 font-display text-2xl font-bold">{WORLD_INFO[w].name}</h2>
              <p className="text-sm text-white/90">{WORLD_INFO[w].tagline}</p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full bg-white" style={{ width: `${concepts.length ? (done / concepts.length) * 100 : 0}%` }} />
              </div>
              <p className="mt-1 text-xs font-bold text-white/80">{done}/{concepts.length} discoveries at your level</p>
            </Link>
          );
        })}
      </section>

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

function Stat({ label, value, emoji }: { label: string; value: string | number; emoji: string }) {
  return (
    <div className="card px-5 py-3 text-center">
      <p className="font-display text-2xl font-bold">{emoji} {value}</p>
      <p className="label">{label}</p>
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
