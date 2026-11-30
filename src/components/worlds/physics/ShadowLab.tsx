"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

const TORCH_X = 50;
const WALL_X = 560;
const PUPPET_H = 46;
const MATERIALS = {
  card: { label: "🟫 Card (opaque)", opacity: 0.85, note: "Card blocks ALL the light → a dark, sharp shadow." },
  paper: { label: "📄 Tracing paper (translucent)", opacity: 0.35, note: "Tracing paper lets SOME light through → a faint shadow." },
  plastic: { label: "🫙 Clear plastic (transparent)", opacity: 0.06, note: "Clear plastic lets nearly ALL light through → almost no shadow." },
} as const;
type Material = keyof typeof MATERIALS;

interface Challenge {
  id: string;
  text: string;
  done: (shadow: number, material: Material) => boolean;
}

const SPROUT_CHALLENGES: Challenge[] = [
  { id: "giant", text: "Make a GIANT shadow! 🦖", done: (s) => s >= 190 },
  { id: "tiny", text: "Now make a tiny shadow! 🐜", done: (s) => s <= 62 },
];
const EXPLORER_CHALLENGES: Challenge[] = [
  ...SPROUT_CHALLENGES,
  { id: "frame", text: "Make the shadow fit the dotted frame exactly 🖼️", done: (s) => s >= 112 && s <= 128 },
  { id: "faint", text: "Make the faintest shadow you can 👻", done: (_s, m) => m === "plastic" },
];

/** Sprouts & Explorers: shadows form when light is blocked — nearer the light = bigger; materials let different amounts through. */
export function ShadowLab({ lens }: { lens: AgeTier }) {
  const sprouts = lens === "sprouts";
  const challenges = sprouts ? SPROUT_CHALLENGES : EXPLORER_CHALLENGES;
  const [x, setX] = useState(300);
  const [material, setMaterial] = useState<Material>("card");
  const [done, setDone] = useState<Set<string>>(new Set());
  const { celebrate } = useMastery();
  const report = useReportState();
  const speak = useSpeak();

  const shadow = Math.min(250, (PUPPET_H * (WALL_X - TORCH_X)) / (x - TORCH_X));
  const current = challenges.find((c) => !done.has(c.id));

  useEffect(() => {
    report(`Shadow lab (${lens}): puppet ${Math.round(x - TORCH_X)} px from the torch, shadow ${Math.round(shadow)} px tall, material ${material}. Challenge: ${current?.text ?? "all done"}.`);
  }, [lens, x, shadow, material, current, report]);

  function update(nx: number, nm: Material) {
    setX(nx);
    setMaterial(nm);
    const ns = Math.min(250, (PUPPET_H * (WALL_X - TORCH_X)) / (nx - TORCH_X));
    if (current && current.done(ns, nm)) {
      const next = new Set(done).add(current.id);
      setDone(next);
      buzz([20, 30, 60]);
      if (sprouts) void speak(current.id === "giant" ? "Wow, a giant shadow! You moved it close to the torch!" : "A tiny shadow! You moved it far from the torch!");
      if (next.size >= challenges.length) celebrate("light-shadows");
    }
  }

  const half = shadow / 2;
  const opacity = MATERIALS[material].opacity;

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-4 p-4">
        <svg viewBox="0 0 600 280" className="h-auto w-full rounded-3xl bg-ink" role="img" aria-label="Torch, puppet and wall">
          <rect x={WALL_X} y={10} width={30} height={260} fill="#fff8ec" />
          <polygon points={`${TORCH_X + 20},140 ${WALL_X},10 ${WALL_X},270`} fill="#ffc93c" opacity={0.18} />
          {!sprouts && <rect x={WALL_X - 2} y={140 - 60} width={34} height={120} fill="none" stroke="#ff4f81" strokeDasharray="6 5" strokeWidth={3} />}
          <rect x={WALL_X} y={140 - half} width={30} height={shadow} rx={6} fill="#1f1640" opacity={opacity} />
          <polygon points={`${x},${140 - PUPPET_H / 2} ${WALL_X},${140 - half} ${WALL_X},${140 + half} ${x},${140 + PUPPET_H / 2}`} fill="#1f1640" opacity={opacity * 0.7} />
          <text x={x} y={140 + PUPPET_H / 2.6} textAnchor="middle" fontSize={PUPPET_H} opacity={material === "plastic" ? 0.5 : 1}>🐰</text>
          <text x={TORCH_X} y={152} textAnchor="middle" fontSize={40}>🔦</text>
        </svg>

        {sprouts ? (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => update(Math.max(90, x - 60), material)} className="btn btn-ghost py-5 text-2xl">⬅️ Closer to the torch</button>
            <button type="button" onClick={() => update(Math.min(520, x + 60), material)} className="btn btn-ghost py-5 text-2xl">Further away ➡️</button>
          </div>
        ) : (
          <label className="block">
            <span className="label">Move the bunny puppet</span>
            <input type="range" min={90} max={520} value={x} onChange={(e) => update(Number(e.target.value), material)} className="w-full" aria-label="Puppet position" />
          </label>
        )}

        {!sprouts && (
          <div className="flex flex-wrap gap-2">
            {(Object.keys(MATERIALS) as Material[]).map((m) => (
              <button key={m} type="button" onClick={() => update(x, m)} aria-pressed={material === m} className={`rounded-full px-3 py-1 text-sm font-bold ${material === m ? "bg-ink text-white" : "bg-cream"}`}>
                {MATERIALS[m].label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <p className="label">🔦 Shadow challenges</p>
          <span className="chip bg-sun/40">⭐ {done.size}/{challenges.length}</span>
        </div>
        {current ? (
          <div className="flex items-start justify-between gap-2">
            <p className={`font-display font-semibold ${sprouts ? "text-3xl" : "text-2xl"}`}>{current.text}</p>
            {sprouts && <button type="button" onClick={() => void speak(current.id === "giant" ? "Make a giant shadow!" : "Now make a tiny shadow!")} className="text-3xl" aria-label="Hear the challenge">🔊</button>}
          </div>
        ) : (
          <p className="animate-pop rounded-2xl bg-leaf/15 p-4 font-display text-2xl font-bold text-leaf-ink">🎉 Shadow master!</p>
        )}
        <ul className="space-y-1 text-sm">
          {challenges.map((c) => (
            <li key={c.id} className={done.has(c.id) ? "text-leaf-ink" : "text-ink-soft"}>{done.has(c.id) ? "✅" : "⬜"} {c.text}</li>
          ))}
        </ul>
        {!sprouts && <p className="rounded-2xl bg-cream p-3 text-sm">{MATERIALS[material].note}</p>}
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> {sprouts ? "Close to the torch = BIG shadow. Far away = small shadow." : "Light travels in straight lines. Near the torch, the puppet blocks a wider cone of light, so the shadow grows. Shadows are always on the side AWAY from the light."}
        </p>
      </div>
    </div>
  );
}
