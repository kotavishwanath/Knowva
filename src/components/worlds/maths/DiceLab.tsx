"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { rint, shuffle } from "@/lib/tricks";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const MIN_ROLLS = 500;
const OUTCOMES: Record<1 | 2, readonly number[]> = { 1: [1, 2, 3, 4, 5, 6], 2: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] };

function roll(times: number, dice: 1 | 2): number[] {
  const out: number[] = [];
  for (let i = 0; i < times; i++) out.push(dice === 1 ? rint(1, 6) : rint(1, 6) + rint(1, 6));
  return out;
}

/** Number of ways to make each outcome (one die: 1 way each; two dice: 1,2,3,4,5,6,5,4,3,2,1 for sums 2–12). */
const ways = (dice: 1 | 2, v: number) => (dice === 1 ? 1 : 6 - Math.abs(v - 7));

interface Quiz {
  q: string;
  answer: string;
  choices: string[];
  why: string;
}

function quizFor(dice: 1 | 2): Quiz[] {
  if (dice === 1)
    return [
      { q: "What's the chance of rolling a 4?", answer: "1⁄6", choices: shuffle(["1⁄6", "1⁄4", "4⁄6"]), why: "6 equally likely faces, and one of them is a 4." },
      { q: "What's the chance of rolling an even number?", answer: "1⁄2", choices: shuffle(["1⁄2", "1⁄6", "2⁄6"]), why: "2, 4 and 6 are even: 3 out of 6 = 1⁄2." },
      { q: "What's the chance of rolling a 7?", answer: "0 (impossible)", choices: shuffle(["0 (impossible)", "1⁄7", "1⁄6"]), why: "A normal die only goes up to 6!" },
    ];
  return [
    { q: "What's the chance the two dice add to 7?", answer: "6⁄36 = 1⁄6", choices: shuffle(["6⁄36 = 1⁄6", "1⁄11", "7⁄36"]), why: "1+6, 2+5, 3+4, 4+3, 5+2, 6+1 → 6 of the 36 combinations." },
    { q: "What's the chance of a double 6?", answer: "1⁄36", choices: shuffle(["1⁄36", "1⁄12", "2⁄36"]), why: "Only 6 + 6 works: 1 of 36 combinations." },
    { q: "Why is 7 the most common total?", answer: "It can be made the most ways", choices: shuffle(["It can be made the most ways", "7 is a lucky number", "Dice are weighted"]), why: "6 different combinations make 7 — more than any other total." },
  ];
}

/** Builders & Masters: experimental vs theoretical probability — roll hundreds of dice and watch the bars settle. */
export function DiceLab({ lens }: { lens: AgeTier }) {
  const [dice, setDice] = useState<1 | 2>(lens === "masters" ? 2 : 1);
  const [quiz, setQuiz] = useState<Quiz[]>(() => quizFor(lens === "masters" ? 2 : 1));
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [last, setLast] = useState<number[]>([]);
  const [prediction, setPrediction] = useState<string | null>(null);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [quizRight, setQuizRight] = useState(0);
  const { celebrate } = useMastery();
  const report = useReportState();

  const outcomes = OUTCOMES[dice];
  const total = outcomes.reduce<number>((s, v) => s + (counts[v] ?? 0), 0);
  const totalWays = dice === 1 ? 6 : 36;
  const maxShare = Math.max(...outcomes.map((v) => Math.max((counts[v] ?? 0) / Math.max(total, 1), ways(dice, v) / totalWays)));
  const q = quiz[qi % quiz.length];
  const predictionOptions = dice === 1 ? ["1", "6", "All equally likely"] : ["2", "7", "12", "All equally likely"];
  const bestPrediction = dice === 1 ? "All equally likely" : "7";

  useEffect(() => {
    report(
      `Dice lab (${dice} ${dice === 1 ? "die" : "dice"}): ${total} rolls. Prediction: ${prediction ?? "none"}. Counts: ${outcomes.map((v) => `${v}:${counts[v] ?? 0}`).join(" ")}.`,
    );
  }, [dice, total, prediction, counts, outcomes, report]);

  function doRoll(times: number) {
    const results = roll(times, dice);
    setLast(results.slice(-3));
    setCounts((c) => {
      const next = { ...c };
      for (const r of results) next[r] = (next[r] ?? 0) + 1;
      return next;
    });
    buzz(10);
  }

  function switchDice(d: 1 | 2) {
    setDice(d);
    setQuiz(quizFor(d));
    setCounts({});
    setLast([]);
    setPrediction(null);
    setQi(0);
    setPicked(null);
  }

  function answer(c: string) {
    if (picked) return;
    setPicked(c);
    if (c === q.answer) {
      buzz([20, 30, 60]);
      const n = quizRight + 1;
      setQuizRight(n);
      if (n >= 2) celebrate("probability");
    } else buzz(80);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {([1, 2] as const).map((d) => (
              <button key={d} type="button" onClick={() => switchDice(d)} aria-pressed={dice === d} className={`rounded-full px-3 py-1 text-sm font-bold ${dice === d ? "bg-ink text-white" : "bg-cream"}`}>
                {d === 1 ? "🎲 One die" : "🎲🎲 Two dice (add)"}
              </button>
            ))}
          </div>
          <span className="chip bg-cream font-mono">Rolls: {total}</span>
        </div>

        {!prediction ? (
          <div className="rounded-2xl bg-grape/10 p-4">
            <p className="font-semibold">🔮 Before you roll: which {dice === 1 ? "number" : "total"} will come up most often?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {predictionOptions.map((o) => (
                <button key={o} type="button" onClick={() => setPrediction(o)} className="btn btn-ghost py-2">{o}</button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {[1, 10, 100, 1000].map((n) => (
              <button key={n} type="button" onClick={() => doRoll(n)} className={`btn py-2 ${n === 1000 ? "btn-sun" : "btn-ghost"}`}>Roll ×{n}</button>
            ))}
            {last.length > 0 && <span className="font-mono text-sm text-ink-soft">last: {last.join(", ")}</span>}
          </div>
        )}

        <div className="flex h-56 items-end gap-1.5 rounded-2xl bg-cream p-3" role="img" aria-label="Bar chart of results">
          {outcomes.map((v) => {
            const share = total ? (counts[v] ?? 0) / total : 0;
            const theory = ways(dice, v) / totalWays;
            return (
              <div key={v} className="flex h-full flex-1 flex-col">
                <div className="relative flex-1">
                  <div className="absolute inset-x-0 bottom-0 rounded-t-lg bg-sky transition-all duration-500" style={{ height: `${(share / maxShare) * 100}%` }} />
                  <div className="absolute inset-x-0 border-t-2 border-dashed border-berry" style={{ bottom: `${(theory / maxShare) * 100}%` }} title="Theory" />
                </div>
                <span className="mt-1 text-center text-xs font-bold">{v}</span>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-ink-soft">
          <span className="mr-1 inline-block h-3 w-3 rounded bg-sky align-middle" /> your results ·
          <span className="mx-1 inline-block w-4 border-t-2 border-dashed border-berry align-middle" /> what theory predicts ({dice === 1 ? "1 way out of 6 each" : "ways out of 36"})
        </p>
      </div>

      <div className="card space-y-4 p-5">
        {prediction && total >= 100 && (
          <div className="rounded-2xl bg-cream p-3 text-sm">
            You predicted <strong>{prediction}</strong>.{" "}
            {total < MIN_ROLLS
              ? `Keep rolling — with only ${total} rolls, luck still matters a lot.`
              : prediction === bestPrediction
                ? "✅ Your prediction matches the theory!"
                : `Theory says ${bestPrediction === "7" ? "7 is the most likely total" : "every number is equally likely"} — do your bars agree?`}
          </div>
        )}
        {total >= MIN_ROLLS ? (
          <div className="space-y-3">
            <p className="label">Quick check {Math.min(quizRight, 2)}/2</p>
            <p className="font-display text-xl font-semibold">{q.q}</p>
            <div className="grid gap-2">
              {q.choices.map((c) => (
                <button key={c} type="button" disabled={!!picked} onClick={() => answer(c)} className={`rounded-2xl px-4 py-2 text-left font-semibold ${!picked ? "bg-cream hover:bg-sun/40" : c === q.answer ? "bg-leaf text-white" : c === picked ? "bg-berry/20" : "bg-cream opacity-60"}`}>
                  {c}
                </button>
              ))}
            </div>
            {picked && (
              <p className="animate-pop text-sm">
                {q.why}{" "}
                <button type="button" onClick={() => { setQi((i) => i + 1); setPicked(null); }} className="font-bold underline">Next question →</button>
              </p>
            )}
          </div>
        ) : (
          <p className="text-sm text-ink-soft">Roll at least {MIN_ROLLS} times to unlock the probability questions.</p>
        )}
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Big idea:</strong> probability = favourable ways ÷ all equally likely ways. The more you roll, the closer your bars get to the theory line — that&apos;s the <em>law of large numbers</em>.
        </p>
      </div>
    </div>
  );
}
