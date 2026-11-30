"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const FRIENDS = [
  { emoji: "🦊", color: "#ff8a3d" },
  { emoji: "🐼", color: "#94a3b8" },
  { emoji: "🐸", color: "#2fbf71" },
  { emoji: "🐙", color: "#8b5cf6" },
  { emoji: "🦄", color: "#ff4f81" },
  { emoji: "🐯", color: "#ffc93c" },
];

const CHALLENGES = [
  { pizzas: 1, friends: 4 },
  { pizzas: 2, friends: 3 },
  { pizzas: 3, friends: 4 },
  { pizzas: 2, friends: 5 },
];

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function wedge(i: number, n: number, r = 70, c = 80) {
  const a0 = (i / n) * 2 * Math.PI - Math.PI / 2;
  const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${c} ${c} L ${c + r * Math.cos(a0)} ${c + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${c + r * Math.cos(a1)} ${c + r * Math.sin(a1)} Z`;
}

/** Explorers & Builders: fractions as fair shares — slicing pizzas for friends. */
export function PizzaFractions({ lens }: { lens: AgeTier }) {
  const [ci, setCi] = useState(0);
  const ch = CHALLENGES[ci];
  const [slices, setSlices] = useState(2);
  const [owners, setOwners] = useState<(number | null)[][]>(() => Array.from({ length: ch.pizzas }, () => Array(2).fill(null)));
  const [friend, setFriend] = useState(0);
  const [solved, setSolved] = useState<Set<number>>(new Set());
  const { celebrate } = useMastery();
  const report = useReportState();

  const counts = Array.from({ length: ch.friends }, (_, f) => owners.flat().filter((o) => o === f).length);
  const allGiven = owners.flat().every((o) => o !== null);
  const fair = allGiven && counts.every((c) => c === counts[0]);
  const each = counts[0];

  useEffect(() => {
    report(`Pizza sharing: ${ch.pizzas} pizza(s) for ${ch.friends} friends, cut into ${slices} slices each. Slices per friend: ${counts.join(", ")}. All given: ${allGiven}. Fair: ${fair}.`);
  }, [ch, slices, counts, allGiven, fair, report]);

  function cut(n: number) {
    const next = Math.max(2, Math.min(12, n));
    setSlices(next);
    setOwners(Array.from({ length: ch.pizzas }, () => Array(next).fill(null)));
  }

  function give(p: number, s: number) {
    const next = owners.map((row) => [...row]);
    next[p][s] = next[p][s] === friend ? null : friend;
    setOwners(next);
    buzz(8);
    const c = Array.from({ length: ch.friends }, (_, f) => next.flat().filter((o) => o === f).length);
    if (next.flat().every((o) => o !== null) && c.every((x) => x === c[0]) && !solved.has(ci)) {
      const sv = new Set(solved).add(ci);
      setSolved(sv);
      buzz([30, 30, 80]);
      if (sv.size >= 2) celebrate("fractions-sharing");
    }
  }

  function go(i: number) {
    setCi(i);
    setSlices(2);
    setOwners(Array.from({ length: CHALLENGES[i].pizzas }, () => Array(2).fill(null)));
    setFriend(0);
  }

  const g = gcd(ch.pizzas, ch.friends);

  return (
    <div className="card space-y-5 p-5">
      <div className="flex flex-wrap gap-2">
        {CHALLENGES.map((c, i) => (
          <button key={i} type="button" onClick={() => go(i)} className={`rounded-full px-3 py-1 text-sm font-bold ${i === ci ? "bg-ink text-white" : solved.has(i) ? "bg-leaf/20 text-leaf-ink" : "bg-cream"}`}>
            {solved.has(i) ? "✓ " : ""}
            {"🍕".repeat(c.pizzas)} → {c.friends} friends
          </button>
        ))}
      </div>
      <p className="font-display text-xl font-semibold">
        Share {ch.pizzas} pizza{ch.pizzas > 1 ? "s" : ""} fairly between {ch.friends} friends. Every slice must be eaten!
      </p>

      <div className="flex flex-wrap items-center gap-3">
        <span className="label">Cut each pizza into</span>
        <button type="button" onClick={() => cut(slices - 1)} className="size-10 rounded-xl bg-cream text-xl font-bold" aria-label="Fewer slices">−</button>
        <span className="w-10 text-center font-display text-2xl font-bold">{slices}</span>
        <button type="button" onClick={() => cut(slices + 1)} className="size-10 rounded-xl bg-cream text-xl font-bold" aria-label="More slices">+</button>
        <span className="label">slices</span>
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {owners.map((row, p) => (
          <svg key={p} viewBox="0 0 160 160" className="w-44" role="group" aria-label={`Pizza ${p + 1}`}>
            <circle cx={80} cy={80} r={76} fill="#d97706" />
            {row.map((o, s) => (
              <path
                key={s}
                d={wedge(s, slices)}
                fill={o === null ? "#fde68a" : FRIENDS[o].color}
                stroke="#b45309"
                strokeWidth={2}
                className="cursor-pointer transition hover:brightness-110"
                onClick={() => give(p, s)}
                role="button"
                aria-label={`Slice ${s + 1}${o !== null ? `, belongs to ${FRIENDS[o].emoji}` : ""}`}
              />
            ))}
            {row.map((_, s) => {
              const ang = ((s + 0.5) / slices) * 2 * Math.PI - Math.PI / 2;
              return <circle key={`p${s}`} cx={80 + Math.cos(ang) * 45} cy={80 + Math.sin(ang) * 45} r={5} fill="#dc2626" pointerEvents="none" />;
            })}
          </svg>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {FRIENDS.slice(0, ch.friends).map((f, i) => (
          <button key={i} type="button" onClick={() => setFriend(i)} aria-pressed={friend === i} className={`flex items-center gap-2 rounded-2xl px-3 py-2 ${friend === i ? "ring-4 ring-ink/30" : ""}`} style={{ background: `${f.color}33` }}>
            <span className="text-3xl">{f.emoji}</span>
            <span className="font-mono font-bold">{counts[i]}</span>
          </button>
        ))}
      </div>
      <p className="text-center text-sm text-ink-soft">Pick a friend, then tap slices to give them away.</p>

      {allGiven && !fair && <p className="animate-pop rounded-2xl bg-berry/10 p-3 text-center font-semibold text-berry">😠 Not fair — someone got more! Can you cut the pizzas differently?</p>}
      {fair && (
        <div className="animate-pop rounded-2xl bg-leaf/15 p-4 text-center">
          <p className="font-display text-2xl font-bold text-leaf-ink">🎉 Fair shares!</p>
          <p className="mt-1">
            Each friend gets <strong>{each}</strong> slice{each > 1 ? "s" : ""} of <strong>{slices}</strong> ={" "}
            <span className="font-mono text-xl">{each}⁄{slices}</span> of a pizza
          </p>
          {lens !== "explorers" && (
            <p className="mt-1 font-mono">
              {ch.pizzas} ÷ {ch.friends} = {ch.pizzas / g}⁄{ch.friends / g}
              {each / slices !== ch.pizzas / ch.friends ? "" : ` = ${each}⁄${slices}`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
