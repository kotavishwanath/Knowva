"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const W = 400;
const H = 300;
const M = { x: 200, y: 150 };
const EMITTER = { x: 30, y: 150 };
const rad = (d: number) => (d * Math.PI) / 180;

/** Targets defined by the direction (degrees, anticlockwise from →) the bounced beam must travel. */
const TARGETS = [
  { beam: 90, label: "Light the lighthouse lamp", emoji: "🏮" },
  { beam: 150, label: "Wake the sleeping cat", emoji: "🐈" },
  { beam: -40, label: "Pop the balloon", emoji: "🎈" },
  { beam: 200, label: "Charge the solar panel", emoji: "🔋" },
];

function targetPos(beam: number) {
  return { x: M.x + 130 * Math.cos(rad(beam)), y: M.y - 130 * Math.sin(rad(beam)) };
}

/** The bounced beam leaves at 2φ when the incoming beam travels along +x. */
function hits(phi: number, beam: number): boolean {
  const u = { x: Math.cos(rad(2 * phi)), y: -Math.sin(rad(2 * phi)) };
  const t = targetPos(beam);
  const v = { x: t.x - M.x, y: t.y - M.y };
  const along = v.x * u.x + v.y * u.y;
  if (along <= 0) return false;
  const dx = v.x - along * u.x;
  const dy = v.y - along * u.y;
  return Math.hypot(dx, dy) < 14;
}

/** Builders & Masters: aim a laser with a mirror — angle of incidence = angle of reflection. */
export function LaserLab({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const [level, setLevel] = useState(0);
  const [phi, setPhi] = useState(30);
  const [typed, setTyped] = useState("");
  const [fired, setFired] = useState(!masters);
  const [hit, setHit] = useState<Set<number>>(new Set());
  const [quest, setQuest] = useState<number | null>(null);
  const { celebrate } = useMastery();
  const report = useReportState();

  const target = TARGETS[level];
  const T = targetPos(target.beam);
  const i = Math.abs(90 - phi);
  const out = 2 * phi;
  const onTarget = fired && hits(phi, target.beam);

  useEffect(() => {
    report(
      `Laser lab (${masters ? "type the mirror angle" : "slider"}). Mirror angle ${phi}° from horizontal. Angle of incidence ${i}°, reflection ${i}°. Target "${target.label}" needs the beam to leave at ${target.beam}°. On target: ${onTarget}. Targets hit: ${hit.size}/${TARGETS.length}.`,
    );
  }, [masters, phi, i, target, onTarget, hit, report]);

  function register(nextPhi: number) {
    if (!hits(nextPhi, target.beam) || hit.has(level)) return;
    buzz([20, 30, 60]);
    const s = new Set(hit).add(level);
    setHit(s);
    if (s.size >= 3) celebrate("angles-reflection");
  }

  function slide(v: number) {
    setPhi(v);
    register(v);
  }

  function fire() {
    const v = Number(typed);
    if (!Number.isFinite(v) || v <= 0 || v >= 180) return;
    setPhi(v);
    setFired(true);
    register(v);
  }

  function next() {
    setLevel((l) => (l + 1) % TARGETS.length);
    if (masters) {
      setFired(false);
      setTyped("");
    }
  }

  const m = { x: Math.cos(rad(phi)), y: -Math.sin(rad(phi)) };
  const n = { x: -Math.sin(rad(phi)), y: -Math.cos(rad(phi)) };
  const r = { x: Math.cos(rad(out)), y: -Math.sin(rad(out)) };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="card space-y-3 p-5">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-2xl bg-ink" role="img" aria-label="Laser and mirror">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2.5" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Target */}
          <circle cx={T.x} cy={T.y} r={16} fill={onTarget ? "#2fbf71" : "#ffffff22"} stroke="#ffc93c" strokeDasharray="4 3" />
          <text x={T.x} y={T.y + 8} textAnchor="middle" fontSize={20}>{target.emoji}</text>
          {/* Emitter */}
          <rect x={EMITTER.x - 22} y={EMITTER.y - 10} width={26} height={20} rx={4} fill="#94a3b8" />
          {/* Beams */}
          <line x1={EMITTER.x} y1={EMITTER.y} x2={M.x} y2={M.y} stroke="#ff4f81" strokeWidth={3} filter="url(#glow)" />
          {fired && <line x1={M.x} y1={M.y} x2={M.x + r.x * 400} y2={M.y + r.y * 400} stroke="#ff4f81" strokeWidth={3} filter="url(#glow)" />}
          {/* Normal */}
          <line x1={M.x} y1={M.y} x2={M.x + n.x * 70} y2={M.y + n.y * 70} stroke="#ffffff88" strokeDasharray="5 4" />
          {/* Mirror */}
          <line x1={M.x - m.x * 45} y1={M.y - m.y * 45} x2={M.x + m.x * 45} y2={M.y + m.y * 45} stroke="#e2e8f0" strokeWidth={6} strokeLinecap="round" />
          <text x={M.x + n.x * 78} y={M.y + n.y * 78 + 4} textAnchor="middle" fontSize={10} fill="#ffffffaa">normal</text>
          {!masters && (
            <>
              <text x={M.x - 70} y={M.y - 10} fontSize={12} fill="#ffc93c">i = {i}°</text>
              <text x={M.x + r.x * 60 + 6} y={M.y + r.y * 60} fontSize={12} fill="#ffc93c">r = {i}°</text>
            </>
          )}
        </svg>
        {(onTarget || hit.has(level)) && (
          <div className="flex animate-pop items-center justify-between rounded-2xl bg-leaf/15 p-3 font-semibold text-leaf-ink">
            🎯 {onTarget ? "Direct hit!" : "Target cleared!"} {target.label} ✓
            <button type="button" onClick={next} className="underline">Next target →</button>
          </div>
        )}
      </div>

      <div className="card space-y-4 p-5">
        <h3 className="font-display text-xl font-semibold">
          {target.emoji} {target.label}
        </h3>
        {masters ? (
          <>
            <p className="text-sm text-ink-soft">
              The laser travels along 0°. The target needs the bounced beam to leave at <strong>{target.beam}°</strong> (anticlockwise from →). What angle should the mirror make with the horizontal?
            </p>
            <div className="flex gap-2">
              <input inputMode="decimal" value={typed} onChange={(e) => setTyped(e.target.value.replace(/[^0-9.]/g, ""))} className="w-28 rounded-xl border-2 border-ink/10 bg-paper px-3 py-2" aria-label="Mirror angle in degrees" placeholder="degrees" />
              <button type="button" onClick={fire} className="btn btn-sun py-2">🔴 Fire</button>
            </div>
            {fired && !onTarget && <p className="text-sm text-berry">Missed — the beam left at {(((out % 360) + 360) % 360).toFixed(0)}°. How does the beam&apos;s angle relate to the mirror&apos;s?</p>}
            {fired && (
              <p className="rounded-2xl bg-ink p-3 font-mono text-xs text-white">
                i = r = |90° − φ| = {i}° · beam turned through 180° − 2i = {180 - 2 * i}°
              </p>
            )}
          </>
        ) : (
          <>
            <label className="block space-y-1">
              <span className="label">Turn the mirror · {phi}°</span>
              <input type="range" min={5} max={175} value={phi} onChange={(e) => slide(Number(e.target.value))} className="w-full" />
            </label>
            <p className="text-sm text-ink-soft">The dashed line is the <em>normal</em> — it sticks straight out of the mirror. Watch the two angles either side of it.</p>
            <div className="rounded-2xl bg-cream p-3">
              <p className="text-sm font-semibold">❓ What do you notice about i and r?</p>
              <div className="mt-2 grid gap-2">
                {["They're always equal", "r is double i", "They always add up to 90°"].map((o, idx) => (
                  <button key={o} type="button" disabled={quest !== null} onClick={() => setQuest(idx)} className={`rounded-xl px-3 py-2 text-left text-sm font-semibold ${quest === null ? "bg-paper hover:bg-sun/30" : idx === 0 ? "bg-leaf text-white" : quest === idx ? "bg-berry/20" : "bg-paper opacity-60"}`}>
                    {o}
                  </button>
                ))}
              </div>
              {quest !== null && <p className="mt-2 text-sm">Light always bounces off at the same angle it arrives — that&apos;s how periscopes, kaleidoscopes and snooker trick-shots work.</p>}
            </div>
          </>
        )}
        <p className="text-xs text-ink-soft">Hit 3 targets to unlock mastery · {hit.size}/{TARGETS.length}</p>
      </div>
    </div>
  );
}
