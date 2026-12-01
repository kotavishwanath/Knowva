"use client";

import Link from "next/link";
import { CONCEPTS, WORLDS, WORLD_INFO, conceptsFor } from "@/lib/curriculum";
import { TIERS, type AgeTier } from "@/lib/tiers";
import { useProgress } from "./ProgressProvider";

function Stat({ label, value, emoji }: { label: string; value: string | number; emoji: string }) {
  return (
    <div className="card px-5 py-3 text-center">
      <p className="font-display text-2xl font-bold">
        {emoji} {value}
      </p>
      <p className="label">{label}</p>
    </div>
  );
}

/** Greeting, XP and world progress — all read from the client progress store, so the hub always agrees with /parents and Bloop. */
export function HubStats({ nickname, tier }: { nickname: string; tier: AgeTier }) {
  const { state } = useProgress();
  const info = TIERS[tier];
  const masteredIds = new Set(Object.keys(state.mastery));

  return (
    <>
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className={`chip ${info.accentSoft}`}>
            {info.emoji} {info.name} lens · {info.paradigm}
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold">Hi, {nickname}! 👋</h1>
          <p className="text-ink-soft">Where shall we play today?</p>
        </div>
        <div className="flex gap-3">
          <Stat label="XP" value={state.xp} emoji="⭐" />
          <Stat label="Concepts" value={`${masteredIds.size}/${CONCEPTS.length}`} emoji="💡" />
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        {WORLDS.map((w) => {
          const concepts = conceptsFor(w, tier);
          const done = concepts.filter((c) => masteredIds.has(c.id)).length;
          return (
            <Link
              key={w}
              href={`/play/${w}`}
              className={`group relative overflow-hidden rounded-3xl bg-linear-to-br ${WORLD_INFO[w].gradient} p-6 text-white shadow-[0_6px_0_0_rgb(31_22_64/0.25)] transition hover:-translate-y-1`}
            >
              <div className="text-5xl transition group-hover:scale-110" aria-hidden>
                {WORLD_INFO[w].emoji}
              </div>
              <h2 className="mt-3 font-display text-2xl font-bold">{WORLD_INFO[w].name}</h2>
              <p className="text-sm text-white/90">{WORLD_INFO[w].tagline}</p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/25">
                <div className="h-full rounded-full bg-white" style={{ width: `${concepts.length ? (done / concepts.length) * 100 : 0}%` }} />
              </div>
              <p className="mt-1 text-xs font-bold text-white/80">
                {done}/{concepts.length} discoveries at your level
              </p>
            </Link>
          );
        })}
      </section>
    </>
  );
}
