import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Logo } from "@/components/site/Logo";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getProfile } from "@/lib/session";
import { getLanguageState, getLearnerXp, listMastery } from "@/lib/progress";
import { LANGS, LANG_INFO, emptyLanguageState, learnedCount } from "@/lib/languages";
import { safe } from "@/lib/safe";
import { CONCEPTS, WORLD_INFO, type Concept } from "@/lib/curriculum";
import { REGION_INFO } from "@/lib/regions";
import { TIERS } from "@/lib/tiers";
import { LOCKED_IN_STAGE, daysUntil } from "@/lib/spaced-repetition";
import { CurriculumMap, type ConceptStatus } from "@/components/parents/CurriculumMap";
import { deleteLearnerData } from "@/app/actions/learner";

export const metadata: Metadata = { title: "For parents" };

export default function ParentsPage() {
  return (
    <>
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <Link href="/play" className="btn btn-ghost py-2 text-base">← Back to play</Link>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-8 px-6">
        <section>
          <h1 className="font-display text-4xl font-bold">👪 The parent dashboard</h1>
          <p className="mt-2 max-w-3xl text-ink-soft">
            Your child just plays. Behind the scenes, every “Aha!” is mapped to the curriculum they&apos;re studying at school — so you can
            see exactly what they&apos;ve mastered, without worksheets or paid tutors.
          </p>
        </section>
        <Suspense fallback={<div className="kv-skeleton"><div className="h-96 animate-pulse rounded-3xl bg-ink/10" /></div>}>
          <Dashboard />
        </Suspense>
      </main>
      <SiteFooter />
    </>
  );
}

async function Dashboard() {
  const profile = await getProfile();
  await connection();
  const [mastery, xp, languages] = profile
    ? await Promise.all([
        safe(listMastery(profile.id), [], "mastery"),
        safe(getLearnerXp(profile.id), 0, "xp"),
        safe(getLanguageState(profile.id), emptyLanguageState(), "languages"),
      ])
    : [[], 0, emptyLanguageState()];

  const status: Record<string, ConceptStatus> = {};
  for (const m of mastery) {
    status[m.conceptId] = {
      level: m.reviewStage >= LOCKED_IN_STAGE ? "locked" : m.level >= 2 ? "taught" : "discovered",
      nextReviewInDays: daysUntil(m.nextReviewAt),
    };
  }
  const total = CONCEPTS.length;
  const done = Object.keys(status).length;

  return (
    <div className="space-y-8">
      {profile ? (
        <section className="grid gap-4 md:grid-cols-4">
          <Card label="Explorer" value={profile.nickname} sub={`${TIERS[profile.tier].emoji} ${TIERS[profile.tier].name} · age ${profile.age}`} />
          <Card label="Curriculum" value={`${REGION_INFO[profile.region].flag} ${profile.region}`} sub={REGION_INFO[profile.region].frameworks} />
          <Card label="Concepts mastered" value={`${done}/${total}`} sub="Discovered through play" />
          <Card label="XP earned" value={`⭐ ${xp}`} sub="Effort, not grades" />
        </section>
      ) : (
        <p className="card p-5">
          No explorer on this device yet. <Link href="/start" className="font-bold underline">Create one</Link> — below is everything Knowva covers.
        </p>
      )}

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Curriculum map</h2>
        <p className="text-sm text-ink-soft">
          Switch regions to see how the same play maps to different school systems. Alignments are indicative and based on
          published programmes of study (England National Curriculum, Common Core / NGSS, ACARA, NCERT/CBSE/ICSE).
        </p>
        <CurriculumMap
          concepts={(CONCEPTS as readonly Concept[]).map((c) => ({
            id: c.id,
            title: c.title,
            world: c.world,
            worldEmoji: WORLD_INFO[c.world].emoji,
            bigIdea: c.bigIdea,
            formula: c.formula ?? null,
            tiers: [...c.tiers],
            standards: c.standards,
          }))}
          status={status}
          initialRegion={profile?.region ?? "UK"}
        />
      </section>

      {profile && (
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold">🗣️ Languages</h2>
          <p className="text-sm text-ink-soft">
            Words learned in Language Quest (each comes back after 1, 3, 7, 14 and 30 days).{" "}
            {languages.streak.count > 0 && <>Current streak: 🔥 {languages.streak.count} day{languages.streak.count > 1 ? "s" : ""}.</>}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {LANGS.map((l) => {
              const p = languages.langs[l];
              return (
                <div key={l} className="card p-4">
                  <p className="label">{LANG_INFO[l].flag} {LANG_INFO[l].name}</p>
                  <p className="mt-1 font-display text-2xl font-bold">{learnedCount(p)} words</p>
                  <p className="text-xs text-ink-soft">{p ? `${p.lessons} lesson${p.lessons === 1 ? "" : "s"} · ${p.xp} XP` : "Not started yet"}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {profile && (
        <section className="card space-y-3 border-berry/30 p-5">
          <h2 className="font-display text-xl font-semibold">🔐 Privacy</h2>
          <p className="text-sm text-ink-soft">
            Knowva never asks for your child&apos;s real name, email or photos of people. Nicknames come from a safe word list and
            leaderboards show nicknames only. You can erase everything at any time.
          </p>
          <form action={deleteLearnerData} className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="confirm" value="yes" required className="size-4" />
              I understand this permanently deletes {profile.nickname}&apos;s progress.
            </label>
            <button type="submit" className="btn border-2 border-berry py-2 text-base text-berry hover:bg-berry/10">Delete all data</button>
          </form>
        </section>
      )}
    </div>
  );
}

function Card({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="card p-5">
      <p className="label">{label}</p>
      <p className="mt-1 truncate font-display text-2xl font-bold">{value}</p>
      <p className="text-xs text-ink-soft">{sub}</p>
    </div>
  );
}
