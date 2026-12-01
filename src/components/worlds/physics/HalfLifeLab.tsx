"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";
import { Feedback, GoalChip, LabGrid, Options, Panel, useGoal } from "@/components/play/kit";

const N = 100;
const RADIATION = [
  { id: "alpha", sym: "α", name: "Alpha", stops: 0, c: "#ef4444", note: "Big, slow helium nuclei — stopped by a sheet of paper (or skin)." },
  { id: "beta", sym: "β", name: "Beta", stops: 1, c: "#3a8dff", note: "Fast electrons — get through paper, stopped by a few mm of aluminium." },
  { id: "gamma", sym: "γ", name: "Gamma", stops: 2, c: "#22c55e", note: "Electromagnetic waves — only thick lead or concrete cuts them down." },
] as const;
const BARRIERS = ["📄 Paper", "🥫 Aluminium", "🧱 Lead"];

/** Builders & Masters: random decay that still halves like clockwork, and which shield stops α, β and γ. */
export function HalfLifeLab({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const [decayed, setDecayed] = useState<boolean[]>(() => Array(N).fill(false));
  const [history, setHistory] = useState<number[]>([N]);
  const [guess, setGuess] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<null | boolean>(null);
  const [ray, setRay] = useState(0);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = useGoal("radioactivity", 3);
  const report = useReportState();
  const left = decayed.filter((d) => !d).length;
  const options = [`About ${Math.round(left / 2)}`, `About ${Math.round(left / 4)}`, `Still ${left}`];

  const quiz = masters
    ? (() => {
        const start = [80, 160, 400][round % 3];
        const half = [5, 8, 3][round % 3];
        const n = [2, 3, 4][round % 3];
        const right = start / 2 ** n;
        return { q: `${start} g of a substance with a half-life of ${half} days. How much is left after ${half * n} days?`, options: [`${right} g`, `${start - right} g`, `${start / 2} g`], answer: 0, why: `${half * n} days = ${n} half-lives: ${start} → ${Array.from({ length: n }, (_, k) => start / 2 ** (k + 1)).join(" → ")} g.` };
      })()
    : { q: `Which shield stops ${RADIATION[round % 3].name.toLowerCase()} radiation?`, options: BARRIERS, answer: RADIATION[round % 3].stops, why: RADIATION[round % 3].note };
  const shift = round % quiz.options.length;
  const qOptions = [...quiz.options.slice(shift), ...quiz.options.slice(0, shift)];
  const qAnswer = qOptions.indexOf(quiz.options[quiz.answer]);

  useEffect(() => {
    report(`Half-life lab (${lens}): ${left}/${N} undecayed after ${history.length - 1} half-lives (history ${history.join(" → ")}). Radiation shown: ${RADIATION[ray].name}. Question: ${quiz.q}`);
  }, [lens, left, history, ray, quiz.q, report]);

  function wait() {
    if (guess === null || left === 0) return;
    // Every surviving nucleus has a 50:50 chance — nobody can say which ones go.
    const next = decayed.map((d) => d || Math.random() < 0.5);
    const now = next.filter((d) => !d).length;
    setDecayed(next);
    setHistory((h) => [...h, now]);
    const ok = guess === 0;
    setVerdict(ok);
    goal.hit(ok);
    buzz(15);
  }

  function reset() {
    setDecayed(Array(N).fill(false));
    setHistory([N]);
    setGuess(null);
    setVerdict(null);
  }

  return (
    <LabGrid>
      <Panel title="☢️ 100 unstable nuclei" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <div className="mx-auto grid max-w-xs grid-cols-10 gap-1" role="img" aria-label={`${left} of ${N} nuclei not yet decayed`}>
          {decayed.map((d, i) => (
            <span key={i} className={`aspect-square rounded-full transition-colors duration-500 ${d ? "bg-ink/15" : "bg-tangerine shadow-[0_0_6px_#ff8a3d]"}`} />
          ))}
        </div>
        <div className="flex h-24 items-end gap-1 rounded-2xl bg-cream p-2" aria-label={`Counts: ${history.join(", ")}`}>
          {history.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] font-bold">{h}</span>
              <span className="w-full rounded-t-md bg-grape" style={{ height: `${(h / N) * 56}px` }} />
            </div>
          ))}
        </div>
        <p className="text-sm font-semibold">Before you wait one half-life: how many will be left?</p>
        <div className="grid grid-cols-3 gap-2">
          {options.map((o, i) => (
            <button key={o} type="button" onClick={() => { setGuess(i); setVerdict(null); }} aria-pressed={guess === i} className={`rounded-2xl px-2 py-2 text-sm font-bold ${guess === i ? "bg-ink text-white" : "bg-cream"}`}>{o}</button>
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={wait} disabled={guess === null || left === 0} className="btn btn-primary flex-1">⏳ Wait one half-life</button>
          <button type="button" onClick={reset} className="btn btn-ghost">↺</button>
        </div>
        {verdict !== null && <Feedback ok={verdict}>{verdict ? "✅ Yes — about half went, even though each one was random!" : "💡 Each nucleus has a 50 : 50 chance per half-life, so about HALF are left every time."}</Feedback>}
      </Panel>
      <Panel title="🛡️ Radiation shields">
        <div className="flex gap-2">
          {RADIATION.map((r, i) => (
            <button key={r.id} type="button" onClick={() => setRay(i)} aria-pressed={ray === i} className={`flex-1 rounded-2xl py-2 font-display font-bold ${ray === i ? "bg-ink text-white" : "bg-cream"}`}>{r.sym} {r.name}</button>
          ))}
        </div>
        <svg viewBox="0 0 320 90" className="h-auto w-full rounded-2xl bg-cream" role="img" aria-label={`${RADIATION[ray].name} radiation is stopped by ${BARRIERS[RADIATION[ray].stops]}`}>
          <text x={6} y={52} fontSize={22}>☢️</text>
          {[0, 1, 2].map((b) => (
            <g key={b}>
              <rect x={95 + b * 75} y={10} width={b === 2 ? 22 : b === 1 ? 10 : 4} height={70} rx={2} fill={["#f8fafc", "#cbd5e1", "#475569"][b]} stroke="#1f164033" />
              <text x={100 + b * 75} y={88} fontSize={9} textAnchor="middle">{BARRIERS[b].split(" ")[1]}</text>
            </g>
          ))}
          <line x1={36} y1={45} x2={95 + RADIATION[ray].stops * 75} y2={45} stroke={RADIATION[ray].c} strokeWidth={5} strokeDasharray={ray === 2 ? "2 4" : undefined} />
          {ray === 2 && <line x1={117 + 150} y1={45} x2={312} y2={45} stroke={RADIATION[ray].c} strokeWidth={2} strokeDasharray="2 6" opacity={0.6} />}
        </svg>
        <p className="text-sm">{RADIATION[ray].note}</p>
        <p className="font-display text-lg font-semibold">{quiz.q}</p>
        <Options options={qOptions} answer={qAnswer} picked={picked} onPick={(i) => { setPicked(i); goal.hit(i === qAnswer); }} cols="grid-cols-1" />
        {picked !== null && (
          <Feedback ok={picked === qAnswer}>
            {picked === qAnswer ? "✅ " : "💡 "}
            {quiz.why}
            <button type="button" onClick={() => { setRound((n) => n + 1); setPicked(null); }} className="btn btn-sun mt-3 w-full">Next →</button>
          </Feedback>
        )}
      </Panel>
    </LabGrid>
  );
}
