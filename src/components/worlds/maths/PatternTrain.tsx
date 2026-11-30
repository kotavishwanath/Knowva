"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { pick, rint, shuffle } from "@/lib/tricks";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

interface Round {
  cars: string[];
  question: string;
  answer: string;
  choices: string[];
  explain: string;
}

const EMOJI_SETS = [
  ["🍎", "🍌", "🍇"],
  ["🐶", "🐱", "🐭"],
  ["🔴", "🔵", "🟡"],
  ["⭐", "🌙", "☀️"],
  ["🚗", "🚌", "🚲"],
] as const;
const UNITS = ["AB", "AAB", "ABB", "ABC"] as const;
const GOAL = 5;

const rule = (d: number, c: number) => `${d}n${c === 0 ? "" : c > 0 ? ` + ${c}` : ` − ${-c}`}`;

function makeRound(lens: AgeTier): Round {
  if (lens === "sprouts") {
    const set = pick(EMOJI_SETS);
    const unit = pick(UNITS);
    const item = (i: number) => set["ABC".indexOf(unit[i % unit.length])];
    const shown = unit.length * 2 + rint(0, unit.length - 1);
    return {
      cars: Array.from({ length: shown }, (_, i) => item(i)),
      question: "What comes next?",
      answer: item(shown),
      choices: shuffle([...set]),
      explain: `The pattern repeats: ${unit.split("").map((c) => set["ABC".indexOf(c)]).join(" ")}, then again!`,
    };
  }
  if (lens === "explorers") {
    if (Math.random() < 0.25) {
      const start = pick([1, 2, 3, 5] as const);
      const seq = [start, start * 2, start * 4, start * 8];
      const ans = start * 16;
      return { cars: seq.map(String), question: "What comes next?", answer: String(ans), choices: shuffle([ans, start * 12, start * 10]).map(String), explain: "Each carriage is DOUBLE the one before." };
    }
    const step = pick([2, 3, 4, 5, 10, -2, -3, -5] as const);
    const start = step > 0 ? rint(1, 20) : rint(40, 60);
    const seq = Array.from({ length: 4 }, (_, i) => start + i * step);
    const ans = start + 4 * step;
    return {
      cars: seq.map(String),
      question: "What comes next?",
      answer: String(ans),
      choices: shuffle([...new Set([ans, ans + step, ans + 1, ans - 1])].slice(0, 3)).map(String),
      explain: `Each carriage ${step > 0 ? "adds" : "takes away"} ${Math.abs(step)}.`,
    };
  }
  const d = rint(2, 9);
  const a = rint(1, 12);
  const c = a - d;
  const seq = Array.from({ length: 4 }, (_, i) => a + i * d);
  if (Math.random() < 0.5) {
    const ans = a + 9 * d;
    return {
      cars: seq.map(String),
      question: "What number is on carriage 10?",
      answer: String(ans),
      choices: shuffle([ans, ans + d, ans - d, a + 10 * d].filter((v, i, arr) => arr.indexOf(v) === i)).map(String),
      explain: `Rule: ${rule(d, c)}. Carriage 10 → ${d} × 10 ${c >= 0 ? "+" : "−"} ${Math.abs(c)} = ${ans}.`,
    };
  }
  const correct = rule(d, c);
  const wrong = [rule(a, d), `n + ${d}`, rule(d, a)].filter((w) => w !== correct);
  return {
    cars: seq.map(String),
    question: "Which rule makes carriage n?",
    answer: correct,
    choices: shuffle([correct, ...new Set(wrong)].slice(0, 4)),
    explain: `It goes up by ${d} each time, so start with ${d}n. Carriage 1 should be ${a}, and ${d} × 1 ${c >= 0 ? "+" : "−"} ${Math.abs(c)} = ${a}.`,
  };
}

/** Sprouts → Builders: spot the pattern and predict the next carriage (repeating → arithmetic → nth term). */
export function PatternTrain({ lens }: { lens: AgeTier }) {
  const [round, setRound] = useState<Round>(() => makeRound(lens));
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const { celebrate } = useMastery();
  const report = useReportState();
  const speak = useSpeak();
  const sprouts = lens === "sprouts";
  const done = picked !== null;
  const right = picked === round.answer;

  useEffect(() => {
    report(`Pattern train (${lens}): ${round.cars.join(", ")}, ? — ${round.question} Correct so far: ${correct}.`);
  }, [lens, round, correct, report]);

  function choose(c: string) {
    if (done) return;
    setPicked(c);
    if (c === round.answer) {
      buzz([20, 30, 60]);
      const n = correct + 1;
      setCorrect(n);
      if (n >= GOAL) celebrate("patterns-sequences");
      if (sprouts) void speak("Choo choo! You got it!");
    } else {
      buzz(80);
      if (sprouts) void speak("Good try! Look at the pattern again.");
    }
  }

  function next() {
    setRound(makeRound(lens));
    setPicked(null);
  }

  return (
    <div className="card space-y-6 p-6">
      <div className="flex items-center justify-between gap-3">
        <p className={`font-display font-semibold ${sprouts ? "text-3xl" : "text-xl"}`}>{round.question}</p>
        <div className="flex items-center gap-2">
          {sprouts && (
            <button type="button" onClick={() => void speak("Look at the train. What comes next?")} className="rounded-full bg-cream px-3 py-1 text-2xl" aria-label="Hear the question">🔊</button>
          )}
          <span className="chip bg-sun/40">🚂 {Math.min(correct, GOAL)}/{GOAL}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-end gap-2 overflow-x-auto rounded-3xl bg-linear-to-b from-sky/15 to-leaf/20 p-4" aria-label="Pattern train">
        <span className="text-5xl" aria-hidden>🚂</span>
        {round.cars.map((c, i) => (
          <span key={i} className={`grid min-w-14 place-items-center rounded-xl border-b-4 border-ink/30 bg-paper px-2 py-2 font-display font-bold shadow ${sprouts ? "text-4xl" : "text-2xl"}`}>
            {c}
          </span>
        ))}
        <span className={`grid min-w-14 place-items-center rounded-xl border-4 border-dashed border-grape bg-grape/10 px-2 py-2 font-display font-bold ${sprouts ? "text-4xl" : "text-2xl"} ${done ? "" : "animate-pulse"}`}>
          {done ? round.answer : "?"}
        </span>
      </div>

      <div className={`grid gap-3 ${round.choices.length > 3 ? "grid-cols-2" : "grid-cols-3"}`}>
        {round.choices.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => choose(c)}
            disabled={done}
            className={`rounded-2xl py-4 font-display font-bold transition ${sprouts ? "text-5xl" : "text-2xl"} ${
              !done ? "bg-cream hover:bg-sun/40" : c === round.answer ? "bg-leaf text-white" : c === picked ? "bg-berry/20" : "bg-cream opacity-50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {done && (
        <div className={`animate-pop rounded-2xl p-4 ${right ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
          <p className="font-semibold">{right ? "✅ Spot on!" : `Not quite — it's ${round.answer}.`}</p>
          <p className="text-sm text-ink">{round.explain}</p>
          <button type="button" onClick={next} className="btn btn-sun mt-3 py-2">Next train →</button>
        </div>
      )}
    </div>
  );
}
