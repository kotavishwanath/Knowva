"use client";

import { createContext, use, useCallback, useRef, useState, type ReactNode } from "react";
import { AGE_TIERS, TIERS, type AgeTier } from "@/lib/tiers";
import { WORLD_INFO, getConcept, type World } from "@/lib/curriculum";
import type { Region } from "@/lib/regions";
import { centerInRow } from "@/lib/scroll";
import { NovaChat } from "./NovaChat";
import { WordSpark } from "./WordSpark";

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

type WorldShellProps = {
  world: World;
  tier: AgeTier;
  region: Region;
  activities: Activity[];
};

/** Changing the default lens in the profile menu re-opens the world in that lens. */
export function WorldShell(props: WorldShellProps) {
  return <WorldShellInner key={props.tier} {...props} />;
}

function WorldShellInner({ world, tier, region, activities }: WorldShellProps) {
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
    <div data-tier={lens} className="space-y-4 sm:space-y-6">
      <header className={`overflow-hidden rounded-3xl bg-linear-to-br ${info.gradient} p-4 text-white shadow-[0_6px_0_0_rgb(31_22_64/0.2)] sm:p-6`}>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-white/80 sm:text-sm">{info.emoji} World</p>
            <h1 className="font-display text-2xl font-bold sm:text-4xl">{info.name}</h1>
            <p className="text-sm text-white/90 sm:text-base">{info.tagline}</p>
          </div>
          <div role="tablist" aria-label="Age lens" className="grid w-full grid-cols-4 gap-1 rounded-2xl bg-white/15 p-1 sm:flex sm:w-auto sm:flex-wrap">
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
                className={`relative flex flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1.5 text-[11px] font-bold leading-tight transition sm:flex-row sm:gap-1 sm:px-3 sm:text-sm ${
                  lens === t ? "bg-white text-ink" : "text-white hover:bg-white/20"
                }`}
              >
                <span aria-hidden className="text-lg leading-none sm:text-sm">{TIERS[t].emoji}</span>
                <span>{TIERS[t].name}</span>
                {t === tier && (
                  <>
                    <span className="ml-1 hidden text-[10px] opacity-70 sm:inline">(you)</span>
                    <span className="sr-only sm:hidden">(you)</span>
                    <span aria-hidden className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-sun sm:hidden" />
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
        {available.length > 1 && (
          <div className="kv-swipe -mx-4 mt-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:mt-5 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {available.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={(e) => {
                  setActivityId(a.id);
                  centerInRow(e.currentTarget);
                }}
                aria-pressed={active?.id === a.id}
                className={`shrink-0 snap-start whitespace-nowrap rounded-full px-4 py-2 font-display font-semibold transition ${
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
          <WordSpark key={active.conceptId} conceptId={active.conceptId} world={world} sprouts={lens === "sprouts"} className="mt-4 sm:mt-6" />
          <NovaChat conceptId={active.conceptId} tier={lens} getContext={() => stateRef.current} />
        </section>
      ) : (
        <p className="card p-6">No activities for this lens yet.</p>
      )}
    </div>
  );
}
