"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Options, Panel, Stepper, useGoal } from "@/components/play/kit";

const SHOES = [
  { id: "heel", e: "👠", name: "High heels", area: 0.0004 },
  { id: "trainer", e: "👟", name: "Trainers", area: 0.03 },
  { id: "snowshoe", e: "🎿", name: "Snowshoes", area: 0.25 },
] as const;
const g = 9.8;
const kpa = (pa: number) => (pa >= 10000 ? `${Math.round(pa / 1000).toLocaleString()} kPa` : `${(pa / 1000).toFixed(1)} kPa`);

function rotate<T>(arr: readonly T[], answer: T, round: number) {
  const shift = round % arr.length;
  const options = [...arr.slice(shift), ...arr.slice(0, shift)];
  return { options, answer: options.indexOf(answer) };
}

/** Explorers & Builders: why heels sink and snowshoes don't (p = F ÷ A). Masters: water pressure with depth (p = ρgh). */
export function PressureLab({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const [shoe, setShoe] = useState<(typeof SHOES)[number]["id"]>("trainer");
  const [weight, setWeight] = useState(600);
  const [depth, setDepth] = useState(10);
  const [sea, setSea] = useState(true);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = useGoal("pressure", 3);
  const report = useReportState();
  const s = SHOES.find((x) => x.id === shoe)!;
  const pressure = weight / s.area;
  const sink = Math.min(80, Math.log10(pressure / 800 + 1) * 34);
  const rho = sea ? 1030 : 1000;
  const water = rho * g * depth;

  const q = (() => {
    if (masters) {
      const h = [5, 20, 40][round % 3];
      const right = Math.round((1030 * g * h) / 1000);
      return { text: `Water pressure from the sea alone at ${h} m deep (ρ = 1030 kg/m³, g = 9.8)?`, ...rotate([`${right} kPa`, `${Math.round(right / 10)} kPa`, `${right * 10} kPa`], `${right} kPa`, round), why: `p = ρgh = 1030 × 9.8 × ${h} ≈ ${(1030 * g * h).toLocaleString()} Pa = ${right} kPa. Double the depth → double the pressure.` };
    }
    if (lens === "explorers" || round % 2 === 0) return { text: "Which footwear stops you sinking into snow?", ...rotate(SHOES.map((x) => `${x.e} ${x.name}`), "🎿 Snowshoes", round), why: "Snowshoes spread your weight over a huge area, so the pressure is tiny." };
    const w = [500, 600, 800][round % 3];
    const right = Math.round(w / 0.04);
    return { text: `${w} N standing on 0.04 m² of shoe. Pressure?`, ...rotate([`${right.toLocaleString()} Pa`, `${Math.round(w * 0.04)} Pa`, `${(right * 10).toLocaleString()} Pa`], `${right.toLocaleString()} Pa`, round), why: `p = F ÷ A = ${w} ÷ 0.04 = ${right.toLocaleString()} Pa.` };
  })();

  useEffect(() => {
    report(masters ? `Pressure lab (masters): diver at ${depth} m in ${sea ? "sea" : "fresh"} water → ${kpa(water)} from water.` : `Pressure lab: ${weight} N on ${s.name} (${s.area} m²) → ${kpa(pressure)}. Question: ${q.text}`);
  }, [masters, depth, sea, water, weight, s.name, s.area, pressure, q.text, report]);

  function pick(i: number) {
    setPicked(i);
    goal.hit(i === q.answer);
  }

  return (
    <LabGrid>
      {masters ? (
        <Panel title="🤿 Dive!" right={<GoalChip score={goal.score} goal={goal.goal} />}>
          <div className="relative h-72 overflow-hidden rounded-3xl" style={{ background: "linear-gradient(#93c5fd, #1e3a8a)" }}>
            {[10, 20, 30, 40, 50].map((d) => (
              <span key={d} className="absolute left-2 text-xs font-bold text-white/80" style={{ top: `${(d / 60) * 100}%` }}>— {d} m</span>
            ))}
            <span className="absolute left-1/2 -translate-x-1/2 text-5xl transition-all duration-700" style={{ top: `calc(${(depth / 60) * 100}% - 1.5rem)` }} aria-hidden>🤿</span>
            <span className="absolute bottom-2 right-2 chip bg-paper/90 font-mono">{kpa(water)} + 101 kPa air</span>
          </div>
          <label className="block">
            <span className="label">Depth: {depth} m</span>
            <input type="range" min={0} max={60} value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="w-full" />
          </label>
          <button type="button" onClick={() => setSea((v) => !v)} className="btn btn-ghost py-2 text-base">{sea ? "🌊 Sea water (1030 kg/m³)" : "🏞️ Lake water (1000 kg/m³)"}</button>
          <p className="font-mono text-sm">p = ρgh = {rho} × 9.8 × {depth} = {Math.round(water).toLocaleString()} Pa</p>
        </Panel>
      ) : (
        <Panel title="❄️ Snow walk" right={<GoalChip score={goal.score} goal={goal.goal} />}>
          <div className="relative h-56 overflow-hidden rounded-3xl bg-sky/20">
            <div className="absolute inset-x-0 bottom-0 h-24 bg-white shadow-[inset_0_6px_12px_rgb(31_22_64/0.08)]" />
            <div className="absolute left-1/2 flex -translate-x-1/2 flex-col items-center transition-all duration-700" style={{ bottom: `${96 - sink}px` }}>
              <span className="text-6xl" aria-hidden>🧍</span>
              <span className="-mt-2 text-3xl" aria-hidden>{s.e}</span>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {SHOES.map((x) => (
              <button key={x.id} type="button" onClick={() => setShoe(x.id)} aria-pressed={shoe === x.id} className={`rounded-2xl p-2 text-center font-semibold ${shoe === x.id ? "bg-ink text-white" : "bg-cream"}`}>
                <span className="block text-3xl" aria-hidden>{x.e}</span>
                <span className="text-xs">{x.name}</span>
              </button>
            ))}
          </div>
          <Stepper label="Your weight (force)" value={weight} min={300} max={900} step={100} onChange={setWeight} format={(v) => `${v} N`} />
          <p className="rounded-2xl bg-cream p-3 text-center font-mono">
            {weight} N ÷ {s.area} m² = <strong>{kpa(pressure)}</strong>
          </p>
        </Panel>
      )}
      <Panel title="🔎 Think it through">
        <p className="font-display text-lg font-semibold">{q.text}</p>
        <Options options={q.options} answer={q.answer} picked={picked} onPick={pick} cols="grid-cols-1" />
        {picked !== null && (
          <Feedback ok={picked === q.answer}>
            {picked === q.answer ? "✅ " : "💡 "}
            {q.why}
            <button type="button" onClick={() => { setRound((n) => n + 1); setPicked(null); }} className="btn btn-sun mt-3 w-full">Next →</button>
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">
          🧠 {masters ? "Every 10 m of water adds about one extra atmosphere of pressure — that's why submarines are built like eggs." : "Pressure = force ÷ area. Same push, smaller area → much bigger pressure (that's why knives are sharp and drawing pins pointy)."}
        </p>
      </Panel>
    </LabGrid>
  );
}
