"use client";

import { useEffect, useRef, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { useAnimationFrame } from "@/components/play/useAnimationFrame";

const SURFACES = {
  lumps: { label: "Big lumps", emoji: "🪨", factor: 1, blocks: 1 },
  chips: { label: "Small chips", emoji: "🧱", factor: 2.5, blocks: 4 },
  powder: { label: "Powder", emoji: "🌫️", factor: 8, blocks: 12 },
} as const;
type Surface = keyof typeof SURFACES;
const CONCS = [0.5, 1, 2] as const;
const T_MAX = 120; // simulated seconds
const SPEED = 15; // simulated seconds per real second
const RUN_COLOURS = ["#8b5cf6", "#ff8a3d", "#2fbf71", "#3a8dff"];

interface Run {
  id: number;
  temp: number;
  surface: Surface;
  conc: number;
  k: number;
  vmax: number;
  colour: string;
}

const rateK = (temp: number, surface: Surface, conc: number) => 0.012 * conc * SURFACES[surface].factor * 2 ** ((temp - 20) / 10);
const volumeAt = (r: Run, t: number) => r.vmax * (1 - Math.exp(-r.k * t));

/** Builders & Masters: marble chips + acid — race the reactions and see the collisions behind the graph. */
export function ReactionRace({ lens }: { lens: AgeTier }) {
  const [temp, setTemp] = useState(20);
  const [surface, setSurface] = useState<Surface>("chips");
  const [conc, setConc] = useState<number>(1);
  const [runs, setRuns] = useState<Run[]>([]);
  const [t, setT] = useState(0);
  const [running, setRunning] = useState(false);
  const tRef = useRef(0);
  const tried = useRef({ temp: new Set<number>(), surface: new Set<string>(), conc: new Set<number>() });
  const { celebrate } = useMastery();
  const report = useReportState();
  const masters = lens === "masters";
  const current = runs.at(-1);

  useEffect(() => {
    report(
      `Reaction race (marble chips + hydrochloric acid). Settings: ${temp} °C, ${SURFACES[surface].label}, ${conc} mol/dm³. Runs so far: ${runs
        .map((r) => `${r.temp}°C/${r.surface}/${r.conc}M → ${volumeAt(r, 30).toFixed(0)} cm³ after 30 s`)
        .join("; ") || "none"}.`,
    );
  }, [temp, surface, conc, runs, report]);

  useAnimationFrame((dt) => {
    tRef.current = Math.min(T_MAX, tRef.current + dt * SPEED);
    setT(tRef.current);
    if (tRef.current >= T_MAX) setRunning(false);
  }, running);

  function start() {
    const k = rateK(temp, surface, conc);
    const run: Run = { id: Date.now(), temp, surface, conc, k, vmax: Math.min(120, 60 * conc), colour: RUN_COLOURS[runs.length % RUN_COLOURS.length] };
    setRuns((r) => [...r.slice(-3), run]);
    tRef.current = 0;
    setT(0);
    setRunning(true);
    tried.current.temp.add(temp);
    tried.current.surface.add(surface);
    tried.current.conc.add(conc);
    const tr = tried.current;
    if (tr.temp.size >= 2 && tr.surface.size >= 2 && tr.conc.size >= 2) celebrate("reaction-conditions");
  }

  const vol = current ? volumeAt(current, t) : 0;
  const rate = current ? current.vmax * current.k * Math.exp(-current.k * t) : 0;
  const gx = (s: number) => 30 + (s / T_MAX) * 320;
  const gy = (v: number) => 170 - (v / 120) * 150;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
        <div className="card space-y-4 p-5">
          <h3 className="font-display text-xl font-semibold">🏁 Reaction race</h3>
          <p className="text-sm text-ink-soft">CaCO₃ (marble) + 2HCl → CaCl₂ + H₂O + CO₂↑. Change ONE thing at a time — which makes the gas come fastest?</p>
          <label className="block space-y-1">
            <span className="label">🌡️ Temperature · {temp} °C</span>
            <input type="range" min={10} max={60} step={10} value={temp} onChange={(e) => setTemp(Number(e.target.value))} disabled={running} className="w-full" />
          </label>
          <div>
            <span className="label">🧱 Marble size</span>
            <div className="mt-1 grid grid-cols-3 gap-2">
              {(Object.keys(SURFACES) as Surface[]).map((s) => (
                <button key={s} type="button" disabled={running} aria-pressed={surface === s} onClick={() => setSurface(s)} className={`rounded-xl py-2 text-sm font-bold ${surface === s ? "bg-ink text-white" : "bg-cream"}`}>
                  {SURFACES[s].emoji} {SURFACES[s].label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="label">🧪 Acid concentration</span>
            <div className="mt-1 grid grid-cols-3 gap-2">
              {CONCS.map((c) => (
                <button key={c} type="button" disabled={running} aria-pressed={conc === c} onClick={() => setConc(c)} className={`rounded-xl py-2 text-sm font-bold ${conc === c ? "bg-ink text-white" : "bg-cream"}`}>
                  {c} mol/dm³
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={start} disabled={running} className="btn btn-sun w-full">{running ? "⏱️ Reacting…" : "▶️ Start the race"}</button>
          <p className="text-xs text-ink-soft">Try changing temperature, size and concentration (one at a time) to unlock mastery.</p>
        </div>

        <div className="card space-y-3 p-5">
          <svg viewBox="0 0 370 200" className="w-full rounded-2xl bg-cream" role="img" aria-label="Gas volume graph">
            <line x1={30} y1={170} x2={355} y2={170} stroke="#4b4370" />
            <line x1={30} y1={15} x2={30} y2={170} stroke="#4b4370" />
            {[0, 30, 60, 90, 120].map((s) => (
              <text key={s} x={gx(s)} y={184} fontSize={9} textAnchor="middle" fill="#4b4370">{s}s</text>
            ))}
            {[0, 40, 80, 120].map((v) => (
              <text key={v} x={24} y={gy(v) + 3} fontSize={9} textAnchor="end" fill="#4b4370">{v}</text>
            ))}
            <text x={34} y={12} fontSize={9} fill="#4b4370">CO₂ (cm³)</text>
            {runs.map((r, i) => {
              const end = i === runs.length - 1 ? t : T_MAX;
              const pts = Array.from({ length: 61 }, (_, j) => (j / 60) * end);
              return <path key={r.id} d={pts.map((s, j) => `${j ? "L" : "M"} ${gx(s).toFixed(1)} ${gy(volumeAt(r, s)).toFixed(1)}`).join(" ")} fill="none" stroke={r.colour} strokeWidth={i === runs.length - 1 ? 3 : 2} opacity={i === runs.length - 1 ? 1 : 0.6} />;
            })}
          </svg>
          <ul className="flex flex-wrap gap-2 text-xs">
            {runs.map((r) => (
              <li key={r.id} className="chip bg-paper ring-1 ring-ink/10">
                <span className="size-2.5 rounded-full" style={{ background: r.colour }} /> {r.temp}°C · {SURFACES[r.surface].label} · {r.conc} M
              </li>
            ))}
          </ul>
          {/* Gas syringe */}
          <div className="flex items-center gap-3">
            <div className="relative h-8 flex-1 rounded-full border-2 border-ink/20 bg-white">
              <div className="absolute inset-y-0 left-0 rounded-full bg-sky/40" style={{ width: `${(vol / 120) * 100}%` }} />
              <div className="absolute inset-y-[-4px] w-1.5 rounded bg-ink" style={{ left: `${(vol / 120) * 100}%` }} />
            </div>
            <span className="w-20 text-right font-mono text-sm">{vol.toFixed(0)} cm³</span>
          </div>
          {masters && current && (
            <p className="rounded-2xl bg-ink p-3 font-mono text-xs text-white">
              initial rate ≈ {(current.vmax * current.k).toFixed(2)} cm³/s · now {rate.toFixed(2)} cm³/s · half the gas by t½ = ln2/k ≈ {(Math.log(2) / current.k).toFixed(0)} s
            </p>
          )}
        </div>
      </div>

      <CollisionView temp={temp} surface={surface} conc={conc} masters={masters} />
    </div>
  );
}

interface Dot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  flash: number;
}

/** Zoomed-in particle view: speed ∝ √T, crowding ∝ concentration, targets ∝ surface area. */
function CollisionView({ temp, surface, conc, masters }: { temp: number; surface: Surface; conc: number; masters: boolean }) {
  const W = 360;
  const H = 180;
  const dots = useRef<Dot[]>([]);
  const counts = useRef({ hits: 0, wins: 0, since: 0 });
  const [frame, setFrame] = useState<{ dots: Dot[]; hitsPerSec: number; winsPerSec: number }>({ dots: [], hitsPerSec: 0, winsPerSec: 0 });

  const blocks = (() => {
    const n = SURFACES[surface].blocks;
    const size = n === 1 ? 70 : n === 4 ? 34 : 18;
    const gap = (W - n * size) / (n + 1);
    return Array.from({ length: n }, (_, i) => ({ x: gap + i * (size + gap), y: H - size - 6, s: size }));
  })();

  useAnimationFrame((dt) => {
    const target = Math.round(14 * conc);
    const speed = 70 * Math.sqrt((temp + 273) / 293);
    const success = Math.min(0.9, 0.12 * 2 ** ((temp - 20) / 10));
    const ds = dots.current;
    while (ds.length < target) {
      const a = Math.random() * Math.PI * 2;
      ds.push({ x: Math.random() * W, y: Math.random() * (H - 90), vx: Math.cos(a), vy: Math.sin(a), flash: 0 });
    }
    if (ds.length > target) ds.length = target;
    for (const d of ds) {
      d.x += d.vx * speed * dt;
      d.y += d.vy * speed * dt;
      d.flash = Math.max(0, d.flash - dt);
      if (d.x < 4 || d.x > W - 4) d.vx *= -1;
      if (d.y < 4 || d.y > H - 8) d.vy *= -1;
      for (const b of blocks) {
        if (d.x > b.x && d.x < b.x + b.s && d.y > b.y && d.y < b.y + b.s) {
          counts.current.hits++;
          if (Math.random() < success) {
            counts.current.wins++;
            d.flash = 0.35;
            d.x = Math.random() * W;
            d.y = 6;
          } else {
            d.vy = -Math.abs(d.vy);
            d.y = b.y - 1;
          }
        }
      }
    }
    counts.current.since += dt;
    let { hitsPerSec, winsPerSec } = frame;
    if (counts.current.since >= 1) {
      hitsPerSec = counts.current.hits / counts.current.since;
      winsPerSec = counts.current.wins / counts.current.since;
      counts.current = { hits: 0, wins: 0, since: 0 };
    }
    setFrame({ dots: ds.map((d) => ({ ...d })), hitsPerSec, winsPerSec });
  }, true);

  return (
    <div className="card grid gap-5 p-5 lg:grid-cols-[1.4fr_1fr]">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-2xl bg-ink" role="img" aria-label="Particle collisions">
        {blocks.map((b, i) => (
          <rect key={i} x={b.x} y={b.y} width={b.s} height={b.s} rx={3} fill="#e5e7eb" stroke="#94a3b8" />
        ))}
        {frame.dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.flash > 0 ? 7 : 3.5} fill={d.flash > 0 ? "#ffc93c" : "#ff4f81"} opacity={d.flash > 0 ? 0.9 : 1} />
        ))}
      </svg>
      <div className="space-y-3">
        <h3 className="font-display text-lg font-semibold">🔬 Zoom in: collision theory</h3>
        <p className="text-sm text-ink-soft">Pink dots are acid particles. They only react when they hit the marble <em>hard enough</em> (yellow flash).</p>
        <div className="grid grid-cols-2 gap-2 text-center">
          <div className="rounded-2xl bg-cream p-2"><p className="font-mono text-xl font-bold">{frame.hitsPerSec.toFixed(0)}</p><p className="text-[10px] font-bold uppercase text-ink-soft">collisions / s</p></div>
          <div className="rounded-2xl bg-sun/30 p-2"><p className="font-mono text-xl font-bold">{frame.winsPerSec.toFixed(0)}</p><p className="text-[10px] font-bold uppercase text-ink-soft">successful / s</p></div>
        </div>
        <ul className="space-y-1 text-xs text-ink-soft">
          <li>🌡️ Hotter → faster particles, and more of them have enough energy.</li>
          <li>🧪 More concentrated → more particles crowded in.</li>
          <li>🧱 Smaller pieces → more surface to hit.</li>
        </ul>
        {masters && <p className="font-mono text-xs">Rate ∝ collision frequency × fraction with E ≥ Eₐ (≈ doubles per +10 °C)</p>}
      </div>
    </div>
  );
}
