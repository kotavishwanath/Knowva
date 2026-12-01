"use client";

import { useEffect, useState } from "react";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Panel, Stepper, rng, useGoal } from "@/components/play/kit";

const W = 12;
const H = 8;
const C = 26; // px per grid square
const px = (x: number) => 16 + x * C;
const py = (y: number) => 16 + (H - y) * C;
const vec = (x: number, y: number) => `(${x}, ${y})`;

function level(round: number) {
  const r = rng(round + 17);
  const start = { x: r(0, 3), y: r(0, 3) };
  const end = { x: r(6, W), y: r(3, H) };
  const kind = round % 3;
  const wind = kind === 1 ? { x: r(-2, 2) || 1, y: r(-2, 1) } : { x: 0, y: 0 };
  const first = kind === 2 ? { x: r(1, 3), y: r(2, 4) } : { x: 0, y: 0 };
  return { start, end, kind, wind, first };
}

/** Masters: steer a boat with column vectors — single journeys, wind (vector addition) and two-leg trips. */
export function VectorVoyage() {
  const [round, setRound] = useState(0);
  const [dx, setDx] = useState(0);
  const [dy, setDy] = useState(0);
  const [sailed, setSailed] = useState<null | boolean>(null);
  const goal = useGoal("vectors", 3);
  const report = useReportState();
  const L = level(round);
  const via = { x: L.start.x + L.first.x, y: L.start.y + L.first.y };
  const from = L.kind === 2 ? via : L.start;
  const land = { x: from.x + dx + L.wind.x, y: from.y + dy + L.wind.y };
  const need = { x: L.end.x - from.x - L.wind.x, y: L.end.y - from.y - L.wind.y };

  useEffect(() => {
    report(`Vector voyage: boat at ${vec(from.x, from.y)}, island at ${vec(L.end.x, L.end.y)}${L.kind === 1 ? `, wind ${vec(L.wind.x, L.wind.y)}` : ""}. Child's vector ${vec(dx, dy)}. Score ${goal.score}/3.`);
  }, [from.x, from.y, L.end.x, L.end.y, L.kind, L.wind.x, L.wind.y, dx, dy, goal.score, report]);

  function sail() {
    const ok = land.x === L.end.x && land.y === L.end.y;
    setSailed(ok);
    goal.hit(ok);
  }

  const set = (fn: (v: number) => void) => (v: number) => {
    fn(v);
    setSailed(null);
  };
  const boat = sailed !== null ? land : from;

  return (
    <LabGrid>
      <Panel title="⛵ Vector voyage" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <svg viewBox={`0 0 ${W * C + 32} ${H * C + 32}`} className="h-auto w-full rounded-2xl bg-sky/20" role="img" aria-label={`Sea map. Boat at ${vec(from.x, from.y)}, island at ${vec(L.end.x, L.end.y)}`}>
          {Array.from({ length: W + 1 }, (_, x) => <line key={`x${x}`} x1={px(x)} x2={px(x)} y1={py(H)} y2={py(0)} stroke="#ffffff99" />)}
          {Array.from({ length: H + 1 }, (_, y) => <line key={`y${y}`} y1={py(y)} y2={py(y)} x1={px(0)} x2={px(W)} stroke="#ffffff99" />)}
          <text x={px(L.end.x)} y={py(L.end.y) + 9} fontSize={26} textAnchor="middle">🏝️</text>
          {L.kind === 2 && <path d={`M${px(L.start.x)} ${py(L.start.y)} L${px(via.x)} ${py(via.y)}`} stroke="#4b4370" strokeWidth={3} strokeDasharray="5 4" markerEnd="url(#arr)" />}
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill="#4b4370" />
            </marker>
          </defs>
          {(dx !== 0 || dy !== 0) && <path d={`M${px(from.x)} ${py(from.y)} l${dx * C} ${-dy * C}`} stroke="#8b5cf6" strokeWidth={3} markerEnd="url(#arr)" />}
          {L.kind === 1 && (dx !== 0 || dy !== 0) && (
            <path d={`M${px(from.x + dx)} ${py(from.y + dy)} l${L.wind.x * C} ${-L.wind.y * C}`} stroke="#3a8dff" strokeWidth={3} strokeDasharray="4 3" markerEnd="url(#arr)" />
          )}
          <text x={px(boat.x)} y={py(boat.y) + 9} fontSize={24} textAnchor="middle" style={{ transition: "all 0.9s ease-in-out" }}>⛵</text>
        </svg>
        <p className="text-sm">
          {L.kind === 0 && <>Sail from {vec(from.x, from.y)} to the island {vec(L.end.x, L.end.y)} with one column vector.</>}
          {L.kind === 1 && <>💨 A wind of <strong>{vec(L.wind.x, L.wind.y)}</strong> pushes you too! Your vector + wind must reach the island.</>}
          {L.kind === 2 && <>You already sailed <strong>{vec(L.first.x, L.first.y)}</strong> to {vec(via.x, via.y)}. What second vector finishes the trip?</>}
        </p>
      </Panel>
      <Panel title="🧭 Your column vector">
        <div className="flex items-center gap-3">
          <span className="font-mono text-5xl font-light text-ink-soft" aria-hidden>(</span>
          <div className="grid flex-1 gap-2">
            <Stepper label="across →" value={dx} min={-12} max={12} onChange={set(setDx)} />
            <Stepper label="up ↑" value={dy} min={-8} max={8} onChange={set(setDy)} />
          </div>
          <span className="font-mono text-5xl font-light text-ink-soft" aria-hidden>)</span>
        </div>
        <p className="text-center font-mono text-sm">length = √({dx}² + {dy}²) = {Math.sqrt(dx * dx + dy * dy).toFixed(2)}</p>
        {sailed === null ? (
          <button type="button" onClick={sail} className="btn btn-primary w-full">⛵ Sail!</button>
        ) : (
          <Feedback ok={sailed}>
            {sailed ? `✅ Landed! ${L.kind === 1 ? `${vec(dx, dy)} + ${vec(L.wind.x, L.wind.y)} = ${vec(dx + L.wind.x, dy + L.wind.y)}` : `Journey ${vec(dx, dy)}`}` : `You reached ${vec(land.x, land.y)}. You need ${vec(need.x, need.y)} — target minus start${L.kind === 1 ? " minus wind" : ""}.`}
            {sailed && <button type="button" onClick={() => { setRound((n) => n + 1); setDx(0); setDy(0); setSailed(null); }} className="btn btn-sun mt-3 w-full">Next island →</button>}
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">🧠 Vectors add top-to-top and bottom-to-bottom: (a, b) + (c, d) = (a + c, b + d). Negative means left or down.</p>
      </Panel>
    </LabGrid>
  );
}
