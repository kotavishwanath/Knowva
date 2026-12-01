"use client";

import { useEffect, useState } from "react";
import { INGREDIENTS, INGREDIENT_IDS, mixKitchen, type IngredientId, type KitchenResult } from "@/lib/chemistry/kitchen";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

const LIQUID: Partial<Record<KitchenResult["effect"], string>> = {
  "color-pink": "#ff7eb6",
  "color-green": "#34d399",
  curds: "#f8fafc",
  freeze: "#bfdbfe",
};

/** Explorers lens: Kitchen Alchemy — why does bread rise? Why does the balloon inflate? */
export function KitchenAlchemy() {
  const [bottle, setBottle] = useState<IngredientId[]>([]);
  const [result, setResult] = useState<KitchenResult | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const [mixing, setMixing] = useState(false);
  const { celebrate } = useMastery();
  const report = useReportState();
  const speak = useSpeak();

  useEffect(() => {
    report(`Kitchen Alchemy. Bottle: ${bottle.map((i) => INGREDIENTS[i].name).join(", ") || "empty"}. Result: ${result ? result.title : "not mixed yet"}.`);
  }, [bottle, result, report]);

  function toggle(id: IngredientId) {
    setResult(null);
    setAnswer(null);
    setBottle((b) => (b.includes(id) ? b.filter((x) => x !== id) : b.length >= 3 ? b : [...b, id]));
  }

  function mix() {
    setMixing(true);
    setAnswer(null);
    buzz([20, 30, 20]);
    window.setTimeout(() => {
      const r = mixKitchen(bottle);
      setResult(r);
      setMixing(false);
      void speak(r.story);
    }, 700);
  }

  function choose(i: number) {
    if (!result?.quest || answer !== null) return;
    setAnswer(i);
    if (i === result.quest.answer) {
      buzz([30, 30, 60]);
      if (result.newSubstance) celebrate("kitchen-reactions");
    }
  }

  const balloonScale =
    result?.effect === "balloon-big" ? 1.7 : result?.effect === "balloon-slow" ? 1.35 : 0.55;
  const liquid = (result && LIQUID[result.effect]) ?? (bottle.includes("cabbage") ? "#8b5cf6" : "#bae6fd");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="card space-y-4 p-5">
        <h2 className="font-display text-xl font-semibold">🧑‍🍳 Kitchen shelf <span className="text-sm text-ink-soft">(pick up to 3)</span></h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
          {INGREDIENT_IDS.map((id) => {
            const ing = INGREDIENTS[id];
            const on = bottle.includes(id);
            return (
              <button
                key={id}
                type="button"
                onClick={() => toggle(id)}
                aria-pressed={on}
                className={`flex flex-col items-center gap-1 rounded-2xl p-3 transition ${on ? "bg-sun ring-4 ring-ink/20" : "bg-cream hover:bg-sun/40"}`}
              >
                <span className="text-4xl" aria-hidden>{ing.emoji}</span>
                <span className="text-xs font-bold leading-tight">{ing.name}</span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={mix}
          disabled={bottle.length < 2 || mixing}
          className={`btn w-full text-xl ${bottle.length >= 2 && !result && !mixing ? "btn-sun kv-glow" : bottle.length >= 2 ? "btn-sun" : "btn-ghost"}`}
        >
          {mixing ? "🥄 Mixing…" : bottle.length === 0 ? "👆 Pick 2 or 3 ingredients" : bottle.length === 1 ? "👆 Pick one more to mix with" : result ? "🥄 Mix again!" : "🥄 Mix it!"}
        </button>
      </div>

      <div className="card space-y-4 p-5">
        <div className="relative mx-auto h-72 w-48">
          {/* Balloon */}
          <svg viewBox="0 0 100 120" className="absolute left-1/2 top-0 w-28 -translate-x-1/2" aria-hidden>
            <g
              style={{
                transform: `scale(${mixing ? 0.55 : balloonScale})`,
                transformOrigin: "50px 110px",
                transition: `transform ${result?.effect === "balloon-slow" ? 5 : 1.2}s cubic-bezier(.34,1.56,.64,1)`,
              }}
            >
              <ellipse cx={50} cy={55} rx={34} ry={42} fill="#ff4f81" />
              <ellipse cx={38} cy={40} rx={8} ry={12} fill="#fff" opacity={0.5} />
              <path d="M 44 96 L 56 96 L 52 110 L 48 110 Z" fill="#e11d48" />
            </g>
          </svg>
          {/* Bottle */}
          <div className="absolute bottom-0 left-1/2 h-40 w-32 -translate-x-1/2 overflow-hidden rounded-b-3xl rounded-t-xl border-4 border-ink/30 bg-white/60">
            <div className="absolute inset-x-0 bottom-0 transition-all duration-700" style={{ height: bottle.length ? `${30 + bottle.length * 15}%` : "0%", background: liquid }}>
              {(mixing || result?.effect.startsWith("balloon")) && (
                <div className="absolute inset-0">
                  {[10, 30, 50, 70, 85].map((l, i) => (
                    <span key={l} className="absolute bottom-0 size-3 rounded-full bg-white/80 animate-rise" style={{ left: `${l}%`, animationDelay: `${i * 0.3}s` }} />
                  ))}
                </div>
              )}
              {result?.effect === "curds" && <div className="absolute inset-x-4 top-2 h-8 rounded-full bg-amber-50 shadow" />}
            </div>
            <div className="absolute inset-x-0 top-2 flex justify-center gap-1 text-2xl">{bottle.map((b) => <span key={b}>{INGREDIENTS[b].emoji}</span>)}</div>
          </div>
          {result?.effect === "freeze" && <span className="absolute -right-6 bottom-6 chip bg-sky text-white">🌡️ −10 °C</span>}
        </div>

        {result && (
          <div className="animate-pop space-y-3">
            <p className="font-display text-2xl font-bold">{result.title}</p>
            <p>{result.story}</p>
            {result.quest && (
              <div className="rounded-2xl bg-cream p-4">
                <p className="font-semibold">❓ {result.quest.question}</p>
                <div className="mt-2 grid gap-2">
                  {result.quest.options.map((opt, i) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => choose(i)}
                      disabled={answer !== null}
                      className={`rounded-xl px-3 py-2 text-left font-semibold transition ${
                        answer === null ? "bg-paper hover:bg-sun/30" : i === result.quest!.answer ? "bg-leaf text-white" : answer === i ? "bg-berry/20" : "bg-paper opacity-60"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {answer !== null && (
                  <p className="mt-3 text-sm">
                    {answer === result.quest.answer ? "🎉 Yes! " : "Good guess! Here's the secret: "}
                    {result.quest.reveal}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
