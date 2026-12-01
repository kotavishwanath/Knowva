"use client";

import { useEffect, useState } from "react";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Options, Panel, rng, useGoal } from "@/components/play/kit";

const SUP = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const sup = (n: number) => (n < 0 ? "⁻" : "") + String(Math.abs(n)).split("").map((d) => SUP[Number(d)]).join("");
const SQUARES = [4, 9, 16, 25, 36, 49, 64, 81, 100];

function indexQuestion(round: number) {
  const r = rng(round + 41);
  const b = [2, 3, 5, 7, 10][r(0, 4)];
  const m = r(2, 6);
  const n = r(2, 5);
  const kind = round % 4;
  const make = (q: string, right: string, wrong: string[], why: string) => {
    const all = [right, ...wrong.filter((w) => w !== right)].slice(0, 3);
    const shift = round % all.length;
    const options = [...all.slice(shift), ...all.slice(0, shift)];
    return { q, options, answer: options.indexOf(right), why };
  };
  if (kind === 0) return make(`${b}${sup(m)} × ${b}${sup(n)}`, `${b}${sup(m + n)}`, [`${b}${sup(m * n)}`, `${b * b}${sup(m + n)}`], `Multiplying: add the powers — ${m} + ${n} = ${m + n}.`);
  if (kind === 1) return make(`${b}${sup(m + n)} ÷ ${b}${sup(n)}`, `${b}${sup(m)}`, [`${b}${sup(m + n + n)}`, `${b}${sup(Math.max(1, Math.round((m + n) / n)))}`], `Dividing: subtract the powers — ${m + n} − ${n} = ${m}.`);
  if (kind === 2) return make(`(${b}${sup(m)})${sup(n)}`, `${b}${sup(m * n)}`, [`${b}${sup(m + n)}`, `${b}${sup(m)}`], `Power of a power: multiply — ${m} × ${n} = ${m * n}.`);
  return make(`${b}${sup(-n)}`, `1/${b ** n}`, [`−${b ** n}`, `${b}/${n}`], `A negative power means “one over”: ${b}${sup(-n)} = 1/${b}${sup(n)} = 1/${b ** n}.`);
}

function surd(round: number) {
  const r = rng(round + 9);
  const a = r(2, 6);
  const b = [2, 3, 5, 6, 7][r(0, 4)];
  return { n: a * a * b, a, b, square: a * a };
}

/** Masters: laws of indices as a quick-fire game, and surds simplified by pulling out the biggest square factor. */
export function PowerLab() {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [factor, setFactor] = useState<number | null>(null);
  const goal = useGoal("indices-surds", 4);
  const report = useReportState();
  const iq = indexQuestion(round);
  const s = surd(round);
  const factorOk = factor === s.square;

  useEffect(() => {
    report(`Power lab: index question ${iq.q}; surd √${s.n}. Score ${goal.score}/4.`);
  }, [iq.q, s.n, goal.score, report]);

  function pickFactor(f: number) {
    if (factor === s.square) return;
    setFactor(f);
    goal.hit(f === s.square);
  }

  function next() {
    setRound((n) => n + 1);
    setPicked(null);
    setFactor(null);
  }

  return (
    <LabGrid>
      <Panel title="⚡ Index laws" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <p className="rounded-3xl bg-cream p-5 text-center font-mono text-4xl font-bold">{iq.q}</p>
        <Options options={iq.options} answer={iq.answer} picked={picked} onPick={(i) => { setPicked(i); goal.hit(i === iq.answer); }} cols="grid-cols-3" />
        {picked !== null && <Feedback ok={picked === iq.answer}>{picked === iq.answer ? "✅ " : "💡 "}{iq.why}</Feedback>}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">🧠 Write it out: 2³ × 2² = (2·2·2)·(2·2) — five 2s, so 2⁵. Multiply → add powers; divide → subtract; power of a power → multiply.</p>
      </Panel>

      <Panel title="√ Surd simplifier">
        <p className="text-center font-mono text-4xl font-bold">√{s.n}</p>
        <p className="text-sm font-semibold">Which is the biggest square number that divides {s.n}?</p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {SQUARES.filter((q) => q <= s.n).map((q) => {
            const divides = s.n % q === 0;
            return (
              <button
                key={q}
                type="button"
                onClick={() => pickFactor(q)}
                className={`rounded-2xl py-2 font-mono font-bold transition ${factor === q ? (q === s.square ? "bg-leaf text-white" : "bg-berry/20") : "bg-cream hover:bg-sun/40"}`}
              >
                {q}
                <span className="block text-[10px] font-normal">{factor === q ? (divides ? (q === s.square ? "biggest ✓" : "divides — any bigger?") : "doesn't divide") : "\u00a0"}</span>
              </button>
            );
          })}
        </div>
        {factorOk && (
          <Feedback ok>
            √{s.n} = √({s.square} × {s.b}) = √{s.square} × √{s.b} = <strong>{s.a}√{s.b}</strong>
          </Feedback>
        )}
        <button type="button" onClick={next} disabled={picked === null && !factorOk} className="btn btn-sun w-full">Next pair →</button>
      </Panel>
    </LabGrid>
  );
}
