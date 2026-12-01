"use client";

import { useEffect, useState } from "react";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Options, Panel, useGoal } from "@/components/play/kit";

const CHANGES = [
  { text: "Raise the temperature 🔥", shift: 0, apply: { T: 550 }, why: "The forward reaction is exothermic, so extra heat is soaked up by going BACKWARDS (the endothermic way). Less ammonia." },
  { text: "Increase the pressure 🗜️", shift: 1, apply: { P: 250 }, why: "Left side: 1 + 3 = 4 gas molecules. Right side: 2. Squeezing favours the side with FEWER molecules — more ammonia." },
  { text: "Add an iron catalyst ✨", shift: 2, apply: {}, why: "A catalyst speeds up BOTH directions equally — equilibrium arrives sooner, but the position doesn't move." },
  { text: "Lower the temperature ❄️", shift: 1, apply: { T: 350 }, why: "Cooling favours the exothermic forward reaction — more ammonia (but it gets very slow, so industry compromises at ~450 °C)." },
  { text: "Remove ammonia as it forms 🧊", shift: 1, apply: { boost: 1 }, why: "Taking product away makes the system make more of it to replace what's lost — shifts right." },
  { text: "Decrease the pressure 🎈", shift: 0, apply: { P: 50 }, why: "Lower pressure favours the side with MORE gas molecules — shifts left." },
  { text: "Pump in more nitrogen ➕", shift: 1, apply: { boost: 1 }, why: "Adding reactant pushes the system to use it up — shifts right, making more ammonia." },
] as const;
const SHIFTS = ["⬅️ Shifts left", "➡️ Shifts right", "↔️ No shift"];

function yieldAt(T: number, P: number, boost: number) {
  return Math.round(Math.min(75, Math.max(3, 60 * (P / 250) ** 0.6 * Math.exp(-(T - 350) / 120) + boost * 6)));
}

/** Masters: Le Chatelier on the Haber process — predict the shift, then watch the seesaw tip. */
export function EquilibriumSeesaw() {
  const [T, setT] = useState(450);
  const [P, setP] = useState(200);
  const [boost, setBoost] = useState(0);
  const [ci, setCi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = useGoal("equilibrium", 3);
  const report = useReportState();
  const change = CHANGES[ci % CHANGES.length];
  const y = yieldAt(T, P, boost);
  const tilt = (y - 30) * 0.5;

  useEffect(() => {
    report(`Equilibrium seesaw: N₂ + 3H₂ ⇌ 2NH₃ (forward exothermic). ${T} °C, ${P} atm, ammonia yield ${y}%. Next change: ${change.text}. Child predicted: ${picked === null ? "nothing yet" : SHIFTS[picked]}.`);
  }, [T, P, y, change.text, picked, report]);

  function predict(i: number) {
    setPicked(i);
    goal.hit(i === change.shift);
    const a = change.apply as { T?: number; P?: number; boost?: number };
    if (a.T) setT(a.T);
    if (a.P) setP(a.P);
    if (a.boost) setBoost((b) => Math.min(3, b + a.boost!));
  }

  function next() {
    setCi((n) => n + 1);
    setPicked(null);
  }

  return (
    <LabGrid>
      <Panel title="⚖️ The Haber seesaw" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <p className="text-center font-mono text-lg font-bold">N₂ + 3H₂ ⇌ 2NH₃ <span className="text-sm font-normal">ΔH = −92 kJ/mol</span></p>
        <svg viewBox="0 0 320 170" className="h-auto w-full rounded-2xl bg-cream" role="img" aria-label={`Ammonia yield ${y} percent`}>
          <polygon points="160,150 145,170 175,170" fill="#1f1640" />
          <g style={{ transform: `rotate(${tilt}deg)`, transformOrigin: "160px 150px", transition: "transform 1s cubic-bezier(.34,1.56,.64,1)" }}>
            <rect x={20} y={144} width={280} height={8} rx={4} fill="#8b5cf6" />
            {Array.from({ length: Math.round((100 - y) / 12) }, (_, i) => (
              <text key={`l${i}`} x={34 + (i % 4) * 26} y={136 - Math.floor(i / 4) * 24} fontSize={16}>{i % 4 === 0 ? "🔵" : "⚪"}</text>
            ))}
            {Array.from({ length: Math.max(1, Math.round(y / 8)) }, (_, i) => (
              <text key={`r${i}`} x={196 + (i % 4) * 26} y={136 - Math.floor(i / 4) * 24} fontSize={16}>🟣</text>
            ))}
          </g>
          <text x={60} y={18} fontSize={11} fontWeight={700}>N₂ (🔵) + H₂ (⚪)</text>
          <text x={220} y={18} fontSize={11} fontWeight={700}>NH₃ (🟣)</text>
        </svg>
        <div className="grid grid-cols-3 gap-2 text-center text-sm">
          <p className="rounded-2xl bg-paper p-2"><span className="label block">Temp</span><strong>{T} °C</strong></p>
          <p className="rounded-2xl bg-paper p-2"><span className="label block">Pressure</span><strong>{P} atm</strong></p>
          <p className="rounded-2xl bg-leaf/15 p-2"><span className="label block">NH₃ yield</span><strong>{y}%</strong></p>
        </div>
      </Panel>
      <Panel title="🔮 Predict the shift">
        <p className="font-display text-xl font-semibold">{change.text}</p>
        <Options options={SHIFTS} answer={change.shift} picked={picked} onPick={predict} cols="grid-cols-1" />
        {picked !== null && (
          <Feedback ok={picked === change.shift}>
            {picked === change.shift ? "✅ " : "💡 "}
            {change.why}
            <button type="button" onClick={next} className="btn btn-sun mt-3 w-full">Next change →</button>
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">🧠 Le Chatelier: a system at equilibrium is a grumpy cat — whatever you do to it, it shifts to undo the change.</p>
      </Panel>
    </LabGrid>
  );
}
