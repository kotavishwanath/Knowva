"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { shuffle } from "@/lib/tricks";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const TOOLS = {
  sieve: { emoji: "🥅", name: "Sieve", why: "A sieve separates by SIZE — big bits stay on top, small bits fall through." },
  filter: { emoji: "☕", name: "Filter paper", why: "Filter paper lets liquid (and anything dissolved) through, but catches undissolved solids." },
  evaporate: { emoji: "🔥", name: "Evaporate", why: "Heating boils the water away and leaves the dissolved solid behind as crystals." },
  magnet: { emoji: "🧲", name: "Magnet", why: "A magnet pulls out iron and steel and leaves everything else." },
  dissolve: { emoji: "💧", name: "Add water & stir", why: "Adding water dissolves the soluble part so it can be separated from the rest." },
  chromatography: { emoji: "📜", name: "Chromatography", why: "Different dyes travel different distances up the paper, so the colours spread out." },
  distil: { emoji: "⚗️", name: "Distillation", why: "Boil the liquid, then cool the vapour back into pure liquid in a separate flask." },
  funnel: { emoji: "🫗", name: "Separating funnel", why: "Liquids that don't mix form layers — open the tap to let the bottom layer out." },
} as const;
type ToolId = keyof typeof TOOLS;

interface Mixture {
  id: string;
  emoji: string;
  name: string;
  goal: string;
  steps: ToolId[];
}

const EXPLORER_MIXES: Mixture[] = [
  { id: "pebbles", emoji: "🪨🏖️", name: "Pebbles mixed with sand", goal: "Get the pebbles out", steps: ["sieve"] },
  { id: "sandwater", emoji: "🏖️💧", name: "Sandy water", goal: "Get clear water", steps: ["filter"] },
  { id: "saltwater", emoji: "🧂💧", name: "Salty water", goal: "Get the salt back", steps: ["evaporate"] },
  { id: "iron", emoji: "🧲🏖️", name: "Iron filings in sand", goal: "Get the iron out", steps: ["magnet"] },
  { id: "pasta", emoji: "🍝💧", name: "Cooked pasta in water", goal: "Get the pasta out", steps: ["sieve"] },
  { id: "clips", emoji: "📎🍚", name: "Steel paper clips in rice", goal: "Get the clips out", steps: ["magnet"] },
];
const BUILDER_MIXES: Mixture[] = [
  { id: "ink", emoji: "🖊️🎨", name: "Black felt-tip ink", goal: "Find which colours are in it", steps: ["chromatography"] },
  { id: "sea", emoji: "🌊", name: "Sea water", goal: "Get pure drinking water", steps: ["distil"] },
  { id: "oil", emoji: "🛢️💧", name: "Oil floating on water", goal: "Separate the two liquids", steps: ["funnel"] },
  { id: "rock-salt", emoji: "🧂🏖️", name: "Rock salt (salt + sand)", goal: "Get pure, dry salt", steps: ["dissolve", "filter", "evaporate"] },
  { id: "saltwater", emoji: "🧂💧", name: "Salty water", goal: "Get the salt back", steps: ["evaporate"] },
  { id: "sandwater", emoji: "🏖️💧", name: "Sandy water", goal: "Get clear water", steps: ["filter"] },
];
const EXPLORER_TOOLS: ToolId[] = ["sieve", "filter", "evaporate", "magnet"];
const BUILDER_TOOLS: ToolId[] = ["sieve", "filter", "evaporate", "magnet", "dissolve", "chromatography", "distil", "funnel"];
const GOAL = 5;

/** Explorers & Builders: choose the right separating technique (and the right ORDER for multi-step separations). */
export function SeparationStation({ lens }: { lens: AgeTier }) {
  const builders = lens === "builders";
  const tools = builders ? BUILDER_TOOLS : EXPLORER_TOOLS;
  const [queue, setQueue] = useState<Mixture[]>(() => shuffle(builders ? BUILDER_MIXES : EXPLORER_MIXES));
  const [steps, setSteps] = useState<ToolId[]>([]);
  const [wrong, setWrong] = useState<ToolId | null>(null);
  const [solved, setSolved] = useState(false);
  const [score, setScore] = useState(0);
  const { celebrate } = useMastery();
  const report = useReportState();
  const mix = queue[0];

  useEffect(() => {
    report(`Separation station (${lens}): ${mix.name} — goal: ${mix.goal}. Steps chosen so far: ${steps.join(" → ") || "none"}. Score ${score}.`);
  }, [lens, mix, steps, score, report]);

  function use(t: ToolId) {
    if (solved) return;
    const expected = mix.steps[steps.length];
    if (t !== expected) {
      buzz(80);
      setWrong(t);
      return;
    }
    const next = [...steps, t];
    setSteps(next);
    setWrong(null);
    buzz(20);
    if (next.length === mix.steps.length) {
      setSolved(true);
      buzz([30, 30, 80]);
      const n = score + 1;
      setScore(n);
      if (n >= GOAL) celebrate("separating-mixtures");
    }
  }

  function next() {
    setQueue((q) => (q.length > 1 ? q.slice(1) : shuffle(builders ? BUILDER_MIXES : EXPLORER_MIXES)));
    setSteps([]);
    setWrong(null);
    setSolved(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-5 p-5">
        <div className="flex items-center justify-between">
          <p className="label">🧪 Separation station</p>
          <span className="chip bg-sun/40">⭐ {Math.min(score, GOAL)}/{GOAL}</span>
        </div>
        <div className="flex items-center gap-4 rounded-3xl bg-cream p-5" key={mix.id + score}>
          <span className="animate-pop text-6xl" aria-hidden>{mix.emoji}</span>
          <div>
            <p className="font-display text-2xl font-bold">{mix.name}</p>
            <p className="text-lg">🎯 {mix.goal}</p>
            {mix.steps.length > 1 && <p className="mt-1 text-sm font-semibold text-grape-ink">This one takes {mix.steps.length} steps — in the right order!</p>}
          </div>
        </div>
        {mix.steps.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {mix.steps.map((_, i) => (
              <span key={i} className={`chip ${steps[i] ? "bg-leaf text-white" : "bg-ink/10"}`}>
                {i + 1}. {steps[i] ? `${TOOLS[steps[i]].emoji} ${TOOLS[steps[i]].name}` : "?"}
              </span>
            ))}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {tools.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => use(t)}
              disabled={solved}
              className={`flex flex-col items-center gap-1 rounded-2xl p-3 font-semibold transition ${wrong === t ? "animate-wiggle bg-berry/15" : steps.includes(t) ? "bg-leaf/20" : "bg-cream hover:bg-sun/40"}`}
            >
              <span className="text-4xl" aria-hidden>{TOOLS[t].emoji}</span>
              <span className="text-sm">{TOOLS[t].name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="card space-y-4 p-5">
        {solved ? (
          <div className="animate-pop space-y-2 rounded-2xl bg-leaf/15 p-4 text-leaf-ink">
            <p className="font-display text-xl font-bold">✅ Separated!</p>
            {mix.steps.map((s) => (
              <p key={s} className="text-sm text-ink">{TOOLS[s].emoji} {TOOLS[s].why}</p>
            ))}
            <button type="button" onClick={next} className="btn btn-sun mt-2 py-2">Next mixture →</button>
          </div>
        ) : wrong ? (
          <div className="animate-pop rounded-2xl bg-berry/10 p-4 text-sm">
            <p className="font-semibold text-berry">Hmm, not {TOOLS[wrong].name.toLowerCase()} {steps.length ? "next" : "here"}.</p>
            <p>{TOOLS[wrong].why}</p>
          </div>
        ) : (
          <p className="font-display text-xl font-semibold">Which tool will do the job?</p>
        )}
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> Ask what&apos;s DIFFERENT about the two things — <strong>size</strong> (sieve), <strong>dissolves or not</strong> (filter), <strong>boiling point</strong> (evaporate/distil), <strong>magnetic</strong> (magnet){builders ? ", or how far a dye travels (chromatography)" : ""}.
        </p>
      </div>
    </div>
  );
}
