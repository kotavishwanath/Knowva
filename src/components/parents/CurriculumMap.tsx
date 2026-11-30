"use client";

import { useState } from "react";
import { REGIONS, REGION_INFO, type Region } from "@/lib/regions";
import { TIERS, type AgeTier } from "@/lib/tiers";

export interface ConceptStatus {
  level: "discovered" | "taught" | "locked";
  nextReviewInDays: number;
}

interface MapConcept {
  id: string;
  title: string;
  world: string;
  worldEmoji: string;
  bigIdea: string;
  formula: string | null;
  tiers: AgeTier[];
  standards: Readonly<Record<Region, readonly string[]>>;
}

const BADGE: Record<ConceptStatus["level"], { label: string; cls: string }> = {
  discovered: { label: "💡 Discovered", cls: "bg-sun/30" },
  taught: { label: "🎓 Taught to Bloop", cls: "bg-grape/15 text-grape-ink" },
  locked: { label: "🔒 Locked in for life", cls: "bg-leaf/20 text-leaf-ink" },
};

export function CurriculumMap({ concepts, status, initialRegion }: { concepts: MapConcept[]; status: Record<string, ConceptStatus>; initialRegion: Region }) {
  const [region, setRegion] = useState<Region>(initialRegion);

  return (
    <div className="space-y-4">
      <div role="tablist" aria-label="Curriculum region" className="flex flex-wrap gap-2">
        {REGIONS.map((r) => (
          <button key={r} role="tab" type="button" aria-selected={region === r} onClick={() => setRegion(r)} className={`rounded-full px-4 py-2 text-sm font-bold ${region === r ? "bg-ink text-white" : "bg-paper ring-2 ring-ink/10"}`}>
            {REGION_INFO[r].flag} {REGION_INFO[r].frameworks}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-3xl border-2 border-ink/10 bg-paper">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-cream">
            <tr className="label">
              <th className="px-4 py-3">Concept</th>
              <th className="px-4 py-3">Ages</th>
              <th className="px-4 py-3">{REGION_INFO[region].name} standards</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {concepts.map((c) => {
              const s = status[c.id];
              return (
                <tr key={c.id} className="border-t-2 border-ink/5 align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold">{c.worldEmoji} {c.title}</p>
                    <p className="text-xs text-ink-soft">{c.bigIdea}</p>
                    {s && c.formula && <p className="mt-1 font-mono text-xs text-grape-ink">{c.formula}</p>}
                  </td>
                  <td className="px-4 py-3 text-xs">{c.tiers.map((t) => `${TIERS[t].emoji} ${TIERS[t].ages[0]}–${TIERS[t].ages[1]}`).join(" · ")}</td>
                  <td className="px-4 py-3">
                    <ul className="space-y-1 text-xs">
                      {c.standards[region].map((st) => <li key={st}>• {st}</li>)}
                    </ul>
                  </td>
                  <td className="px-4 py-3">
                    {s ? (
                      <>
                        <span className={`chip ${BADGE[s.level].cls}`}>{BADGE[s.level].label}</span>
                        {s.level !== "locked" && <p className="mt-1 text-xs text-ink-soft">Next review in {s.nextReviewInDays} day{s.nextReviewInDays === 1 ? "" : "s"}</p>}
                      </>
                    ) : (
                      <span className="text-xs text-ink-soft">Not yet</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
