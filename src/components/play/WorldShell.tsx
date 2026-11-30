"use client";

import { createContext, use, useCallback, useRef, useState, type ReactNode } from "react";
import { AGE_TIERS, TIERS, type AgeTier } from "@/lib/tiers";
import { WORLD_INFO, getConcept, type World } from "@/lib/curriculum";
import type { Region } from "@/lib/regions";
import { NovaChat } from "./NovaChat";

export interface ActivityProps {
  lens: AgeTier;
  region: Region;
}

export interface Activity {
  id: string;
  title: string;
  emoji: string;
  conceptId: string;
  lenses: readonly AgeTier[];
  render: (props: ActivityProps) => ReactNode;
}

const NovaContext = createContext<((state: string) => void) | null>(null);

/** Activities call this with a short description of their live state so Nova can tailor hints. */
export function useReportState(): (state: string) => void {
  const report = use(NovaContext);
  return report ?? (() => {});
}

export function WorldShell({
  world,
  tier,
  region,
  activities,
}: {
  world: World;
  tier: AgeTier;
  region: Region;
  activities: Activity[];
}) {
  const [lens, setLens] = useState<AgeTier>(tier);
  const [activityId, setActivityId] = useState<string | null>(null);
  const stateRef = useRef("");
  const report = useCallback((s: string) => {
    stateRef.current = s;
  }, []);

  const available = activities.filter((a) => a.lenses.includes(lens));
  const active = available.find((a) => a.id === activityId) ?? available[0];
  const concept = active ? getConcept(active.conceptId) : undefined;
  const info = WORLD_INFO[world];

  return (
    <div data-tier={lens} className="space-y-6">
      <header className={`overflow-hidden rounded-3xl bg-linear-to-br ${info.gradient} p-6 text-white shadow-[0_6px_0_0_rgb(31_22_64/0.2)]`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-white/80">{info.emoji} World</p>
            <h1 className="font-display text-3xl font-bold sm:text-4xl">{info.name}</h1>
            <p className="text-white/90">{info.tagline}</p>
          </div>
          <div role="tablist" aria-label="Age lens" className="flex flex-wrap gap-1 rounded-2xl bg-white/15 p-1">
            {AGE_TIERS.map((t) => (
              <button
                key={t}
                role="tab"
                type="button"
                aria-selected={lens === t}
                onClick={() => {
                  setLens(t);
                  setActivityId(null);
                }}
                className={`rounded-xl px-3 py-1.5 text-sm font-bold transition ${
                  lens === t ? "bg-white text-ink" : "text-white hover:bg-white/20"
                }`}
              >
                {TIERS[t].emoji} {TIERS[t].name}
                {t === tier && <span className="ml-1 text-[10px] opacity-70">(you)</span>}
              </button>
            ))}
          </div>
        </div>
        {available.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {available.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => setActivityId(a.id)}
                aria-pressed={active?.id === a.id}
                className={`rounded-full px-4 py-2 font-display font-semibold transition ${
                  active?.id === a.id ? "bg-ink text-white" : "bg-white/20 text-white hover:bg-white/30"
                }`}
              >
                {a.emoji} {a.title}
              </button>
            ))}
          </div>
        )}
      </header>

      {active ? (
        <section aria-label={active.title}>
          {concept && lens !== "sprouts" && (
            <p className="mb-3 text-sm text-ink-soft">
              <span className="font-bold text-ink">Mission:</span> {active.emoji} {active.title} — play until you can explain{" "}
              <em>why</em>. Stuck? Tap Nova.
            </p>
          )}
          <NovaContext value={report}>
            <div key={`${active.id}:${lens}`}>{active.render({ lens, region })}</div>
          </NovaContext>
          <NovaChat conceptId={active.conceptId} tier={lens} getContext={() => stateRef.current} />
        </section>
      ) : (
        <p className="card p-6">No activities for this lens yet.</p>
      )}
    </div>
  );
}
