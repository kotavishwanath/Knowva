"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";
import { GoalChip, useGoal } from "@/components/play/kit";

type Paint = "red" | "yellow" | "blue" | "white";
const PAINTS: Record<Paint, { c: string; name: string }> = {
  red: { c: "#ef4444", name: "red" },
  yellow: { c: "#facc15", name: "yellow" },
  blue: { c: "#3b82f6", name: "blue" },
  white: { c: "#ffffff", name: "white" },
};
const MIXES: Record<string, { c: string; name: string; emoji: string }> = {
  "red+yellow": { c: "#fb8c1a", name: "orange", emoji: "🍊" },
  "blue+yellow": { c: "#22a83a", name: "green", emoji: "🐸" },
  "blue+red": { c: "#8b3fd1", name: "purple", emoji: "🍇" },
  "red+white": { c: "#ff9fc0", name: "pink", emoji: "🌸" },
  "blue+white": { c: "#9fd3ff", name: "light blue", emoji: "🩵" },
  "white+yellow": { c: "#fff3a6", name: "pale yellow", emoji: "🧈" },
};
const SECONDARY = ["orange", "green", "purple"];
const TARGETS = ["green", "orange", "purple", "pink"];

function mix(a: Paint, b: Paint) {
  if (a === b) return { c: PAINTS[a].c, name: PAINTS[a].name, emoji: "🎨" };
  return MIXES[[a, b].sort().join("+")];
}

/** Sprouts & Explorers: tip two paint pots into the bowl and discover new colours. */
export function PaintPots({ lens }: { lens: AgeTier }) {
  const explorers = lens === "explorers";
  const [bowl, setBowl] = useState<Paint[]>([]);
  const [mixed, setMixed] = useState(false);
  const [found, setFound] = useState<string[]>([]);
  const [t, setT] = useState(0);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const goal = useGoal("colour-mixing", explorers ? 4 : 3);
  const report = useReportState();
  const speak = useSpeak();
  const result = bowl.length === 2 ? mix(bowl[0], bowl[1]) : null;
  const target = TARGETS[t % TARGETS.length];
  const paints = (explorers ? ["red", "yellow", "blue", "white"] : ["red", "yellow", "blue"]) as Paint[];

  useEffect(() => {
    report(`Paint pots (${lens}): bowl has ${bowl.join(" + ") || "nothing"}${mixed && result ? ` → ${result.name}` : ""}. Found: ${found.join(", ") || "none"}.${explorers ? ` Challenge: make ${target}.` : ""}`);
  }, [lens, bowl, mixed, result, found, explorers, target, report]);

  function add(p: Paint) {
    if (bowl.length >= 2 || mixed) return;
    buzz(10);
    setBowl((b) => [...b, p]);
    void speak(PAINTS[p].name);
  }

  function stir() {
    if (!result) return;
    setMixed(true);
    buzz([20, 30, 20]);
    const isNew = !found.includes(result.name) && result.name !== PAINTS[bowl[0]].name;
    void speak(`${PAINTS[bowl[0]].name} and ${PAINTS[bowl[1]].name} make ${result.name}!`);
    if (isNew) setFound((f) => [...f, result.name]);
    if (explorers) {
      const ok = result.name === target;
      goal.hit(ok);
      setVerdict(ok);
      if (ok) setT((n) => n + 1);
    } else if (isNew && SECONDARY.includes(result.name)) goal.hit(true);
  }

  function empty() {
    setBowl([]);
    setMixed(false);
    setVerdict(null);
  }

  return (
    <div className="card space-y-5 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-xl font-semibold">{explorers ? `🎯 Make ${target}!` : "🎨 Mix two colours"}</p>
        <GoalChip score={goal.score} goal={goal.goal} />
      </div>
      <div className={`grid gap-3 ${paints.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
        {paints.map((p) => (
          <button key={p} type="button" onClick={() => add(p)} disabled={bowl.length >= 2 || mixed} className="flex flex-col items-center gap-1 rounded-3xl bg-cream p-3 transition hover:scale-105 disabled:opacity-50" aria-label={`Add ${PAINTS[p].name} paint`}>
            <span className="block size-14 rounded-b-3xl rounded-t-lg border-4 border-ink/20" style={{ background: PAINTS[p].c }} />
            <span className="text-sm font-bold capitalize">{PAINTS[p].name}</span>
          </button>
        ))}
      </div>

      <div className="relative mx-auto grid size-52 place-items-center">
        <div className="absolute inset-x-4 bottom-4 top-14 rounded-b-[5rem] border-8 border-ink/15 bg-paper shadow-inner" />
        <div
          className={`absolute inset-x-8 bottom-8 top-20 rounded-b-[4rem] transition-all duration-1000 ${mixed ? "animate-spin-slow" : ""}`}
          style={{
            background: mixed && result ? result.c : bowl.length === 0 ? "transparent" : bowl.length === 1 ? PAINTS[bowl[0]].c : `linear-gradient(90deg, ${PAINTS[bowl[0]].c} 50%, ${PAINTS[bowl[1]].c} 50%)`,
            animationDuration: "6s",
          }}
        />
        {mixed && result && <span className="relative mt-16 animate-pop text-5xl" aria-hidden>{result.emoji}</span>}
        {bowl.length === 0 && <span className="relative mt-16 text-sm font-semibold text-ink-soft">Tap two pots</span>}
      </div>

      {mixed && result ? (
        <div className="animate-pop space-y-3 rounded-2xl bg-leaf/15 p-3 text-center">
          <p className="font-display text-2xl font-bold capitalize">
            {PAINTS[bowl[0]].name} + {PAINTS[bowl[1]].name} = <span style={{ color: result.c === "#ffffff" ? undefined : result.c }}>{result.name}</span>
          </p>
          {verdict === true && <p className="text-sm font-semibold">🎯 Challenge complete!</p>}
          {verdict === false && <p className="text-sm">That&apos;s not {target} — which two colours might make it?</p>}
          <button type="button" onClick={empty} className="btn btn-sun w-full">🫧 Wash the bowl & mix again</button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button type="button" onClick={stir} disabled={bowl.length < 2} className={`btn flex-1 text-xl ${bowl.length === 2 ? "btn-sun kv-glow" : "btn-ghost"}`}>🥄 {bowl.length === 2 ? "Stir!" : `Pick ${2 - bowl.length} more`}</button>
          {bowl.length > 0 && <button type="button" onClick={empty} className="btn btn-ghost" aria-label="Empty the bowl">↺</button>}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-cream p-3">
        <span className="label">My new colours:</span>
        {found.length === 0 && <span className="text-sm text-ink-soft">none yet</span>}
        {found.map((f) => {
          const m = Object.values(MIXES).find((x) => x.name === f);
          return <span key={f} className="chip bg-paper capitalize"><span className="size-4 rounded-full" style={{ background: m?.c }} />{f}</span>;
        })}
      </div>
    </div>
  );
}
