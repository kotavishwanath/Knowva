"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { formatMoney, type Region } from "@/lib/regions";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const SCALE: Record<Region, number> = { UK: 1, US: 1, AU: 1.5, IN: 50 };

type Round =
  | { kind: "price"; item: string; emoji: string; price: number; pct: number }
  | { kind: "compare"; item: string; emoji: string; price: number; pct: number; off: number };

const ROUNDS: Round[] = [
  { kind: "price", item: "Trainers", emoji: "👟", price: 60, pct: 25 },
  { kind: "price", item: "Headphones", emoji: "🎧", price: 40, pct: 15 },
  { kind: "compare", item: "Skateboard", emoji: "🛹", price: 80, pct: 25, off: 15 },
  { kind: "price", item: "Board game", emoji: "🎲", price: 24, pct: 50 },
  { kind: "compare", item: "Football", emoji: "⚽", price: 20, pct: 30, off: 8 },
  { kind: "price", item: "Hoodie", emoji: "🧥", price: 35, pct: 20 },
];

/** Builders & Masters: percentages via the “Store Discount Detective”. */
export function DiscountDetective({ lens, region }: { lens: AgeTier; region: Region }) {
  const [ri, setRi] = useState(0);
  const [guess, setGuess] = useState("");
  const [feedback, setFeedback] = useState<null | { ok: boolean; text: string }>(null);
  const [correct, setCorrect] = useState(0);
  const { celebrate } = useMastery();
  const report = useReportState();

  const k = SCALE[region];
  const r = ROUNDS[ri];
  const price = r.price * k;
  const sale = price * (1 - r.pct / 100);
  const money = (n: number) => formatMoney(n, region);

  useEffect(() => {
    report(
      r.kind === "price"
        ? `Discount Detective: ${r.item} costs ${money(price)} with ${r.pct}% off. Learner's guess: ${guess || "none"}.`
        : `Discount Detective: ${r.item} costs ${money(price)}. Deal A ${r.pct}% off vs Deal B ${money(r.off * k)} off.`,
    );
  });

  function award(ok: boolean, text: string) {
    setFeedback({ ok, text });
    if (ok) {
      buzz([20, 20, 60]);
      const c = correct + 1;
      setCorrect(c);
      if (c >= 3) celebrate("percentages");
    }
  }

  function checkPrice() {
    const g = Number(guess);
    if (!Number.isFinite(g)) return;
    const ok = Math.abs(g - sale) < 0.011 * k;
    const discount = price - sale;
    const tookOff = Math.abs(g - discount) < 0.011 * k;
    award(
      ok,
      ok
        ? `Case closed! ${r.pct}% off ${money(price)} = ${money(sale)}.`
        : tookOff
          ? `Great detective work — ${money(discount)} is the discount (what the shop takes off). Now take it away: ${money(price)} − ${money(discount)} = ?`
          : `Not quite. Hint: find 10% of ${money(price)} first, then build ${r.pct}%.`,
    );
  }

  function pick(deal: "pct" | "off") {
    if (r.kind !== "compare") return;
    const a = price * (r.pct / 100);
    const b = r.off * k;
    const best = a >= b ? "pct" : "off";
    award(
      deal === best,
      `${r.pct}% of ${money(price)} is ${money(a)} off; the other deal is ${money(b)} off. ${best === "pct" ? "The percentage" : "The fixed amount"} wins here — would that change on a cheaper item?`,
    );
  }

  function next() {
    setRi((i) => (i + 1) % ROUNDS.length);
    setGuess("");
    setFeedback(null);
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6 lg:grid-cols-2">
      <div className="card space-y-4 p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="chip bg-sun/40">🕵️ Case {ri + 1}/{ROUNDS.length}</span>
          <span className="chip bg-leaf/15 text-leaf-ink">Solved {correct}</span>
        </div>
        <div className="flex items-center gap-3 rounded-3xl bg-cream p-4 sm:gap-5 sm:p-5">
          <span className="text-6xl sm:text-7xl" aria-hidden>{r.emoji}</span>
          <div className="min-w-0">
            <p className="font-display text-2xl font-bold">{r.item}</p>
            <p className="font-mono text-xl line-through decoration-berry decoration-4">{money(price)}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              <span className="chip -rotate-3 bg-berry text-white">{r.pct}% OFF</span>
              {r.kind === "compare" && <span className="chip rotate-2 bg-sky text-white">{money(r.off * k)} OFF</span>}
            </div>
          </div>
        </div>

        {r.kind === "price" ? (
          <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); checkPrice(); }}>
            <label className="block font-semibold" htmlFor="sale">What do you pay after the discount?</label>
            <div className="flex gap-2">
              <input id="sale" inputMode="decimal" value={guess} onChange={(e) => setGuess(e.target.value.replace(/[^0-9.]/g, ""))} className="flex-1 rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3 font-mono text-lg" placeholder="0.00" />
              <button type="submit" className="btn btn-primary">Check</button>
            </div>
          </form>
        ) : (
          <div className="space-y-2">
            <p className="font-semibold">Which deal saves more?</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => pick("pct")} className="btn btn-ghost">{r.pct}% off</button>
              <button type="button" onClick={() => pick("off")} className="btn btn-ghost">{money(r.off * k)} off</button>
            </div>
          </div>
        )}

        {feedback && (
          <div className={`animate-pop rounded-2xl p-3 text-sm font-semibold ${feedback.ok ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
            {feedback.text}
            {feedback.ok && <button type="button" onClick={next} className="ml-2 underline">Next case →</button>}
          </div>
        )}
      </div>

      <div className="card space-y-3 p-4 sm:p-5">
        <p className="label">Bar model · 100% = {money(price)}</p>
        <div className="flex h-14 overflow-hidden rounded-2xl ring-2 ring-ink/10">
          {Array.from({ length: 10 }, (_, i) => {
            const discounted = (i + 1) * 10 <= r.pct;
            const partial = !discounted && i * 10 < r.pct;
            return (
              <div key={i} className={`relative flex-1 border-r-2 border-white/60 ${discounted ? "bg-berry/70" : "bg-leaf/60"}`}>
                {partial && <div className="absolute inset-y-0 left-0 bg-berry/70" style={{ width: `${((r.pct - i * 10) / 10) * 100}%` }} />}
                <span className="absolute inset-0 grid place-items-center text-[10px] font-bold text-white">10%</span>
              </div>
            );
          })}
        </div>
        <p className="text-sm text-ink-soft">
          Each block is 10% = <strong>{money(price / 10)}</strong>. Pink is what the shop takes off; green is what you pay.
        </p>
        {lens === "masters" && (
          <p className="rounded-2xl bg-ink p-3 font-mono text-sm text-white">
            sale = price × (1 − p/100) · multiplier = {(1 - r.pct / 100).toFixed(2)}
          </p>
        )}
      </div>
    </div>
  );
}
