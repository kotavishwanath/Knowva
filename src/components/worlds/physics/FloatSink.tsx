"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

interface Item {
  id: string;
  emoji: string;
  name: string;
  mass: number;
  volume: number;
  fact?: string;
}

const ITEMS: Item[] = [
  { id: "duck", emoji: "🦆", name: "rubber duck", mass: 30, volume: 100 },
  { id: "stone", emoji: "🪨", name: "stone", mass: 270, volume: 100 },
  { id: "apple", emoji: "🍎", name: "apple", mass: 160, volume: 200, fact: "Apples are about 25% air — that's why you can bob for them!" },
  { id: "coin", emoji: "🪙", name: "coin", mass: 9, volume: 1 },
  { id: "wood", emoji: "🪵", name: "wooden block", mass: 60, volume: 100 },
  { id: "ice", emoji: "🧊", name: "ice cube", mass: 92, volume: 100, fact: "Ice is slightly less dense than water, so about 9⁄10 of an iceberg hides underwater." },
  { id: "key", emoji: "🔑", name: "metal key", mass: 16, volume: 2 },
  { id: "egg", emoji: "🥚", name: "egg", mass: 62, volume: 55, fact: "An egg sinks in tap water but floats in very salty water — try it at home!" },
  { id: "ball", emoji: "⚽", name: "football", mass: 430, volume: 5600 },
  { id: "grape", emoji: "🍇", name: "grape", mass: 5, volume: 4.5 },
  { id: "candle", emoji: "🕯️", name: "wax candle", mass: 90, volume: 100 },
  { id: "spoon", emoji: "🥄", name: "metal spoon", mass: 40, volume: 5 },
];

const GOAL = 5;
const density = (i: Item) => i.mass / i.volume;

/** Sprouts → Builders: predict float or sink, then drop it in. Builders work out density and try salty water. */
export function FloatSink({ lens }: { lens: AgeTier }) {
  const [itemId, setItemId] = useState<string | null>(null);
  const [prediction, setPrediction] = useState<"float" | "sink" | null>(null);
  const [dropped, setDropped] = useState(false);
  const [salty, setSalty] = useState(false);
  const [score, setScore] = useState(0);
  const [tested, setTested] = useState<Set<string>>(new Set());
  const { celebrate } = useMastery();
  const report = useReportState();
  const speak = useSpeak();
  const sprouts = lens === "sprouts";
  const builders = lens === "builders";
  const liquid = salty ? 1.2 : 1;
  const item = ITEMS.find((i) => i.id === itemId) ?? null;
  const floats = item ? density(item) < liquid : false;
  const right = prediction !== null && (prediction === "float") === floats;

  useEffect(() => {
    report(
      `Float or sink (${lens}). ${item ? `Testing ${item.name}${builders ? ` (${item.mass} g, ${item.volume} cm³)` : ""} in ${salty ? "salty" : "tap"} water. Prediction: ${prediction ?? "none"}. ${dropped ? (floats ? "It floated." : "It sank.") : ""}` : "Choosing an object."} Score ${score}.`,
    );
  }, [lens, item, builders, salty, prediction, dropped, floats, score, report]);

  function choose(i: Item) {
    setItemId(i.id);
    setPrediction(null);
    setDropped(false);
    if (sprouts) void speak(`Will the ${i.name} float or sink?`);
  }

  function predict(p: "float" | "sink") {
    if (!item) return;
    setPrediction(p);
    setDropped(true);
    const ok = (p === "float") === floats;
    setTested((t) => new Set(t).add(item.id));
    if (ok) {
      buzz([20, 30, 60]);
      const n = score + 1;
      setScore(n);
      if (n >= GOAL) celebrate("floating-density");
    } else buzz(80);
    if (sprouts) void speak(`${ok ? "Yes!" : "Ooh!"} The ${item.name} ${floats ? "floats" : "sinks"}!`);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-4 p-5">
        <div className="relative h-72 overflow-hidden rounded-3xl bg-linear-to-b from-sky/10 to-sky/5">
          <div className={`absolute inset-x-0 bottom-0 top-[38%] transition-colors duration-700 ${salty ? "bg-sky/45" : "bg-sky/35"}`}>
            <div className="h-2 bg-white/50" />
          </div>
          {item && (
            <span
              key={`${item.id}-${salty}`}
              className="absolute left-1/2 -translate-x-1/2 text-7xl transition-all duration-1000 ease-in"
              // Floaters sit lower the denser they are (fraction under water = density ÷ liquid density); sinkers rest on the bottom.
              style={{ top: !dropped ? "4%" : floats ? `${38 - 25 * (1 - density(item) / liquid)}%` : "74%" }}
              aria-hidden
            >
              {item.emoji}
            </span>
          )}
          {salty && <span className="absolute bottom-2 right-3 chip bg-paper/80">🧂 Salty water</span>}
          {!item && <p className="absolute inset-x-0 top-6 text-center font-display text-xl text-ink-soft">Pick something to test 👇</p>}
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {ITEMS.map((i) => (
            <button
              key={i.id}
              type="button"
              onClick={() => choose(i)}
              aria-label={i.name}
              aria-pressed={itemId === i.id}
              className={`relative grid aspect-square place-items-center rounded-2xl text-4xl transition hover:scale-105 ${itemId === i.id ? "bg-sun ring-4 ring-ink/20" : "bg-cream"}`}
            >
              {i.emoji}
              {tested.has(i.id) && <span className="absolute right-1 top-1 text-xs">✔</span>}
            </button>
          ))}
        </div>
      </div>

      <div className="card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <p className="label">🛁 Float or sink?</p>
          <span className="chip bg-sun/40">⭐ {Math.min(score, GOAL)}/{GOAL}</span>
        </div>
        {item ? (
          <>
            <p className={`font-display font-semibold ${sprouts ? "text-3xl" : "text-2xl"}`}>
              {item.emoji} Will the {item.name} float or sink?
            </p>
            {builders && (
              <p className="rounded-2xl bg-cream p-3 font-mono">
                mass = {item.mass} g · volume = {item.volume} cm³
              </p>
            )}
            {!dropped ? (
              <div className="grid grid-cols-2 gap-3">
                <button type="button" onClick={() => predict("float")} className={`btn btn-ghost ${sprouts ? "py-6 text-3xl" : ""}`}>⬆️ Float</button>
                <button type="button" onClick={() => predict("sink")} className={`btn btn-ghost ${sprouts ? "py-6 text-3xl" : ""}`}>⬇️ Sink</button>
              </div>
            ) : (
              <div className={`animate-pop rounded-2xl p-4 ${right ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
                <p className="font-display text-xl font-bold">{right ? "✅ You predicted it!" : "😮 Surprise!"} It {floats ? "floats" : "sinks"}.</p>
                <p className="text-sm text-ink">
                  {lens === "builders"
                    ? `Density = ${item.mass} ÷ ${item.volume} = ${density(item).toFixed(2)} g/cm³, which is ${floats ? "less" : "more"} than the water's ${liquid.toFixed(1)} g/cm³.`
                    : floats
                      ? `The ${item.name} is light for its size — the water can push it up.`
                      : `The ${item.name} is heavy for its size — too heavy for the water's push.`}
                </p>
                {item.fact && !sprouts && <p className="mt-1 text-sm text-ink">💡 {item.fact}</p>}
              </div>
            )}
          </>
        ) : (
          <p className="text-ink-soft">Tap an object below the tank.</p>
        )}
        {builders && (
          <label className="flex items-center gap-3 rounded-2xl bg-cream p-3">
            <input type="checkbox" checked={salty} onChange={(e) => { setSalty(e.target.checked); setDropped(false); setPrediction(null); }} className="size-5" />
            <span className="font-semibold">🧂 Add lots of salt (water density 1.2 g/cm³)</span>
          </label>
        )}
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong>{" "}
          {builders ? "Density = mass ÷ volume. Less dense than the liquid → floats. More dense → sinks." : "It's not just about heavy or light — it's heavy FOR ITS SIZE. A huge football floats; a tiny coin sinks!"}
        </p>
      </div>
    </div>
  );
}
