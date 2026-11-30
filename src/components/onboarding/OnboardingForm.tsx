"use client";

import { useActionState, useState } from "react";
import { createLearner, type OnboardingState } from "@/app/actions/learner";
import { ADJECTIVES, ANIMALS, nicknameFromSeed } from "@/lib/nicknames";
import { MAX_AGE, MIN_AGE, TIERS, tierForAge } from "@/lib/tiers";
import { REGIONS, REGION_INFO, type Region } from "@/lib/regions";

const INITIAL_SEEDS = [3, 31, 57, 88, 120, 163];

function randomNicknames(): string[] {
  const out = new Set<string>();
  while (out.size < 6) {
    const a = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
    const b = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
    out.add(`${a} ${b}`);
  }
  return [...out];
}

export function OnboardingForm() {
  const [state, formAction, pending] = useActionState<OnboardingState, FormData>(createLearner, {});
  const [age, setAge] = useState<number | null>(null);
  const [region, setRegion] = useState<Region | null>(null);
  const [names, setNames] = useState<string[]>(() => INITIAL_SEEDS.map(nicknameFromSeed));
  const [nickname, setNickname] = useState<string | null>(null);

  const tier = age ? TIERS[tierForAge(age)] : null;
  const ready = age !== null && region !== null && nickname !== null;

  return (
    <form action={formAction} className="space-y-8">
      <fieldset className="card space-y-4 p-6">
        <legend className="sr-only">How old are you?</legend>
        <h2 className="font-display text-2xl font-semibold">1 · How old are you?</h2>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
          {Array.from({ length: MAX_AGE - MIN_AGE + 1 }, (_, i) => MIN_AGE + i).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setAge(n)}
              aria-pressed={age === n}
              className={`rounded-2xl py-3 font-display text-2xl font-bold transition ${
                age === n ? "bg-ink text-white" : "bg-cream hover:bg-sun/40"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        {tier && (
          <p className="animate-pop rounded-2xl bg-cream p-4 text-sm">
            <span className={`chip ${tier.accent} mr-2`}>{tier.emoji} {tier.name}</span>
            {tier.paradigm}. {tier.description}
          </p>
        )}
        <input type="hidden" name="age" value={age ?? ""} />
      </fieldset>

      <fieldset className="card space-y-4 p-6">
        <legend className="sr-only">Where do you live?</legend>
        <h2 className="font-display text-2xl font-semibold">2 · Where do you go to school?</h2>
        <p className="text-sm text-ink-soft">So grown-ups can see how your play maps to your school&apos;s curriculum.</p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {REGIONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              aria-pressed={region === r}
              className={`flex flex-col items-center gap-1 rounded-2xl p-4 transition ${
                region === r ? "bg-ink text-white" : "bg-cream hover:bg-sun/40"
              }`}
            >
              <span className="text-4xl" aria-hidden>{REGION_INFO[r].flag}</span>
              <span className="font-bold">{REGION_INFO[r].name}</span>
              <span className={`text-xs ${region === r ? "text-white/70" : "text-ink-soft"}`}>{REGION_INFO[r].frameworks}</span>
            </button>
          ))}
        </div>
        <input type="hidden" name="region" value={region ?? ""} />
      </fieldset>

      <fieldset className="card space-y-4 p-6">
        <legend className="sr-only">Pick a nickname</legend>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold">3 · Pick your explorer name</h2>
          <button type="button" className="btn btn-ghost py-2 text-base" onClick={() => { setNames(randomNicknames()); setNickname(null); }}>
            🎲 Shuffle
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {names.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNickname(n)}
              aria-pressed={nickname === n}
              className={`rounded-2xl p-4 font-display text-lg font-semibold transition ${
                nickname === n ? "bg-grape text-white" : "bg-cream hover:bg-grape/15"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        <input type="hidden" name="nickname" value={nickname ?? ""} />
      </fieldset>

      {state.error && (
        <p role="alert" className="rounded-2xl bg-berry/15 p-4 font-semibold text-berry">{state.error}</p>
      )}

      <button type="submit" disabled={!ready || pending} className="btn btn-sun w-full text-xl">
        {pending ? "Packing your backpack…" : ready ? `Let's go, ${nickname}! 🚀` : "Choose all three to start"}
      </button>
    </form>
  );
}
