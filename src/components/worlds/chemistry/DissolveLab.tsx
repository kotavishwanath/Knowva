"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

const THINGS = [
  { id: "sugar", emoji: "🍬", name: "sugar", dissolves: true, color: "#ffffff", why: "Sugar breaks into pieces far too small to see and spreads through the water." },
  { id: "salt", emoji: "🧂", name: "salt", dissolves: true, color: "#ffffff", why: "Salt dissolves — the water tastes salty, so it's still there, just invisible!" },
  { id: "sand", emoji: "🏖️", name: "sand", dissolves: false, color: "#e0b25b", why: "Sand grains don't break up in water — they sink to the bottom." },
  { id: "pebbles", emoji: "🪨", name: "pebbles", dissolves: false, color: "#8d8d8d", why: "Pebbles are insoluble — they just sit at the bottom." },
  { id: "cocoa", emoji: "☕", name: "hot chocolate powder", dissolves: true, color: "#7b4a2a", why: "It dissolves and colours the water brown." },
  { id: "flour", emoji: "🌾", name: "flour", dissolves: false, color: "#f2ead8", why: "Flour makes the water cloudy, then slowly settles — it doesn't dissolve." },
  { id: "rice", emoji: "🍚", name: "rice", dissolves: false, color: "#fbfbf2", why: "Rice grains stay whole and sink." },
] as const;
type ThingId = (typeof THINGS)[number]["id"];

const GOAL = 4;
const SPECKS = Array.from({ length: 22 }, (_, i) => ({ left: 12 + ((i * 37) % 76), top: 8 + ((i * 23) % 30) }));

/** Seconds for a sugar lump/granules to dissolve given the three factors (illustrative model). */
const dissolveTime = (hot: boolean, stirred: boolean, fine: boolean) => Math.round(120 / (hot ? 3 : 1) / (stirred ? 2 : 1) / (fine ? 2 : 1));

/** Sprouts & Explorers: which things dissolve? Explorers also race to dissolve sugar fastest (hot, stirred, small). */
export function DissolveLab({ lens }: { lens: AgeTier }) {
  const explorers = lens === "explorers";
  const [thingId, setThingId] = useState<ThingId | null>(null);
  const [prediction, setPrediction] = useState<boolean | null>(null);
  const [stirred, setStirred] = useState(false);
  const [score, setScore] = useState(0);
  const [hot, setHot] = useState(false);
  const [stir, setStir] = useState(false);
  const [fine, setFine] = useState(false);
  const [best, setBest] = useState<number | null>(null);
  const [lastTime, setLastTime] = useState<number | null>(null);
  const { celebrate } = useMastery();
  const report = useReportState();
  const speak = useSpeak();
  const thing = THINGS.find((t) => t.id === thingId) ?? null;
  const right = thing !== null && prediction === thing.dissolves;

  useEffect(() => {
    report(`Dissolve lab (${lens}): ${thing ? `testing ${thing.name}, prediction ${prediction === null ? "none" : prediction ? "dissolves" : "stays"}, ${stirred ? "stirred" : "not stirred yet"}` : "choosing"}. Score ${score}. ${explorers ? `Race: hot ${hot}, stirred ${stir}, granules ${fine}, best ${best ?? "-"} s.` : ""}`);
  }, [lens, thing, prediction, stirred, score, explorers, hot, stir, fine, best, report]);

  function check(nextScore: number, nextBest: number | null) {
    if (nextScore >= GOAL && (!explorers || (nextBest !== null && nextBest <= 15))) celebrate("dissolving");
  }

  function choose(id: ThingId) {
    setThingId(id);
    setPrediction(null);
    setStirred(false);
    if (!explorers) void speak(`Will the ${THINGS.find((t) => t.id === id)!.name} disappear in the water?`);
  }

  function predict(p: boolean) {
    setPrediction(p);
  }

  function doStir() {
    if (!thing || prediction === null) return;
    setStirred(true);
    const ok = prediction === thing.dissolves;
    if (ok) {
      buzz([20, 30, 60]);
      const n = score + 1;
      setScore(n);
      check(n, best);
    } else buzz(80);
    if (!explorers) void speak(thing.dissolves ? `It disappeared! The ${thing.name} dissolved.` : `The ${thing.name} is still there at the bottom!`);
  }

  function race() {
    const time = dissolveTime(hot, stir, fine);
    setLastTime(time);
    const b = best === null ? time : Math.min(best, time);
    setBest(b);
    buzz(time <= 15 ? [30, 30, 80] : 20);
    check(score, b);
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="card space-y-4 p-5">
          <div className="relative mx-auto h-64 w-48 overflow-hidden rounded-b-[48px] border-4 border-t-0 border-ink/30 bg-sky/10">
            <div className={`absolute inset-x-0 bottom-0 top-[12%] transition-colors duration-1000 ${stirred && thing?.id === "cocoa" ? "bg-[#7b4a2a]/40" : stirred && thing?.id === "flour" ? "bg-[#f2ead8]/70" : "bg-sky/30"}`} />
            {thing &&
              SPECKS.map((s, i) => (
                <span
                  key={`${thing.id}-${i}`}
                  className="absolute size-2.5 rounded-full transition-all duration-[1600ms] ease-in"
                  style={{
                    left: `${s.left}%`,
                    top: stirred ? (thing.dissolves ? `${s.top + 30}%` : `${86 + (i % 3) * 3}%`) : `${s.top}%`,
                    opacity: stirred && thing.dissolves ? 0 : 1,
                    background: thing.color,
                    boxShadow: "0 0 0 1px #1f164033",
                  }}
                />
              ))}
            {stirred && <span className="absolute right-3 top-2 animate-spin-slow text-3xl" aria-hidden>🥄</span>}
          </div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {THINGS.map((t) => (
              <button key={t.id} type="button" onClick={() => choose(t.id)} aria-label={t.name} aria-pressed={thingId === t.id} className={`grid aspect-square place-items-center rounded-2xl text-4xl transition hover:scale-105 ${thingId === t.id ? "bg-sun ring-4 ring-ink/20" : "bg-cream"}`}>
                {t.emoji}
              </button>
            ))}
          </div>
        </div>

        <div className="card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <p className="label">🥄 Will it dissolve?</p>
            <span className="chip bg-sun/40">⭐ {Math.min(score, GOAL)}/{GOAL}</span>
          </div>
          {!thing ? (
            <p className={`font-display font-semibold ${explorers ? "text-xl" : "text-3xl"}`}>Pick something to put in the water 👇</p>
          ) : prediction === null ? (
            <>
              <p className={`font-display font-semibold ${explorers ? "text-2xl" : "text-3xl"}`}>{thing.emoji} Will the {thing.name} disappear?</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => predict(true)} className="btn btn-ghost">✨ It will disappear</button>
                <button type="button" onClick={() => predict(false)} className="btn btn-ghost">👀 It will stay</button>
              </div>
            </>
          ) : !stirred ? (
            <button type="button" onClick={doStir} className="btn btn-sun w-full py-5 text-2xl">🥄 Stir it!</button>
          ) : (
            <div className={`animate-pop rounded-2xl p-4 ${right ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
              <p className="font-display text-xl font-bold">{right ? "✅ You predicted it!" : "😮 Surprise!"} The {thing.name} {thing.dissolves ? "DISSOLVED" : "did NOT dissolve"}.</p>
              <p className="text-sm text-ink">{thing.why}</p>
            </div>
          )}
          <p className="rounded-2xl bg-cream p-3 text-sm">
            🧠 <strong>Trick:</strong> {explorers ? "Dissolved ≠ gone! Taste salty water — the salt is still there. Things that dissolve are SOLUBLE; things that don't are INSOLUBLE." : "Sugar and salt hide in water. Sand and stones don't!"}
          </p>
        </div>
      </div>

      {explorers && (
        <div className="card space-y-4 p-5">
          <p className="label">🏁 Sugar speed race — can you dissolve it in 15 seconds or less?</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { on: hot, set: setHot, yes: "🔥 Hot water", no: "🧊 Cold water" },
              { on: stir, set: setStir, yes: "🥄 Stirred", no: "✋ Not stirred" },
              { on: fine, set: setFine, yes: "✨ Granules", no: "🧊 Sugar cube" },
            ].map((o) => (
              <button key={o.yes} type="button" onClick={() => o.set(!o.on)} aria-pressed={o.on} className={`btn py-3 ${o.on ? "btn-sun" : "btn-ghost"}`}>{o.on ? o.yes : o.no}</button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={race} className="btn btn-primary">⏱ Time it</button>
            {lastTime !== null && <span className="animate-pop font-semibold" key={`${lastTime}-${best}`}>That took {lastTime} s.</span>}
            {best !== null && <span className="chip bg-cream font-mono">Best: {best} s {best <= 15 ? "🏆" : ""}</span>}
          </div>
          <p className="text-sm">🧠 <strong>Hot, stirred, small</strong> — each one makes the water reach the sugar faster.</p>
        </div>
      )}
    </div>
  );
}
