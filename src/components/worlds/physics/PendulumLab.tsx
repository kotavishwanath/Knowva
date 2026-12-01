"use client";

import { useEffect, useRef, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const G = 9.81;
const MASSES = [0.1, 1, 5] as const;
const period = (length: number) => 2 * Math.PI * Math.sqrt(length / G);

/** Builders & Masters: what sets a pendulum's swing time? Investigate length, mass and angle; then build a target pendulum. */
export function PendulumLab({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const target = masters ? 1.5 : 2;
  const [length, setLength] = useState(0.5);
  const [mass, setMass] = useState<(typeof MASSES)[number]>(1);
  const [amp, setAmp] = useState(20);
  const [running, setRunning] = useState(false);
  const [t, setT] = useState(0);
  const [touched, setTouched] = useState<Set<string>>(new Set());
  const [answer, setAnswer] = useState<string | null>(null);
  const [hit, setHit] = useState(false);
  const { celebrate } = useMastery();
  const report = useReportState();
  const start = useRef(0);

  const T = period(length);
  const angle = running ? amp * Math.cos((2 * Math.PI * t) / T) : amp;
  const swings = Math.floor(t / T);
  const close = Math.abs(T - target) <= 0.05;

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    const tick = (now: number) => {
      if (!start.current) start.current = now;
      setT((now - start.current) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);

  useEffect(() => {
    report(`Pendulum lab (${lens}): length ${length.toFixed(2)} m, mass ${mass} kg, start angle ${amp}°. Swing time T = ${T.toFixed(2)} s. Target ${target} s. Variables tried: ${[...touched].join(", ") || "none"}. Answer: ${answer ?? "none"}.`);
  }, [lens, length, mass, amp, T, target, touched, answer, report]);

  function change(kind: "length" | "mass" | "angle", apply: () => void) {
    apply();
    setTouched((s) => new Set(s).add(kind));
    setRunning(false);
    setT(0);
    start.current = 0;
  }

  function checkTarget() {
    if (!close || hit) return;
    setHit(true);
    buzz([30, 30, 80]);
    if (answer === "Length") celebrate("pendulum");
  }

  function choose(a: string) {
    if (answer) return;
    setAnswer(a);
    if (a === "Length") {
      buzz([20, 30, 60]);
      if (hit) celebrate("pendulum");
    } else buzz(80);
  }

  const pivot = { x: 200, y: 20 };
  const lenPx = 40 + length * 120;
  const rad = (angle * Math.PI) / 180;
  const bob = { x: pivot.x + lenPx * Math.sin(rad), y: pivot.y + lenPx * Math.cos(rad) };
  const bobR = 8 + Math.cbrt(mass) * 8;

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-4 p-5">
        <svg viewBox="0 0 400 300" className="h-auto w-full rounded-3xl bg-linear-to-b from-sky/15 to-cream" role="img" aria-label="Pendulum">
          <rect x={120} y={10} width={160} height={10} rx={4} fill="#1f1640" />
          <line x1={pivot.x} y1={pivot.y} x2={bob.x} y2={bob.y} stroke="#4b4370" strokeWidth={2} />
          <circle cx={bob.x} cy={bob.y} r={bobR} fill="#ff8a3d" stroke="#b24a07" strokeWidth={3} />
          <text x={12} y={288} fontSize={14} fontWeight={700} fill="#1f1640">⏱ {t.toFixed(1)} s · swings: {swings}</text>
        </svg>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => { start.current = 0; setT(0); setRunning((r) => !r); }} className="btn btn-sun py-2">{running ? "⏸ Stop" : "▶️ Release"}</button>
          {/* Time only *completed* swings — dividing the running clock by finished swings would count the unfinished one too. */}
          <span className="chip bg-cream">One swing (there and back) ≈ {running && swings >= 1 ? `${T.toFixed(2)} s (${swings} swing${swings > 1 ? "s" : ""} in ${(swings * T).toFixed(1)} s)` : "release and count!"}</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="label">String length: {length.toFixed(2)} m</span>
            <input type="range" min={0.1} max={2} step={0.01} value={length} onChange={(e) => change("length", () => setLength(Number(e.target.value)))} className="w-full" />
          </label>
          <div>
            <span className="label">Bob mass</span>
            <div className="mt-1 flex gap-1">
              {MASSES.map((m) => (
                <button key={m} type="button" onClick={() => change("mass", () => setMass(m))} aria-pressed={mass === m} className={`rounded-full px-2 py-1 text-xs font-bold ${mass === m ? "bg-ink text-white" : "bg-cream"}`}>{m} kg</button>
              ))}
            </div>
          </div>
          <label className="block">
            <span className="label">Start angle: {amp}°</span>
            <input type="range" min={5} max={30} value={amp} onChange={(e) => change("angle", () => setAmp(Number(e.target.value)))} className="w-full" />
          </label>
        </div>
      </div>

      <div className="card space-y-4 p-5">
        <p className="label">🔬 Investigation</p>
        {touched.size < 3 ? (
          <p className="text-sm">Change the <strong>length</strong>, the <strong>mass</strong> and the <strong>angle</strong> (one at a time!) and watch the swing time. Tried: {[...touched].join(", ") || "nothing yet"}.</p>
        ) : (
          <div className="space-y-2">
            <p className="font-semibold">Which one changes how long a swing takes?</p>
            <div className="grid grid-cols-3 gap-2">
              {["Length", "Mass", "Angle"].map((o) => (
                <button key={o} type="button" disabled={!!answer} onClick={() => choose(o)} className={`rounded-2xl py-2 font-semibold ${!answer ? "bg-cream hover:bg-sun/40" : o === "Length" ? "bg-leaf text-white" : o === answer ? "bg-berry/20" : "bg-cream opacity-60"}`}>{o}</button>
              ))}
            </div>
            {answer && <p className="animate-pop text-sm">Only the <strong>length</strong> matters (for small swings). A heavier bob is pulled harder but is also harder to speed up — the two cancel out, just like a feather and hammer falling on the Moon.</p>}
          </div>
        )}

        <div className="rounded-2xl bg-grape/10 p-4">
          <p className="font-semibold">🎯 Challenge: make one swing take exactly {target} s{masters ? " — use the formula!" : "."}</p>
          {masters && <p className="mt-1 font-mono text-sm">T = 2π√(L ÷ g) = 2π√({length.toFixed(2)} ÷ 9.81) = {T.toFixed(2)} s</p>}
          {!masters && <p className="mt-1 text-sm text-ink-soft">Release it and time a few swings, then adjust the length.</p>}
          <button type="button" onClick={checkTarget} disabled={hit} className="btn btn-primary mt-3 py-2">{hit ? "✅ Nailed it!" : "Check my pendulum"}</button>
          {!hit && touched.has("length") && <p className="mt-2 text-sm">{close ? "That's within 0.05 s — press check!" : T < target ? "Too fast — make the string longer." : "Too slow — make the string shorter."}</p>}
        </div>
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> {masters ? "Rearrange: L = g(T ÷ 2π)². For T = 1.5 s, L = 9.81 × (1.5 ÷ 6.28)² ≈ 0.56 m." : "Longer string = slower swing. To make it 4× slower… you need a 16× longer string! (A 2-second ‘seconds pendulum’ is about 1 m long.)"}
        </p>
      </div>
    </div>
  );
}
