import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/site/Logo";
import { SiteFooter } from "@/components/site/SiteFooter";
import { getProfile } from "@/lib/session";
import { ProgressProvider } from "@/components/play/ProgressProvider";
import { ParentsProgress } from "@/components/parents/ParentsProgress";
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

  return (
    <ProgressProvider learnerId={profile?.id ?? null}>
      <div className="space-y-8">
        <ParentsProgress
          profile={profile ? { nickname: profile.nickname, age: profile.age, tier: profile.tier, region: profile.region } : null}
        />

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
    </ProgressProvider>
  );
}
