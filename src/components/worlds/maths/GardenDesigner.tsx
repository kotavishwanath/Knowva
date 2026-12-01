"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Panel, Stepper, useGoal } from "@/components/play/kit";

type Challenge = { text: string; check: (w: number, h: number) => boolean; why: string };

const EXPLORER: Challenge[] = [
  { text: "Make a garden with an area of 12 m²", check: (w, h) => w * h === 12, why: "12 = 3 × 4, 2 × 6 or 1 × 12 — lots of gardens have the same area!" },
  { text: "Make a garden that needs exactly 14 m of fence", check: (w, h) => 2 * (w + h) === 14, why: "Fence = 2 × (length + width), so length + width must be 7." },
  { text: "Make a square garden with an area of 16 m²", check: (w, h) => w === h && w * h === 16, why: "4 × 4 = 16 — a square number!" },
  { text: "Make area 18 m² with a fence of 18 m", check: (w, h) => w * h === 18 && 2 * (w + h) === 18, why: "3 × 6: area 18 and fence 2 × 9 = 18." },
];
const BUILDER: Challenge[] = [
  { text: "With 20 m of fence, make the BIGGEST garden you can", check: (w, h) => 2 * (w + h) === 20 && w * h === 25, why: "5 × 5 = 25 m² — for a fixed fence, a square holds the most." },
  { text: "Make area 24 m² with the SHORTEST fence", check: (w, h) => w * h === 24 && 2 * (w + h) === 20, why: "4 × 6 needs 20 m — the closest to a square wins." },
  { text: "Make a garden where the area and perimeter are the same number", check: (w, h) => w * h === 2 * (w + h), why: "4 × 4 or 3 × 6 — area = perimeter (in different units!)." },
  { text: "Make perimeter 16 m with the SMALLEST possible area", check: (w, h) => 2 * (w + h) === 16 && w * h === 7, why: "1 × 7 = 7 m² — long and thin squeezes the area." },
];

/** Explorers & Builders: drag a rectangle garden — fence (perimeter) vs grass (area), then optimise. */
export function GardenDesigner({ lens }: { lens: AgeTier }) {
  const list = lens === "builders" ? BUILDER : EXPLORER;
  const [w, setW] = useState(3);
  const [h, setH] = useState(2);
  const [ci, setCi] = useState(0);
  const [result, setResult] = useState<null | boolean>(null);
  const goal = useGoal("area-perimeter", 3);
  const report = useReportState();
  const c = list[ci % list.length];
  const area = w * h;
  const perimeter = 2 * (w + h);
  const cell = Math.min(26, Math.floor(260 / Math.max(w, h)));

  useEffect(() => {
    report(`Garden designer (${lens}): ${w} m × ${h} m → area ${area} m², fence ${perimeter} m. Challenge: ${c.text}. Score ${goal.score}/3.`);
  }, [lens, w, h, area, perimeter, c.text, goal.score, report]);

  function check() {
    const ok = c.check(w, h);
    setResult(ok);
    goal.hit(ok);
  }

  const change = (set: (v: number) => void) => (v: number) => {
    set(v);
    setResult(null);
  };

  return (
    <LabGrid>
      <Panel title="🌱 Your garden" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <div className="grid place-items-center rounded-3xl bg-leaf/10 p-3">
          <svg viewBox={`0 0 ${w * cell + 20} ${h * cell + 20}`} className="h-auto max-h-80 w-full" role="img" aria-label={`Garden ${w} by ${h} metres`}>
            {Array.from({ length: w * h }, (_, i) => (
              <rect key={i} x={10 + (i % w) * cell} y={10 + Math.floor(i / w) * cell} width={cell - 2} height={cell - 2} rx={3} fill="#2fbf71" opacity={0.75} />
            ))}
            <rect x={8} y={8} width={w * cell + 2} height={h * cell + 2} fill="none" stroke="#b24a07" strokeWidth={4} strokeDasharray="6 4" rx={4} />
          </svg>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Stepper label="Length (m)" value={w} min={1} max={12} onChange={change(setW)} />
          <Stepper label="Width (m)" value={h} min={1} max={12} onChange={change(setH)} />
        </div>
        <div className="grid grid-cols-2 gap-3 text-center">
          <p className="rounded-2xl bg-leaf/15 p-3"><span className="label block">🟩 Grass (area)</span><span className="font-mono text-2xl font-bold">{area} m²</span></p>
          <p className="rounded-2xl bg-tangerine/15 p-3"><span className="label block">🪵 Fence (perimeter)</span><span className="font-mono text-2xl font-bold">{perimeter} m</span></p>
        </div>
      </Panel>

      <Panel title="🎯 Challenge">
        <p className="font-display text-xl font-semibold">{c.text}</p>
        {result === null ? (
          <button type="button" onClick={check} className="btn btn-primary w-full">Check my garden</button>
        ) : (
          <Feedback ok={result}>
            {result ? `✅ ${c.why}` : `Not yet — your garden is ${area} m² with ${perimeter} m of fence. Keep adjusting!`}
            {result && (
              <button type="button" onClick={() => { setCi((n) => n + 1); setResult(null); }} className="btn btn-sun mt-3 w-full">Next challenge →</button>
            )}
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">
          🧠 Area counts the squares <em>inside</em> (length × width). Perimeter walks <em>around</em> the edge: 2 × (length + width).
        </p>
      </Panel>
    </LabGrid>
  );
}
