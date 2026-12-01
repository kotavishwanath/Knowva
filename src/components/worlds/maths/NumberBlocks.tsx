"use client";

import { useEffect, useRef, useState } from "react";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

const COLORS = ["#ff4f81", "#ff8a3d", "#ffc93c", "#2fbf71", "#22d3ee", "#8b5cf6", "#ec4899", "#94a3b8", "#14b8a6", "#f43f5e"];
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

function Tower({ n, label, onAdd, onRemove, onSay }: { n: number; label: string; onAdd: () => void; onRemove: () => void; onSay: () => void }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <button type="button" onClick={onSay} aria-label={`${label}: ${n}. Hear it`} className="flex h-[300px] flex-col-reverse items-center justify-start gap-1">
        {Array.from({ length: n }, (_, i) => (
          <span key={i} className="block size-12 animate-pop rounded-xl border-4 border-ink/20 shadow-[inset_0_-4px_0_rgb(0_0_0/0.15)]" style={{ background: COLORS[(n - 1) % COLORS.length] }}>
            {i === n - 1 && <span className="relative -top-1 text-lg">👀</span>}
          </span>
        ))}
      </button>
      <div className="flex gap-2">
        <button type="button" onClick={onRemove} aria-label={`Take a block from ${label}`} className="size-12 rounded-2xl bg-cream text-2xl min-[380px]:size-14 min-[380px]:text-3xl sm:size-16 sm:text-4xl">➖</button>
        <button type="button" onClick={onAdd} aria-label={`Add a block to ${label}`} className="size-12 rounded-2xl bg-sun text-2xl min-[380px]:size-14 min-[380px]:text-3xl sm:size-16 sm:text-4xl">➕</button>
      </div>
    </div>
  );
}

/** Sprouts lens: no naked numbers — blocks that snap together and split apart. */
export function NumberBlocks() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [merged, setMerged] = useState<number | null>(null);
  const snaps = useRef(0);
  const speak = useSpeak();
  const { celebrate } = useMastery();
  const report = useReportState();

  useEffect(() => {
    report(merged !== null ? `Merged tower of ${merged}.` : `Two towers: ${a} and ${b}.`);
  }, [a, b, merged, report]);

  const change = (set: (f: (n: number) => number) => void, delta: number) => {
    buzz(8);
    set((n) => Math.max(0, Math.min(5, n + delta)));
  };

  function snap() {
    if (a + b === 0) return;
    setMerged(a + b);
    buzz([20, 20, 40]);
    void speak(`${WORDS[a]} and ${WORDS[b]} make ${WORDS[a + b]}!`);
    snaps.current += 1;
    if (snaps.current >= 2) celebrate("counting-composing");
  }

  function split() {
    setMerged(null);
    void speak("Split! Can you make a different pair?");
  }

  return (
    <div className="card space-y-6 p-4 sm:p-6">
      {merged === null ? (
        <div className="flex items-end justify-center gap-2 min-[380px]:gap-4 sm:gap-12">
          <Tower n={a} label="Left tower" onAdd={() => change(setA, 1)} onRemove={() => change(setA, -1)} onSay={() => void speak(WORDS[a])} />
          <span className="pb-24 text-3xl sm:text-6xl" aria-hidden>➕</span>
          <Tower n={b} label="Right tower" onAdd={() => change(setB, 1)} onRemove={() => change(setB, -1)} onSay={() => void speak(WORDS[b])} />
        </div>
      ) : (
        <div className="flex justify-center">
          <button type="button" onClick={() => void speak(WORDS[merged])} className="flex h-[440px] flex-col-reverse items-center gap-1" aria-label={`Tower of ${merged}`}>
            {Array.from({ length: merged }, (_, i) => (
              <span key={i} className="block size-12 animate-pop rounded-xl border-4 border-ink/20" style={{ background: COLORS[(merged - 1) % COLORS.length], animationDelay: `${i * 60}ms` }} />
            ))}
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-4">
        <button type="button" onClick={snap} disabled={merged !== null} className="rounded-3xl bg-leaf py-5 text-6xl text-white shadow-[0_6px_0_0_var(--color-leaf-ink)] disabled:opacity-40" aria-label="Snap together">
          🧲
        </button>
        <button type="button" onClick={split} disabled={merged === null} className="rounded-3xl bg-tangerine py-5 text-6xl text-white shadow-[0_6px_0_0_var(--color-tangerine-ink)] disabled:opacity-40" aria-label="Split apart">
          ✂️
        </button>
      </div>
    </div>
  );
}
