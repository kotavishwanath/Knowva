"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { runReaction } from "@/app/actions/chemistry";
import { ELEMENTS, ELEMENT_SYMBOLS, MAX_ELEMENTS, type ElementSymbol } from "@/lib/chemistry/elements";
import { energyProfile, type ReactionOutcome } from "@/lib/chemistry/engine";
import {
  DEFAULT_MODIFIERS,
  HEAT_LABEL,
  HIGH_PRESSURE_ATM,
  getRecipeById,
  heatLevel,
  type Modifiers,
  type Recipe,
} from "@/lib/chemistry/recipes";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";
import { AtomBuddy } from "./AtomBuddy";
import { EnergyCurve } from "./EnergyCurve";
import { MoleculeView } from "./MoleculeView";
import { PeriodicTable } from "./PeriodicTable";
import { BondingAnimation } from "./BondingAnimation";
import { HouseMap } from "./HouseMap";
import { pickMystery } from "@/lib/chemistry/house";
import { parseFormula } from "@/lib/chemistry/formula";

interface Result {
  outcome: ReactionOutcome;
  modelUrl: string | null;
  novaNote: string | null;
  isNewDiscovery: boolean;
}

const SUBSCRIPTS = "₀₁₂₃₄₅₆₇₈₉";

/** Compares the atoms in the dome with one formula unit, e.g. SiO₂ = Si×1 + O×2. */
function atomCheck(formula: string, dome: readonly ElementSymbol[]): { exact: boolean; text: string } | null {
  let want: Record<string, number>;
  try {
    want = parseFormula([...formula].map((c) => (SUBSCRIPTS.includes(c) ? String(SUBSCRIPTS.indexOf(c)) : c)).join(""));
  } catch {
    return null; // e.g. glass "Na₂O·CaO·6SiO₂" isn't a single formula unit
  }
  const have: Record<string, number> = {};
  for (const s of dome) have[s] = (have[s] ?? 0) + 1;
  const keys = Object.keys(want);
  if (keys.some((k) => !have[k])) return null;
  const show = (c: Record<string, number>) => Object.entries(c).map(([k, n]) => `${k}×${n}`).join(" + ");
  const total = keys.reduce((a, k) => a + want[k], 0);
  const exact = keys.length === Object.keys(have).length && keys.every((k) => have[k] === want[k]);
  if (exact) return { exact, text: `🧮 Atom-perfect! You built one ${formula} atom by atom: ${show(want)}.` };
  if (total > MAX_ELEMENTS) return { exact, text: `🧮 One ${formula} has ${total} atoms (${show(want)}) — more than the dome holds, so the reaction scales it up for you.` };
  return { exact, text: `🧮 To build one ${formula} literally you need ${show(want)} — you used ${show(have)}. Tap an element again to add another atom!` };
}

export function ReactionChamber({
  lens,
  discovered,
  onDiscover,
}: {
  lens: AgeTier;
  discovered: ReadonlySet<string>;
  onDiscover: (id: string) => void;
}) {
  const [dome, setDome] = useState<ElementSymbol[]>([]);
  const [mods, setMods] = useState<Modifiers>(DEFAULT_MODIFIERS);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [runId, setRunId] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [mysterySeed, setMysterySeed] = useState(0);
  const [casesSolved, setCasesSolved] = useState(0);
  const { celebrate, notify } = useMastery();
  const report = useReportState();
  const masters = lens === "masters";
  const mystery = pickMystery(discovered, mysterySeed);

  useEffect(() => {
    const last = result
      ? result.outcome.kind === "success"
        ? `made ${result.outcome.recipe.name}`
        : result.outcome.kind === "needs"
          ? `nothing happened (missing: ${result.outcome.missing.join(", ")})`
          : result.outcome.kind
      : "not reacted yet";
    report(
      `Dome: ${dome.join(", ") || "empty"}. Heat: ${HEAT_LABEL[heatLevel(mods.heat)]}. Pressure: ${mods.pressure} atm. Water: ${mods.water ? "on" : "off"}. Catalyst: ${mods.catalyst ? "on" : "off"}. Last result: ${last}. Discovered ${discovered.size} compounds.`,
    );
  }, [dome, mods, result, discovered, report]);

  function add(symbol: ElementSymbol) {
    if (dome.length >= MAX_ELEMENTS) return;
    setResult(null);
    setAnimating(false);
    setDome((d) => (d.length >= MAX_ELEMENTS ? d : [...d, symbol]));
    buzz(10);
  }

  function remove(index: number) {
    setResult(null);
    setAnimating(false);
    setDome((d) => d.filter((_, i) => i !== index));
  }

  function fire() {
    setError(null);
    const target = mystery?.id;
    startTransition(async () => {
      const res = await runReaction({ elements: dome, modifiers: mods, lens });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      setResult(res);
      setRunId((n) => n + 1);
      setAnimating(true);
      const o = res.outcome;
      if (o.kind === "hazard") buzz([80, 40, 120]);
      if (!res.discoveryId) return;

      const next = new Set(discovered).add(res.discoveryId);
      onDiscover(res.discoveryId);
      if (res.discoveryId === target) {
        const solved = casesSolved + 1;
        setCasesSolved(solved);
        buzz([40, 40, 40, 40, 120]);
        notify("🕵️ Case closed!", `You tracked down the mystery compound. Cases solved: ${solved}`);
        if (solved >= 2) celebrate("everyday-compounds");
      }
      if (res.isNewDiscovery && o.kind === "predicted") {
        notify(`Predicted: ${o.compound.formula}`, o.compound.name, 15);
      }
      if (o.kind === "success" || o.kind === "hazard") {
        const recipe = o.recipe;
        if (res.isNewDiscovery && recipe) notify(`New compound: ${recipe.name}`, recipe.where, 15);
        if (recipe?.requires && Object.keys(recipe.requires).length > 0) celebrate("reaction-conditions");
      }
      const recipeFinds = [...next].filter((id) => !id.startsWith("pred:"));
      if (recipeFinds.length >= 3) celebrate("chemical-bonding");
      if (masters) {
        const found = recipeFinds.map((id) => getRecipeById(id)).filter((r): r is Recipe => !!r && r.deltaH !== undefined);
        if (found.some((r) => r.deltaH! < 0) && found.some((r) => r.deltaH! > 0)) celebrate("energy-changes");
      }
    });
  }

  const balance = useMemo(() => {
    const els = dome.map((s) => ELEMENTS[s]);
    return {
      spare: els.filter((e) => e.kind === "giver").reduce((a, e) => a + e.hands, 0),
      empty: els.filter((e) => e.kind === "taker").reduce((a, e) => a + e.hands, 0),
      share: els.filter((e) => e.kind === "sharer").reduce((a, e) => a + e.hands, 0),
    };
  }, [dome]);

  const atomFeedback = useMemo(() => {
    const o = result?.outcome;
    if (!o || (o.kind !== "success" && o.kind !== "hazard") || !o.recipe) return null;
    return atomCheck(o.recipe.formula, dome);
  }, [result, dome]);

  const bondView = useMemo(() => {
    const o = result?.outcome;
    if (!o) return null;
    if ((o.kind === "success" || o.kind === "hazard") && o.recipe) {
      return { formula: o.recipe.formula, elements: o.recipe.elements, bond: o.recipe.bond };
    }
    if (o.kind === "predicted") return { formula: o.compound.formula, elements: dome, bond: o.compound.bond };
    return null;
  }, [result, dome]);

  return (
    <div className="space-y-6">
      <PeriodicTable dome={dome} onAdd={add} />

      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      {/* Chamber */}
      <div className="space-y-4">
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            const s = e.dataTransfer.getData("text/plain");
            if ((ELEMENT_SYMBOLS as readonly string[]).includes(s)) add(s as ElementSymbol);
          }}
          className={`relative mx-auto aspect-[4/3] w-full overflow-hidden rounded-[3rem] border-4 border-white/70 bg-linear-to-b from-sky/25 via-grape/15 to-grape/30 shadow-inner ${
            result?.outcome.kind === "hazard" ? "animate-shake" : ""
          }`}
          aria-label="Reaction dome. Drop elements here."
        >
          <div className="absolute inset-x-6 top-3 h-6 rounded-full bg-white/40 blur-md" />
          {dome.length === 0 && (
            <p className="absolute inset-0 grid place-items-center p-6 text-center font-display text-lg text-ink-soft">
              Drop 2–5 elements into the dome ⚗️
            </p>
          )}
          {bondView && animating && !pending ? (
            <>
              <BondingAnimation key={runId} formula={bondView.formula} elements={bondView.elements} bond={bondView.bond} />
              <button type="button" onClick={() => setAnimating(false)} className="absolute right-4 top-4 rounded-full bg-white/80 px-3 py-1 text-xs font-bold shadow">
                ✋ Edit atoms
              </button>
              <button type="button" onClick={() => setRunId((n) => n + 1)} className="absolute left-4 top-4 rounded-full bg-white/80 px-3 py-1 text-xs font-bold shadow">
                ↻ Replay
              </button>
            </>
          ) : (
            <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-2 p-6">
              {dome.map((s, i) => (
                <button key={`${s}-${i}`} type="button" onClick={() => remove(i)} className="animate-pop transition hover:scale-105" aria-label={`Remove ${ELEMENTS[s].name}`}>
                  <AtomBuddy el={ELEMENTS[s]} size={dome.length > 3 ? 76 : 96} />
                </button>
              ))}
            </div>
          )}
          {mods.heat >= 25 && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-tangerine/40 to-transparent" />}
          {mods.water && <div className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-sky/40" />}
          {pending && <div className="absolute inset-0 grid place-items-center bg-white/40 font-display text-2xl">⚡ Reacting…</div>}
          {result?.outcome.kind === "hazard" && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <span className="size-40 animate-boom rounded-full bg-sun/80" />
            </div>
          )}
        </div>

        {dome.length > 0 && lens !== "masters" && (
          <p className="text-center text-sm">
            <span className="chip bg-sun/40">✋ Spare: {balance.spare}</span>{" "}
            <span className="chip bg-paper ring-2 ring-ink/10">🫳 Empty: {balance.empty}</span>{" "}
            <span className="chip bg-sky/15">🤝 Sharing: {balance.share}</span>
          </p>
        )}
        {atomFeedback && (
          <p className={`animate-pop rounded-2xl p-3 text-sm font-semibold ${atomFeedback.exact ? "bg-leaf/15 text-leaf-ink" : "bg-sun/25"}`}>
            {atomFeedback.text}
          </p>
        )}

        {/* Environmental modifiers */}
        <div className="card grid gap-4 p-5 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="label">🔥 Heat (ΔT) · {HEAT_LABEL[heatLevel(mods.heat)]}</span>
            <input type="range" min={0} max={100} value={mods.heat} onChange={(e) => setMods({ ...mods, heat: Number(e.target.value) })} className="w-full" />
          </label>
          <label className="space-y-1">
            <span className="label">🗜️ Pressure · {mods.pressure} atm{mods.pressure >= HIGH_PRESSURE_ATM ? " (high!)" : ""}</span>
            <input type="range" min={1} max={300} value={mods.pressure} onChange={(e) => setMods({ ...mods, pressure: Number(e.target.value) })} className="w-full" />
          </label>
          <Toggle label="💧 Water" on={mods.water} onChange={(water) => setMods({ ...mods, water })} />
          <Toggle label="✨ Catalyst" on={mods.catalyst} onChange={(catalyst) => setMods({ ...mods, catalyst })} />
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={fire} disabled={dome.length < 2 || pending} className="btn btn-sun flex-1 text-xl">
            ⚡ React!
          </button>
          <button type="button" onClick={() => { setDome([]); setResult(null); setMods(DEFAULT_MODIFIERS); }} className="btn btn-ghost">
            Reset
          </button>
        </div>
        {error && <p role="alert" className="rounded-2xl bg-berry/10 p-3 text-sm font-semibold text-berry">{error}</p>}
      </div>

      {/* Results & discoveries */}
      <div className="space-y-4">
        {result ? (
          <ResultPanel result={result} lens={lens} catalysed={mods.catalyst} />
        ) : (
          <div className="card grid min-h-48 place-items-center p-6 text-center text-ink-soft">
            <p>Pick elements from the table, set the conditions, then hit <strong>React!</strong> ⚗️</p>
          </div>
        )}
        <HouseMap discovered={discovered} mystery={mystery} onSkip={() => setMysterySeed((n) => n + 1)} />
      </div>
      </div>
    </div>
  );
}

function Toggle({ label, on, onChange }: { label: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className={`flex items-center justify-between rounded-2xl px-4 py-2 font-bold transition ${on ? "bg-leaf/20 text-leaf-ink" : "bg-cream text-ink-soft"}`}
    >
      {label}
      <span className={`relative h-6 w-11 rounded-full transition ${on ? "bg-leaf" : "bg-ink/20"}`}>
        <span className={`absolute top-0.5 size-5 rounded-full bg-white shadow transition-all ${on ? "left-5.5" : "left-0.5"}`} />
      </span>
    </button>
  );
}

function ResultPanel({ result, lens, catalysed }: { result: Result; lens: AgeTier; catalysed: boolean }) {
  const o = result.outcome;
  if (o.kind === "invalid") return <p className="card p-4">{o.reason}</p>;

  if (o.kind === "needs") {
    return (
      <div className="card animate-pop space-y-2 border-sun p-5">
        <p className="font-display text-xl font-semibold">🤔 Almost… nothing happened yet.</p>
        {o.hints.map((h) => (
          <p key={h} className="text-sm text-ink-soft">• {h}</p>
        ))}
      </div>
    );
  }

  if (o.kind === "hazard") {
    return (
      <div className="card animate-pop space-y-3 border-berry bg-berry/5 p-5">
        <p className="font-display text-2xl font-bold text-berry">💥 {o.title}</p>
        <p>{o.explanation}</p>
        <p className="rounded-xl bg-ink px-3 py-2 text-sm font-bold text-white">🚫 Never try this at home — this is why we have virtual labs!</p>
        {o.recipe && <RevealCard recipe={o.recipe} lens={lens} catalysed={catalysed} modelUrl={result.modelUrl} isNew={result.isNewDiscovery} />}
      </div>
    );
  }

  if (o.kind === "success") {
    return <RevealCard recipe={o.recipe} lens={lens} catalysed={catalysed} modelUrl={result.modelUrl} isNew={result.isNewDiscovery} />;
  }

  if (o.kind === "predicted") {
    return (
      <div className="card animate-pop space-y-2 p-5">
        <p className="label">Predicted by hand-matching</p>
        <p className="font-display text-3xl font-bold">{o.compound.formula}</p>
        <p className="font-semibold">{o.compound.name} · {o.compound.bond}</p>
        <p className="text-sm text-ink-soft">{o.compound.explanation}</p>
        {result.novaNote && <p className="rounded-2xl bg-grape/10 p-3 text-sm">🦉 {result.novaNote}</p>}
        <p className="text-xs text-ink-soft">Real chemistry can surprise you — hand-matching is a great first guess, not the final word.</p>
      </div>
    );
  }

  return (
    <div className="card animate-pop space-y-2 p-5">
      <p className="font-display text-xl font-semibold">😶 No everyday compound here</p>
      <p className="text-sm">{o.reason}</p>
      <p className="text-sm text-ink-soft">💭 {o.hint}</p>
      {result.novaNote && <p className="rounded-2xl bg-grape/10 p-3 text-sm">🦉 {result.novaNote}</p>}
    </div>
  );
}

function RevealCard({ recipe, lens, catalysed, modelUrl, isNew }: { recipe: Recipe; lens: AgeTier; catalysed: boolean; modelUrl: string | null; isNew: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const profile = energyProfile(recipe);
  const masters = lens === "masters";

  return (
    <div className="animate-pop perspective-[1200px]">
      <div className={`relative transition-transform duration-700 transform-3d ${flipped ? "rotate-y-180" : ""}`}>
        {/* Front: where is this in your house? */}
        <button
          type="button"
          onClick={() => setFlipped(true)}
          className="card absolute inset-0 flex flex-col items-center justify-center gap-3 bg-linear-to-br from-sun/30 to-berry/20 p-6 text-center backface-hidden"
        >
          {isNew && <span className="chip bg-berry text-white">NEW DISCOVERY</span>}
          <span className="text-7xl" aria-hidden>{recipe.emoji}</span>
          <p className="label">Where is this in your house?</p>
          <p className="font-display text-2xl font-bold">{recipe.where}</p>
          <span className="text-sm font-semibold text-ink-soft">Tap to reveal the molecule ↻</span>
        </button>

        {/* Back: the science */}
        <div className="card relative min-h-[420px] space-y-3 p-5 rotate-y-180 backface-hidden">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-3xl font-bold">{recipe.formula}</p>
              <p className="font-semibold">{recipe.name} <span className="chip bg-grape/15 text-grape-ink">{recipe.bond}</span></p>
            </div>
            <button type="button" onClick={() => setFlipped(false)} className="text-sm underline">Flip back</button>
          </div>
          <MoleculeView recipe={recipe} modelUrl={modelUrl} />
          <p className="text-sm">{recipe.fact}</p>
          {(masters || lens === "builders") && (
            <p className="rounded-xl bg-ink px-3 py-2 font-mono text-sm text-white">
              {recipe.process ? "Process: " : ""}
              {recipe.equation}
            </p>
          )}
          {masters && profile && <EnergyCurve profile={profile} catalysed={catalysed} />}
          {recipe.caution && <p className="rounded-xl bg-sun/30 px-3 py-2 text-sm">⚠️ {recipe.caution}</p>}
        </div>
      </div>
    </div>
  );
}
