"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { Feedback, GoalChip, LabGrid, Options, Panel, Stepper, useGoal } from "@/components/play/kit";

const TARGETS = [12, 20, 6, 16];

/** Builders: what makes an electromagnet stronger? Masters: add the motor effect, F = BIL. */
export function ElectromagnetLab({ lens }: { lens: AgeTier }) {
  const masters = lens === "masters";
  const [turns, setTurns] = useState(20);
  const [current, setCurrent] = useState(1);
  const [iron, setIron] = useState(false);
  const [power, setPower] = useState(true);
  const [tried, setTried] = useState<Set<string>>(new Set());
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hit, setHit] = useState(false);
  const [B, setB] = useState(0.5);
  const [I, setI] = useState(2);
  const [Lm, setLm] = useState(0.1);
  const goal = useGoal("electromagnetism", 3);
  const report = useReportState();
  const strength = power ? turns * current * (iron ? 8 : 1) : 0;
  const clips = Math.min(24, Math.floor(strength / 20));
  const target = TARGETS[round % TARGETS.length];
  const force = B * I * Lm;

  const quiz = masters
    ? (() => {
        const [b, i, l] = [[0.2, 3, 0.5], [0.5, 4, 0.2], [1.2, 2, 0.25]][round % 3];
        const right = Math.round(b * i * l * 100) / 100;
        return { q: `B = ${b} T, I = ${i} A, L = ${l} m. Force on the wire?`, options: [`${right} N`, `${Math.round((b + i + l) * 100) / 100} N`, `${Math.round(((b * i) / l) * 100) / 100} N`], answer: 0, why: `F = BIL = ${b} × ${i} × ${l} = ${right} N.` };
      })()
    : { q: "Which change makes an electromagnet WEAKER?", options: ["Swap the iron core for plastic", "Add more turns of wire", "Increase the current"], answer: 0, why: "Iron concentrates the magnetic field; plastic doesn't help at all." };
  const shift = round % quiz.options.length;
  const opts = [...quiz.options.slice(shift), ...quiz.options.slice(0, shift)];
  const ans = opts.indexOf(quiz.options[quiz.answer]);

  useEffect(() => {
    report(`Electromagnet lab (${lens}): ${turns} turns, ${current} A, ${iron ? "iron" : "no"} core, power ${power ? "on" : "off"} → picks up ${clips} paperclips. Target ${target}. ${masters ? `Motor: B ${B} T, I ${I} A, L ${Lm} m → F ${force.toFixed(2)} N.` : ""}`);
  }, [lens, turns, current, iron, power, clips, target, masters, B, I, Lm, force, report]);

  const touch = (k: string, fn: () => void) => {
    fn();
    setTried((s) => new Set(s).add(k));
    setHit(false);
  };

  function check() {
    const ok = clips === target;
    setHit(ok);
    goal.hit(ok);
  }

  return (
    <LabGrid>
      <Panel title="🧲 Build an electromagnet" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <svg viewBox="0 0 320 180" className="h-auto w-full rounded-2xl bg-cream" role="img" aria-label={`Electromagnet picking up ${clips} paperclips`}>
          <rect x={60} y={40} width={200} height={26} rx={6} fill={iron ? "#64748b" : "#e2e8f0"} stroke="#1f164033" />
          {Array.from({ length: Math.min(20, Math.round(turns / 5)) }, (_, i) => (
            <ellipse key={i} cx={70 + i * 9.5} cy={53} rx={4} ry={17} fill="none" stroke={power ? "#ff8a3d" : "#c08a52"} strokeWidth={2.5} />
          ))}
          <text x={18} y={58} fontSize={22}>🔋</text>
          <line x1={40} y1={52} x2={62} y2={52} stroke="#1f1640" strokeWidth={2} />
          {Array.from({ length: clips }, (_, i) => (
            <text key={i} x={80 + (i % 8) * 20} y={96 + Math.floor(i / 8) * 24} fontSize={18} className="animate-pop">📎</text>
          ))}
          {power && strength > 0 && <text x={262} y={36} fontSize={12} fontWeight={700} fill="#b24a07">N</text>}
          {power && strength > 0 && <text x={48} y={36} fontSize={12} fontWeight={700} fill="#3a8dff">S</text>}
        </svg>
        <div className="grid gap-3 sm:grid-cols-2">
          <Stepper label="Turns of wire" value={turns} min={10} max={100} step={10} onChange={(v) => touch("turns", () => setTurns(v))} />
          <Stepper label="Current" value={current} min={0.5} max={3} step={0.5} onChange={(v) => touch("current", () => setCurrent(v))} format={(v) => `${v} A`} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => touch("core", () => setIron((v) => !v))} aria-pressed={iron} className={`btn py-2 text-base ${iron ? "btn-primary" : "btn-ghost"}`}>{iron ? "🔩 Iron core in" : "⬜ No core"}</button>
          <button type="button" onClick={() => touch("power", () => setPower((v) => !v))} aria-pressed={power} className={`btn py-2 text-base ${power ? "btn-sun" : "btn-ghost"}`}>{power ? "⚡ Current ON" : "⭕ Current OFF"}</button>
        </div>
        <p className="rounded-2xl bg-sun/25 p-3 text-sm font-semibold">
          🎯 Pick up exactly <strong>{target}</strong> paperclips (now: {clips}).{" "}
          <button type="button" onClick={check} className="underline">Check</button>
          {hit && <span className="ml-2">✅ Spot on!</span>}
        </p>
        {hit && <button type="button" onClick={() => { setRound((n) => n + 1); setHit(false); setPicked(null); }} className="btn btn-sun w-full">Next target →</button>}
        <p className="text-xs text-ink-soft">Tried: {[...tried].join(", ") || "nothing yet"} — change one thing at a time!</p>
      </Panel>
      <Panel title={masters ? "⚙️ Motor effect" : "🔎 What did you find?"}>
        {masters && (
          <>
            <div className="grid gap-2 sm:grid-cols-3">
              <Stepper label="B (tesla)" value={B} min={0.1} max={2} step={0.1} onChange={setB} format={(v) => `${v.toFixed(1)} T`} />
              <Stepper label="I (amps)" value={I} min={0.5} max={5} step={0.5} onChange={setI} format={(v) => `${v} A`} />
              <Stepper label="L (metres)" value={Lm} min={0.05} max={1} step={0.05} onChange={setLm} format={(v) => `${v.toFixed(2)} m`} />
            </div>
            <p className="rounded-2xl bg-cream p-3 text-center font-mono">F = BIL = {B.toFixed(1)} × {I} × {Lm.toFixed(2)} = <strong>{force.toFixed(2)} N</strong></p>
            <p className="text-sm">👈 Fleming&apos;s left hand: First finger = Field, seCond finger = Current, thuMb = Motion (force).</p>
          </>
        )}
        <p className="font-display text-lg font-semibold">{quiz.q}</p>
        <Options options={opts} answer={ans} picked={picked} onPick={(i) => { setPicked(i); goal.hit(i === ans); }} cols="grid-cols-1" />
        {picked !== null && <Feedback ok={picked === ans}>{picked === ans ? "✅ " : "💡 "}{quiz.why}</Feedback>}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">🧠 More turns, more current and an iron core all make the field stronger — and switching off makes it vanish. That&apos;s how scrapyard cranes drop cars!</p>
      </Panel>
    </LabGrid>
  );
}
