"use client";

import { useEffect, useRef, useState } from "react";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { useAnimationFrame } from "@/components/play/useAnimationFrame";

const G = 9.81;
const ROADS = {
  dry: { label: "☀️ Dry", mu: 0.7 },
  wet: { label: "🌧️ Wet", mu: 0.4 },
  snow: { label: "🌨️ Snow", mu: 0.2 },
  ice: { label: "🧊 Ice", mu: 0.1 },
} as const;
type Road = keyof typeof ROADS;
const HAZARD_AT = 40; // metres: a ball rolls into the road

type Phase = "idle" | "thinking" | "braking" | "stopped";

/** Masters lens: F = ma braking with friction vectors, heat map and stopping distances. */
export function CarBraking() {
  const [kmh, setKmh] = useState(50);
  const [road, setRoad] = useState<Road>("dry");
  const [reaction, setReaction] = useState(0.7);
  const [mass, setMass] = useState(1400);
  const [xray, setXray] = useState(true);
  const [prediction, setPrediction] = useState("");
  const [verdict, setVerdict] = useState<string | null>(null);
  const sim = useRef({ s: 0, v: 0, t: 0, phase: "idle" as Phase });
  const [view, setView] = useState({ s: 0, v: 0, phase: "idle" as Phase });
  const { celebrate } = useMastery();
  const report = useReportState();

  const mu = ROADS[road].mu;
  const v0 = kmh / 3.6;
  const a = mu * G;
  const force = mu * mass * G;
  const dThink = v0 * reaction;
  const dBrake = (v0 * v0) / (2 * a);
  const total = dThink + dBrake;
  const span = Math.max(60, total * 1.1);

  useEffect(() => {
    report(
      `Car braking: ${kmh} km/h (${v0.toFixed(1)} m/s) on ${road} road (μ=${mu}), reaction ${reaction}s, mass ${mass} kg. Thinking ${dThink.toFixed(1)} m, braking ${dBrake.toFixed(1)} m, total ${total.toFixed(1)} m vs hazard at ${HAZARD_AT} m. Phase ${view.phase}.`,
    );
  }, [kmh, v0, road, mu, reaction, mass, dThink, dBrake, total, view.phase, report]);

  useAnimationFrame((dt) => {
    const s = sim.current;
    const step = dt * 0.8; // slight slow-mo
    s.t += step;
    if (s.phase === "thinking") {
      s.s += s.v * step;
      if (s.t >= reaction) s.phase = "braking";
    } else if (s.phase === "braking") {
      s.v = Math.max(0, s.v - a * step);
      s.s += s.v * step;
      if (s.v === 0) {
        s.phase = "stopped";
        const guess = Number(prediction);
        if (prediction && Number.isFinite(guess)) {
          const err = Math.abs(guess - dBrake) / dBrake;
          setVerdict(err <= 0.1 ? `🎯 Spot on! Your prediction was within ${(err * 100).toFixed(0)}%.` : `Off by ${(err * 100).toFixed(0)}%. What does braking distance depend on?`);
          if (err <= 0.1) celebrate("forces-braking");
        }
      }
    }
    setView({ s: s.s, v: s.v, phase: s.phase });
  }, view.phase === "thinking" || view.phase === "braking");

  function go() {
    sim.current = { s: 0, v: v0, t: 0, phase: "thinking" };
    setVerdict(null);
    setView({ s: 0, v: v0, phase: "thinking" });
  }

  const carX = 20 + (view.s / span) * 520;
  const hazardX = 20 + (HAZARD_AT / span) * 520;
  const braking = view.phase === "braking";
  const heat = braking ? Math.min(1, (force * view.v) / 400_000) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="card space-y-4 p-5">
        <svg viewBox="0 0 580 200" className="w-full rounded-2xl" role="img" aria-label="Braking simulation">
          <rect x={0} y={0} width={580} height={200} fill={road === "wet" ? "#dbeafe" : road === "snow" || road === "ice" ? "#f1f5f9" : "#fef3c7"} />
          <rect x={0} y={120} width={580} height={60} fill={road === "ice" ? "#bae6fd" : "#4b5563"} />
          <line x1={0} y1={150} x2={580} y2={150} stroke="#fff" strokeWidth={3} strokeDasharray="20 16" />
          {hazardX < 570 && <text x={hazardX} y={145} fontSize={22}>⚽</text>}
          {view.phase === "stopped" && (
            <>
              <rect x={20 + (dThink / span) * 520} y={182} width={(dBrake / span) * 520} height={8} fill="#ff4f81" opacity={0.6} />
              <text x={22 + (dThink / span) * 520} y={198} fontSize={9} fill="#1f1640"> braking {dBrake.toFixed(1)} m</text>
            </>
          )}
          <rect x={20} y={182} width={(dThink / span) * 520} height={8} fill="#ffc93c" />
          <text x={22} y={198} fontSize={9} fill="#1f1640">thinking {dThink.toFixed(1)} m</text>
          <g transform={`translate(${Math.min(560, carX)} 0)`}>
            <g transform="scale(-1 1)">
              <text x={0} y={146} fontSize={34}>🚗</text>
            </g>
            {braking && <circle cx={-14} cy={146} r={10 + heat * 10} fill="#ff4f81" opacity={0.25 + heat * 0.5} />}
            {xray && view.phase !== "idle" && (
              <g>
                <line x1={-20} y1={100} x2={-20 + view.v * 3} y2={100} stroke="#3a8dff" strokeWidth={4} markerEnd="url(#cb)" />
                {braking && <line x1={-20} y1={160} x2={-20 - force / 600} y2={160} stroke="#ff4f81" strokeWidth={4} markerEnd="url(#cb)" />}
                <line x1={-20} y1={110} x2={-20} y2={110 + mass / 60} stroke="#ff8a3d" strokeWidth={3} markerEnd="url(#cb)" />
              </g>
            )}
          </g>
          <defs>
            <marker id="cb" viewBox="0 0 10 10" refX={5} refY={5} markerWidth={4} markerHeight={4} orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#1f1640" />
            </marker>
          </defs>
        </svg>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={go} disabled={view.phase === "thinking" || view.phase === "braking"} className="btn btn-sun py-2">⚽ Ball in the road — BRAKE!</button>
          <button type="button" aria-pressed={xray} onClick={() => setXray((x) => !x)} className={`btn py-2 ${xray ? "bg-grape text-white" : "btn-ghost"}`}>🩻 Physics Vision</button>
          {view.phase === "stopped" && (
            <span className={`chip ${view.s <= HAZARD_AT ? "bg-leaf text-white" : "bg-berry text-white"}`}>
              {view.s <= HAZARD_AT ? `Stopped ${(HAZARD_AT - view.s).toFixed(1)} m short ✅` : `Hit at ${HAZARD_AT} m 💥`}
            </span>
          )}
        </div>
        {xray && <p className="text-xs text-ink-soft">🔵 velocity · 🔴 friction force (and brake heat) · 🟠 weight</p>}
        <div className="grid gap-2 rounded-2xl bg-ink p-4 font-mono text-sm text-white sm:grid-cols-2">
          <p>v = {kmh} km/h = {v0.toFixed(2)} m/s</p>
          <p>F = μmg = {mu}×{mass}×9.81 = {(force / 1000).toFixed(1)} kN</p>
          <p>a = F/m = μg = {a.toFixed(2)} m/s²</p>
          <p>d_think = v·tᵣ = {dThink.toFixed(1)} m</p>
          <p className="sm:col-span-2">d_total = {dThink.toFixed(1)} + {view.phase === "stopped" ? dBrake.toFixed(1) : "?"} m (braking revealed after the stop)</p>
        </div>
      </div>

      <div className="card space-y-4 p-5">
        <label className="block space-y-1">
          <span className="label">Speed · {kmh} km/h</span>
          <input type="range" min={20} max={130} step={5} value={kmh} onChange={(e) => setKmh(Number(e.target.value))} className="w-full" />
        </label>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(ROADS) as Road[]).map((r) => (
            <button key={r} type="button" aria-pressed={road === r} onClick={() => setRoad(r)} className={`rounded-2xl p-2 text-sm font-bold ${road === r ? "bg-ink text-white" : "bg-cream"}`}>
              {ROADS[r].label} <span className="font-mono text-xs opacity-70">μ={ROADS[r].mu}</span>
            </button>
          ))}
        </div>
        <label className="block space-y-1">
          <span className="label">Reaction time · {reaction.toFixed(1)} s {reaction > 1.2 ? "(distracted 📱)" : ""}</span>
          <input type="range" min={0.4} max={2} step={0.1} value={reaction} onChange={(e) => setReaction(Number(e.target.value))} className="w-full" />
        </label>
        <label className="block space-y-1">
          <span className="label">Mass · {mass} kg</span>
          <input type="range" min={800} max={2500} step={100} value={mass} onChange={(e) => setMass(Number(e.target.value))} className="w-full" />
        </label>
        <div className="rounded-2xl bg-cream p-4">
          <p className="text-sm font-semibold">🎯 Predict the <em>braking</em> distance before you brake:</p>
          <div className="mt-2 flex items-center gap-2">
            <input inputMode="decimal" value={prediction} onChange={(e) => setPrediction(e.target.value.replace(/[^0-9.]/g, ""))} className="w-28 rounded-xl border-2 border-ink/10 bg-paper px-3 py-2" placeholder="e.g. 14" aria-label="Predicted braking distance in metres" />
            <span className="text-sm">metres</span>
          </div>
          {verdict && <p className="mt-2 text-sm font-semibold">{verdict}</p>}
          <p className="mt-2 text-xs text-ink-soft">Tip: does changing the mass change the distance? Why not?</p>
        </div>
      </div>
    </div>
  );
}
