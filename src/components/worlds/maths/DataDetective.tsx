"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { useSpeak } from "@/components/play/useSpeak";
import { Feedback, GoalChip, LabGrid, Options, Panel, rng, useGoal } from "@/components/play/kit";

const PETS = [
  { e: "🐶", name: "dogs", c: "#ff8a3d" },
  { e: "🐱", name: "cats", c: "#8b5cf6" },
  { e: "🐰", name: "rabbits", c: "#2fbf71" },
  { e: "🐟", name: "fish", c: "#3a8dff" },
] as const;
const GOAL = 4;

function shuffleOptions(answer: string, wrong: string[], seed: number) {
  const opts = [answer, ...wrong.filter((w) => w !== answer)].filter((v, i, a) => a.indexOf(v) === i).slice(0, 4);
  const shift = seed % opts.length;
  const rotated = [...opts.slice(shift), ...opts.slice(0, shift)];
  return { options: rotated, answer: rotated.indexOf(answer) };
}

function surveyRound(round: number, sprouts: boolean) {
  const r = rng(round + 3);
  const counts = PETS.map(() => r(1, sprouts ? 5 : 9));
  const max = Math.max(...counts);
  if (counts.filter((c) => c === max).length > 1) counts[r(0, 3)] = max + 1;
  const top = counts.indexOf(Math.max(...counts));
  const total = counts.reduce((a, b) => a + b, 0);
  const kind = sprouts ? 0 : round % 3;
  if (kind === 0) {
    const { options, answer } = shuffleOptions(PETS[top].e, PETS.map((p) => p.e), round);
    return { counts, q: "Which pet did most children choose?", options, answer, why: `${PETS[top].e} has the tallest bar — ${counts[top]} children.` };
  }
  if (kind === 1) {
    const a = r(0, 3);
    const b = (a + 1 + (round % 3)) % 4;
    const [hi, lo] = counts[a] >= counts[b] ? [a, b] : [b, a];
    const diff = counts[hi] - counts[lo];
    const { options, answer } = shuffleOptions(String(diff), [String(diff + 1), String(Math.max(0, diff - 1)), String(counts[hi])], round);
    return { counts, q: `How many more chose ${PETS[hi].e} than ${PETS[lo].e}?`, options, answer, why: `${counts[hi]} − ${counts[lo]} = ${diff}.` };
  }
  const { options, answer } = shuffleOptions(String(total), [String(total + 2), String(total - 1), String(max)], round);
  return { counts, q: "How many children were asked altogether?", options, answer, why: `Add every bar: ${counts.join(" + ")} = ${total}.` };
}

function averagesRound(round: number, masters: boolean) {
  const r = rng(round + 50);
  const n = masters ? 7 : 5;
  const data = Array.from({ length: n }, () => r(0, 6));
  if (masters) data[r(0, n - 1)] = r(12, 15); // an outlier to argue about
  const sorted = [...data].sort((a, b) => a - b);
  const total = data.reduce((a, b) => a + b, 0);
  const mean = Math.round((total / n) * 10) / 10;
  const median = sorted[Math.floor(n / 2)];
  const counts = new Map<number, number>();
  data.forEach((d) => counts.set(d, (counts.get(d) ?? 0) + 1));
  const best = Math.max(...counts.values());
  const modes = [...counts].filter(([, c]) => c === best).map(([v]) => v);
  const range = sorted[n - 1] - sorted[0];
  const kinds = masters ? ["mean", "median", "range", "best"] : ["mean", "median", "mode", "range"];
  const kind = kinds[round % kinds.length];
  if (kind === "mean") return { data, q: "What is the mean (share it out equally)?", ...shuffleOptions(String(mean), [String(median), String(Math.round(total / (n - 1))), String(total)], round), why: `Total ${total} ÷ ${n} matches = ${mean}.` };
  if (kind === "median") return { data, q: "What is the median (middle value in order)?", ...shuffleOptions(String(median), [String(mean), String(sorted[0]), String(sorted[n - 1])], round), why: `In order: ${sorted.join(", ")} → middle is ${median}.` };
  if (kind === "mode" && modes.length === 1) return { data, q: "What is the mode (most common)?", ...shuffleOptions(String(modes[0]), [String(median), String(mean), String(sorted[n - 1])], round), why: `${modes[0]} appears ${best} times.` };
  if (kind === "best") return { data, q: "One huge score! Which average describes a typical match best?", ...shuffleOptions("Median", ["Mean", "Range"], round), why: `The outlier drags the mean up to ${mean}; the median (${median}) ignores it.` };
  return { data, q: "What is the range (biggest − smallest)?", ...shuffleOptions(String(range), [String(sorted[n - 1]), String(range + 1), String(mean)], round), why: `${sorted[n - 1]} − ${sorted[0]} = ${range}.` };
}

/** Sprouts → Masters: pictograms and bar charts, then mean, median, mode, range and outliers. */
export function DataDetective({ lens }: { lens: AgeTier }) {
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = useGoal("data-handling", GOAL);
  const report = useReportState();
  const speak = useSpeak();
  const survey = lens === "sprouts" || lens === "explorers";
  const s = survey ? surveyRound(round, lens === "sprouts") : null;
  const a = survey ? null : averagesRound(round, lens === "masters");
  const q = (s ?? a)!;

  useEffect(() => {
    report(`Data detective (${lens}). Question: ${q.q} Data: ${s ? s.counts.join(", ") : a!.data.join(", ")}. Score ${goal.score}/${GOAL}.`);
  }, [lens, q.q, s, a, goal.score, report]);

  function pick(i: number) {
    setPicked(i);
    goal.hit(i === q.answer);
    if (lens === "sprouts") void speak(i === q.answer ? "Yes! Well done!" : q.why);
  }

  function next() {
    setRound((n) => n + 1);
    setPicked(null);
  }

  const max = s ? Math.max(...s.counts) : Math.max(...a!.data, 1);
  return (
    <LabGrid>
      <Panel title={survey ? "🗳️ Class pet survey" : `⚽ Goals scored in ${a!.data.length} matches`} right={<GoalChip score={goal.score} goal={GOAL} />}>
        {s && lens === "sprouts" ? (
          <div className="space-y-2">
            {PETS.map((p, i) => (
              <div key={p.e} className="flex items-center gap-2 rounded-2xl bg-cream p-2">
                <span className="text-3xl" aria-hidden>{p.e}</span>
                <span className="flex flex-wrap gap-1 text-2xl" aria-label={`${s.counts[i]} ${p.name}`}>
                  {Array.from({ length: s.counts[i] }, (_, k) => <span key={k}>{p.e}</span>)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <svg viewBox="0 0 320 200" className="h-auto w-full" role="img" aria-label={s ? `Bar chart: ${PETS.map((p, i) => `${p.name} ${s.counts[i]}`).join(", ")}` : `Goals: ${a!.data.join(", ")}`}>
            {Array.from({ length: max + 1 }, (_, v) => (
              <g key={v}>
                <line x1={34} x2={312} y1={180 - (v / max) * 160} y2={180 - (v / max) * 160} stroke="#1f164014" />
                <text x={26} y={184 - (v / max) * 160} fontSize={11} textAnchor="end" fill="#4b4370">{v}</text>
              </g>
            ))}
            {(s ? s.counts : a!.data).map((v, i, arr) => {
              const w = 270 / arr.length;
              const x = 40 + i * w;
              const h = (v / max) * 160;
              return (
                <g key={i}>
                  <rect x={x + w * 0.15} y={180 - h} width={w * 0.7} height={h} rx={6} fill={s ? PETS[i].c : "#8b5cf6"} />
                  <text x={x + w / 2} y={196} fontSize={s ? 16 : 11} textAnchor="middle">{s ? PETS[i].e : `M${i + 1}`}</text>
                </g>
              );
            })}
          </svg>
        )}
        {a && <p className="rounded-2xl bg-cream p-3 text-center font-mono text-lg font-bold">{a.data.join(", ")}</p>}
      </Panel>

      <Panel title="🔎 Question">
        <p className="font-display text-xl font-semibold">{q.q}</p>
        <Options options={q.options} answer={q.answer} picked={picked} onPick={pick} big={lens === "sprouts"} />
        {picked !== null && (
          <Feedback ok={picked === q.answer}>
            {picked === q.answer ? "✅ Correct! " : "💡 "}
            {q.why}
            <button type="button" onClick={next} className="btn btn-sun mt-3 w-full">Next question →</button>
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">
          🧠 {survey ? "A bar chart is a pictogram that grew up: the taller the bar, the more people chose it." : "Mean = share it out · Median = middle in order · Mode = most common · Range = how spread out."}
        </p>
      </Panel>
    </LabGrid>
  );
}
