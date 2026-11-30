"use client";

import { useEffect, useRef, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const SALTS = [
  { id: "li", metal: "Lithium", salt: "LiCl", colour: "#dc143c", colourName: "crimson", nm: 671, emoji: "🔋" },
  { id: "na", metal: "Sodium", salt: "NaCl", colour: "#ffb300", colourName: "bright orange-yellow", nm: 589, emoji: "🧂" },
  { id: "k", metal: "Potassium", salt: "KCl", colour: "#c8a2ff", colourName: "lilac", nm: 766, emoji: "🍌" },
  { id: "ca", metal: "Calcium", salt: "CaCl₂", colour: "#ff6d2e", colourName: "orange-red", nm: 622, emoji: "🦴" },
  { id: "sr", metal: "Strontium", salt: "Sr(NO₃)₂", colour: "#ff2a1a", colourName: "scarlet red", nm: 650, emoji: "🧨" },
  { id: "ba", metal: "Barium", salt: "BaCl₂", colour: "#a3e635", colourName: "apple green", nm: 524, emoji: "🍏" },
  { id: "cu", metal: "Copper", salt: "CuCl₂", colour: "#2dd4bf", colourName: "blue-green", nm: 515, emoji: "🟢" },
] as const;
type Salt = (typeof SALTS)[number];

const SHAPES = ["burst", "ring", "heart", "willow"] as const;
type Shape = (typeof SHAPES)[number];

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  decay: number;
  colour: string;
  gravity: number;
}
interface Rocket {
  x: number;
  y: number;
  vy: number;
  colours: string[];
  shape: Shape;
}

/** Explorers → Masters: flame tests, then design a firework show with real metal salts. */
export function FlameLab({ lens }: { lens: AgeTier }) {
  const [sample, setSample] = useState<Salt | null>(null);
  const [mysteryMode, setMysteryMode] = useState(false);
  const [guess, setGuess] = useState<string | null>(null);
  const [options, setOptions] = useState<Salt[]>([]);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<Salt["id"][]>(["sr", "cu"]);
  const [shape, setShape] = useState<Shape>("burst");
  const { celebrate } = useMastery();
  const report = useReportState();
  const advanced = lens !== "explorers";
  const masters = lens === "masters";

  useEffect(() => {
    report(
      `Flame lab. ${mysteryMode ? "Mystery sample in the flame" : sample ? `${sample.metal} salt in the flame (${sample.colourName})` : "Flame is plain blue"}. Mystery score ${score}. Firework design: ${picked.join(", ")} as a ${shape}.`,
    );
  }, [sample, mysteryMode, score, picked, shape, report]);

  function dip(s: Salt) {
    setMysteryMode(false);
    setGuess(null);
    setSample(s);
    buzz(10);
  }

  function newMystery() {
    const s = SALTS[Math.floor(Math.random() * SALTS.length)];
    const others = SALTS.filter((x) => x.id !== s.id).sort(() => Math.random() - 0.5).slice(0, 3);
    setOptions([s, ...others].sort(() => Math.random() - 0.5));
    setSample(s);
    setGuess(null);
    setMysteryMode(true);
  }

  function answer(id: string) {
    if (!sample || guess) return;
    setGuess(id);
    if (id === sample.id) {
      buzz([20, 30, 60]);
      const n = score + 1;
      setScore(n);
      if (n >= 3) celebrate("flame-tests");
    } else buzz(80);
  }

  const flame = sample?.colour ?? "#60a5fa";

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        {/* Burner */}
        <div className="card flex flex-col items-center gap-4 bg-ink p-6 text-white">
          <div className="relative h-56 w-40" aria-label={`Flame colour: ${mysteryMode ? "mystery" : sample?.colourName ?? "blue"}`}>
            <div className="absolute bottom-20 left-1/2 h-36 w-20 -translate-x-1/2 origin-bottom animate-flicker rounded-[50%_50%_40%_40%/70%_70%_30%_30%] opacity-90 blur-[2px] transition-colors duration-500" style={{ background: `radial-gradient(ellipse at 50% 80%, #fff 0%, ${flame} 45%, transparent 75%)` }} />
            <div className="absolute bottom-20 left-1/2 h-14 w-8 -translate-x-1/2 rounded-[50%_50%_40%_40%/70%_70%_30%_30%] bg-sky/80 blur-[1px]" />
            <div className="absolute bottom-0 left-1/2 h-20 w-8 -translate-x-1/2 rounded-t-md bg-slate-400" />
            <div className="absolute bottom-0 left-1/2 h-3 w-24 -translate-x-1/2 rounded-full bg-slate-500" />
            {sample && <div className="absolute bottom-[7.5rem] right-0 h-0.5 w-20 origin-right -rotate-12 bg-slate-300" aria-hidden />}
          </div>
          {sample && !mysteryMode && (
            <p className="text-center">
              <strong>{sample.metal}</strong> burns <span style={{ color: sample.colour }}>{sample.colourName}</span>
              {advanced && <span className="text-white/70"> · {sample.salt}</span>}
            </p>
          )}
          {advanced && sample && (!mysteryMode || guess) && (
            <div className="w-full">
              <div className="relative h-5 rounded-full" style={{ background: "linear-gradient(90deg,#7c3aed,#2563eb,#06b6d4,#22c55e,#eab308,#f97316,#dc2626,#7f1d1d)" }}>
                <span className="absolute -top-1 h-7 w-1 rounded bg-white shadow" style={{ left: `${((sample.nm - 400) / 380) * 100}%` }} />
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-white/60"><span>400 nm</span><span>wavelength</span><span>780 nm</span></div>
              {masters && (
                <p className="mt-2 font-mono text-xs text-white/80">
                  λ ≈ {sample.nm} nm → E = hc/λ ≈ {(1240 / sample.nm).toFixed(2)} eV per photon
                </p>
              )}
            </div>
          )}
        </div>

        {/* Shelf + mystery */}
        <div className="card space-y-4 p-5">
          <h3 className="font-display text-xl font-semibold">🔥 Flame test shelf</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SALTS.map((s) => (
              <button key={s.id} type="button" onClick={() => dip(s)} className={`rounded-2xl p-3 text-left transition hover:-translate-y-0.5 ${sample?.id === s.id && !mysteryMode ? "bg-ink text-white" : "bg-cream"}`}>
                <span className="text-2xl" aria-hidden>{s.emoji}</span>
                <span className="block text-sm font-bold">{s.metal}</span>
                {advanced && <span className="block font-mono text-xs opacity-70">{s.salt}</span>}
              </button>
            ))}
          </div>
          <p className="text-sm text-ink-soft">
            {lens === "explorers"
              ? "Every metal has its own secret flame colour — like a fingerprint made of light!"
              : "Heat kicks electrons up to higher energy levels. When they fall back down they give out light of one exact colour — different for every metal."}
          </p>
          <div className="rounded-2xl bg-grape/10 p-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">🕵️ Mystery salt · score {score}</p>
              <button type="button" onClick={newMystery} className="btn btn-primary py-1.5 text-sm">New mystery</button>
            </div>
            {mysteryMode && sample && (
              <div className="mt-3 space-y-2">
                <p className="text-sm">Which metal makes this flame?</p>
                <div className="grid grid-cols-2 gap-2">
                  {options.map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => answer(o.id)}
                      disabled={!!guess}
                      className={`rounded-xl px-3 py-2 text-sm font-semibold ${!guess ? "bg-paper hover:bg-sun/30" : o.id === sample.id ? "bg-leaf text-white" : guess === o.id ? "bg-berry/20" : "bg-paper opacity-60"}`}
                    >
                      {o.metal}
                    </button>
                  ))}
                </div>
                {guess && <p className="text-sm">{guess === sample.id ? "🎉 Correct!" : `It was ${sample.metal}.`} {sample.metal} glows {sample.colourName}.</p>}
              </div>
            )}
          </div>
        </div>
      </div>

      <FireworkDesigner picked={picked} setPicked={setPicked} shape={shape} setShape={setShape} />
    </div>
  );
}

function FireworkDesigner({
  picked,
  setPicked,
  shape,
  setShape,
}: {
  picked: Salt["id"][];
  setPicked: (p: Salt["id"][]) => void;
  shape: Shape;
  setShape: (s: Shape) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const rockets = useRef<Rocket[]>([]);
  const raf = useRef(0);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const dpr = window.devicePixelRatio || 1;
    c.width = c.clientWidth * dpr;
    c.height = c.clientHeight * dpr;
    const ctx = c.getContext("2d");
    if (ctx) {
      ctx.scale(dpr, dpr);
      ctx.fillStyle = "#120c2b";
      ctx.fillRect(0, 0, c.clientWidth, c.clientHeight);
    }
    return () => cancelAnimationFrame(raf.current);
  }, []);

  function explode(r: Rocket) {
    const n = r.shape === "ring" ? 64 : 90;
    for (let i = 0; i < n; i++) {
      const colour = r.colours[i % r.colours.length];
      let vx: number;
      let vy: number;
      if (r.shape === "ring") {
        const a = (i / n) * Math.PI * 2;
        vx = Math.cos(a) * 3.2;
        vy = Math.sin(a) * 3.2;
      } else if (r.shape === "heart") {
        const t = (i / n) * Math.PI * 2;
        vx = 16 * Math.sin(t) ** 3 * 0.2;
        vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.2;
      } else {
        const a = Math.random() * Math.PI * 2;
        const s = (r.shape === "willow" ? 1.6 : 3.4) * Math.sqrt(Math.random());
        vx = Math.cos(a) * s;
        vy = Math.sin(a) * s;
      }
      particles.current.push({
        x: r.x,
        y: r.y,
        vx,
        vy,
        life: 1,
        decay: r.shape === "willow" ? 0.006 : 0.012 + Math.random() * 0.008,
        colour,
        gravity: r.shape === "willow" ? 0.03 : 0.045,
      });
    }
  }

  function frame() {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const w = c.clientWidth;
    const h = c.clientHeight;
    ctx.globalAlpha = 1;
    ctx.fillStyle = "rgba(18, 12, 43, 0.22)";
    ctx.fillRect(0, 0, w, h);

    rockets.current = rockets.current.filter((r) => {
      r.y += r.vy;
      r.vy += 0.09;
      ctx.fillStyle = "#fde68a";
      ctx.fillRect(r.x - 1.5, r.y, 3, 8);
      if (r.vy >= -0.6) {
        explode(r);
        buzz(15);
        return false;
      }
      return true;
    });

    particles.current = particles.current.filter((p) => {
      p.vx *= 0.985;
      p.vy = p.vy * 0.985 + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) return false;
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.colour;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
      return true;
    });

    if (rockets.current.length || particles.current.length) raf.current = requestAnimationFrame(frame);
    else raf.current = 0;
  }

  function launch() {
    const c = canvas.current;
    if (!c || picked.length === 0) return;
    const colours = picked.map((id) => SALTS.find((s) => s.id === id)!.colour);
    const w = c.clientWidth;
    const h = c.clientHeight;
    rockets.current.push({ x: w * (0.25 + Math.random() * 0.5), y: h, vy: -(Math.sqrt(2 * 0.09 * h * (0.45 + Math.random() * 0.2))), colours, shape });
    if (!raf.current) raf.current = requestAnimationFrame(frame);
  }

  function toggle(id: Salt["id"]) {
    setPicked(picked.includes(id) ? picked.filter((x) => x !== id) : picked.length >= 3 ? [...picked.slice(1), id] : [...picked, id]);
  }

  return (
    <div className="card grid gap-5 p-5 lg:grid-cols-[1fr_1.6fr]">
      <div className="space-y-4">
        <h3 className="font-display text-xl font-semibold">🎆 Firework designer</h3>
        <p className="text-sm text-ink-soft">Real pyrotechnicians pack metal salts into each shell. Pick up to 3 colours and a shape.</p>
        <div className="flex flex-wrap gap-2">
          {SALTS.map((s) => (
            <button key={s.id} type="button" aria-pressed={picked.includes(s.id)} onClick={() => toggle(s.id)} className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-bold ring-2 ${picked.includes(s.id) ? "ring-ink" : "ring-transparent"}`} style={{ background: `${s.colour}33` }}>
              <span className="size-3 rounded-full" style={{ background: s.colour }} />
              {s.metal}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {SHAPES.map((s) => (
            <button key={s} type="button" aria-pressed={shape === s} onClick={() => setShape(s)} className={`rounded-xl py-2 text-sm font-bold capitalize ${shape === s ? "bg-ink text-white" : "bg-cream"}`}>
              {s === "burst" ? "💥" : s === "ring" ? "⭕" : s === "heart" ? "💖" : "🌿"} {s}
            </button>
          ))}
        </div>
        <button type="button" onClick={launch} disabled={picked.length === 0} className="btn btn-sun w-full">🚀 Launch!</button>
        <p className="text-xs text-ink-soft">
          Shell recipe: {picked.map((id) => SALTS.find((s) => s.id === id)!).map((s) => `${s.metal} (${s.colourName})`).join(" + ") || "pick a colour"}
        </p>
      </div>
      <canvas ref={canvas} className="h-72 w-full rounded-2xl bg-[#120c2b]" aria-label="Firework sky" />
    </div>
  );
}
