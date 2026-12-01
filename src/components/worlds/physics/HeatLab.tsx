"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Options, Panel, Stepper, useGoal } from "@/components/play/kit";

const MATERIALS = [
  { id: "water", e: "💧", name: "Water", c: 4200, color: "#3a8dff" },
  { id: "oil", e: "🫒", name: "Olive oil", c: 2000, color: "#eab308" },
  { id: "aluminium", e: "🥫", name: "Aluminium", c: 900, color: "#94a3b8" },
  { id: "copper", e: "🪙", name: "Copper", c: 385, color: "#c2410c" },
] as const;
type MatId = (typeof MATERIALS)[number]["id"];

// Heating 1 kg of ice from −20 °C with a 2 kW heater: [time s, temperature °C] corners of the curve.
const CURVE: [number, number][] = [
  [0, -20],
  [21, 0],
  [188, 0],
  [398, 100],
  [1528, 100],
];
const PHASES = ["🧊 Ice warming up", "🧊💧 Melting — temperature stuck at 0 °C", "💧 Water warming up", "♨️ Boiling — stuck at 100 °C"];

const QUIZ = {
  builders: [
    { q: "Same energy into 1 kg of water and 1 kg of aluminium. Which gets hotter?", options: ["Aluminium", "Water", "They match"], why: "Aluminium's specific heat capacity (900) is much smaller than water's (4200), so each joule warms it more." },
    { q: "20 kJ into 0.5 kg of water (c = 4200 J/kg°C). Temperature rise?", options: ["≈ 9.5 °C", "≈ 40 °C", "≈ 0.1 °C"], why: "ΔT = E ÷ (m × c) = 20 000 ÷ (0.5 × 4200) ≈ 9.5 °C." },
    { q: "Why are radiators often filled with water?", options: ["It stores lots of energy per degree", "It heats up the fastest"], why: "A big c means water holds a lot of energy and releases it slowly." },
  ],
  masters: [
    { q: "Why is the graph flat while the ice melts?", options: ["Energy breaks bonds instead of raising the temperature", "The heater switches off", "Ice can't get warmer than 0 °C ever"], why: "That energy is latent heat: it changes the state, not the temperature." },
    { q: "Energy to melt 2 kg of ice at 0 °C (L = 334 kJ/kg)?", options: ["668 kJ", "167 kJ", "334 kJ"], why: "E = mL = 2 × 334 = 668 kJ." },
    { q: "Why is the boiling plateau much longer than the melting one?", options: ["Latent heat of vaporisation is about 7× bigger", "Water boils at a lower power"], why: "L(vaporisation) ≈ 2260 kJ/kg vs L(fusion) ≈ 334 kJ/kg — pulling molecules fully apart takes far more energy." },
  ],
} as const;

function tempAt(t: number) {
  for (let i = 1; i < CURVE.length; i++) {
    const [t1, T1] = CURVE[i];
    const [t0, T0] = CURVE[i - 1];
    if (t <= t1) return { T: T0 + ((T1 - T0) * (t - t0)) / (t1 - t0), phase: i - 1 };
  }
  return { T: 100, phase: 3 };
}

/** Builders: specific heat capacity — same energy, different materials. Masters: the heating curve and latent heat. */
export function HeatLab({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const [left, setLeft] = useState<MatId>("water");
  const [right, setRight] = useState<MatId>("aluminium");
  const [mass, setMass] = useState(1);
  const [energy, setEnergy] = useState(40);
  const [time, setTime] = useState(0);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = useGoal("thermal-physics", 3);
  const report = useReportState();
  const A = MATERIALS.find((m) => m.id === left)!;
  const Bm = MATERIALS.find((m) => m.id === right)!;
  const dT = (c: number) => (energy * 1000) / (mass * c);
  const now = tempAt(time);
  const list = masters ? QUIZ.masters : QUIZ.builders;
  const quiz = list[round % list.length];
  const shift = round % quiz.options.length;
  const opts = [...quiz.options.slice(shift), ...quiz.options.slice(0, shift)];
  const ans = opts.indexOf(quiz.options[0]);

  useEffect(() => {
    report(masters ? `Heat lab (masters): heating curve at ${Math.round(time)} s → ${now.T.toFixed(0)} °C, ${PHASES[now.phase]}.` : `Heat lab: ${energy} kJ into ${mass} kg of ${A.name} (+${dT(A.c).toFixed(1)} °C) vs ${Bm.name} (+${dT(Bm.c).toFixed(1)} °C).`);
  });

  const beaker = (m: (typeof MATERIALS)[number], set: (id: MatId) => void) => {
    const rise = dT(m.c);
    const T = 20 + rise;
    return (
      <div className="space-y-2 rounded-2xl bg-cream p-3 text-center">
        <select value={m.id} onChange={(e) => set(e.target.value as MatId)} className="w-full rounded-xl bg-paper px-2 py-2 font-semibold" aria-label="Material">
          {MATERIALS.map((x) => <option key={x.id} value={x.id}>{x.e} {x.name} (c = {x.c})</option>)}
        </select>
        <div className="relative mx-auto h-40 w-8 overflow-hidden rounded-full border-4 border-ink/20 bg-paper">
          <div className="absolute inset-x-0 bottom-0 rounded-full transition-all duration-700" style={{ height: `${Math.min(100, (T / 140) * 100)}%`, background: T > 100 ? "#ef4444" : m.color }} />
        </div>
        <p className="font-mono text-lg font-bold">{Math.min(999, T).toFixed(0)} °C</p>
        <p className="text-xs text-ink-soft">+{rise.toFixed(1)} °C</p>
      </div>
    );
  };

  return (
    <LabGrid>
      {masters ? (
        <Panel title="📈 Heating curve: 1 kg of ice, 2 kW heater" right={<GoalChip score={goal.score} goal={goal.goal} />}>
          <svg viewBox="0 0 320 200" className="h-auto w-full rounded-2xl bg-paper" role="img" aria-label="Temperature against time with flat sections while melting and boiling">
            <line x1={30} y1={10} x2={30} y2={180} stroke="#1f1640" />
            <line x1={30} y1={180} x2={312} y2={180} stroke="#1f1640" />
            {[-20, 0, 50, 100].map((T) => (
              <text key={T} x={26} y={150 - T * 1.3 + 4} fontSize={9} textAnchor="end">{T}°</text>
            ))}
            <path d={CURVE.map(([t, T], i) => `${i ? "L" : "M"}${30 + (t / 1528) * 280} ${150 - T * 1.3}`).join(" ")} fill="none" stroke="#8b5cf6" strokeWidth={3} />
            <circle cx={30 + (time / 1528) * 280} cy={150 - now.T * 1.3} r={6} fill="#ff8a3d" />
            <text x={312} y={196} fontSize={9} textAnchor="end">time (s)</text>
          </svg>
          <label className="block">
            <span className="label">Heating time: {Math.round(time)} s</span>
            <input type="range" min={0} max={1528} value={time} onChange={(e) => setTime(Number(e.target.value))} className="w-full" />
          </label>
          <p className="rounded-2xl bg-cream p-3 text-center font-semibold">{PHASES[now.phase]} · {now.T.toFixed(0)} °C</p>
        </Panel>
      ) : (
        <Panel title="🔥 Same energy, different stuff" right={<GoalChip score={goal.score} goal={goal.goal} />}>
          <div className="grid grid-cols-2 gap-3">
            {beaker(A, setLeft)}
            {beaker(Bm, setRight)}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Stepper label="Energy in" value={energy} min={10} max={100} step={10} onChange={setEnergy} format={(v) => `${v} kJ`} />
            <Stepper label="Mass each" value={mass} min={0.5} max={2} step={0.5} onChange={setMass} format={(v) => `${v} kg`} />
          </div>
          <p className="font-mono text-sm">ΔT = E ÷ (m × c) = {energy * 1000} ÷ ({mass} × {A.c}) = {dT(A.c).toFixed(1)} °C</p>
        </Panel>
      )}
      <Panel title="🔎 Explain it">
        <p className="font-display text-lg font-semibold">{quiz.q}</p>
        <Options options={opts} answer={ans} picked={picked} onPick={(i) => { setPicked(i); goal.hit(i === ans); }} cols="grid-cols-1" />
        {picked !== null && (
          <Feedback ok={picked === ans}>
            {picked === ans ? "✅ " : "💡 "}
            {quiz.why}
            <button type="button" onClick={() => { setRound((n) => n + 1); setPicked(null); }} className="btn btn-sun mt-3 w-full">Next →</button>
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">🧠 {masters ? "E = mL during a change of state — the thermometer pauses while bonds break." : "E = mcΔT. A small c (metals) heats up fast; a big c (water) soaks up lots of energy for each degree."}</p>
      </Panel>
    </LabGrid>
  );
}
