"use client";

import { useEffect, useState } from "react";
import { useReportState } from "@/components/play/WorldShell";
import { useSpeak } from "@/components/play/useSpeak";
import { GoalChip, useGoal } from "@/components/play/kit";

type Mode = "colour" | "shape" | "size";
interface Basket {
  id: string;
  label: string;
  icon: string;
  bg: string;
}
interface Thing {
  e: string;
  name: string;
  basket: string;
  big?: boolean;
}

const MODES: Record<Mode, { title: string; ask: string; baskets: Basket[]; things: Thing[] }> = {
  colour: {
    title: "🎨 Sort by colour",
    ask: "Which colour basket?",
    baskets: [
      { id: "red", label: "Red", icon: "🔴", bg: "bg-berry/20" },
      { id: "yellow", label: "Yellow", icon: "🟡", bg: "bg-sun/40" },
      { id: "blue", label: "Blue", icon: "🔵", bg: "bg-sky/25" },
    ],
    things: [
      { e: "🍎", name: "apple", basket: "red" },
      { e: "🍌", name: "banana", basket: "yellow" },
      { e: "🐳", name: "whale", basket: "blue" },
      { e: "🍓", name: "strawberry", basket: "red" },
      { e: "🌻", name: "sunflower", basket: "yellow" },
      { e: "🫐", name: "blueberries", basket: "blue" },
      { e: "🚒", name: "fire engine", basket: "red" },
      { e: "🐥", name: "chick", basket: "yellow" },
      { e: "💧", name: "water drop", basket: "blue" },
    ],
  },
  shape: {
    title: "🔷 Sort by shape",
    ask: "Which shape is it?",
    baskets: [
      { id: "circle", label: "Circle", icon: "⚪", bg: "bg-sky/20" },
      { id: "square", label: "Square", icon: "🟧", bg: "bg-tangerine/20" },
      { id: "triangle", label: "Triangle", icon: "🔺", bg: "bg-berry/15" },
    ],
    things: [
      { e: "🍪", name: "cookie", basket: "circle" },
      { e: "🎁", name: "present", basket: "square" },
      { e: "🍕", name: "pizza slice", basket: "triangle" },
      { e: "⚽", name: "ball", basket: "circle" },
      { e: "🖼️", name: "picture frame", basket: "square" },
      { e: "⛺", name: "tent", basket: "triangle" },
      { e: "🍩", name: "doughnut", basket: "circle" },
      { e: "🧇", name: "waffle", basket: "square" },
      { e: "🍙", name: "rice ball", basket: "triangle" },
    ],
  },
  size: {
    title: "📏 Big or small?",
    ask: "Is it big or small?",
    baskets: [
      { id: "big", label: "Big", icon: "🐘", bg: "bg-grape/15" },
      { id: "small", label: "Small", icon: "🐭", bg: "bg-leaf/15" },
    ],
    things: [
      { e: "🐘", name: "elephant", basket: "big", big: true },
      { e: "🐜", name: "ant", basket: "small" },
      { e: "🏠", name: "house", basket: "big", big: true },
      { e: "🐞", name: "ladybird", basket: "small" },
      { e: "🦒", name: "giraffe", basket: "big", big: true },
      { e: "🐁", name: "mouse", basket: "small" },
    ],
  },
};
const GOAL = 6;

/** Sprouts: sort everyday things by colour, shape and size into baskets. */
export function SortingParty() {
  const [mode, setMode] = useState<Mode>("colour");
  const [i, setI] = useState(0);
  const [sorted, setSorted] = useState<Record<string, string[]>>({});
  const [wobble, setWobble] = useState<string | null>(null);
  const goal = useGoal("sorting-matching", GOAL);
  const report = useReportState();
  const speak = useSpeak();
  const m = MODES[mode];
  const thing = m.things[i % m.things.length];

  useEffect(() => {
    report(`Sorting party: ${mode}. Now sorting a ${thing.name}. Score ${goal.score}/${GOAL}.`);
  }, [mode, thing.name, goal.score, report]);

  function choose(b: Basket) {
    const ok = b.id === thing.basket;
    goal.hit(ok);
    if (!ok) {
      setWobble(b.id);
      window.setTimeout(() => setWobble(null), 500);
      void speak(`Hmm, is the ${thing.name} ${b.label.toLowerCase()}? Try another basket.`);
      return;
    }
    void speak(`Yes! The ${thing.name} goes in ${b.label.toLowerCase()}.`);
    setSorted((s) => ({ ...s, [b.id]: [...(s[b.id] ?? []), thing.e] }));
    setI((n) => n + 1);
  }

  function switchMode(next: Mode) {
    setMode(next);
    setI(0);
    setSorted({});
    void speak(MODES[next].ask);
  }

  return (
    <div className="card space-y-5 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div className="kv-swipe -ml-1 flex min-w-0 gap-2 overflow-x-auto pl-1" role="group" aria-label="Sort by">
          {(Object.keys(MODES) as Mode[]).map((k) => (
            <button key={k} type="button" onClick={() => switchMode(k)} aria-pressed={mode === k} className={`shrink-0 whitespace-nowrap rounded-full px-4 py-2 font-display font-semibold ${mode === k ? "bg-ink text-white" : "bg-cream"}`}>
              {MODES[k].title}
            </button>
          ))}
        </div>
        <GoalChip score={goal.score} goal={GOAL} />
      </div>

      <button type="button" onClick={() => void speak(`${m.ask} The ${thing.name}.`)} className="mx-auto grid size-40 place-items-center rounded-full bg-paper shadow-[0_8px_0_0_rgb(31_22_64/0.08)] ring-4 ring-sun/50" aria-label={`${thing.name}. ${m.ask}`}>
        <span key={`${mode}-${i}`} className={`animate-pop ${mode === "size" ? (thing.big ? "text-8xl" : "text-4xl") : "text-8xl"}`} aria-hidden>{thing.e}</span>
      </button>
      <p className="text-center font-display text-2xl font-semibold">{m.ask}</p>

      <div className={`grid gap-3 ${m.baskets.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
        {m.baskets.map((b) => (
          <button key={b.id} type="button" onClick={() => choose(b)} className={`flex min-h-36 flex-col items-center justify-between gap-2 rounded-3xl p-3 transition hover:scale-[1.02] ${b.bg} ${wobble === b.id ? "animate-shake" : ""}`}>
            <span className="text-4xl" aria-hidden>{b.icon}</span>
            <span className="font-display text-lg font-bold">{b.label}</span>
            <span className="flex min-h-8 flex-wrap justify-center text-xl" aria-label={`${(sorted[b.id] ?? []).length} sorted`}>
              {(sorted[b.id] ?? []).slice(-6).map((e, k) => (
                <span key={k} className="animate-pop">{e}</span>
              ))}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
