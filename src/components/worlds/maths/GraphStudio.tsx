"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Panel, Stepper, rng, useGoal } from "@/components/play/kit";

const sx = (x: number) => 160 + x * 24;
const sy = (y: number) => 160 - y * 18;
const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(1));

function curve(f: (x: number) => number) {
  const pts: string[] = [];
  for (let x = -6.5; x <= 6.5; x += 0.25) {
    const y = f(x);
    if (Math.abs(y) <= 9.5) pts.push(`${pts.length ? "L" : "M"}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`);
  }
  return pts.join(" ");
}

function target(round: number, masters: boolean) {
  const r = rng(round + 31);
  if (masters) {
    const as = [-2, -1, -0.5, 0.5, 1, 2];
    return { a: as[r(0, as.length - 1)], h: r(-3, 3), k: r(-4, 4) };
  }
  const ms = [-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2, 3];
  return { a: ms[r(0, ms.length - 1)], h: 0, k: r(-4, 4) };
}

/** Builders: match a target line with y = mx + c. Masters: match a parabola in turning-point form. */
export function GraphStudio({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const [round, setRound] = useState(0);
  const [a, setA] = useState(1);
  const [h, setH] = useState(0);
  const [k, setK] = useState(0);
  const [result, setResult] = useState<null | boolean>(null);
  const goal = useGoal("graphs-functions", 3);
  const report = useReportState();
  const t = target(round, masters);
  const mine = masters ? (x: number) => a * (x - h) ** 2 + k : (x: number) => a * x + k;
  const theirs = masters ? (x: number) => t.a * (x - t.h) ** 2 + t.k : (x: number) => t.a * x + t.k;
  const eq = masters ? `y = ${fmt(a)}(x ${h >= 0 ? "−" : "+"} ${Math.abs(h)})² ${k >= 0 ? "+" : "−"} ${Math.abs(k)}` : `y = ${fmt(a)}x ${k >= 0 ? "+" : "−"} ${Math.abs(k)}`;

  useEffect(() => {
    report(`Graph studio (${lens}): my graph ${eq}. Target ${masters ? `parabola with turning point (${t.h}, ${t.k}), a = ${t.a}` : `line gradient ${t.a}, intercept ${t.k}`}. Score ${goal.score}/3.`);
  }, [lens, eq, masters, t.a, t.h, t.k, goal.score, report]);

  function check() {
    const ok = a === t.a && k === t.k && (!masters || h === t.h);
    setResult(ok);
    goal.hit(ok);
  }

  const set = (fn: (v: number) => void) => (v: number) => {
    fn(v);
    setResult(null);
  };

  return (
    <LabGrid>
      <Panel title="📈 Graph studio" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <svg viewBox="0 0 320 320" className="h-auto w-full rounded-2xl bg-paper" role="img" aria-label={`Graph of ${eq} and a dashed target`}>
          {Array.from({ length: 13 }, (_, i) => i - 6).map((v) => (
            <g key={v}>
              <line x1={sx(v)} x2={sx(v)} y1={8} y2={312} stroke="#1f164012" />
              {v !== 0 && <text x={sx(v)} y={174} fontSize={9} textAnchor="middle" fill="#4b4370">{v}</text>}
            </g>
          ))}
          {Array.from({ length: 17 }, (_, i) => i - 8).map((v) => (
            <g key={v}>
              <line y1={sy(v)} y2={sy(v)} x1={8} x2={312} stroke="#1f164012" />
              {v !== 0 && v % 2 === 0 && <text x={154} y={sy(v) + 3} fontSize={9} textAnchor="end" fill="#4b4370">{v}</text>}
            </g>
          ))}
          <line x1={8} x2={312} y1={sy(0)} y2={sy(0)} stroke="#1f1640" strokeWidth={1.5} />
          <line x1={sx(0)} x2={sx(0)} y1={8} y2={312} stroke="#1f1640" strokeWidth={1.5} />
          <path d={curve(theirs)} fill="none" stroke="#ff8a3d" strokeWidth={4} strokeDasharray="8 6" opacity={0.85} />
          <path d={curve(mine)} fill="none" stroke="#8b5cf6" strokeWidth={3} />
          {!masters && (
            <g>
              <circle cx={sx(0)} cy={sy(k)} r={5} fill="#8b5cf6" />
              <path d={`M${sx(0)} ${sy(k)} H${sx(1)} V${sy(k + a)}`} fill="none" stroke="#2fbf71" strokeWidth={2} />
            </g>
          )}
          {masters && <circle cx={sx(h)} cy={sy(k)} r={5} fill="#8b5cf6" />}
        </svg>
        <p className="rounded-2xl bg-cream p-2 text-center font-mono text-lg font-bold text-grape-ink">{eq}</p>
      </Panel>

      <Panel title="🎯 Land on the dashed orange graph">
        <div className={`grid gap-3 ${masters ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          <Stepper label={masters ? "a (stretch)" : "m (gradient)"} value={a} min={-3} max={3} step={0.5} onChange={set(setA)} format={fmt} />
          {masters && <Stepper label="h (shift →)" value={h} min={-5} max={5} onChange={set(setH)} />}
          <Stepper label={masters ? "k (shift ↑)" : "c (intercept)"} value={k} min={-6} max={6} onChange={set(setK)} />
        </div>
        {result === null ? (
          <button type="button" onClick={check} className="btn btn-primary w-full">Check my graph</button>
        ) : (
          <Feedback ok={result}>
            {result ? "✅ Perfect match! " : "Not quite — "}
            {masters
              ? `The target's turning point is (${t.h}, ${t.k}) and it ${t.a > 0 ? "smiles ∪" : "frowns ∩"} with a = ${fmt(t.a)}.`
              : `The target crosses the y-axis at ${t.k} and climbs ${fmt(t.a)} for every 1 across.`}
            {result && (
              <button type="button" onClick={() => { setRound((n) => n + 1); setResult(null); }} className="btn btn-sun mt-3 w-full">Next graph →</button>
            )}
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">
          🧠 {masters ? "In y = a(x − h)² + k the turning point is (h, k). a > 0 makes a ∪, a < 0 a ∩; bigger |a| is narrower." : "y = mx + c: c is where you cross the y-axis (purple dot); m is the green step — up m for every 1 across."}
        </p>
      </Panel>
    </LabGrid>
  );
}
