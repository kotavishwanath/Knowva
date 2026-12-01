"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Options, Panel, useGoal } from "@/components/play/kit";

const SERIES = [
  { s: "K", name: "Potassium" },
  { s: "Na", name: "Sodium" },
  { s: "Ca", name: "Calcium" },
  { s: "Mg", name: "Magnesium" },
  { s: "Al", name: "Aluminium" },
  { s: "C", name: "Carbon", marker: true },
  { s: "Zn", name: "Zinc" },
  { s: "Fe", name: "Iron" },
  { s: "Cu", name: "Copper" },
  { s: "Ag", name: "Silver" },
  { s: "Au", name: "Gold" },
] as const;
const METHODS = ["⚡ Electrolysis", "🔥 Heat with carbon", "⛏️ Dig it up — found native"];
const ORES = [
  { e: "🪨", ore: "Bauxite (aluminium oxide)", metal: "Al", method: 0, why: "Aluminium is MORE reactive than carbon, so carbon can't steal its oxygen — it takes electrolysis (lots of electricity!)." },
  { e: "🟥", ore: "Haematite (iron oxide)", metal: "Fe", method: 1, why: "Iron is below carbon, so in a blast furnace carbon (coke) grabs the oxygen: iron oxide is REDUCED to iron." },
  { e: "✨", ore: "Gold nugget in a stream", metal: "Au", method: 2, why: "Gold is so unreactive it's found as the pure metal — that's why people panned for it." },
  { e: "🟩", ore: "Malachite (copper carbonate)", metal: "Cu", method: 1, why: "Copper is well below carbon — heating with charcoal frees it. Ancient people did this 7000 years ago!" },
  { e: "🧂", ore: "Rock salt (sodium chloride)", metal: "Na", method: 0, why: "Sodium is extremely reactive — only electrolysis of molten salt can pull it out." },
  { e: "⬜", ore: "Zinc blende (zinc sulfide → oxide)", metal: "Zn", method: 1, why: "Zinc sits just below carbon, so smelting with carbon works." },
] as const;
const DISPLACE = [
  { q: "Iron nail dipped in copper sulfate solution. What happens?", options: ["Copper coats the nail — iron displaces copper", "Nothing — copper is more reactive"], answer: 0, why: "Iron is more reactive than copper, so it pushes copper out of the compound." },
  { q: "Copper wire in magnesium sulfate solution. What happens?", options: ["No reaction", "Magnesium coats the wire"], answer: 0, why: "Copper is LESS reactive than magnesium, so it can't displace it." },
  { q: "Zinc in silver nitrate solution. What happens?", options: ["Silver crystals grow — zinc displaces silver", "No reaction"], answer: 0, why: "Zinc is higher in the series than silver." },
] as const;

/** Builders & Masters: the reactivity series decides how each metal is won from its ore — plus displacement. */
export function MetalMine({ lens }: { lens: AgeTier }) {
  const [oi, setOi] = useState(0);
  const [method, setMethod] = useState<number | null>(null);
  const [di, setDi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = useGoal("metals-extraction", 4);
  const report = useReportState();
  const ore = ORES[oi % ORES.length];
  const d = DISPLACE[di % DISPLACE.length];
  const dOptions = di % 2 ? [...d.options].reverse() : [...d.options];
  const dAnswer = dOptions.indexOf(d.options[d.answer]);

  useEffect(() => {
    report(`Metal mine (${lens}): ore ${ore.ore}; chosen method ${method === null ? "none" : METHODS[method]}. Displacement question: ${d.q}`);
  }, [lens, ore.ore, method, d.q, report]);

  return (
    <LabGrid>
      <Panel title="⛏️ Metal mine" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <div className="flex items-stretch gap-3">
          <ol className="flex w-28 shrink-0 flex-col gap-0.5" aria-label="Reactivity series, most reactive first">
            <li className="label">most reactive ↑</li>
            {SERIES.map((m) => (
              <li
                key={m.s}
                className={`rounded-lg px-2 py-0.5 text-xs font-bold ${"marker" in m ? "border-2 border-dashed border-ink/40 bg-paper" : m.s === ore.metal ? "bg-sun" : "bg-cream"}`}
              >
                {m.s} <span className="font-normal">{m.name}</span>
              </li>
            ))}
            <li className="label">least reactive ↓</li>
          </ol>
          <div className="min-w-0 flex-1 space-y-3">
            <div className="rounded-3xl bg-cream p-4 text-center">
              <span className="text-6xl" aria-hidden>{ore.e}</span>
              <p className="mt-1 font-display text-lg font-semibold">{ore.ore}</p>
            </div>
            <p className="text-sm font-semibold">How do we get the metal out?</p>
            <Options options={METHODS} answer={ore.method} picked={method} onPick={(i) => { setMethod(i); goal.hit(i === ore.method); }} cols="grid-cols-1" />
          </div>
        </div>
        {method !== null && (
          <Feedback ok={method === ore.method}>
            {method === ore.method ? "✅ " : "💡 "}
            {ore.why}
            <button type="button" onClick={() => { setOi((n) => n + 1); setMethod(null); }} className="btn btn-sun mt-3 w-full">Next ore →</button>
          </Feedback>
        )}
      </Panel>
      <Panel title="🧪 Displacement duels">
        <p className="font-display text-lg font-semibold">{d.q}</p>
        <Options options={dOptions} answer={dAnswer} picked={picked} onPick={(i) => { setPicked(i); goal.hit(i === dAnswer); }} cols="grid-cols-1" />
        {picked !== null && (
          <Feedback ok={picked === dAnswer}>
            {picked === dAnswer ? "✅ " : "💡 "}
            {d.why}
            <button type="button" onClick={() => { setDi((n) => n + 1); setPicked(null); }} className="btn btn-sun mt-3 w-full">Next duel →</button>
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">
          🧠 <strong>P</strong>lease <strong>S</strong>top <strong>C</strong>alling <strong>M</strong>e <strong>A</strong> <strong>C</strong>areless <strong>Z</strong>ebra, <strong>I</strong>nstead <strong>C</strong>all <strong>S</strong>ome <strong>G</strong>iraffe — K, Na, Ca, Mg, Al, (C), Zn, Fe, Cu, Ag, Au. A more reactive metal always wins the oxygen (or the duel).
        </p>
      </Panel>
    </LabGrid>
  );
}
