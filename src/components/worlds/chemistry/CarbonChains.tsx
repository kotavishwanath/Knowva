"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Panel, Stepper, useGoal } from "@/components/play/kit";

type Family = "alkane" | "alkene" | "alcohol";
const STEM = ["", "meth", "eth", "prop", "but"];
const SUB = "₀₁₂₃₄₅₆₇₈₉";
const sub = (n: number) => (n === 1 ? "" : String(n).split("").map((d) => SUB[Number(d)]).join(""));
const FAMILY: Record<Family, { end: string; label: string; min: number; note: string }> = {
  alkane: { end: "ane", label: "Alkane (C–C single bonds)", min: 1, note: "Fuels: methane in gas hobs, propane & butane in camping stoves." },
  alkene: { end: "ene", label: "Alkene (one C=C double bond)", min: 2, note: "The double bond is reactive — ethene is turned into polythene plastic." },
  alcohol: { end: "anol", label: "Alcohol (–OH group)", min: 1, note: "Ethanol is in hand gel and fuels; methanol is poisonous." },
};
const TARGETS: { n: number; f: Family }[] = [
  { n: 3, f: "alkane" },
  { n: 2, f: "alcohol" },
  { n: 2, f: "alkene" },
  { n: 4, f: "alkane" },
  { n: 3, f: "alkene" },
  { n: 1, f: "alcohol" },
];

function nameOf(n: number, f: Family) {
  if (f === "alkene") return `${STEM[n]}ene`;
  if (f === "alcohol") return `${STEM[n]}anol`;
  return `${STEM[n]}ane`;
}
function formulaOf(n: number, f: Family) {
  if (f === "alkane") return `C${sub(n)}H${sub(2 * n + 2)}`;
  if (f === "alkene") return `C${sub(n)}H${sub(2 * n)}`;
  return `C${sub(n)}H${sub(2 * n + 1)}OH`;
}

/** Draws the displayed formula: a carbon chain with hydrogens, a C=C for alkenes and –OH for alcohols. */
function Structure({ n, f }: { n: number; f: Family }) {
  const gap = 56;
  const x0 = 160 - ((n - 1) * gap) / 2;
  const atoms: { x: number; y: number; e: string }[] = [];
  const bonds: { x1: number; y1: number; x2: number; y2: number; double?: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * gap;
    atoms.push({ x, y: 80, e: "C" });
    if (i > 0) bonds.push({ x1: x - gap + 12, y1: 80, x2: x - 12, y2: 80, double: f === "alkene" && i === 1 });
    const doubleHere = f === "alkene" && (i === 0 || i === 1);
    const ups = doubleHere ? 1 : 2;
    // above & below hydrogens
    atoms.push({ x, y: 30, e: "H" });
    bonds.push({ x1: x, y1: 42, x2: x, y2: 68 });
    if (ups === 2) {
      const last = f === "alcohol" && i === n - 1;
      atoms.push({ x, y: 130, e: last ? "O" : "H" });
      bonds.push({ x1: x, y1: 92, x2: x, y2: 118 });
      if (last) {
        atoms.push({ x: x + 40, y: 130, e: "H" });
        bonds.push({ x1: x + 12, y1: 130, x2: x + 28, y2: 130 });
      }
    }
  }
  // end hydrogens
  atoms.push({ x: x0 - 44, y: 80, e: "H" });
  bonds.push({ x1: x0 - 32, y1: 80, x2: x0 - 12, y2: 80 });
  const xn = x0 + (n - 1) * gap;
  atoms.push({ x: xn + 44, y: 80, e: "H" });
  bonds.push({ x1: xn + 12, y1: 80, x2: xn + 32, y2: 80 });
  return (
    <svg viewBox="0 0 320 160" className="h-auto w-full rounded-2xl bg-paper" role="img" aria-label={`Displayed formula of ${nameOf(n, f)}`}>
      {bonds.map((b, i) => (
        <g key={i}>
          <line x1={b.x1} y1={b.y1 - (b.double ? 4 : 0)} x2={b.x2} y2={b.y2 - (b.double ? 4 : 0)} stroke="#1f1640" strokeWidth={3} />
          {b.double && <line x1={b.x1} y1={b.y1 + 4} x2={b.x2} y2={b.y2 + 4} stroke="#ef4444" strokeWidth={3} />}
        </g>
      ))}
      {atoms.map((a, i) => (
        <g key={i}>
          <circle cx={a.x} cy={a.y} r={a.e === "C" ? 13 : 11} fill={a.e === "C" ? "#1f2937" : a.e === "O" ? "#ef4444" : "#e5e7eb"} stroke="#1f164033" />
          <text x={a.x} y={a.y + 5} fontSize={13} fontWeight={800} textAnchor="middle" fill={a.e === "H" ? "#1f1640" : "#fff"}>{a.e}</text>
        </g>
      ))}
    </svg>
  );
}

/** Builders & Masters: build alkanes, alkenes and alcohols — chain length names the start, the family names the end. */
export function CarbonChains({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const [n, setN] = useState(1);
  const [f, setF] = useState<Family>("alkane");
  const [ti, setTi] = useState(0);
  const [result, setResult] = useState<null | boolean>(null);
  const goal = useGoal("organic-chemistry", 3);
  const report = useReportState();
  const target = TARGETS[ti % TARGETS.length];
  const carbons = Math.max(n, FAMILY[f].min);

  useEffect(() => {
    report(`Carbon chains (${lens}): built ${nameOf(carbons, f)} ${formulaOf(carbons, f)}. Target: ${nameOf(target.n, target.f)}.`);
  }, [lens, carbons, f, target, report]);

  function check() {
    const ok = carbons === target.n && f === target.f;
    setResult(ok);
    goal.hit(ok);
  }

  return (
    <LabGrid>
      <Panel title="🧬 Carbon chain builder" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <Structure n={carbons} f={f} />
        <p className="text-center">
          <span className="font-display text-3xl font-bold capitalize">{nameOf(carbons, f)}</span>
          <span className="ml-3 font-mono text-xl">{formulaOf(carbons, f)}</span>
        </p>
        <Stepper label="Carbon atoms" value={carbons} min={FAMILY[f].min} max={4} onChange={(v) => { setN(v); setResult(null); }} format={(v) => `${v} · ${STEM[v]}-`} />
        <div className="grid gap-2 sm:grid-cols-3">
          {(Object.keys(FAMILY) as Family[]).map((k) => (
            <button key={k} type="button" onClick={() => { setF(k); setResult(null); }} aria-pressed={f === k} className={`rounded-2xl px-2 py-2 text-sm font-bold ${f === k ? "bg-ink text-white" : "bg-cream"}`}>{FAMILY[k].label}</button>
          ))}
        </div>
        <p className="rounded-2xl bg-cream p-3 text-sm">{FAMILY[f].note}</p>
      </Panel>
      <Panel title="🎯 Order from the lab">
        <p className="font-display text-2xl font-semibold">
          Build: <span className="capitalize text-grape-ink">{nameOf(target.n, target.f)}</span>
        </p>
        {result === null ? (
          <button type="button" onClick={check} className="btn btn-primary w-full">Check my molecule</button>
        ) : (
          <Feedback ok={result}>
            {result ? `✅ That's ${nameOf(target.n, target.f)}: ${formulaOf(target.n, target.f)}.` : `Not yet: ${STEM[target.n]}- means ${target.n} carbon${target.n > 1 ? "s" : ""}, and -${FAMILY[target.f].end} means ${FAMILY[target.f].label.toLowerCase()}.`}
            {result && <button type="button" onClick={() => { setTi((x) => x + 1); setResult(null); }} className="btn btn-sun mt-3 w-full">Next order →</button>}
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">
          🧠 <strong>M</strong>onkeys <strong>E</strong>at <strong>P</strong>eanut <strong>B</strong>utter → meth 1, eth 2, prop 3, but 4.
          {masters && " General formulas: alkanes CₙH₂ₙ₊₂ · alkenes CₙH₂ₙ · alcohols CₙH₂ₙ₊₁OH — each member adds one CH₂ (a homologous series)."}
        </p>
      </Panel>
    </LabGrid>
  );
}
