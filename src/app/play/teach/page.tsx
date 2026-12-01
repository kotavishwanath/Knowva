import type { Metadata } from "next";
import { Suspense } from "react";
import { requireProfile } from "@/lib/session";
import { listMastery } from "@/lib/progress";
import { safe } from "@/lib/safe";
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
  const mastery = await safe(listMastery(profile.id), [], "mastery");
  const discovered = new Map(mastery.map((m) => [m.conceptId, m.level]));
  const options = (CONCEPTS as readonly Concept[])
    .filter((c) => discovered.has(c.id) || c.tiers.includes(profile.tier))
    .map((c) => ({ id: c.id, title: c.title, world: c.world, discovered: discovered.has(c.id), taught: (discovered.get(c.id) ?? 0) >= 2 }))
    .sort((a, b) => Number(b.discovered) - Number(a.discovered));

  return <TeachBloop tier={profile.tier} options={options} />;
}
