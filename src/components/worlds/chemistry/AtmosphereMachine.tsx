"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Options, Panel, useGoal } from "@/components/play/kit";

const GASES = [
  { k: "N2", name: "Nitrogen", c: "#3a8dff" },
  { k: "O2", name: "Oxygen", c: "#22c55e" },
  { k: "CO2", name: "Carbon dioxide", c: "#64748b" },
  { k: "H2O", name: "Water vapour", c: "#93c5fd" },
  { k: "other", name: "Other gases", c: "#f59e0b" },
] as const;
type Mix = Record<(typeof GASES)[number]["k"], number>;
// Rough, illustrative compositions (%) through Earth's history.
const ERAS: { when: string; scene: string; story: string; mix: Mix }[] = [
  { when: "4.6 billion years ago", scene: "🌋🌋🌋", story: "Volcanoes puff out carbon dioxide and steam. No oxygen at all — you couldn't breathe!", mix: { N2: 5, O2: 0, CO2: 70, H2O: 20, other: 5 } },
  { when: "4 billion years ago", scene: "🌧️🌊🌊", story: "Earth cools, the steam rains down into oceans, and lots of CO₂ dissolves into the water.", mix: { N2: 40, O2: 0, CO2: 50, H2O: 5, other: 5 } },
  { when: "2.7 billion years ago", scene: "🌊🦠🦠", story: "Tiny algae start photosynthesising: they take in CO₂ and give out the first oxygen.", mix: { N2: 60, O2: 2, CO2: 30, H2O: 2, other: 6 } },
  { when: "500 million years ago", scene: "🌳🌿🦕", story: "Plants spread over the land. CO₂ gets locked away in rocks, shells and fossil fuels; oxygen keeps rising.", mix: { N2: 75, O2: 15, CO2: 5, H2O: 2, other: 3 } },
  { when: "Today", scene: "🏙️🌳🚗", story: "About 78% nitrogen, 21% oxygen, 1% argon and just 0.04% CO₂ — but burning fossil fuels is pushing CO₂ back up.", mix: { N2: 78, O2: 21, CO2: 0.04, H2O: 0.5, other: 0.46 } },
];
const QUIZ = [
  { q: "Which gas makes up most of the air today?", options: ["Nitrogen", "Oxygen", "Carbon dioxide"], why: "About 78% of the air is nitrogen." },
  { q: "Where did most of the oxygen come from?", options: ["Algae and plants (photosynthesis)", "Volcanoes", "The oceans boiling"], why: "Photosynthesis takes in CO₂ and releases O₂." },
  { q: "What happened to most of the early carbon dioxide?", options: ["It dissolved in oceans and got locked in rocks", "It floated into space"], why: "Oceans absorbed it; shells, limestone and fossil fuels stored it." },
  { q: "Why does extra CO₂ warm the planet?", options: ["It traps heat leaving Earth, like a blanket", "It makes the Sun brighter"], why: "Greenhouse gases absorb infrared radiation from the warm ground and send some back down." },
] as const;

/** Explorers → Masters: travel through Earth's history watching the air change, then turn the CO₂ dial. */
export function AtmosphereMachine({ lens }: { lens: AgeTier }) {
  const [era, setEra] = useState(0);
  const [co2, setCo2] = useState(280);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = useGoal("earth-atmosphere", 3);
  const report = useReportState();
  const e = ERAS[era];
  const warming = 3 * Math.log2(co2 / 280);
  const quiz = QUIZ[round % QUIZ.length];
  const shift = round % quiz.options.length;
  const opts = [...quiz.options.slice(shift), ...quiz.options.slice(0, shift)];
  const ans = opts.indexOf(quiz.options[0]);

  useEffect(() => {
    report(`Atmosphere time machine (${lens}): ${e.when} — ${GASES.map((g) => `${g.name} ${e.mix[g.k]}%`).join(", ")}. CO₂ dial ${co2} ppm → about +${warming.toFixed(1)} °C long-term warming.`);
  }, [lens, e, co2, warming, report]);

  return (
    <LabGrid>
      <Panel title="⏳ Atmosphere time machine" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <div className="rounded-3xl bg-linear-to-b from-sky/30 to-cream p-4 text-center">
          <p className="text-5xl tracking-widest" aria-hidden>{e.scene}</p>
          <p className="mt-2 font-display text-xl font-bold">{e.when}</p>
          <p className="mt-1 text-sm">{e.story}</p>
        </div>
        <input type="range" min={0} max={ERAS.length - 1} value={era} onChange={(ev) => setEra(Number(ev.target.value))} className="w-full" aria-label="Travel through time" />
        <div className="flex h-8 overflow-hidden rounded-full ring-2 ring-ink/10" role="img" aria-label={GASES.map((g) => `${g.name} ${e.mix[g.k]}%`).join(", ")}>
          {GASES.map((g) => (
            <div key={g.k} className="transition-all duration-700" style={{ width: `${e.mix[g.k]}%`, background: g.c }} />
          ))}
        </div>
        <ul className="grid grid-cols-2 gap-1 text-xs sm:grid-cols-3">
          {GASES.map((g) => (
            <li key={g.k} className="flex items-center gap-1.5">
              <span className="size-3 shrink-0 rounded-full" style={{ background: g.c }} />
              {g.name}: <strong>{e.mix[g.k]}%</strong>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="🌡️ The CO₂ dial">
        <div className="flex items-center gap-4 rounded-3xl bg-cream p-4">
          <span className={`text-6xl transition ${warming > 2 ? "saturate-150" : ""}`} aria-hidden>{warming > 3 ? "🥵" : warming > 1.5 ? "🌍" : "🌏"}</span>
          <div className="min-w-0">
            <p className="font-mono text-2xl font-bold">{co2} ppm CO₂</p>
            <p className="text-sm">{lens === "explorers" ? (co2 > 400 ? "A thicker heat blanket — the planet warms up." : "A thinner blanket — cooler.") : `Long-run warming ≈ +${warming.toFixed(1)} °C vs pre-industrial (≈ 3 °C per doubling).`}</p>
          </div>
        </div>
        <input type="range" min={280} max={840} step={10} value={co2} onChange={(ev) => setCo2(Number(ev.target.value))} className="w-full" aria-label="Carbon dioxide level" />
        <p className="text-xs text-ink-soft">1800: 280 ppm · today: about 420 ppm.</p>
        <p className="font-display text-lg font-semibold">{quiz.q}</p>
        <Options options={opts} answer={ans} picked={picked} onPick={(i) => { setPicked(i); goal.hit(i === ans); }} cols="grid-cols-1" />
        {picked !== null && (
          <Feedback ok={picked === ans}>
            {picked === ans ? "✅ " : "💡 "}
            {quiz.why}
            <button type="button" onClick={() => { setRound((n) => n + 1); setPicked(null); }} className="btn btn-sun mt-3 w-full">Next →</button>
          </Feedback>
        )}
      </Panel>
    </LabGrid>
  );
}
