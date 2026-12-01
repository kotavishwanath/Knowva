"use client";

import Link from "next/link";
import { CONCEPTS, WORLD_INFO, type Concept } from "@/lib/curriculum";
import { LANGS, LANG_INFO, learnedCount } from "@/lib/languages";
import { REGION_INFO, type Region } from "@/lib/regions";
import { LOCKED_IN_STAGE, daysUntil } from "@/lib/spaced-repetition";
import { TIERS, type AgeTier } from "@/lib/tiers";
import { CurriculumMap, type ConceptStatus } from "@/components/parents/CurriculumMap";
import { useProgress } from "@/components/play/ProgressProvider";

export interface ParentsProfile {
  nickname: string;
  age: number;
  tier: AgeTier;
  region: Region;
}

/** The progress-dependent part of the parent dashboard, read from the same client store as the hub — so it can never disagree with it. */
export function ParentsProgress({ profile }: { profile: ParentsProfile | null }) {
  const { state } = useProgress();

  const status: Record<string, ConceptStatus> = {};
  for (const [id, m] of Object.entries(state.mastery)) {
    status[id] = {
      level: m.reviewStage >= LOCKED_IN_STAGE ? "locked" : m.level >= 2 ? "taught" : "discovered",
      nextReviewInDays: m.nextReviewAt ? daysUntil(new Date(m.nextReviewAt)) : 0,
    };
  }
  const total = CONCEPTS.length;
  const done = Object.keys(status).length;
  const languages = state.languages;

  return (
    <div className="space-y-8">
      {profile ? (
        <section className="grid gap-4 md:grid-cols-4">
          <Card label="Explorer" value={profile.nickname} sub={`${TIERS[profile.tier].emoji} ${TIERS[profile.tier].name} · age ${profile.age}`} />
          <Card label="Curriculum" value={`${REGION_INFO[profile.region].flag} ${profile.region}`} sub={REGION_INFO[profile.region].frameworks} />
          <Card label="Concepts mastered" value={`${done}/${total}`} sub="Discovered through play" />
          <Card label="XP earned" value={`⭐ ${state.xp}`} sub="Effort, not grades" />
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
            {languages.streak.count > 0 && (
              <>
                Current streak: 🔥 {languages.streak.count} day{languages.streak.count > 1 ? "s" : ""}.
              </>
            )}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {LANGS.map((l) => {
              const p = languages.langs[l];
              return (
                <div key={l} className="card p-4">
                  <p className="label">
                    {LANG_INFO[l].flag} {LANG_INFO[l].name}
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold">{learnedCount(p)} words</p>
                  <p className="text-xs text-ink-soft">{p ? `${p.lessons} lesson${p.lessons === 1 ? "" : "s"} · ${p.xp} XP` : "Not started yet"}</p>
                </div>
              );
            })}
          </div>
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
