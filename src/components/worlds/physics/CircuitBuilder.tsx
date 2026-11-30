"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { formatMoney, type Region } from "@/lib/regions";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const DEVICES = [
  { id: "led", name: "LED strip", emoji: "💡", ohms: 60 },
  { id: "fan", name: "Desk fan", emoji: "🌀", ohms: 12 },
  { id: "lamp", name: "Reading lamp", emoji: "🛋️", ohms: 24 },
  { id: "short", name: "Bare wire (oops!)", emoji: "🔧", ohms: 0.05 },
] as const;
type DeviceId = (typeof DEVICES)[number]["id"];

const BREAKER_AMPS = 3;
const UNIT_PRICE: Record<Region, number> = { UK: 0.25, US: 0.17, AU: 0.3, IN: 8 };

/** Wire up a virtual bedroom. Short it and the breaker trips — watch the electron traffic jam. */
export function CircuitBuilder({ lens, region }: { lens: AgeTier; region: Region }) {
  const [source, setSource] = useState<"battery" | "solar">("battery");
  const [sun, setSun] = useState(70);
  const [on, setOn] = useState<Record<DeviceId, boolean>>({ led: false, fan: false, lamp: false, short: false });
  const [tripped, setTripped] = useState(false);
  const [progress, setProgress] = useState({ lit: false, tripped: false });
  const { celebrate } = useMastery();
  const report = useReportState();
  const numbers = lens !== "explorers";
  const masters = lens === "masters";

  const volts = source === "battery" ? 12 : +(12 * (sun / 100)).toFixed(1);
  const branches = DEVICES.map((d) => {
    const closed = on[d.id] && !tripped;
    const amps = closed ? volts / d.ohms : 0;
    return { ...d, closed, amps, watts: volts * amps };
  });
  const total = branches.reduce((a, b) => a + b.amps, 0);

  useEffect(() => {
    report(
      `Bedroom circuit. Source: ${source} at ${volts} V. Switches: ${DEVICES.map((d) => `${d.name} ${on[d.id] ? "on" : "off"}`).join(", ")}. Total current ${total.toFixed(2)} A, breaker ${tripped ? "TRIPPED" : "ok"} (${BREAKER_AMPS} A limit).`,
    );
  }, [source, volts, on, total, tripped, report]);

  function flip(id: DeviceId) {
    const next = { ...on, [id]: !on[id] };
    setOn(next);
    buzz(10);
    if (tripped) return;
    const amps = DEVICES.reduce((a, d) => a + (next[d.id] ? volts / d.ohms : 0), 0);
    if (amps > BREAKER_AMPS) {
      setTripped(true);
      buzz([100, 50, 100]);
      setProgress((p) => ({ ...p, tripped: true }));
    } else if (amps > 0 && volts > 0) {
      setProgress((p) => ({ ...p, lit: true }));
    }
  }

  function resetBreaker() {
    if (on.short) return;
    setTripped(false);
    if (progress.lit && progress.tripped) celebrate("circuits");
  }

  const speed = (amps: number) => (amps <= 0 ? 0 : Math.max(0.4, 3 - Math.min(2.6, amps)));

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className={`card relative overflow-hidden p-5 ${tripped ? "animate-shake" : ""}`}>
        <svg viewBox="0 0 520 300" className="w-full" role="img" aria-label="Bedroom circuit diagram">
          {/* Bus wires */}
          <path d="M 70 40 H 500 M 70 260 H 500" stroke="#1f1640" strokeWidth={6} strokeLinecap="round" />
          <path d="M 70 40 V 110 M 70 190 V 260" stroke="#1f1640" strokeWidth={6} />
          {/* Source */}
          <rect x={40} y={110} width={60} height={80} rx={12} fill={source === "battery" ? "#2fbf71" : "#ffc93c"} stroke="#1f1640" strokeWidth={4} />
          <text x={70} y={160} textAnchor="middle" fontSize={30}>{source === "battery" ? "🔋" : "☀️"}</text>
          {/* Breaker */}
          <rect x={120} y={22} width={50} height={36} rx={8} fill={tripped ? "#ff4f81" : "#fff"} stroke="#1f1640" strokeWidth={3} />
          <text x={145} y={46} textAnchor="middle" fontSize={12} fontWeight={800}>{tripped ? "OFF" : `${BREAKER_AMPS}A`}</text>
          {branches.map((b, i) => {
            const x = 220 + i * 85;
            return (
              <g key={b.id}>
                <path
                  d={`M ${x} 40 V 260`}
                  stroke={b.closed ? "#1f1640" : "#c7c2db"}
                  strokeWidth={5}
                />
                {b.closed && (
                  <path
                    d={`M ${x} 40 V 260`}
                    stroke="#ffc93c"
                    strokeWidth={5}
                    strokeDasharray="4 14"
                    style={{ animation: `dash ${speed(b.amps)}s linear infinite` }}
                  />
                )}
                <circle cx={x} cy={150} r={30} fill="#fff" stroke="#1f1640" strokeWidth={3} />
                <text
                  x={x}
                  y={161}
                  textAnchor="middle"
                  fontSize={30}
                  style={
                    b.id === "fan" && b.closed
                      ? { transformBox: "fill-box", transformOrigin: "center", animation: `knowva-spin ${Math.max(0.15, 1.2 - b.amps / 2)}s linear infinite` }
                      : { opacity: b.closed || b.id === "short" ? 1 : 0.4 }
                  }
                >
                  {b.emoji}
                </text>
                {b.closed && b.id !== "short" && b.id !== "fan" && (
                  <circle cx={x} cy={150} r={44} fill="#ffc93c" opacity={Math.min(0.5, b.watts / 20)} />
                )}
              </g>
            );
          })}
          {/* Traffic jam */}
          {tripped &&
            Array.from({ length: 14 }, (_, i) => (
              <circle key={i} cx={180 + (i % 7) * 10} cy={34 + Math.floor(i / 7) * 12} r={4} fill="#3a8dff" stroke="#1f1640" />
            ))}
        </svg>
        <style>{`@keyframes dash { to { stroke-dashoffset: -36; } } @keyframes knowva-spin { to { transform: rotate(360deg); } }`}</style>
        {tripped && (
          <div className="mt-3 animate-pop rounded-2xl bg-berry/10 p-4">
            <p className="font-display text-xl font-bold text-berry">⚡ Breaker tripped!</p>
            <p className="text-sm">
              The bare wire has almost no resistance, so electrons stampeded through it
              {numbers ? ` (I = V ÷ R = ${volts} ÷ 0.05 ≈ ${Math.round(volts / 0.05)} A!)` : ""}. They jammed at the breaker, which switched off to stop the wires overheating.
            </p>
            <p className="mt-2 text-sm font-semibold">{on.short ? "Switch off the bare wire, then reset the breaker." : "Now reset the breaker!"}</p>
            <button type="button" onClick={resetBreaker} disabled={on.short} className="btn btn-primary mt-2 py-2 text-base">🔄 Reset breaker</button>
          </div>
        )}
      </div>

      <div className="card space-y-4 p-5">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" aria-pressed={source === "battery"} onClick={() => setSource("battery")} className={`rounded-2xl p-3 font-bold ${source === "battery" ? "bg-leaf text-white" : "bg-cream"}`}>🔋 Battery</button>
          <button type="button" aria-pressed={source === "solar"} onClick={() => setSource("solar")} className={`rounded-2xl p-3 font-bold ${source === "solar" ? "bg-sun" : "bg-cream"}`}>☀️ Solar panel</button>
        </div>
        {source === "solar" && (
          <label className="block space-y-1">
            <span className="label">☀️ Sunshine · {sun}%</span>
            <input type="range" min={0} max={100} value={sun} onChange={(e) => setSun(Number(e.target.value))} className="w-full" />
          </label>
        )}
        <ul className="space-y-2">
          {branches.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-3 py-2">
              <span className="font-semibold">{b.emoji} {b.name}</span>
              <span className="flex items-center gap-3">
                {numbers && b.id !== "short" && (
                  <span className="font-mono text-xs text-ink-soft">
                    {b.ohms} Ω{b.closed ? ` · ${b.amps.toFixed(2)} A` : ""}
                  </span>
                )}
                <button
                  type="button"
                  role="switch"
                  aria-checked={on[b.id]}
                  aria-label={`${b.name} switch`}
                  onClick={() => flip(b.id)}
                  className={`relative h-7 w-12 rounded-full transition ${on[b.id] ? (b.id === "short" ? "bg-berry" : "bg-leaf") : "bg-ink/20"}`}
                >
                  <span className={`absolute top-1 size-5 rounded-full bg-white shadow transition-all ${on[b.id] ? "left-6" : "left-1"}`} />
                </button>
              </span>
            </li>
          ))}
        </ul>
        {numbers && (
          <div className="rounded-2xl bg-ink p-4 font-mono text-sm text-white">
            <p>V = {volts} V</p>
            <p>I_total = Σ V/R = {total.toFixed(2)} A {total > BREAKER_AMPS ? "⚠️" : ""}</p>
            {masters && (
              <>
                <p>P = V × I = {(volts * total).toFixed(1)} W</p>
                <p className="text-white/70">
                  8 h/night for a year ≈ {((volts * total * 8 * 365) / 1000).toFixed(1)} kWh ≈ {formatMoney((volts * total * 8 * 365 * UNIT_PRICE[region]) / 1000, region)}
                </p>
              </>
            )}
          </div>
        )}
        {!numbers && <p className="text-sm text-ink-soft">Turn things on. What happens if you switch on the bare wire? 🤔</p>}
      </div>
    </div>
  );
}
