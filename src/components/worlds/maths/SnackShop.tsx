"use client";

import { useEffect, useState } from "react";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Panel, Stepper, rng, useGoal } from "@/components/play/kit";

function puzzle(round: number) {
  const r = rng(round + 61);
  const x = r(4, 16) * 5;
  const y = r(4, 16) * 5;
  const a1 = r(1, 3);
  const b1 = r(1, 3);
  let a2 = r(1, 3);
  let b2 = r(1, 3);
  if (a1 * b2 - a2 * b1 === 0) [a2, b2] = [a2 === 1 ? 2 : 1, b2 + 1];
  if (round % 2 === 0) a2 = a1; // every other puzzle eliminates by simple subtraction
  if (a1 * b2 - a2 * b1 === 0) b2 = b1 + 1;
  return { x, y, a1, b1, a2, b2, p1: a1 * x + b1 * y, p2: a2 * x + b2 * y };
}

const S = 200 / 120; // px per penny on the mini graph (0–120p)

/** Masters: two receipts, two unknown prices — solve by elimination and see where the two lines cross. */
export function SnackShop() {
  const [round, setRound] = useState(0);
  const [gx, setGx] = useState(50);
  const [gy, setGy] = useState(50);
  const [hint, setHint] = useState(false);
  const [result, setResult] = useState<null | boolean>(null);
  const goal = useGoal("simultaneous-equations", 3);
  const report = useReportState();
  const p = puzzle(round);
  const t1 = p.a1 * gx + p.b1 * gy;
  const t2 = p.a2 * gx + p.b2 * gy;

  useEffect(() => {
    report(`Snack shop: ${p.a1} doughnuts + ${p.b1} drinks = ${p.p1}p; ${p.a2} doughnuts + ${p.b2} drinks = ${p.p2}p. Guess doughnut ${gx}p, drink ${gy}p. Score ${goal.score}/3.`);
  }, [p.a1, p.b1, p.p1, p.a2, p.b2, p.p2, gx, gy, goal.score, report]);

  function check() {
    const ok = gx === p.x && gy === p.y;
    setResult(ok);
    goal.hit(ok);
  }

  const reset = (fn: (v: number) => void) => (v: number) => {
    fn(v);
    setResult(null);
  };

  // y as a function of x for each receipt line, clipped to the graph.
  const line = (a: number, b: number, total: number) => {
    const ys = [0, 120].map((x) => (total - a * x) / b);
    return `M${20 + 0} ${220 - ys[0] * S} L${20 + 120 * S} ${220 - ys[1] * S}`;
  };
  const elim =
    p.a1 === p.a2
      ? `Both receipts have ${p.a1} 🍩, so subtract them: ${Math.abs(p.b1 - p.b2)} 🥤 = ${Math.abs(p.p1 - p.p2)}p → 🥤 = ${p.y}p. Then substitute back: ${p.a1} 🍩 = ${p.p1} − ${p.b1 * p.y} → 🍩 = ${p.x}p.`
      : `Multiply receipt 1 by ${p.a2} and receipt 2 by ${p.a1} so the 🍩 match (${p.a1 * p.a2} each), then subtract to find 🥤 = ${p.y}p, and substitute to get 🍩 = ${p.x}p.`;

  return (
    <LabGrid>
      <Panel title="🧾 Two receipts, two mysteries" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        {[
          [p.a1, p.b1, p.p1, t1],
          [p.a2, p.b2, p.p2, t2],
        ].map(([a, b, total, mine], i) => (
          <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-dashed border-ink/20 bg-paper p-3 font-mono">
            <span className="text-lg font-bold">
              {a} 🍩 + {b} 🥤 = {total}p
            </span>
            <span className={`chip ${mine === total ? "bg-leaf text-white" : "bg-cream"}`}>your prices → {mine}p {mine === total ? "✓" : ""}</span>
          </div>
        ))}
        <div className="grid grid-cols-2 gap-3">
          <Stepper label="🍩 doughnut" value={gx} min={0} max={120} step={5} onChange={reset(setGx)} format={(v) => `${v}p`} />
          <Stepper label="🥤 drink" value={gy} min={0} max={120} step={5} onChange={reset(setGy)} format={(v) => `${v}p`} />
        </div>
        {result === null ? (
          <button type="button" onClick={check} className="btn btn-primary w-full">Check both receipts</button>
        ) : (
          <Feedback ok={result}>
            {result ? `✅ Solved! 🍩 = ${p.x}p and 🥤 = ${p.y}p fit both receipts.` : "One receipt still doesn't add up — both must be ✓."}
            {result && <button type="button" onClick={() => { setRound((n) => n + 1); setHint(false); setResult(null); }} className="btn btn-sun mt-3 w-full">Next puzzle →</button>}
          </Feedback>
        )}
      </Panel>
      <Panel title="📉 Where the lines cross">
        <svg viewBox="0 0 240 240" className="mx-auto h-auto w-full max-w-sm rounded-2xl bg-paper" role="img" aria-label="Graph of both receipts as straight lines, with your guess">
          <defs>
            <clipPath id="snack-clip"><rect x={20} y={20} width={200} height={200} /></clipPath>
          </defs>
          <line x1={20} y1={220} x2={225} y2={220} stroke="#1f1640" />
          <line x1={20} y1={220} x2={20} y2={15} stroke="#1f1640" />
          <text x={226} y={232} fontSize={10} textAnchor="end">🍩 price</text>
          <text x={24} y={14} fontSize={10}>🥤 price</text>
          <g clipPath="url(#snack-clip)">
            <path d={line(p.a1, p.b1, p.p1)} stroke="#ff8a3d" strokeWidth={3} />
            <path d={line(p.a2, p.b2, p.p2)} stroke="#3a8dff" strokeWidth={3} />
          </g>
          <circle cx={20 + gx * S} cy={220 - gy * S} r={6} fill="#8b5cf6" stroke="#fff" strokeWidth={2} />
        </svg>
        <p className="text-sm text-ink-soft">Each receipt is a straight line of every price pair that fits it. The answer is the one point on <strong>both</strong> lines.</p>
        <button type="button" onClick={() => setHint((v) => !v)} className="text-sm font-bold text-grape-ink underline">🧠 {hint ? "Hide" : "Show"} the elimination method</button>
        {hint && <p className="animate-pop rounded-2xl bg-grape/10 p-3 text-sm">{elim}</p>}
      </Panel>
    </LabGrid>
  );
}
