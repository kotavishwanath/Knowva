"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

/** Red-cabbage indicator colours from pH 0 → 14. */
const CABBAGE = ["#be123c", "#e11d48", "#f43f5e", "#ec4899", "#d946ef", "#a855f7", "#8b5cf6", "#6366f1", "#3b82f6", "#0ea5e9", "#14b8a6", "#22c55e", "#84cc16", "#eab308", "#facc15"];
const colourAt = (ph: number) => CABBAGE[Math.max(0, Math.min(14, Math.round(ph)))];

const LIQUIDS = [
  { id: "lemon", name: "Lemon juice", emoji: "🍋", ph: 2 },
  { id: "vinegar", name: "Vinegar", emoji: "🫙", ph: 3 },
  { id: "cola", name: "Cola", emoji: "🥤", ph: 2.5 },
  { id: "oj", name: "Orange juice", emoji: "🍊", ph: 3.5 },
  { id: "coffee", name: "Black coffee", emoji: "☕", ph: 5 },
  { id: "milk", name: "Milk", emoji: "🥛", ph: 6.6 },
  { id: "water", name: "Pure water", emoji: "💧", ph: 7 },
  { id: "soda", name: "Baking soda water", emoji: "🧁", ph: 8.3 },
  { id: "toothpaste", name: "Toothpaste", emoji: "🪥", ph: 9 },
  { id: "soap", name: "Hand soap", emoji: "🧼", ph: 10 },
  { id: "ammonia", name: "Window cleaner", emoji: "🪟", ph: 11.5 },
  { id: "bleach", name: "Bleach", emoji: "🧴", ph: 12.5 },
] as const;
type Liquid = (typeof LIQUIDS)[number];
type Kind = "acid" | "neutral" | "alkali";

const kindOf = (ph: number): Kind => (ph < 6.5 ? "acid" : ph <= 7.5 ? "neutral" : "alkali");

/** Explorers → Masters: the red-cabbage pH rainbow with household liquids, then neutralise an acid. */
export function PhLab({ lens }: { lens: AgeTier }) {
  const [current, setCurrent] = useState<Liquid | null>(null);
  const [predicted, setPredicted] = useState<{ kind?: Kind; ph?: number } | null>(null);
  const [phGuess, setPhGuess] = useState(7);
  const [tested, setTested] = useState<Liquid["id"][]>([]);
  const [correct, setCorrect] = useState(0);
  const { celebrate } = useMastery();
  const report = useReportState();
  const explorers = lens === "explorers";

  useEffect(() => {
    report(`pH lab. Testing: ${current?.name ?? "nothing yet"}. Tested so far: ${tested.join(", ") || "none"}. Correct predictions: ${correct}.`);
  }, [current, tested, correct, report]);

  function choose(l: Liquid) {
    setCurrent(l);
    setPredicted(null);
  }

  function test(guess: { kind?: Kind; ph?: number }) {
    if (!current) return;
    setPredicted(guess);
    if (!tested.includes(current.id)) setTested([...tested, current.id]);
    const ok = guess.kind ? guess.kind === kindOf(current.ph) : Math.abs((guess.ph ?? 0) - current.ph) <= 1.5;
    buzz(ok ? [20, 30, 50] : 60);
    if (ok) {
      const n = correct + 1;
      setCorrect(n);
      if (n >= 5) celebrate("acids-bases-ph");
    }
  }

  const revealed = current && predicted;
  const wasRight = revealed && (predicted.kind ? predicted.kind === kindOf(current.ph) : Math.abs((predicted.ph ?? 0) - current.ph) <= 1.5);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="card space-y-4 p-5">
          <h3 className="font-display text-xl font-semibold">🥬 Red-cabbage detective</h3>
          <p className="text-sm text-ink-soft">Red cabbage juice changes colour in acids and alkalis. Pick a liquid, make a prediction, then add a drop of cabbage juice.</p>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {LIQUIDS.map((l) => (
              <button key={l.id} type="button" onClick={() => choose(l)} className={`relative rounded-2xl p-2 text-center transition hover:-translate-y-0.5 ${current?.id === l.id ? "bg-ink text-white" : "bg-cream"}`}>
                <span className="text-2xl" aria-hidden>{l.emoji}</span>
                <span className="block text-xs font-bold leading-tight">{l.name}</span>
                {tested.includes(l.id) && <span className="absolute right-1 top-1 size-3 rounded-full ring-2 ring-white" style={{ background: colourAt(l.ph) }} />}
              </button>
            ))}
          </div>
        </div>

        <div className="card space-y-4 p-5">
          {current ? (
            <>
              <div className="flex items-end gap-5">
                <div className="relative h-44 w-16 overflow-hidden rounded-b-full border-4 border-ink/20 bg-white/60" aria-label="Test tube">
                  <div className="absolute inset-x-0 bottom-0 h-3/5 transition-colors duration-1000" style={{ background: revealed ? colourAt(current.ph) : "#7c3aed" }} />
                </div>
                <div className="flex-1 space-y-2">
                  <p className="font-display text-2xl font-bold">{current.emoji} {current.name}</p>
                  {!revealed ? (
                    explorers ? (
                      <>
                        <p className="text-sm font-semibold">Is it an acid, neutral, or an alkali?</p>
                        <div className="grid grid-cols-3 gap-2">
                          {(["acid", "neutral", "alkali"] as Kind[]).map((k) => (
                            <button key={k} type="button" onClick={() => test({ kind: k })} className="rounded-xl bg-cream px-2 py-2 text-sm font-bold capitalize hover:bg-sun/40">
                              {k === "acid" ? "🍋 " : k === "neutral" ? "💧 " : "🧼 "}{k}
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <label className="block space-y-1">
                          <span className="text-sm font-semibold">Predict the pH · {phGuess}</span>
                          <input type="range" min={0} max={14} step={0.5} value={phGuess} onChange={(e) => setPhGuess(Number(e.target.value))} className="w-full" />
                        </label>
                        <button type="button" onClick={() => test({ ph: phGuess })} className="btn btn-sun py-2 text-base">💧 Add cabbage juice</button>
                      </>
                    )
                  ) : (
                    <div className="animate-pop space-y-1">
                      <p className={`font-semibold ${wasRight ? "text-leaf-ink" : "text-berry"}`}>{wasRight ? "🎉 Great prediction!" : "Not quite — look at that colour!"}</p>
                      <p className="text-sm">
                        It turned <span className="inline-block size-3 rounded-full align-middle" style={{ background: colourAt(current.ph) }} /> → <strong>{kindOf(current.ph)}</strong>
                        {!explorers && <> (pH ≈ {current.ph})</>}
                      </p>
                      {current.id === "bleach" && <p className="text-xs text-berry">⚠️ Never mix bleach with acids — it releases toxic chlorine gas.</p>}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <p className="grid h-44 place-items-center text-ink-soft">← Pick a liquid to test</p>
          )}
          <p className="text-xs text-ink-soft">Correct predictions: {correct} · get 5 to master the pH rainbow</p>
        </div>
      </div>

      {/* The rainbow */}
      <div className="card space-y-2 p-5">
        <p className="label">The pH rainbow</p>
        <div className="relative pt-9">
          {LIQUIDS.filter((l) => tested.includes(l.id)).map((l, i) => (
            <span key={l.id} className="absolute -translate-x-1/2 animate-pop text-2xl" style={{ left: `${(l.ph / 14) * 100}%`, top: i % 2 ? 14 : 0 }} title={`${l.name} · pH ${l.ph}`}>
              {l.emoji}
            </span>
          ))}
          <div className="flex h-8 overflow-hidden rounded-full">
            {CABBAGE.map((c, i) => (
              <div key={i} className="grid flex-1 place-items-center text-[10px] font-bold text-white/90" style={{ background: c }}>{i}</div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-xs font-bold text-ink-soft">
            <span>⬅ Acids (sour)</span>
            <span>Neutral</span>
            <span>Alkalis (soapy) ➡</span>
          </div>
        </div>
      </div>

      <Neutraliser lens={lens} />
    </div>
  );
}

/** pH as alkali drops are added to lemon juice: a smooth titration curve with its jump at 10 drops. */
const phAfter = (drops: number) => 7 + 5 * Math.tanh((drops - 10) / 2.2);

function Neutraliser({ lens }: { lens: AgeTier }) {
  const [drops, setDrops] = useState(0);
  const [done, setDone] = useState(false);
  const { celebrate } = useMastery();
  const ph = phAfter(drops);
  const showCurve = lens !== "explorers";

  function set(n: number) {
    const d = Math.max(0, Math.min(20, n));
    setDrops(d);
    if (Math.abs(phAfter(d) - 7) <= 0.5 && !done) {
      setDone(true);
      buzz([30, 30, 80]);
      celebrate("acids-bases-ph");
    }
  }

  const path = Array.from({ length: 41 }, (_, i) => {
    const d = i / 2;
    return `${i === 0 ? "M" : "L"} ${(20 + (d / 20) * 320).toFixed(1)} ${(150 - (phAfter(d) / 14) * 130).toFixed(1)}`;
  }).join(" ");

  return (
    <div className="card grid gap-6 p-5 lg:grid-cols-[1fr_1.2fr]">
      <div className="space-y-3">
        <h3 className="font-display text-xl font-semibold">⚖️ Neutralise the lemon</h3>
        <p className="text-sm text-ink-soft">Add baking-soda solution (an alkali) drop by drop. Can you hit exactly neutral — purple-blue?</p>
        <div className="flex items-end gap-4">
          <div className="relative h-36 w-28 overflow-hidden rounded-b-3xl rounded-t-md border-4 border-ink/20 bg-white/60" aria-label="Beaker">
            <div className="absolute inset-x-0 bottom-0 transition-colors duration-500" style={{ height: `${45 + drops * 1.5}%`, background: colourAt(ph) }} />
          </div>
          <div className="space-y-2">
            <p className="font-mono text-3xl font-bold">pH {ph.toFixed(1)}</p>
            <p className="text-sm">{drops} drop{drops === 1 ? "" : "s"} added</p>
            <div className="flex gap-2">
              <button type="button" onClick={() => set(drops - 1)} className="btn btn-ghost px-3 py-1.5">−</button>
              <button type="button" onClick={() => set(drops + 1)} className="btn btn-sun px-3 py-1.5">💧 +1 drop</button>
            </div>
          </div>
        </div>
        {done && <p className="animate-pop rounded-2xl bg-leaf/15 p-3 text-sm font-semibold text-leaf-ink">🎉 Neutral! The acid and alkali cancelled out into salt and water.</p>}
        {showCurve && <p className="font-mono text-xs text-ink-soft">acid + alkali → salt + water{lens === "masters" ? " · H⁺ + OH⁻ → H₂O" : ""}</p>}
      </div>
      {showCurve ? (
        <svg viewBox="0 0 360 170" className="w-full rounded-2xl bg-cream" role="img" aria-label="Titration curve">
          <line x1={20} y1={150} x2={340} y2={150} stroke="#4b4370" />
          <line x1={20} y1={20} x2={20} y2={150} stroke="#4b4370" />
          <line x1={20} y1={150 - (7 / 14) * 130} x2={340} y2={150 - (7 / 14) * 130} stroke="#8b5cf6" strokeDasharray="4 4" />
          <text x={300} y={150 - (7 / 14) * 130 - 4} fontSize={9} fill="#5b21b6">pH 7</text>
          <path d={path} fill="none" stroke="#1f1640" strokeWidth={2.5} />
          <circle cx={20 + (drops / 20) * 320} cy={150 - (ph / 14) * 130} r={6} fill={colourAt(ph)} stroke="#1f1640" strokeWidth={2} />
          <text x={24} y={16} fontSize={10} fill="#4b4370">pH</text>
          <text x={290} y={165} fontSize={10} fill="#4b4370">drops →</text>
          {lens === "masters" && <text x={20 + (10 / 20) * 320 + 6} y={90} fontSize={9} fill="#5b21b6">equivalence point</text>}
        </svg>
      ) : (
        <div className="grid place-items-center rounded-2xl bg-cream p-6 text-center text-sm">
          <p>🍋 Lemon is an acid. 🧁 Baking soda is an alkali.<br />Mix just the right amount and they cancel each other out!</p>
        </div>
      )}
    </div>
  );
}
