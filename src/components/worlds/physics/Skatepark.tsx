"use client";

import { useEffect, useRef, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { useAnimationFrame } from "@/components/play/useAnimationFrame";

const G = 9.81;
const L = 6;
const H = 6;
const yAt = (x: number) => H * (x / L) ** 2;
const px = (x: number) => 20 + ((x + L) / (2 * L)) * 360;
const py = (y: number) => 220 - (y / 6.5) * 200;

interface Sim {
  x: number;
  v: number;
  t: number;
  heat: number;
  e0: number;
}

function start(h0: number, m: number): Sim {
  const x = -L * Math.sqrt(Math.min(h0, H) / H);
  return { x, v: 0, t: 0, heat: 0, e0: m * G * yAt(x) };
}

/** Builders lens: skatepark energy (PE ↔ KE ↔ heat) with live graph + loop-the-loop puzzle. */
export function Skatepark({ lens }: { lens: AgeTier }) {
  const [h0, setH0] = useState(4);
  const [mu, setMu] = useState(0.02);
  const [mass, setMass] = useState(40);
  const [xray, setXray] = useState(true);
  const [running, setRunning] = useState(false);
  const sim = useRef<Sim>(start(4, 40));
  const [view, setView] = useState<Sim>(() => start(4, 40));
  const [history, setHistory] = useState<{ t: number; pe: number; ke: number }[]>([]);
  const report = useReportState();

  const pe = mass * G * yAt(view.x);
  const ke = 0.5 * mass * view.v ** 2;
  const heat = Math.max(0, view.e0 - pe - ke);
  const theta = Math.atan((2 * H * view.x) / (L * L));

  useEffect(() => {
    report(
      `Skatepark: start height ${h0} m, friction μ=${mu}, mass ${mass} kg. Now at height ${yAt(view.x).toFixed(2)} m, speed ${Math.abs(view.v).toFixed(2)} m/s. PE ${pe.toFixed(0)} J, KE ${ke.toFixed(0)} J, heat ${heat.toFixed(0)} J.`,
    );
  }, [h0, mu, mass, view, pe, ke, heat, report]);

  useAnimationFrame((dt) => {
    const s = sim.current;
    const steps = 8;
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const th = Math.atan((2 * H * s.x) / (L * L));
      const fric = Math.abs(s.v) > 1e-3 ? Math.sign(s.v) * mu * G * Math.cos(th) : 0;
      if (Math.abs(s.v) < 0.03 && Math.abs(Math.tan(th)) <= mu) {
        s.v = 0;
        continue;
      }
      s.v += (-G * Math.sin(th) - fric) * h;
      s.x = Math.max(-L, Math.min(L, s.x + s.v * Math.cos(th) * h));
    }
    s.t += dt;
    setView({ ...s });
    const nowPe = mass * G * yAt(s.x);
    const nowKe = 0.5 * mass * s.v ** 2;
    setHistory((hst) => [...hst.filter((p) => p.t > s.t - 8), { t: s.t, pe: nowPe, ke: nowKe }]);
  }, running);

  function reset(nh = h0, nm = mass) {
    sim.current = start(nh, nm);
    setView({ ...sim.current });
    setHistory([]);
    setRunning(false);
  }

  const track = Array.from({ length: 61 }, (_, i) => {
    const x = -L + (i / 60) * 2 * L;
    return `${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(yAt(x)).toFixed(1)}`;
  }).join(" ");

  const sx = px(view.x);
  const sy = py(yAt(view.x));
  const E = Math.max(1, view.e0);
  const graphPath = (key: "pe" | "ke") =>
    history
      .map((p, i) => {
        const gx = 10 + ((p.t - (history[0]?.t ?? 0)) / 8) * 380;
        const gy = 110 - (p[key] / E) * 95;
        return `${i === 0 ? "M" : "L"} ${gx.toFixed(1)} ${gy.toFixed(1)}`;
      })
      .join(" ");

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="card space-y-3 p-5">
          <svg viewBox="0 0 400 240" className="w-full rounded-2xl bg-linear-to-b from-sky/20 to-cream" role="img" aria-label="Half-pipe skatepark">
            <path d={track} fill="none" stroke="#4b4370" strokeWidth={6} strokeLinecap="round" />
            <line x1={0} y1={py(h0)} x2={400} y2={py(h0)} stroke="#8b5cf6" strokeDasharray="4 4" />
            <text x={6} y={py(h0) - 4} fontSize={10} fill="#5b21b6">start height {h0} m</text>
            {xray && mu > 0 && Math.abs(view.v) > 0.05 && (
              <circle cx={sx} cy={sy + 4} r={8 + mu * 120 * Math.min(1, Math.abs(view.v) / 8)} fill="#ff4f81" opacity={0.35} />
            )}
            <g transform={`translate(${sx} ${sy}) rotate(${(-theta * 180) / Math.PI})`}>
              <text x={0} y={-4} textAnchor="middle" fontSize={26}>🛹</text>
            </g>
            {xray && (
              <g>
                <line x1={sx} y1={sy - 20} x2={sx} y2={sy - 20 + mass * 0.6} stroke="#ff8a3d" strokeWidth={3} markerEnd="url(#ah)" />
                <line
                  x1={sx}
                  y1={sy - 20}
                  x2={sx + Math.cos(theta) * view.v * 9}
                  y2={sy - 20 - Math.sin(theta) * view.v * 9}
                  stroke="#3a8dff"
                  strokeWidth={3}
                  markerEnd="url(#ah)"
                />
                <defs>
                  <marker id="ah" viewBox="0 0 10 10" refX={5} refY={5} markerWidth={4} markerHeight={4} orient="auto-start-reverse">
                    <path d="M 0 0 L 10 5 L 0 10 z" fill="#1f1640" />
                  </marker>
                </defs>
              </g>
            )}
          </svg>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setRunning((r) => !r)} className="btn btn-sun py-2">{running ? "⏸ Pause" : "▶️ Ride"}</button>
            <button type="button" onClick={() => reset()} className="btn btn-ghost py-2">↺ Reset</button>
            <button type="button" aria-pressed={xray} onClick={() => setXray((x) => !x)} className={`btn py-2 ${xray ? "bg-grape text-white" : "btn-ghost"}`}>
              🩻 Physics Vision
            </button>
          </div>
          {xray && <p className="text-xs text-ink-soft">🟠 weight (gravity) · 🔵 velocity · 🔴 friction heat</p>}
        </div>

        <div className="card space-y-4 p-5">
          <Slider label={`Start height · ${h0} m`} min={1} max={6} step={0.5} value={h0} onChange={(v) => { setH0(v); reset(v); }} />
          <Slider label={`Friction μ · ${mu.toFixed(2)}`} min={0} max={0.15} step={0.01} value={mu} onChange={(v) => { setMu(v); reset(); }} />
          <Slider label={`Skater mass · ${mass} kg`} min={20} max={80} step={5} value={mass} onChange={(v) => { setMass(v); reset(h0, v); }} />
          <div className="flex h-36 items-end justify-around gap-3 rounded-2xl bg-cream p-3">
            <Bar label="PE" value={pe / E} color="bg-grape" joules={pe} />
            <Bar label="KE" value={ke / E} color="bg-sky" joules={ke} />
            <Bar label="Heat" value={heat / E} color="bg-berry" joules={heat} />
          </div>
          <p className="text-center text-xs text-ink-soft">Total energy stays {view.e0.toFixed(0)} J — it just changes form.</p>
        </div>
      </div>

      <div className="card p-5">
        <p className="label mb-2">Energy over time</p>
        <svg viewBox="0 0 400 120" className="w-full" role="img" aria-label="Energy graph">
          <line x1={10} y1={110} x2={390} y2={110} stroke="#c7c2db" />
          <path d={graphPath("pe")} fill="none" stroke="#8b5cf6" strokeWidth={2.5} />
          <path d={graphPath("ke")} fill="none" stroke="#3a8dff" strokeWidth={2.5} />
          <text x={12} y={12} fontSize={10} fill="#8b5cf6">— PE (height)</text>
          <text x={90} y={12} fontSize={10} fill="#3a8dff">— KE (speed)</text>
        </svg>
      </div>

      <LoopChallenge lens={lens} />
    </div>
  );
}

function Slider({ label, min, max, step, value, onChange }: { label: string; min: number; max: number; step: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block space-y-1">
      <span className="label">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </label>
  );
}

function Bar({ label, value, color, joules }: { label: string; value: number; color: string; joules: number }) {
  return (
    <div className="flex h-full w-14 flex-col items-center justify-end gap-1">
      <span className="font-mono text-[10px]">{joules.toFixed(0)} J</span>
      <div className={`w-full rounded-t-lg ${color} transition-[height] duration-75`} style={{ height: `${Math.max(2, Math.min(1, value) * 100)}%` }} />
      <span className="text-xs font-bold">{label}</span>
    </div>
  );
}

function LoopChallenge({ lens }: { lens: AgeTier }) {
  const R = 2;
  const [h, setH] = useState(4);
  const [result, setResult] = useState<null | { ok: boolean; vTop: number }>(null);
  const { celebrate } = useMastery();

  function launch() {
    const vTop2 = 2 * G * (h - 2 * R);
    const ok = vTop2 >= G * R;
    setResult({ ok, vTop: Math.sqrt(Math.max(0, vTop2)) });
    if (ok && h <= 3.2 * R) celebrate("energy-conversion");
  }

  return (
    <div className="card grid gap-5 p-5 md:grid-cols-[1fr_1.2fr]">
      <div className="space-y-3">
        <h3 className="font-display text-xl font-semibold">🎢 Loop-the-loop challenge</h3>
        <p className="text-sm text-ink-soft">
          The loop has a radius of {R} m, so its top is {2 * R} m up. Find the <strong>lowest</strong> start height that still makes it round without falling off.
        </p>
        <Slider label={`Start height · ${h.toFixed(1)} m`} min={2} max={12} step={0.1} value={h} onChange={(v) => { setH(v); setResult(null); }} />
        <button type="button" onClick={launch} className="btn btn-sun w-full">🚀 Launch coaster</button>
        {result && (
          <p className={`animate-pop rounded-2xl p-3 text-sm font-semibold ${result.ok ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
            {result.ok
              ? `Made it! Speed at the top: ${result.vTop.toFixed(1)} m/s.${h > 3.2 * R ? " Can you go lower?" : " That's close to the minimum!"}`
              : result.vTop === 0
                ? "Didn't even reach the top — not enough height energy!"
                : `Derailed at the top! Only ${result.vTop.toFixed(1)} m/s — too slow to stay on the track.`}
          </p>
        )}
        {lens === "masters" && <p className="font-mono text-xs text-ink-soft">At the top: mg ≤ mv²/r and ½mv² = mg(h − 2r)</p>}
      </div>
      <svg viewBox="0 0 300 200" className="w-full rounded-2xl bg-cream" role="img" aria-label="Loop track">
        <path d={`M 10 ${190 - h * 14} Q 60 190 120 190 L 200 190`} fill="none" stroke="#4b4370" strokeWidth={5} />
        <circle cx={200} cy={190 - R * 14 * 2.2} r={R * 14 * 2.2} fill="none" stroke="#4b4370" strokeWidth={5} />
        <text x={8} y={186 - h * 14} fontSize={20}>🚃</text>
        {result && (
          <text x={190} y={result.ok ? 190 - R * 14 * 4.4 + 18 : 190 - R * 14 * 3} fontSize={22} className="animate-pop">
            {result.ok ? "🚃✨" : "💥"}
          </text>
        )}
      </svg>
    </div>
  );
}
