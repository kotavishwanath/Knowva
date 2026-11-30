"use client";

import { useEffect, useState } from "react";
import { formatMoney, type Region } from "@/lib/regions";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const SCALE: Record<Region, number> = { UK: 1, US: 1, AU: 1.5, IN: 40 };
// Demand: cups/day = A − B·p (p in local currency ÷ scale); cost per cup C.
const A = 200;
const B = 40;
const C = 0.5;

/** Masters lens: run a lemonade empire — quadratic pricing, then compound growth. */
export function LemonadeEmpire({ region }: { region: Region }) {
  const k = SCALE[region];
  const money = (n: number) => formatMoney(n * k, region);
  const report = useReportState();
  const { celebrate } = useMastery();

  // Part A — pricing
  const [price, setPrice] = useState(1.5);
  const [locked, setLocked] = useState<string | null>(null);
  const cups = Math.max(0, A - B * price);
  const profit = (price - C) * cups;
  const best = (A / B + C) / 2;
  const maxProfit = (best - C) * (A - B * best);

  // Part B — compounding
  const [rate, setRate] = useState(8);
  const [n, setN] = useState<1 | 12 | 365>(1);
  const [years, setYears] = useState(15);
  const [doubleGuess, setDoubleGuess] = useState("");
  const [doubleVerdict, setDoubleVerdict] = useState<string | null>(null);
  const P0 = 100;
  const amount = (t: number) => P0 * (1 + rate / 100 / n) ** (n * t);
  const simple = (t: number) => P0 * (1 + (rate / 100) * t);
  const doubling = Math.log(2) / (n * Math.log(1 + rate / 100 / n));

  useEffect(() => {
    report(
      `Lemonade Empire. Price ${price.toFixed(2)} → ${cups.toFixed(0)} cups/day, profit ${profit.toFixed(2)} per day (scaled units). Compounding ${rate}% with n=${n} for ${years} years: ${amount(years).toFixed(0)} from ${P0}.`,
    );
  });

  function lockPrice() {
    const ok = Math.abs(price - best) <= 0.06;
    setLocked(ok ? `🏆 Peak profit! ${money(maxProfit)} per day at ${money(best)}. You found the vertex of the parabola.` : `You make ${money(profit)} a day. Can you squeeze out more? Watch the curve's shape.`);
    if (ok) {
      buzz([20, 20, 60]);
      celebrate("quadratic-optimisation");
    }
  }

  function checkDoubling() {
    const g = Number(doubleGuess);
    if (!Number.isFinite(g) || g <= 0) return;
    const ok = Math.abs(g - doubling) <= 1;
    setDoubleVerdict(ok ? `✅ Yes — about ${doubling.toFixed(1)} years. (Rule of 72: 72 ÷ ${rate} ≈ ${(72 / rate).toFixed(1)})` : `Not quite. Try reading the graph where the curve reaches ${P0 * 2}.`);
    if (ok) celebrate("compound-interest");
  }

  // Profit curve geometry
  const pMax = A / B;
  const W = 360;
  const Hh = 160;
  const curve = Array.from({ length: 41 }, (_, i) => {
    const p = C + (i / 40) * (pMax - C);
    const y = (p - C) * (A - B * p);
    return `${i === 0 ? "M" : "L"} ${(20 + ((p - C) / (pMax - C)) * (W - 40)).toFixed(1)} ${(Hh - 20 - (y / maxProfit) * (Hh - 40)).toFixed(1)}`;
  }).join(" ");
  const dotX = 20 + ((price - C) / (pMax - C)) * (W - 40);
  const dotY = Hh - 20 - (Math.max(0, profit) / maxProfit) * (Hh - 40);

  const maxA = amount(20);
  const growth = (fn: (t: number) => number) =>
    Array.from({ length: 21 }, (_, t) => `${t === 0 ? "M" : "L"} ${(20 + (t / 20) * (W - 40)).toFixed(1)} ${(Hh - 20 - (fn(t) / maxA) * (Hh - 40)).toFixed(1)}`).join(" ");

  return (
    <div className="space-y-6">
      <div className="card grid gap-6 p-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <h3 className="font-display text-2xl font-bold">🍋 Step 1 · Set your price</h3>
          <p className="text-sm text-ink-soft">
            Higher prices earn more per cup, but fewer people buy. Each cup costs you {money(C)} to make.
          </p>
          <label className="block space-y-1">
            <span className="label">Price per cup · {money(price)}</span>
            <input type="range" min={C} max={pMax} step={0.05} value={price} onChange={(e) => { setPrice(Number(e.target.value)); setLocked(null); }} className="w-full" />
          </label>
          <div className="grid grid-cols-3 gap-2 text-center">
            <Stat label="Cups / day" value={cups.toFixed(0)} />
            <Stat label="Margin" value={money(price - C)} />
            <Stat label="Profit / day" value={money(profit)} />
          </div>
          <button type="button" onClick={lockPrice} className="btn btn-sun w-full">🔒 Lock in this price</button>
          {locked && <p className="animate-pop rounded-2xl bg-cream p-3 text-sm font-semibold">{locked}</p>}
          <p className="rounded-2xl bg-ink p-3 font-mono text-xs text-white">
            P(p) = (p − {C})({A} − {B}p)
          </p>
        </div>
        <svg viewBox={`0 0 ${W} ${Hh}`} className="w-full rounded-2xl bg-cream" role="img" aria-label="Profit curve">
          <line x1={20} y1={Hh - 20} x2={W - 20} y2={Hh - 20} stroke="#4b4370" />
          <path d={curve} fill="none" stroke="#ffc93c" strokeWidth={4} />
          <line x1={dotX} y1={Hh - 20} x2={dotX} y2={dotY} stroke="#8b5cf6" strokeDasharray="3 3" />
          <circle cx={dotX} cy={dotY} r={7} fill="#8b5cf6" />
          <text x={24} y={16} fontSize={10} fill="#4b4370">profit / day</text>
          <text x={W - 60} y={Hh - 6} fontSize={10} fill="#4b4370">price →</text>
        </svg>
      </div>

      <div className="card grid gap-6 p-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-4">
          <h3 className="font-display text-2xl font-bold">📈 Step 2 · Reinvest the profits</h3>
          <label className="block space-y-1">
            <span className="label">Growth rate · {rate}% per year</span>
            <input type="range" min={1} max={20} value={rate} onChange={(e) => { setRate(Number(e.target.value)); setDoubleVerdict(null); }} className="w-full" />
          </label>
          <div className="grid grid-cols-3 gap-2">
            {([1, 12, 365] as const).map((x) => (
              <button key={x} type="button" aria-pressed={n === x} onClick={() => setN(x)} className={`rounded-xl py-2 text-sm font-bold ${n === x ? "bg-ink text-white" : "bg-cream"}`}>
                {x === 1 ? "Yearly" : x === 12 ? "Monthly" : "Daily"}
              </button>
            ))}
          </div>
          <label className="block space-y-1">
            <span className="label">After {years} years</span>
            <input type="range" min={1} max={20} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full" />
          </label>
          <div className="grid grid-cols-2 gap-2 text-center">
            <Stat label="Compound" value={money(amount(years))} />
            <Stat label="Simple" value={money(simple(years))} />
          </div>
          <div className="rounded-2xl bg-cream p-3">
            <p className="text-sm font-semibold">❓ How many years until your {money(P0)} doubles?</p>
            <div className="mt-2 flex gap-2">
              <input inputMode="decimal" value={doubleGuess} onChange={(e) => setDoubleGuess(e.target.value.replace(/[^0-9.]/g, ""))} className="w-24 rounded-xl border-2 border-ink/10 bg-paper px-3 py-2" aria-label="Years to double" />
              <button type="button" onClick={checkDoubling} className="btn btn-primary py-2 text-base">Check</button>
            </div>
            {doubleVerdict && <p className="mt-2 text-sm font-semibold">{doubleVerdict}</p>}
          </div>
          <p className="rounded-2xl bg-ink p-3 font-mono text-xs text-white">A = P(1 + r/n)ⁿᵗ = {P0}(1 + {(rate / 100).toFixed(2)}/{n})^({n}×{years})</p>
        </div>
        <svg viewBox={`0 0 ${W} ${Hh}`} className="w-full rounded-2xl bg-cream" role="img" aria-label="Growth chart">
          <line x1={20} y1={Hh - 20} x2={W - 20} y2={Hh - 20} stroke="#4b4370" />
          <line x1={20} y1={Hh - 20 - ((P0 * 2) / maxA) * (Hh - 40)} x2={W - 20} y2={Hh - 20 - ((P0 * 2) / maxA) * (Hh - 40)} stroke="#ff4f81" strokeDasharray="4 4" />
          <text x={W - 70} y={Hh - 24 - ((P0 * 2) / maxA) * (Hh - 40)} fontSize={9} fill="#ff4f81">doubled</text>
          <path d={growth(simple)} fill="none" stroke="#94a3b8" strokeWidth={2.5} />
          <path d={growth(amount)} fill="none" stroke="#2fbf71" strokeWidth={3.5} />
          <line x1={20 + (years / 20) * (W - 40)} y1={20} x2={20 + (years / 20) * (W - 40)} y2={Hh - 20} stroke="#8b5cf6" strokeDasharray="3 3" />
          <text x={24} y={16} fontSize={10} fill="#2fbf71">— compound</text>
          <text x={100} y={16} fontSize={10} fill="#94a3b8">— simple</text>
        </svg>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-cream p-2">
      <p className="font-mono text-sm font-bold">{value}</p>
      <p className="text-[10px] font-bold uppercase text-ink-soft">{label}</p>
    </div>
  );
}
