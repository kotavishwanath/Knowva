"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { pick, rint, shuffle } from "@/lib/tricks";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

interface Time {
  h: number;
  m: number;
}

const GOAL = 4;
const wrap12 = (h: number) => ((h - 1 + 12) % 12) + 1;

function timeWords({ h, m }: Time): string {
  if (m === 0) return `${h} o'clock`;
  if (m === 15) return `quarter past ${h}`;
  if (m === 30) return `half past ${h}`;
  if (m === 45) return `quarter to ${wrap12(h + 1)}`;
  if (m < 30) return `${m} minutes past ${h}`;
  return `${60 - m} minutes to ${wrap12(h + 1)}`;
}

const digital = ({ h, m }: Time) => `${h}:${String(m).padStart(2, "0")}`;

function randomTime(lens: AgeTier): Time {
  const h = rint(1, 12);
  if (lens === "sprouts") return { h, m: pick([0, 30] as const) };
  return { h, m: Math.random() < 0.5 ? pick([0, 15, 30, 45] as const) : rint(1, 11) * 5 };
}

function readChoices(t: Time): string[] {
  const correct = timeWords(t);
  const swapped: Time = { h: t.m === 0 ? 12 : t.m / 5, m: (t.h % 12) * 5 };
  const others = [...new Set([timeWords({ h: wrap12(t.h + 1), m: t.m }), timeWords(swapped), timeWords({ h: t.h, m: (t.m + 30) % 60 })])].filter((o) => o !== correct);
  return shuffle([correct, ...others.slice(0, 2)]);
}

function Clock({ time, size = 240 }: { time: Time; size?: number }) {
  const minuteAngle = time.m * 6;
  const hourAngle = (time.h % 12) * 30 + time.m * 0.5;
  const hand = (angle: number, length: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x2: 100 + length * Math.cos(rad), y2: 100 + length * Math.sin(rad) };
  };
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} role="img" aria-label={`Clock showing ${timeWords(time)}`}>
      <circle cx={100} cy={100} r={94} fill="#fff8ec" stroke="#1f1640" strokeWidth={6} />
      {Array.from({ length: 60 }, (_, i) => {
        const a = (i * 6 * Math.PI) / 180;
        const r1 = i % 5 === 0 ? 80 : 85;
        return <line key={i} x1={100 + r1 * Math.sin(a)} y1={100 - r1 * Math.cos(a)} x2={100 + 89 * Math.sin(a)} y2={100 - 89 * Math.cos(a)} stroke="#1f1640" strokeWidth={i % 5 === 0 ? 3 : 1} />;
      })}
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1;
        const a = (n * 30 * Math.PI) / 180;
        return (
          <text key={n} x={100 + 66 * Math.sin(a)} y={100 - 66 * Math.cos(a) + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill="#1f1640">
            {n}
          </text>
        );
      })}
      <line x1={100} y1={100} {...hand(hourAngle, 44)} stroke="#ff8a3d" strokeWidth={9} strokeLinecap="round" />
      <line x1={100} y1={100} {...hand(minuteAngle, 72)} stroke="#3a8dff" strokeWidth={5} strokeLinecap="round" />
      <circle cx={100} cy={100} r={7} fill="#1f1640" />
    </svg>
  );
}

/** Sprouts & Explorers: set and read an analogue clock (o'clock/half past → quarters and 5-minute times). */
export function ClockShop({ lens }: { lens: AgeTier }) {
  const sprouts = lens === "sprouts";
  const [mode, setMode] = useState<"set" | "read">("set");
  const [target, setTarget] = useState<Time>(() => randomTime(lens));
  const [clock, setClock] = useState<Time>({ h: 12, m: 0 });
  const [choices, setChoices] = useState<string[]>([]);
  const [result, setResult] = useState<null | boolean>(null);
  const [score, setScore] = useState(0);
  const { celebrate } = useMastery();
  const report = useReportState();
  const speak = useSpeak();
  const step = sprouts ? 30 : 5;

  useEffect(() => {
    report(`Clock shop (${lens}, ${mode} mode). Target: ${timeWords(target)}. Clock shows ${timeWords(clock)}. Score ${score}.`);
  }, [lens, mode, target, clock, score, report]);

  function win(ok: boolean) {
    setResult(ok);
    if (ok) {
      buzz([20, 30, 60]);
      const n = score + 1;
      setScore(n);
      if (n >= GOAL) celebrate("telling-time");
      if (sprouts) void speak(`Yes! It's ${timeWords(target)}!`);
    } else {
      buzz(80);
      if (sprouts) void speak("Not yet! The short hand points to the hour.");
    }
  }

  function next(nextMode = mode) {
    const t = randomTime(lens);
    setMode(nextMode);
    setTarget(t);
    setClock({ h: 12, m: 0 });
    setResult(null);
    setChoices(nextMode === "read" ? readChoices(t) : []);
    if (sprouts && nextMode === "set") void speak(`Make the clock say ${timeWords(t)}.`);
  }

  function moveMinutes(delta: number) {
    setResult(null);
    setClock((c) => {
      const total = (c.h % 12) * 60 + c.m + delta;
      const t = ((total % 720) + 720) % 720;
      return { h: Math.floor(t / 60) || 12, m: t % 60 };
    });
  }

  function moveHours(delta: number) {
    setResult(null);
    setClock((c) => ({ ...c, h: wrap12(c.h + delta) }));
  }

  const shown = mode === "read" ? target : clock;

  return (
    <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
      <div className="card flex flex-col items-center gap-3 p-5">
        <Clock time={shown} />
        {mode === "set" && (
          <div className="grid w-full grid-cols-2 gap-2">
            <div className="rounded-2xl bg-tangerine/15 p-2 text-center">
              <p className="label">🟠 Short hand (hours)</p>
              <div className="mt-1 flex justify-center gap-2">
                <button type="button" onClick={() => moveHours(-1)} className="btn btn-ghost px-4 py-2" aria-label="Hour hand back">⟲</button>
                <button type="button" onClick={() => moveHours(1)} className="btn btn-ghost px-4 py-2" aria-label="Hour hand forward">⟳</button>
              </div>
            </div>
            <div className="rounded-2xl bg-sky/15 p-2 text-center">
              <p className="label">🔵 Long hand (minutes)</p>
              <div className="mt-1 flex justify-center gap-2">
                <button type="button" onClick={() => moveMinutes(-step)} className="btn btn-ghost px-4 py-2" aria-label="Minute hand back">⟲</button>
                <button type="button" onClick={() => moveMinutes(step)} className="btn btn-ghost px-4 py-2" aria-label="Minute hand forward">⟳</button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {!sprouts ? (
            <div className="flex gap-2">
              {(["set", "read"] as const).map((m) => (
                <button key={m} type="button" onClick={() => next(m)} aria-pressed={mode === m} className={`rounded-full px-3 py-1 text-sm font-bold ${mode === m ? "bg-ink text-white" : "bg-cream"}`}>
                  {m === "set" ? "🛠️ Set the clock" : "👀 Read the clock"}
                </button>
              ))}
            </div>
          ) : (
            <button type="button" onClick={() => void speak(`Make the clock say ${timeWords(target)}.`)} className="rounded-full bg-cream px-4 py-2 text-2xl" aria-label="Hear the time">🔊</button>
          )}
          <span className="chip bg-sun/40">⭐ {Math.min(score, GOAL)}/{GOAL}</span>
        </div>

        {mode === "set" ? (
          <>
            <p className="label">Make the clock say</p>
            <p className={`font-display font-bold ${sprouts ? "text-4xl" : "text-3xl"}`}>{timeWords(target)}</p>
            {!sprouts && <p className="font-mono text-xl text-ink-soft">{digital(target)}</p>}
            <button type="button" onClick={() => win(clock.h === target.h && clock.m === target.m)} disabled={result === true} className="btn btn-primary">
              ✅ Check
            </button>
          </>
        ) : (
          <>
            <p className="label">What time does the clock say?</p>
            <div className="grid gap-2">
              {choices.map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={result !== null}
                  onClick={() => win(c === timeWords(target))}
                  className={`rounded-2xl px-4 py-3 text-left font-display text-xl font-semibold ${result === null ? "bg-cream hover:bg-sun/40" : c === timeWords(target) ? "bg-leaf text-white" : "bg-cream opacity-60"}`}
                >
                  {c}
                </button>
              ))}
            </div>
          </>
        )}

        {result !== null && (
          <div className={`animate-pop rounded-2xl p-3 text-sm font-semibold ${result ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
            {result
              ? `✅ Yes — ${timeWords(target)}${sprouts ? "" : ` (${digital(target)})`}!`
              : mode === "set"
                ? "Not yet. The SHORT hand points to the hour; the LONG hand counts minutes in 5s."
                : `It's ${timeWords(target)}. Short hand → hour, long hand → minutes.`}
            {(result || mode === "read") && (
              <button type="button" onClick={() => next()} className="ml-2 underline">Next →</button>
            )}
          </div>
        )}

        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> {sprouts ? "Long hand straight UP = o'clock. Long hand straight DOWN = half past." : "Each number on the clock is 5 minutes for the long hand: 3 → 15 (quarter past), 6 → 30 (half past), 9 → 45 (quarter to)."}
        </p>
      </div>
    </div>
  );
}
