"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const ANIMALS = {
  mouse: { emoji: "🐭", weight: 1, name: "mouse" },
  cat: { emoji: "🐱", weight: 3, name: "cat" },
  dog: { emoji: "🐶", weight: 6, name: "dog" },
  elephant: { emoji: "🐘", weight: 12, name: "baby elephant" },
} as const;
type AnimalId = keyof typeof ANIMALS;

const SEATS = [-4, -3, -2, -1, 1, 2, 3, 4] as const;
type Seats = Record<number, AnimalId[]>;

interface Challenge {
  id: string;
  text: string;
  setup: Seats;
  allowed: AnimalId[];
  maxAnimals?: number;
}

const CHALLENGES: Challenge[] = [
  { id: "cats", text: "The dog 🐶 sits on the left. Balance it using only cats 🐱!", setup: { [-2]: ["dog"] }, allowed: ["cat"] },
  { id: "one-cat", text: "Now use just ONE cat 🐱. Where must it sit to balance the dog?", setup: { [-2]: ["dog"] }, allowed: ["cat"], maxAnimals: 1 },
  { id: "mice", text: "Can tiny mice 🐭 balance a baby elephant 🐘? Try it!", setup: { [-1]: ["elephant"] }, allowed: ["mouse"] },
];

const clone = (s: Seats): Seats => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, [...v]]));

function torque(seats: Seats): { left: number; right: number; net: number } {
  let left = 0;
  let right = 0;
  for (const [pos, animals] of Object.entries(seats)) {
    const x = Number(pos);
    const w = animals.reduce((a, id) => a + ANIMALS[id].weight, 0);
    if (x < 0) left += w * -x;
    else right += w * x;
  }
  return { left, right, net: right - left };
}

/** Explorers & Builders: seesaw balance — moments without the jargon (until it's earned). */
export function Seesaw({ lens }: { lens: AgeTier }) {
  const [ci, setCi] = useState(0);
  const challenge = CHALLENGES[ci];
  const [seats, setSeats] = useState<Seats>(() => clone(challenge.setup));
  const [picked, setPicked] = useState<AnimalId>(challenge.allowed[0]);
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const [whyAnswer, setWhyAnswer] = useState<number | null>(null);
  const { celebrate } = useMastery();
  const report = useReportState();
  const showNumbers = lens !== "explorers";

  const t = torque(seats);
  const added = SEATS.flatMap((s) => (seats[s] ?? []).slice(challenge.setup[s]?.length ?? 0));
  const balanced = t.net === 0 && added.length > 0 && (!challenge.maxAnimals || added.length <= challenge.maxAnimals);
  const angle = Math.max(-14, Math.min(14, t.net * 0.9));

  useEffect(() => {
    report(
      `Seesaw challenge: ${challenge.text} Seats: ${SEATS.map((s) => `${s}:${(seats[s] ?? []).join("+") || "-"}`).join(" ")}. Left turning ${t.left}, right ${t.right}. Balanced: ${balanced}.`,
    );
  }, [challenge, seats, t.left, t.right, balanced, report]);

  function place(seat: number) {
    if (seat < 0) return; // left side is the challenge side
    const next = clone(seats);
    next[seat] = [...(next[seat] ?? []), picked];
    setSeats(next);
    buzz(10);
    const nt = torque(next);
    const count = SEATS.flatMap((s) => (next[s] ?? []).slice(challenge.setup[s]?.length ?? 0)).length;
    if (nt.net === 0 && (!challenge.maxAnimals || count <= challenge.maxAnimals) && !solved.has(challenge.id)) {
      const s = new Set(solved).add(challenge.id);
      setSolved(s);
      buzz([30, 30, 80]);
      if (s.size >= 2) celebrate("balance-moments");
    }
  }

  function clearSeat(seat: number) {
    if (seat < 0) return;
    const next = clone(seats);
    next[seat] = [];
    setSeats(next);
  }

  function go(i: number) {
    setCi(i);
    setSeats(clone(CHALLENGES[i].setup));
    setPicked(CHALLENGES[i].allowed[0]);
    setWhyAnswer(null);
  }

  return (
    <div className="card space-y-5 p-5">
      <div className="flex flex-wrap gap-2">
        {CHALLENGES.map((c, i) => (
          <button key={c.id} type="button" onClick={() => go(i)} className={`rounded-full px-3 py-1 text-sm font-bold ${i === ci ? "bg-ink text-white" : solved.has(c.id) ? "bg-leaf/20 text-leaf-ink" : "bg-cream"}`}>
            {solved.has(c.id) ? "✓ " : ""}Challenge {i + 1}
          </button>
        ))}
      </div>
      <p className="font-display text-xl font-semibold">{challenge.text}</p>

      <div className="relative h-64 rounded-3xl bg-linear-to-b from-sky/20 to-leaf/20">
        <div className="absolute bottom-6 left-1/2 size-0 -translate-x-1/2 border-x-[28px] border-b-[56px] border-x-transparent border-b-tangerine-ink" />
        <div
          className="absolute bottom-[78px] left-1/2 h-3 w-[90%] origin-center rounded-full bg-tangerine transition-transform duration-700"
          style={{ transform: `translateX(-50%) rotate(${angle}deg)` }}
        >
          {SEATS.map((s) => (
            <div key={s} className="absolute bottom-3 flex -translate-x-1/2 flex-col-reverse items-center" style={{ left: `${50 + (s / 4.5) * 50}%` }}>
              {(seats[s] ?? []).map((a, i) => (
                <span key={i} className="text-3xl leading-none">{ANIMALS[a].emoji}</span>
              ))}
            </div>
          ))}
          {SEATS.map((s) => (
            <button
              key={`seat-${s}`}
              type="button"
              onClick={() => place(s)}
              onDoubleClick={() => clearSeat(s)}
              disabled={s < 0}
              aria-label={`Seat ${s > 0 ? "right" : "left"} ${Math.abs(s)}`}
              className="absolute top-3 grid size-7 -translate-x-1/2 place-items-center rounded-full bg-paper text-xs font-bold shadow disabled:bg-ink/10"
              style={{ left: `${50 + (s / 4.5) * 50}%` }}
            >
              {showNumbers ? Math.abs(s) : "•"}
            </button>
          ))}
        </div>
        {balanced && <div className="absolute left-1/2 top-3 -translate-x-1/2 animate-pop chip bg-leaf text-white">⚖️ Balanced!</div>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span className="label">Pick an animal, then tap a seat on the right (double-tap to clear):</span>
        {challenge.allowed.map((a) => (
          <button key={a} type="button" onClick={() => setPicked(a)} aria-pressed={picked === a} className={`rounded-2xl px-3 py-2 text-3xl ${picked === a ? "bg-sun ring-4 ring-ink/20" : "bg-cream"}`}>
            {ANIMALS[a].emoji}
            {showNumbers && <span className="ml-1 align-middle text-xs font-bold">{ANIMALS[a].weight * 10} N</span>}
          </button>
        ))}
        <button type="button" onClick={() => setSeats(clone(challenge.setup))} className="btn btn-ghost py-2 text-sm">Reset</button>
      </div>

      {showNumbers && (
        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-cream p-3"><p className="label">Left turning effect</p><p className="font-mono text-2xl">{t.left * 10} N·m</p></div>
          <div className="rounded-2xl bg-cream p-3"><p className="label">Right turning effect</p><p className="font-mono text-2xl">{t.right * 10} N·m</p></div>
        </div>
      )}

      {balanced && lens === "explorers" && (
        <div className="rounded-2xl bg-cream p-4">
          <p className="font-semibold">❓ Why can a lighter animal balance a heavier one?</p>
          <div className="mt-2 grid gap-2">
            {["It sits further from the middle", "It is bouncier", "Seesaws like cats more"].map((o, i) => (
              <button key={o} type="button" disabled={whyAnswer !== null} onClick={() => setWhyAnswer(i)} className={`rounded-xl px-3 py-2 text-left font-semibold ${whyAnswer === null ? "bg-paper hover:bg-sun/30" : i === 0 ? "bg-leaf text-white" : whyAnswer === i ? "bg-berry/20" : "bg-paper opacity-60"}`}>
                {o}
              </button>
            ))}
          </div>
          {whyAnswer !== null && <p className="mt-2 text-sm">Sitting further from the middle gives you more turning power — that&apos;s how a small child can lift a grown-up on a seesaw!</p>}
        </div>
      )}
    </div>
  );
}
