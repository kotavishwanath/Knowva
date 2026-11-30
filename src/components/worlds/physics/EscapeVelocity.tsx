"use client";

import { useEffect, useState } from "react";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";

const GRAV = 6.674e-11;
const BODIES = {
  moon: { name: "Moon", emoji: "🌙", M: 7.342e22, R: 1.7374e6, color: "#cbd5e1" },
  mars: { name: "Mars", emoji: "🔴", M: 6.417e23, R: 3.3895e6, color: "#f97316" },
  earth: { name: "Earth", emoji: "🌍", M: 5.972e24, R: 6.371e6, color: "#3a8dff" },
  jupiter: { name: "Jupiter", emoji: "🪐", M: 1.898e27, R: 6.9911e7, color: "#d97706" },
} as const;
type Body = keyof typeof BODIES;

type Outcome = "falls" | "orbit" | "escape";

/** Masters lens: find the slowest launch that escapes — then discover the √2. */
export function EscapeVelocity() {
  const [body, setBody] = useState<Body>("earth");
  const [v, setV] = useState(8);
  const [launch, setLaunch] = useState<{ v: number; outcome: Outcome; key: number } | null>(null);
  const [found, setFound] = useState<Set<Body>>(new Set());
  const { celebrate } = useMastery();
  const report = useReportState();

  const b = BODIES[body];
  const vOrb = Math.sqrt((GRAV * b.M) / b.R) / 1000;
  const vEsc = Math.sqrt((2 * GRAV * b.M) / b.R) / 1000;
  const revealed = found.has(body);

  useEffect(() => {
    report(
      `Escape velocity lab on ${b.name}. Launch speed slider ${v} km/s. Orbit speed ${vOrb.toFixed(2)} km/s. Escape speed ${revealed ? `${vEsc.toFixed(2)} km/s (found)` : "hidden — learner is searching for it"}. Last launch: ${launch ? `${launch.v} km/s → ${launch.outcome}` : "none"}.`,
    );
  }, [b, v, vOrb, vEsc, revealed, launch, report]);

  function fire() {
    const outcome: Outcome = v < vOrb ? "falls" : v < vEsc ? "orbit" : "escape";
    setLaunch({ v, outcome, key: Date.now() });
    if (outcome === "escape" && v <= vEsc * 1.03 && !found.has(body)) {
      setFound(new Set(found).add(body));
      celebrate("escape-velocity");
    }
  }

  const cx = 150;
  const cy = 160;
  const r0 = 52;
  let path = "";
  if (launch) {
    const k = (launch.v / vOrb) ** 2;
    if (launch.outcome === "falls") {
      const ang = (Math.PI / 2) * Math.min(1, k) * 0.9;
      const ex = cx + Math.sin(ang) * 40;
      const ey = cy - Math.cos(ang) * 40;
      path = `M ${cx} ${cy - r0} Q ${cx + 40 * k} ${cy - r0 - 10 * k} ${ex} ${ey}`;
    } else if (launch.outcome === "orbit") {
      const rApo = Math.min(140, (r0 * k) / (2 - k));
      const a = (r0 + rApo) / 2;
      const bMinor = Math.sqrt(r0 * rApo);
      const yc = cy + (rApo - r0) / 2;
      path = `M ${cx} ${cy - r0} A ${bMinor} ${a} 0 1 1 ${cx} ${yc + a} A ${bMinor} ${a} 0 1 1 ${cx} ${cy - r0}`;
    } else {
      const spread = Math.min(1.6, k - 1);
      path = `M ${cx} ${cy - r0} Q ${cx + 120} ${cy - r0 - 20 * spread} ${300} ${cy - r0 - 80 - 40 * spread}`;
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <div className="card p-5">
        <svg viewBox="0 0 300 320" className="w-full rounded-2xl bg-ink" role="img" aria-label="Launch trajectory">
          {Array.from({ length: 40 }, (_, i) => (
            <circle key={i} cx={(i * 73) % 300} cy={(i * 131) % 320} r={(i % 3) * 0.5 + 0.5} fill="#fff" opacity={0.5} />
          ))}
          <circle cx={cx} cy={cy} r={40} fill={b.color} />
          <text x={cx} y={cy + 10} textAnchor="middle" fontSize={28}>{b.emoji}</text>
          <circle cx={cx} cy={cy} r={r0} fill="none" stroke="#ffffff33" strokeDasharray="3 4" />
          {launch && (
            <g key={launch.key}>
              <path d={path} fill="none" stroke={launch.outcome === "escape" ? "#ffc93c" : launch.outcome === "orbit" ? "#2fbf71" : "#ff4f81"} strokeWidth={2} strokeDasharray="5 4" />
              <text fontSize={18}>
                🚀
                <animateMotion dur={launch.outcome === "orbit" ? "4s" : "2.5s"} repeatCount={launch.outcome === "orbit" ? "indefinite" : "1"} fill="freeze" path={path} rotate="auto" />
              </text>
            </g>
          )}
        </svg>
        {launch && (
          <p className="mt-3 text-center font-display text-lg font-semibold">
            {launch.outcome === "falls" ? "⬇️ Fell back to the surface" : launch.outcome === "orbit" ? "🔄 In orbit — falling but always missing!" : "🚀 Escaped forever!"}
          </p>
        )}
      </div>

      <div className="card space-y-4 p-5">
        <div className="grid grid-cols-4 gap-2">
          {(Object.keys(BODIES) as Body[]).map((k) => (
            <button key={k} type="button" aria-pressed={body === k} onClick={() => { setBody(k); setLaunch(null); }} className={`rounded-2xl p-2 text-sm font-bold ${body === k ? "bg-ink text-white" : "bg-cream"}`}>
              {BODIES[k].emoji} {BODIES[k].name}
            </button>
          ))}
        </div>
        <label className="block space-y-1">
          <span className="label">Launch speed · {v.toFixed(1)} km/s</span>
          <input type="range" min={0.5} max={70} step={0.1} value={v} onChange={(e) => setV(Number(e.target.value))} className="w-full" />
        </label>
        <button type="button" onClick={fire} className="btn btn-sun w-full">🚀 Launch</button>
        <div className="rounded-2xl bg-ink p-4 font-mono text-sm text-white">
          <p>M = {b.M.toExponential(3)} kg · r = {(b.R / 1000).toLocaleString()} km</p>
          <p>v_orbit = √(GM/r) = {vOrb.toFixed(2)} km/s</p>
          <p>v_escape = {revealed ? `√(2GM/r) = ${vEsc.toFixed(2)} km/s` : "??? — find the slowest launch that escapes"}</p>
          {revealed && <p className="text-sun">v_escape ÷ v_orbit = {(vEsc / vOrb).toFixed(3)} ≈ √2 ✨</p>}
        </div>
        <p className="text-xs text-ink-soft">Mission: on each world, find a launch within 3% of the minimum escape speed. Found on: {[...found].map((f) => BODIES[f].emoji).join(" ") || "none yet"}</p>
      </div>
    </div>
  );
}
