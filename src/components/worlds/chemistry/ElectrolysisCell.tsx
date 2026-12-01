"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";
import { Feedback, GoalChip, LabGrid, Panel, useGoal } from "@/components/play/kit";

const CELLS = [
  { id: "pbbr2", name: "Molten lead bromide", formula: "PbBr₂ (l)", pos: "Pb²⁺", neg: "Br⁻", cathode: "Lead", anode: "Bromine", cGas: false, aGas: true, cColor: "#94a3b8", aColor: "#b45309", half: ["Pb²⁺ + 2e⁻ → Pb", "2Br⁻ → Br₂ + 2e⁻"], note: "Molten, so the ions are free to move: lead forms at the cathode, brown bromine at the anode." },
  { id: "brine", name: "Brine (salty water)", formula: "NaCl (aq)", pos: "Na⁺ H⁺", neg: "Cl⁻ OH⁻", cathode: "Hydrogen", anode: "Chlorine", cGas: true, aGas: true, cColor: "#e2e8f0", aColor: "#bef264", half: ["2H⁺ + 2e⁻ → H₂", "2Cl⁻ → Cl₂ + 2e⁻"], note: "Sodium is MORE reactive than hydrogen, so hydrogen bubbles off instead of sodium. Chloride gives chlorine." },
  { id: "cuso4", name: "Copper sulfate solution", formula: "CuSO₄ (aq)", pos: "Cu²⁺ H⁺", neg: "SO₄²⁻ OH⁻", cathode: "Copper", anode: "Oxygen", cGas: false, aGas: true, cColor: "#c2410c", aColor: "#e2e8f0", half: ["Cu²⁺ + 2e⁻ → Cu", "4OH⁻ → O₂ + 2H₂O + 4e⁻"], note: "Copper is LESS reactive than hydrogen, so it coats the cathode. No halide ions, so oxygen forms at the anode." },
  { id: "water", name: "Acidified water", formula: "H₂SO₄ (aq)", pos: "H⁺", neg: "SO₄²⁻ OH⁻", cathode: "Hydrogen", anode: "Oxygen", cGas: true, aGas: true, cColor: "#e2e8f0", aColor: "#e2e8f0", half: ["2H⁺ + 2e⁻ → H₂", "4OH⁻ → O₂ + 2H₂O + 4e⁻"], note: "Twice as much hydrogen as oxygen bubbles off — H₂O split into its elements!" },
  { id: "al2o3", name: "Molten aluminium oxide", formula: "Al₂O₃ (l)", pos: "Al³⁺", neg: "O²⁻", cathode: "Aluminium", anode: "Oxygen", cGas: false, aGas: true, cColor: "#cbd5e1", aColor: "#e2e8f0", half: ["Al³⁺ + 3e⁻ → Al", "2O²⁻ → O₂ + 4e⁻"], note: "How aluminium is really made. The oxygen burns the carbon anodes away, so they're replaced regularly." },
] as const;
const CATHODE = ["Hydrogen", "Lead", "Copper", "Aluminium", "Sodium"];
const ANODE = ["Oxygen", "Chlorine", "Bromine", "Hydrogen"];

/** Builders & Masters: predict what appears at each electrode, then switch on the power. */
export function ElectrolysisCell({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const [ci, setCi] = useState(0);
  const [pc, setPc] = useState<string | null>(null);
  const [pa, setPa] = useState<string | null>(null);
  const [on, setOn] = useState(false);
  const goal = useGoal("electrolysis", 3);
  const report = useReportState();
  const cell = CELLS[ci];
  const right = on && pc === cell.cathode && pa === cell.anode;

  useEffect(() => {
    report(`Electrolysis (${lens}): ${cell.name}. Predicted cathode ${pc ?? "?"}, anode ${pa ?? "?"}. Power ${on ? "on" : "off"}.`);
  }, [lens, cell.name, pc, pa, on, report]);

  function choose(i: number) {
    setCi(i);
    setPc(null);
    setPa(null);
    setOn(false);
  }

  function switchOn() {
    setOn(true);
    buzz([20, 20, 40]);
    goal.hit(pc === cell.cathode && pa === cell.anode);
  }

  const chips = (list: string[], value: string | null, set: (v: string) => void) => (
    <div className="flex flex-wrap gap-1.5">
      {list.map((x) => (
        <button key={x} type="button" disabled={on} onClick={() => set(x)} aria-pressed={value === x} className={`rounded-full px-3 py-1.5 text-sm font-bold ${value === x ? "bg-ink text-white" : "bg-cream"} ${on && x === (list === CATHODE ? cell.cathode : cell.anode) ? "ring-4 ring-leaf" : ""}`}>
          {x}
        </button>
      ))}
    </div>
  );

  return (
    <LabGrid>
      <Panel title="⚡ Electrolysis cell" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <div className="kv-swipe -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {CELLS.map((c, i) => (
            <button key={c.id} type="button" onClick={() => choose(i)} aria-pressed={ci === i} className={`shrink-0 rounded-2xl px-3 py-2 text-left text-sm font-bold ${ci === i ? "bg-ink text-white" : "bg-cream"}`}>
              {c.name}
              <span className="block font-mono text-xs font-normal opacity-80">{c.formula}</span>
            </button>
          ))}
        </div>
        <svg viewBox="0 0 320 220" className="h-auto w-full rounded-2xl bg-cream" role="img" aria-label={`${cell.name}. ${on ? `${cell.cathode} at the cathode, ${cell.anode} at the anode` : "Power off"}`}>
          <path d="M60 60 V200 H260 V60" fill="none" stroke="#1f164055" strokeWidth={4} />
          <rect x={64} y={100} width={192} height={98} fill={cell.id === "cuso4" ? "#60a5fa55" : cell.id === "pbbr2" || cell.id === "al2o3" ? "#fb923c44" : "#bfdbfe66"} />
          <rect x={100} y={40} width={14} height={140} rx={3} fill={on && !cell.cGas ? cell.cColor : "#475569"} />
          <rect x={206} y={40} width={14} height={140} rx={3} fill="#475569" />
          <text x={107} y={32} fontSize={14} fontWeight={800} textAnchor="middle" fill="#3a8dff">− cathode</text>
          <text x={213} y={32} fontSize={14} fontWeight={800} textAnchor="middle" fill="#ef4444">+ anode</text>
          <path d="M107 40 V14 H213 V40" fill="none" stroke="#1f1640" strokeWidth={2} />
          <text x={160} y={12} fontSize={14} textAnchor="middle">{on ? "🔋⚡" : "🔋"}</text>
          {[0, 1, 2].map((k) => (
            <g key={k}>
              <text x={on ? 124 + k * 6 : 140 + k * 14} y={130 + k * 22} fontSize={11} fontWeight={700} fill="#3a8dff" style={{ transition: "all 1.2s ease" }}>{cell.pos.split(" ")[0]}</text>
              <text x={on ? 172 + k * 6 : 150 + k * 14} y={145 + k * 18} fontSize={11} fontWeight={700} fill="#ef4444" style={{ transition: "all 1.2s ease" }}>{cell.neg.split(" ")[0]}</text>
            </g>
          ))}
          {on && cell.cGas && [0, 1, 2, 3].map((k) => <circle key={k} cx={98 + (k % 2) * 18} cy={170 - k * 18} r={4} fill="#fff" stroke="#94a3b8" className="animate-rise" style={{ animationDelay: `${k * 0.3}s` }} />)}
          {on && cell.aGas && [0, 1, 2].map((k) => <circle key={k} cx={204 + (k % 2) * 18} cy={170 - k * 22} r={4} fill={cell.aColor} stroke="#94a3b8" className="animate-rise" style={{ animationDelay: `${k * 0.4}s` }} />)}
        </svg>
        <p className="text-xs text-ink-soft">Ions: positive {cell.pos} · negative {cell.neg}</p>
      </Panel>
      <Panel title="🔮 Predict, then switch on">
        <p className="label">At the cathode (−) we get…</p>
        {chips(CATHODE, pc, setPc)}
        <p className="label">At the anode (+) we get…</p>
        {chips(ANODE, pa, setPa)}
        {!on ? (
          <button type="button" onClick={switchOn} disabled={!pc || !pa} className="btn btn-primary w-full">⚡ Switch on the power</button>
        ) : (
          <Feedback ok={right}>
            {right ? "✅ Both right! " : `💡 Cathode: ${cell.cathode} · Anode: ${cell.anode}. `}
            {cell.note}
            {masters && <span className="mt-2 block font-mono">{cell.half[0]} (reduction)<br />{cell.half[1]} (oxidation)</span>}
            <button type="button" onClick={() => choose((ci + 1) % CELLS.length)} className="btn btn-sun mt-3 w-full">Next electrolyte →</button>
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">
          🧠 <strong>PANIC</strong>: Positive Anode, Negative Is Cathode. Positive metal (or H⁺) ions go to the cathode; in water, the LESS reactive of metal/hydrogen is made. At the anode: a halogen if there&apos;s a halide, otherwise oxygen.
        </p>
      </Panel>
    </LabGrid>
  );
}
