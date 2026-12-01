"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";
import { Feedback, GoalChip, Options, rng, useGoal } from "@/components/play/kit";

const ITEMS = ["🍭", "🍎", "🧃", "🍪", "🖍️", "🎈", "🍌", "⚽", "📒", "🧸"];
const GOAL = 4;

const pence = (p: number) => (p >= 100 ? `£${(p / 100).toFixed(2)}` : `${p}p`);

function Coin({ v }: { v: number }) {
  const copper = v <= 2;
  const size = v >= 50 ? "size-14" : v >= 10 ? "size-12" : "size-10";
  return (
    <span className={`grid ${size} place-items-center rounded-full border-4 font-display text-sm font-bold shadow-[inset_0_-3px_0_rgb(0_0_0/0.15)] ${copper ? "border-[#b4672d] bg-[#e09a5b] text-[#5c2f0e]" : "border-[#9ca3af] bg-[#e5e7eb] text-ink"}`}>
      {pence(v)}
    </span>
  );
}

const CONVERSIONS = [
  (r: ReturnType<typeof rng>) => {
    const m = r(11, 49) / 10;
    return { q: `${m} m = ? cm`, a: `${Math.round(m * 100)} cm`, wrong: [`${Math.round(m * 10)} cm`, `${Math.round(m * 1000)} cm`], why: "1 m = 100 cm, so × 100." };
  },
  (r: ReturnType<typeof rng>) => {
    const g = r(11, 49) * 100;
    return { q: `${g} g = ? kg`, a: `${g / 1000} kg`, wrong: [`${g / 100} kg`, `${g / 10} kg`], why: "1 kg = 1000 g, so ÷ 1000." };
  },
  (r: ReturnType<typeof rng>) => {
    const ml = r(1, 19) * 250;
    return { q: `${ml} ml = ? litres`, a: `${ml / 1000} l`, wrong: [`${ml / 100} l`, `${ml / 10} l`], why: "1 litre = 1000 ml, so ÷ 1000." };
  },
  (r: ReturnType<typeof rng>) => {
    const km = r(2, 35) / 10;
    return { q: `${km} km = ? m`, a: `${Math.round(km * 1000)} m`, wrong: [`${Math.round(km * 100)} m`, `${Math.round(km * 10)} m`], why: "1 km = 1000 m, so × 1000." };
  },
];

/** Sprouts: pay with pennies. Explorers: give change from £1. Builders: convert metric units. */
export function CornerShop({ lens }: { lens: AgeTier }) {
  const [round, setRound] = useState(0);
  const [tray, setTray] = useState<number[]>([]);
  const [result, setResult] = useState<null | boolean>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = useGoal("measures-money", GOAL);
  const report = useReportState();
  const speak = useSpeak();
  const r = rng(round + (lens === "explorers" ? 100 : 7));
  const item = ITEMS[round % ITEMS.length];
  const sprouts = lens === "sprouts";
  const builders = lens === "builders";
  const price = sprouts ? r(2, 10) : r(3, 19) * 5;
  const target = sprouts ? price : 100 - price;
  const coins = sprouts ? [1, 2, 5] : [50, 20, 10, 5];
  const total = tray.reduce((a, b) => a + b, 0);
  const conv = builders ? CONVERSIONS[round % CONVERSIONS.length](r) : null;
  const convOpts = conv ? (() => {
    const all = [conv.a, ...conv.wrong];
    const shift = round % all.length;
    const options = [...all.slice(shift), ...all.slice(0, shift)];
    return { options, answer: options.indexOf(conv.a) };
  })() : null;

  useEffect(() => {
    report(builders ? `Corner shop units: ${conv?.q}.` : `Corner shop (${lens}): ${sprouts ? `pay ${price}p` : `${item} costs ${pence(price)}, paid £1, give ${pence(target)} change`}. In the tray: ${total}p. Score ${goal.score}/${GOAL}.`);
  }, [builders, conv?.q, lens, sprouts, price, item, target, total, goal.score, report]);

  function addCoin(v: number) {
    if (result !== null) return;
    buzz(8);
    setTray((t) => [...t, v]);
  }

  function check() {
    const ok = total === target;
    setResult(ok);
    goal.hit(ok);
    if (sprouts) void speak(ok ? `Yes! ${price} pence. Here's your ${"treat"}!` : total < target ? "Not enough yet!" : "That's too much!");
  }

  function next() {
    setRound((n) => n + 1);
    setTray([]);
    setResult(null);
    setPicked(null);
  }

  if (builders && conv && convOpts) {
    return (
      <div className="card space-y-4 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display text-xl font-semibold">📏 The measuring shop</p>
          <GoalChip score={goal.score} goal={GOAL} />
        </div>
        <p className="rounded-3xl bg-cream p-5 text-center font-mono text-3xl font-bold">{conv.q}</p>
        <Options options={convOpts.options} answer={convOpts.answer} picked={picked} onPick={(i) => { setPicked(i); goal.hit(i === convOpts.answer); }} cols="grid-cols-1 sm:grid-cols-3" />
        {picked !== null && (
          <Feedback ok={picked === convOpts.answer}>
            {picked === convOpts.answer ? "✅ " : "💡 "}
            {conv.why} Bigger unit → smaller number.
            <button type="button" onClick={next} className="btn btn-sun mt-3 w-full">Next →</button>
          </Feedback>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">🧠 kilo = 1000 · centi = 1/100 · milli = 1/1000. Going to a smaller unit? Multiply. Bigger unit? Divide.</p>
      </div>
    );
  }

  return (
    <div className="card space-y-5 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-xl font-semibold">🏪 Corner shop</p>
        <GoalChip score={goal.score} goal={GOAL} />
      </div>
      <div className="flex items-center justify-center gap-4 rounded-3xl bg-sky/10 p-4">
        <span className="text-7xl" aria-hidden>{item}</span>
        <div className="text-center">
          <p className="rounded-2xl bg-paper px-4 py-2 font-display text-4xl font-bold shadow">{pence(price)}</p>
          {!sprouts && <p className="mt-2 text-sm font-semibold">You paid <strong>£1</strong>. Give the change!</p>}
        </div>
      </div>

      <div className="min-h-24 rounded-3xl border-4 border-dashed border-ink/15 bg-cream p-3" aria-label={`Tray: ${total}p`}>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {tray.length === 0 && <span className="text-sm text-ink-soft">{sprouts ? "Tap coins to pay" : "Tap coins to make the change"}</span>}
          {tray.map((v, i) => (
            <button key={i} type="button" onClick={() => result === null && setTray((t) => t.filter((_, k) => k !== i))} className="animate-pop" aria-label={`Remove ${pence(v)}`}>
              <Coin v={v} />
            </button>
          ))}
        </div>
        <p className="mt-2 text-center font-mono text-lg font-bold">{sprouts ? `${total}p` : `${pence(price)} + ${total}p = ${pence(price + total)}`}</p>
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {coins.map((v) => (
          <button key={v} type="button" onClick={() => addCoin(v)} className="rounded-full transition hover:scale-110" aria-label={`Add ${pence(v)}`}>
            <Coin v={v} />
          </button>
        ))}
      </div>

      {result === null ? (
        <button type="button" onClick={check} disabled={tray.length === 0} className="btn btn-primary w-full text-xl">
          {sprouts ? "💷 Pay!" : "🪙 Give change"}
        </button>
      ) : (
        <Feedback ok={result}>
          {result
            ? sprouts ? `🎉 Exactly ${price}p!` : `🎉 Right! ${pence(price)} + ${pence(target)} = £1.00`
            : sprouts ? (total < target ? `Not enough — you need ${price}p.` : `Too much — you only need ${price}p.`) : `Count up from ${pence(price)} to £1: the change is ${pence(target)}.`}
          <button type="button" onClick={result ? next : () => { setTray([]); setResult(null); }} className="btn btn-sun mt-3 w-full">{result ? "Next customer →" : "Try again"}</button>
        </Feedback>
      )}
      {!sprouts && <p className="rounded-2xl bg-grape/10 p-3 text-sm">🧠 Shopkeeper trick: count UP from the price to £1 — 65p → 70p → £1 is 5p + 30p = 35p.</p>}
    </div>
  );
}
