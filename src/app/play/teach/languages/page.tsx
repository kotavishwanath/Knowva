import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireProfile } from "@/lib/session";
import { getLanguageState, listMastery } from "@/lib/progress";
import { safe } from "@/lib/safe";
import { emptyLanguageState } from "@/lib/languages";
import { isoDate } from "@/lib/spaced-repetition";
import { TeachTabs } from "@/components/retention/TeachTabs";
import { LanguageQuest } from "@/components/retention/LanguageQuest";

export const metadata: Metadata = { title: "Language Quest" };

export default function LanguagesPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-3">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">🗣️ Language Quest</h1>
        <p className="text-ink-soft">
          Bloop wants to chat with Earthlings all over the world! Learn German, Spanish, Italian or English words for the things you
          explore — a few minutes a day, and they come back just before you&apos;d forget them.
        </p>
        <TeachTabs active="languages" />
      </header>
      <Suspense fallback={<div className="kv-skeleton"><div className="h-96 animate-pulse rounded-3xl bg-ink/10" /></div>}>
        <Quest />
      </Suspense>
    </div>
  );
}

async function Quest() {
  const profile = await requireProfile();
  await connection();
  const [state, mastery] = await Promise.all([
    safe(getLanguageState(profile.id), emptyLanguageState(), "languages"),
    safe(listMastery(profile.id), [], "mastery"),
  ]);
  return <LanguageQuest tier={profile.tier} initial={state} discovered={mastery.map((m) => m.conceptId)} today={isoDate(new Date())} />;
}
