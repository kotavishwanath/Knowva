import type { Metadata } from "next";
import { Suspense } from "react";
import { requireProfile } from "@/lib/session";
import { CONCEPTS, type Concept } from "@/lib/curriculum";
import { TeachBloop } from "@/components/retention/TeachBloop";
import { TeachTabs } from "@/components/retention/TeachTabs";

export const metadata: Metadata = { title: "Teach Bloop" };

export default function TeachPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">👾 Teach Your AI Pet</h1>
        <p className="text-ink-soft">
          Bloop just crash-landed on Earth and understands nothing. Explain an idea in your own words — when you can teach it,
          you&apos;ve truly mastered it.
        </p>
        <TeachTabs active="teach" />
      </header>
      <Suspense fallback={<div className="kv-skeleton"><div className="h-96 animate-pulse rounded-3xl bg-ink/10" /></div>}>
        <Teach />
      </Suspense>
    </div>
  );
}

async function Teach() {
  const profile = await requireProfile();
  // Discovered/taught status now comes from the client progress store
  // inside TeachBloop, so this page no longer waits on a server read —
  // Bloop can never show "Not discovered yet" for something just played.
  const options = (CONCEPTS as readonly Concept[])
    .filter((c) => c.tiers.includes(profile.tier))
    .map((c) => ({ id: c.id, title: c.title, world: c.world }));

  return <TeachBloop tier={profile.tier} options={options} />;
}
