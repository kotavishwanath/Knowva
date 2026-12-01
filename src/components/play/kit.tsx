"use client";

import { useState, type ReactNode } from "react";
import { useMastery } from "./MasteryProvider";
import { buzz } from "./useSpeak";

/**
 * Deterministic “random” numbers from a round counter: rounds feel varied, but rendering stays pure
 * (no Math.random during render) and server/client output always matches.
 */
export function rng(seed: number) {
  let s = (Math.imul(seed + 1, 2654435761) >>> 0) || 1;
  return (min: number, max: number) => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return min + ((s >>> 8) % (max - min + 1));
  };
}

/** Counts successes and celebrates the concept once `goal` is reached. */
export function useGoal(conceptId: string, goal: number) {
  const [score, setScore] = useState(0);
  const { celebrate } = useMastery();
  function hit(ok: boolean) {
    buzz(ok ? [20, 30, 50] : 80);
    if (!ok) return;
    const n = score + 1;
    setScore(n);
    if (n >= goal) celebrate(conceptId);
  }
  return { score, goal, hit, done: score >= goal };
}

export function GoalChip({ score, goal }: { score: number; goal: number }) {
  return <span className="chip shrink-0 bg-sun/40 text-xs font-bold">{score >= goal ? "⭐ Mastered!" : `⭐ ${score}/${goal}`}</span>;
}

export function Stepper({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  format = (v: number) => String(v),
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step?: number;
  format?: (v: number) => string;
}) {
  const set = (v: number) => onChange(Math.round(Math.min(max, Math.max(min, v)) * 1000) / 1000);
  return (
    <div className="rounded-2xl bg-cream p-2">
      <p className="label px-1">{label}</p>
      <div className="mt-1 flex items-center gap-2">
        <button type="button" onClick={() => set(value - step)} disabled={value <= min} className="grid size-11 shrink-0 place-items-center rounded-xl bg-paper text-2xl font-bold shadow-sm disabled:opacity-40" aria-label={`Less ${label}`}>
          −
        </button>
        <span className="min-w-0 flex-1 text-center font-mono text-xl font-bold" aria-live="polite">{format(value)}</span>
        <button type="button" onClick={() => set(value + step)} disabled={value >= max} className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun text-2xl font-bold shadow-sm disabled:opacity-40" aria-label={`More ${label}`}>
          +
        </button>
      </div>
    </div>
  );
}

/** Multiple-choice buttons that reveal right/wrong after a pick. */
export function Options({
  options,
  answer,
  picked,
  onPick,
  big = false,
  cols = "grid-cols-2",
}: {
  options: readonly string[];
  answer: number;
  picked: number | null;
  onPick: (i: number) => void;
  big?: boolean;
  cols?: string;
}) {
  return (
    <div className={`grid gap-2 ${cols}`}>
      {options.map((o, i) => (
        <button
          key={o}
          type="button"
          disabled={picked !== null}
          onClick={() => onPick(i)}
          className={`rounded-2xl px-3 py-3 font-display font-semibold transition ${big ? "text-3xl" : "text-base"} ${
            picked === null ? "bg-cream hover:bg-sun/40" : i === answer ? "bg-leaf text-white" : picked === i ? "bg-berry/20" : "bg-cream opacity-60"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

export function Feedback({ ok, children }: { ok: boolean; children: ReactNode }) {
  return <div className={`animate-pop rounded-2xl p-3 text-sm font-semibold ${ok ? "bg-leaf/15 text-leaf-ink" : "bg-sun/25 text-ink"}`}>{children}</div>;
}

/** Small labelled panel used by most labs. */
export function Panel({ title, right, children, className = "" }: { title: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`card space-y-4 p-4 sm:p-5 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl font-semibold">{title}</h2>
        {right}
      </div>
      {children}
    </section>
  );
}

/** Two-column lab layout that stacks on phones without overflowing. */
export function LabGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6 lg:grid-cols-2">{children}</div>;
}
