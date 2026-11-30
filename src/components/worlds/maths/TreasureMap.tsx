"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { pick, rint, shuffle } from "@/lib/tricks";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

type Pt = { x: number; y: number };
type Task =
  | { kind: "find"; text: string; target: Pt; marker?: Pt }
  | { kind: "read"; text: string; target: Pt; choices: string[] }
  | { kind: "move"; text: string; target: Pt; marker: Pt };

const GOAL = 5;
const fmt = (p: Pt) => `(${p.x}, ${p.y})`;
const signed = (n: number) => (n < 0 ? `−${-n}` : String(n));
const fmtSigned = (p: Pt) => `(${signed(p.x)}, ${signed(p.y)})`;

function range(lens: AgeTier) {
  return lens === "masters" ? { min: -5, max: 5 } : { min: 0, max: 6 };
}

function randomPt(lens: AgeTier, avoidZero = true): Pt {
  const { min, max } = range(lens);
  let p: Pt;
  do {
    p = { x: rint(min, max), y: rint(min, max) };
  } while (avoidZero && (p.x === 0 || p.y === 0 || p.x === p.y));
  return p;
}

function makeTask(lens: AgeTier): Task {
  const kinds = lens === "explorers" ? (["find"] as const) : lens === "builders" ? (["find", "read", "move"] as const) : (["find", "read", "move", "reflect"] as const);
  const kind = pick(kinds);
  const f = lens === "masters" ? fmtSigned : fmt;
  if (kind === "find") {
    const t = randomPt(lens);
    return { kind, text: `🪏 Dig for treasure at ${f(t)}`, target: t };
  }
  if (kind === "read") {
    const t = randomPt(lens);
    const wrong = [{ x: t.y, y: t.x }, { x: t.x + 1, y: t.y }, { x: t.x, y: t.y - 1 }, { x: -t.x, y: t.y }].map(f);
    return { kind, text: "💎 What are the coordinates of the gem?", target: t, choices: shuffle([f(t), ...shuffle([...new Set(wrong)].filter((w) => w !== f(t))).slice(0, 3)]) };
  }
  if (kind === "move") {
    const { min, max } = range(lens);
    const start = randomPt(lens);
    let dx: number;
    let dy: number;
    do {
      dx = rint(-3, 3);
      dy = rint(-3, 3);
    } while ((dx === 0 && dy === 0) || start.x + dx < min || start.x + dx > max || start.y + dy < min || start.y + dy > max);
    const dir = (n: number, pos: string, neg: string) => (n === 0 ? "" : `${Math.abs(n)} ${n > 0 ? pos : neg}`);
    const moves = [dir(dx, "right", "left"), dir(dy, "up", "down")].filter(Boolean).join(" and ");
    return { kind, text: `⛵ The ship at ${f(start)} sails ${moves}. Tap where it ends up.`, target: { x: start.x + dx, y: start.y + dy }, marker: start };
  }
  const start = randomPt(lens);
  const axis = pick(["x", "y"] as const);
  const target = axis === "x" ? { x: start.x, y: -start.y } : { x: -start.x, y: start.y };
  return { kind: "move", text: `🪞 Reflect the ship at ${f(start)} in the ${axis}-axis. Tap its mirror image.`, target, marker: start };
}

/** Explorers → Masters: read and plot coordinates; Builders translate; Masters use four quadrants and reflections. */
export function TreasureMap({ lens }: { lens: AgeTier }) {
  const { min, max } = range(lens);
  const [task, setTask] = useState<Task>(() => makeTask(lens));
  const [guess, setGuess] = useState<Pt | null>(null);
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const { celebrate } = useMastery();
  const report = useReportState();
  const f = lens === "masters" ? fmtSigned : fmt;

  const answered = guess !== null || chosen !== null;
  const correct = task.kind === "read" ? chosen === f(task.target) : guess !== null && guess.x === task.target.x && guess.y === task.target.y;

  useEffect(() => {
    report(`Treasure map (${lens}): ${task.text} ${guess ? `Child tapped ${f(guess)}.` : ""} Score ${score}.`);
  }, [lens, task, guess, score, f, report]);

  function finish(ok: boolean) {
    if (ok) {
      buzz([20, 30, 60]);
      const n = score + 1;
      setScore(n);
      if (n >= GOAL) celebrate("coordinates");
    } else buzz(80);
  }

  function tap(p: Pt) {
    if (task.kind === "read" || answered) return;
    setGuess(p);
    finish(p.x === task.target.x && p.y === task.target.y);
  }

  function choose(c: string) {
    if (answered) return;
    setChosen(c);
    finish(c === f(task.target));
  }

  function next() {
    setTask(makeTask(lens));
    setGuess(null);
    setChosen(null);
  }

  const n = max - min;
  const cell = 320 / n;
  const pad = 30;
  const px = (x: number) => pad + (x - min) * cell;
  const py = (y: number) => pad + (max - y) * cell;
  const ticks = Array.from({ length: n + 1 }, (_, i) => min + i);
  const showGem = task.kind === "read" || (answered && correct && task.kind === "find");

  return (
    <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
      <div className="card p-3">
        <svg viewBox="0 0 380 380" className="h-auto w-full max-w-[420px] touch-manipulation" role="img" aria-label="Treasure map grid">
          <rect x={0} y={0} width={380} height={380} rx={20} fill="#fdf0d5" />
          {ticks.map((t) => (
            <g key={t}>
              <line x1={px(t)} y1={py(min)} x2={px(t)} y2={py(max)} stroke="#1f164022" strokeWidth={t === 0 && min < 0 ? 0 : 1.5} />
              <line x1={px(min)} y1={py(t)} x2={px(max)} y2={py(t)} stroke="#1f164022" strokeWidth={t === 0 && min < 0 ? 0 : 1.5} />
              <text x={px(t)} y={min < 0 ? py(0) + 16 : py(min) + 18} textAnchor="middle" fontSize={11} fontWeight={700} fill="#4b4370">{t === 0 && min < 0 ? "" : signed(t)}</text>
              <text x={min < 0 ? px(0) - 10 : px(min) - 12} y={py(t) + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#4b4370">{t === 0 && min < 0 ? "" : signed(t)}</text>
            </g>
          ))}
          <line x1={px(min)} y1={py(Math.max(min, 0))} x2={px(max)} y2={py(Math.max(min, 0))} stroke="#1f1640" strokeWidth={3} />
          <line x1={px(Math.max(min, 0))} y1={py(min)} x2={px(Math.max(min, 0))} y2={py(max)} stroke="#1f1640" strokeWidth={3} />
          <text x={px(max) + 8} y={py(Math.max(min, 0)) + 4} fontSize={13} fontWeight={800} fill="#1f1640">x</text>
          <text x={px(Math.max(min, 0)) - 4} y={py(max) - 10} fontSize={13} fontWeight={800} fill="#1f1640">y</text>
          {task.kind !== "read" && task.marker && <text x={px(task.marker.x)} y={py(task.marker.y) + 8} textAnchor="middle" fontSize={24}>⛵</text>}
          {showGem && <text x={px(task.target.x)} y={py(task.target.y) + 8} textAnchor="middle" fontSize={24}>💎</text>}
          {answered && !correct && task.kind !== "read" && <circle cx={px(task.target.x)} cy={py(task.target.y)} r={11} fill="none" stroke="#2fbf71" strokeWidth={4} />}
          {guess && <text x={px(guess.x)} y={py(guess.y) + 7} textAnchor="middle" fontSize={20}>{correct ? (task.kind === "find" ? "" : "🏁") : "❌"}</text>}
          {task.kind !== "read" &&
            ticks.flatMap((x) =>
              ticks.map((y) => (
                <circle key={`${x},${y}`} cx={px(x)} cy={py(y)} r={cell / 2.4} fill="transparent" className="cursor-pointer hover:fill-[#ffc93c55]" onClick={() => tap({ x, y })} aria-label={`Point ${f({ x, y })}`} role="button" />
              )),
            )}
        </svg>
      </div>

      <div className="card space-y-4 p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="label">🗺️ Treasure map</p>
          <span className="chip bg-sun/40">💎 {Math.min(score, GOAL)}/{GOAL}</span>
        </div>
        <p className="font-display text-2xl font-semibold">{task.text}</p>

        {task.kind === "read" && (
          <div className="grid grid-cols-2 gap-2">
            {task.choices.map((c) => (
              <button
                key={c}
                type="button"
                disabled={answered}
                onClick={() => choose(c)}
                className={`rounded-2xl py-3 font-mono text-xl font-bold ${!answered ? "bg-cream hover:bg-sun/40" : c === f(task.target) ? "bg-leaf text-white" : c === chosen ? "bg-berry/20" : "bg-cream opacity-60"}`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {answered && (
          <div className={`animate-pop rounded-2xl p-3 text-sm font-semibold ${correct ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
            {correct ? "✅ Treasure found!" : `Not quite — the answer is ${f(task.target)}${guess ? `; you tapped ${f(guess)}` : ""}.`}{" "}
            <span className="font-normal text-ink">Remember: x first (along), then y (up).</span>
            <button type="button" onClick={next} className="ml-2 underline">Next →</button>
          </div>
        )}

        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> “Along the corridor, then up the stairs” — read <strong>x</strong> (across) before <strong>y</strong> (up).
          {lens === "masters" && " Negative x is left of the y-axis; negative y is below the x-axis. Reflecting in the y-axis flips the sign of x; in the x-axis, the sign of y."}
        </p>
      </div>
    </div>
  );
}
