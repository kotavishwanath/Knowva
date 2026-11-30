"use client";

import { useEffect, useRef, useState } from "react";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";
import { useAnimationFrame } from "@/components/play/useAnimationFrame";

const DROP_HEIGHT = 260; // px
const WORLDS = {
  earth: { g: 900, air: true, emoji: "🌍", label: "Earth" },
  moon: { g: 220, air: false, emoji: "🌙", label: "Moon" },
} as const;

interface Body {
  y: number;
  v: number;
  landed: boolean;
}

const fresh = (): Body => ({ y: 0, v: 0, landed: false });

/** Sprouts lens: feather vs bowling ball into puddles — then try it on the Moon. */
export function DropIt() {
  const [where, setWhere] = useState<keyof typeof WORLDS>("earth");
  const sim = useRef({ ball: fresh(), feather: fresh(), t: 0, done: false });
  const [view, setView] = useState({ ball: fresh(), feather: fresh(), t: 0 });
  const [running, setRunning] = useState(false);
  const [first, setFirst] = useState<"ball" | "feather" | "tie" | null>(null);
  const [tried, setTried] = useState<Set<string>>(new Set());
  const speak = useSpeak();
  const { celebrate } = useMastery();
  const report = useReportState();
  const world = WORLDS[where];
  const { ball, feather, t } = view;

  useEffect(() => {
    report(`Drop game on the ${world.label} (${world.air ? "with air" : "no air"}). Result: ${first ?? "not dropped yet"}.`);
  }, [world, first, report]);

  useAnimationFrame((dt) => {
    const step = (b: Body, dragPerMass: number): Body => {
      if (b.landed) return b;
      const drag = world.air ? dragPerMass * b.v * b.v : 0;
      const v = b.v + (world.g - drag) * dt;
      const y = Math.min(DROP_HEIGHT, b.y + v * dt);
      return { y, v, landed: y >= DROP_HEIGHT };
    };
    const s = sim.current;
    s.ball = step(s.ball, 0.00008);
    s.feather = step(s.feather, 0.25);
    s.t += dt;
    setView({ ball: s.ball, feather: s.feather, t: s.t });
    if (!s.done && (s.ball.landed || s.feather.landed)) {
      s.done = true;
      const result = s.ball.landed && s.feather.landed ? "tie" : s.ball.landed ? "ball" : "feather";
      setFirst(result);
      buzz(result === "feather" ? 10 : 60);
      if (result === "tie") void speak("Splash splash! On the Moon there's no air, so they land together!");
      else void speak("Splash! The bowling ball landed first. The air pushed up on the light feather.");
      const next = new Set(tried).add(where);
      setTried(next);
      if (next.has("earth") && next.has("moon")) celebrate("gravity-falling");
    }
    if (s.ball.landed && s.feather.landed) setRunning(false);
  }, running);

  function reset() {
    sim.current = { ball: fresh(), feather: fresh(), t: 0, done: false };
    setView({ ball: fresh(), feather: fresh(), t: 0 });
    setFirst(null);
  }

  function drop() {
    reset();
    setRunning(true);
    buzz(15);
  }

  function choose(w: keyof typeof WORLDS) {
    setWhere(w);
    setRunning(false);
    reset();
    void speak(w === "moon" ? "We're on the Moon! There is no air here." : "Back on Earth, with lots of air.");
  }

  const sway = world.air && !feather.landed ? Math.sin(t * 4) * 22 : 0;

  return (
    <div className="card overflow-hidden p-0">
      <div className={`relative h-[380px] ${where === "moon" ? "bg-linear-to-b from-ink to-ink-soft" : "bg-linear-to-b from-sky/40 to-sky/10"}`}>
        {where === "moon" && <div className="absolute inset-0 bg-[radial-gradient(white_1px,transparent_1px)] bg-size-[24px_24px] opacity-30" />}
        <div className={`absolute inset-x-0 bottom-0 h-16 ${where === "moon" ? "bg-slate-400" : "bg-leaf/50"}`} />
        {[{ id: "ball", b: ball, x: "30%", emoji: "🎳", dx: 0 }, { id: "feather", b: feather, x: "65%", emoji: "🪶", dx: sway }].map((o) => (
          <div key={o.id} className="absolute" style={{ left: o.x, top: 20 + o.b.y, transform: `translateX(${o.dx}px)` }}>
            <span className="text-6xl" aria-label={o.id}>{o.emoji}</span>
            {o.b.landed && (
              <span className={`absolute -bottom-6 left-1/2 -translate-x-1/2 animate-pop ${o.id === "ball" ? "text-6xl" : "text-2xl"}`}>
                {where === "moon" ? "💨" : "💦"}
              </span>
            )}
          </div>
        ))}
        {first && (
          <div className="absolute left-1/2 top-4 -translate-x-1/2 animate-pop rounded-full bg-paper px-5 py-2 text-4xl shadow">
            {first === "tie" ? "🎳 🤝 🪶" : first === "ball" ? "🎳 🥇" : "🪶 🥇"}
          </div>
        )}
      </div>
      <div className="grid grid-cols-3 gap-3 p-5">
        <button type="button" onClick={() => choose("earth")} aria-pressed={where === "earth"} aria-label="Earth" className={`rounded-3xl py-5 text-6xl transition ${where === "earth" ? "bg-sky/30 ring-4 ring-sky" : "bg-cream"}`}>
          🌍
        </button>
        <button type="button" onClick={drop} disabled={running} aria-label="Drop!" className="rounded-3xl bg-sun py-5 text-6xl shadow-[0_6px_0_0_#d99a00] transition active:translate-y-1 disabled:opacity-60">
          👇
        </button>
        <button type="button" onClick={() => choose("moon")} aria-pressed={where === "moon"} aria-label="Moon" className={`rounded-3xl py-5 text-6xl transition ${where === "moon" ? "bg-grape/30 ring-4 ring-grape" : "bg-cream"}`}>
          🌙
        </button>
      </div>
    </div>
  );
}
