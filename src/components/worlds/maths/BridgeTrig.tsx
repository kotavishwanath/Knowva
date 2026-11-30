"use client";

import { useEffect, useState } from "react";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;

interface Challenge {
  id: string;
  title: string;
  brief: string;
  unknown: "anchor" | "cable" | "height";
  h: number;
  d: number;
  angle: number;
  answer: number;
  tolerance: number;
  unit: string;
}

const CHALLENGES: Challenge[] = [
  {
    id: "anchor",
    title: "Place the anchor",
    brief: "The tower is 40 m tall. Engineers need each cable to meet the deck at exactly 35°. How far from the tower must the anchor be?",
    unknown: "anchor",
    h: 40,
    d: 40 / Math.tan(rad(35)),
    angle: 35,
    answer: 40 / Math.tan(rad(35)),
    tolerance: 0.6,
    unit: "m",
  },
  {
    id: "cable",
    title: "Order the cable",
    brief: "This tower is 30 m tall and the anchor is 40 m away. How long must the steel cable be?",
    unknown: "cable",
    h: 30,
    d: 40,
    angle: deg(Math.atan(30 / 40)),
    answer: 50,
    tolerance: 0.5,
    unit: "m",
  },
  {
    id: "height",
    title: "Laser rangefinder",
    brief: "Standing 80 m from a tower, your laser to its top reads 26.6° above the ground. How tall is the tower?",
    unknown: "height",
    h: 80 * Math.tan(rad(26.6)),
    d: 80,
    angle: 26.6,
    answer: 80 * Math.tan(rad(26.6)),
    tolerance: 0.8,
    unit: "m",
  },
];

/** Masters lens: design a cable-stayed bridge with right-angled triangles. */
export function BridgeTrig() {
  const [ci, setCi] = useState(0);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<null | { ok: boolean; text: string }>(null);
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const { celebrate } = useMastery();
  const report = useReportState();
  const ch = CHALLENGES[ci];

  useEffect(() => {
    report(`Bridge trig challenge "${ch.title}": ${ch.brief} Learner's answer: ${value || "none"}. Solved ${solved.size}/3.`);
  }, [ch, value, solved, report]);

  function test() {
    const v = Number(value);
    if (!Number.isFinite(v) || v <= 0) return;
    const ok = Math.abs(v - ch.answer) <= ch.tolerance;
    let text: string;
    if (ch.unknown === "anchor") {
      const got = deg(Math.atan(ch.h / v));
      text = ok ? `✅ Cable angle ${got.toFixed(1)}° — bridge approved!` : `The cable meets the deck at ${got.toFixed(1)}° — ${got > 35 ? "too steep" : "too shallow"}. Which ratio links the height, the distance and the angle?`;
    } else if (ch.unknown === "cable") {
      text = ok ? "✅ Perfect fit — no cable wasted!" : `A ${v} m cable ${v < ch.answer ? "won't reach" : "is too long and sags"}. Can you use the two sides you know?`;
    } else {
      text = ok ? `✅ The tower is about ${ch.answer.toFixed(1)} m tall.` : "Not quite. You know the angle and the side next to it — which ratio gives the opposite side?";
    }
    setResult({ ok, text });
    if (ok && !solved.has(ch.id)) {
      buzz([20, 30, 60]);
      const s = new Set(solved).add(ch.id);
      setSolved(s);
      if (s.size >= 2) celebrate("trigonometry");
    }
  }

  function go(i: number) {
    setCi(i);
    setValue("");
    setResult(null);
  }

  // Drawing (scaled to fit)
  const scale = 240 / Math.max(ch.d, ch.h * 1.4, 60);
  const baseY = 210;
  const towerX = 300;
  const anchorX = towerX - ch.d * scale;
  const topY = baseY - ch.h * scale;
  const label = (k: Challenge["unknown"], known: string) => (ch.unknown === k ? "?" : known);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="card space-y-3 p-5">
        <div className="flex flex-wrap gap-2">
          {CHALLENGES.map((c, i) => (
            <button key={c.id} type="button" onClick={() => go(i)} className={`rounded-full px-3 py-1 text-sm font-bold ${i === ci ? "bg-ink text-white" : solved.has(c.id) ? "bg-leaf/20 text-leaf-ink" : "bg-cream"}`}>
              {solved.has(c.id) ? "✓ " : ""}{c.title}
            </button>
          ))}
        </div>
        <svg viewBox="0 0 360 240" className="w-full rounded-2xl bg-linear-to-b from-sky/25 to-cream" role="img" aria-label="Bridge triangle">
          <rect x={0} y={baseY} width={360} height={30} fill="#3a8dff55" />
          <line x1={10} y1={baseY} x2={350} y2={baseY} stroke="#1f1640" strokeWidth={5} />
          <rect x={towerX - 5} y={topY} width={10} height={baseY - topY} fill="#4b4370" />
          <line x1={anchorX} y1={baseY} x2={towerX} y2={topY} stroke={result?.ok ? "#2fbf71" : "#ff8a3d"} strokeWidth={3} />
          <path d={`M ${towerX - 12} ${baseY} V ${baseY - 12} H ${towerX}`} fill="none" stroke="#1f1640" strokeWidth={1.5} />
          <path d={`M ${anchorX + 28} ${baseY} A 28 28 0 0 0 ${anchorX + 28 * Math.cos(rad(ch.angle))} ${baseY - 28 * Math.sin(rad(ch.angle))}`} fill="none" stroke="#8b5cf6" strokeWidth={2} />
          <text x={anchorX + 34} y={baseY - 8} fontSize={11} fill="#5b21b6">{ch.unknown === "cable" ? "" : `${ch.angle}°`}</text>
          <text x={(anchorX + towerX) / 2} y={baseY + 18} textAnchor="middle" fontSize={11} fill="#1f1640">{label("anchor", `${ch.d.toFixed(0)} m`)}</text>
          <text x={towerX + 10} y={(baseY + topY) / 2} fontSize={11} fill="#1f1640">{label("height", `${ch.h.toFixed(0)} m`)}</text>
          <text x={(anchorX + towerX) / 2 - 16} y={(baseY + topY) / 2 - 6} fontSize={11} fill="#c2410c">{label("cable", "")}</text>
          <text x={anchorX - 8} y={baseY - 4} textAnchor="end" fontSize={16}>⚓</text>
        </svg>
        <p className="text-sm">{ch.brief}</p>
      </div>

      <div className="card space-y-4 p-5">
        <label className="block space-y-1">
          <span className="label">Your answer ({ch.unit})</span>
          <div className="flex gap-2">
            <input inputMode="decimal" value={value} onChange={(e) => { setValue(e.target.value.replace(/[^0-9.]/g, "")); setResult(null); }} className="w-32 rounded-xl border-2 border-ink/10 bg-paper px-3 py-2 font-mono" aria-label={`Answer in ${ch.unit}`} />
            <button type="button" onClick={test} className="btn btn-sun py-2">🏗️ Test it</button>
          </div>
        </label>
        {result && <p className={`animate-pop rounded-2xl p-3 text-sm font-semibold ${result.ok ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>{result.text}</p>}
        <div className="rounded-2xl bg-cream p-3 text-sm">
          <p className="font-semibold">🧰 Engineer&apos;s toolkit</p>
          <p className="mt-1 text-ink-soft">Label the triangle first: <strong>opposite</strong> (across from the angle), <strong>adjacent</strong> (next to it), <strong>hypotenuse</strong> (the cable — always longest).</p>
        </div>
        <p className="text-xs text-ink-soft">Solve 2 challenges to unlock mastery · {solved.size}/{CHALLENGES.length}</p>
      </div>
    </div>
  );
}
