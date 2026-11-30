"use client";

import { useEffect, useRef, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const V_AIR = 340;

interface Challenge {
  id: string;
  text: string;
  done: (f: number, a: number) => boolean;
}

const EXPLORER: Challenge[] = [
  { id: "high-quiet", text: "🐭 Make a HIGH, QUIET squeak", done: (f, a) => f >= 700 && a <= 0.35 },
  { id: "low-loud", text: "🐘 Make a LOW, LOUD rumble", done: (f, a) => f <= 250 && a >= 0.75 },
  { id: "middle", text: "🎵 Make a medium note, medium volume", done: (f, a) => f >= 400 && f <= 550 && a >= 0.4 && a <= 0.65 },
];
const BUILDER: Challenge[] = [
  { id: "one-metre", text: "📏 Make a sound wave exactly 1 m long in air", done: (f) => Math.abs(V_AIR / f - 1) <= 0.03 },
  { id: "half-metre", text: "📏 Make a wave 0.5 m long", done: (f) => Math.abs(V_AIR / f - 0.5) <= 0.015 },
  { id: "high-quiet", text: "🐭 Make a HIGH, QUIET sound (above 700 Hz)", done: (f, a) => f >= 700 && a <= 0.35 },
];

const QUIZ = {
  explorers: { q: "Turning up the frequency makes the sound…", answer: "Higher pitched", choices: ["Higher pitched", "Louder", "Slower"] },
  builders: { q: "Higher frequency → the wavelength gets…", answer: "Shorter", choices: ["Shorter", "Longer", "It stays the same"] },
  masters: { q: "Sound travels at 1500 m/s in water. A 750 Hz note in water has a wavelength of…", answer: "2 m", choices: ["2 m", "0.5 m", "1125 km"] },
} as const;

/** Explorers → Masters: frequency = pitch, amplitude = loudness; Builders/Masters link it to wavelength with v = fλ. Plays real tones. */
export function SoundWaves({ lens }: { lens: AgeTier }) {
  const explorers = lens === "explorers";
  const challenges = explorers ? EXPLORER : BUILDER;
  const quiz = QUIZ[lens === "masters" ? "masters" : lens === "builders" ? "builders" : "explorers"];
  const [freq, setFreq] = useState(440);
  const [amp, setAmp] = useState(0.5);
  const [done, setDone] = useState<Set<string>>(new Set());
  const [picked, setPicked] = useState<string | null>(null);
  const { celebrate } = useMastery();
  const report = useReportState();
  const ctx = useRef<AudioContext | null>(null);

  const lambda = V_AIR / freq;
  const current = challenges.find((c) => !done.has(c.id));

  useEffect(() => () => void ctx.current?.close(), []);

  useEffect(() => {
    report(`Sound waves (${lens}): frequency ${freq} Hz, amplitude ${Math.round(amp * 100)}%, wavelength in air ${lambda.toFixed(2)} m. Challenge: ${current?.text ?? "all done"}.`);
  }, [lens, freq, amp, lambda, current, report]);

  function maybeCelebrate(challengeCount: number, quizOk: boolean) {
    if (challengeCount >= challenges.length && quizOk) celebrate("waves-sound");
  }

  function play() {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx.current ??= new AC();
    const ac = ctx.current;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.02 + amp * 0.18, ac.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + 0.8);
    osc.connect(gain).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.85);
    if (current && current.done(freq, amp)) {
      const next = new Set(done).add(current.id);
      setDone(next);
      buzz([20, 30, 60]);
      maybeCelebrate(next.size, picked === quiz.answer);
    }
  }

  function choose(c: string) {
    if (picked) return;
    setPicked(c);
    if (c === quiz.answer) {
      buzz([20, 30, 60]);
      maybeCelebrate(done.size, true);
    } else buzz(80);
  }

  const cycles = freq / 110;
  const points = Array.from({ length: 241 }, (_, i) => {
    const x = (i / 240) * 560 + 20;
    const y = 110 - Math.sin((i / 240) * cycles * 2 * Math.PI) * amp * 80;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-4 p-5">
        <svg viewBox="0 0 600 220" className="h-auto w-full rounded-3xl bg-ink" role="img" aria-label={`Sound wave at ${freq} hertz`}>
          <line x1={20} y1={110} x2={580} y2={110} stroke="#ffffff22" strokeWidth={2} />
          <polyline points={points} fill="none" stroke="#ffc93c" strokeWidth={4} strokeLinejoin="round" />
          {!explorers && freq >= 110 && (
            <g>
              <line x1={20 + 560 / cycles / 4} y1={196} x2={20 + 560 / cycles / 4 + 560 / cycles} y2={196} stroke="#ff4f81" strokeWidth={3} />
              <text x={20 + 560 / cycles / 4 + 280 / cycles} y={214} textAnchor="middle" fontSize={13} fontWeight={700} fill="#ff4f81">λ = {lambda.toFixed(2)} m</text>
            </g>
          )}
        </svg>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">🎚️ Frequency (pitch): {freq} Hz</span>
            <input type="range" min={110} max={1000} step={5} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="w-full" />
          </label>
          <label className="block">
            <span className="label">🔊 Amplitude (loudness): {Math.round(amp * 100)}%</span>
            <input type="range" min={0.1} max={1} step={0.05} value={amp} onChange={(e) => setAmp(Number(e.target.value))} className="w-full" />
          </label>
        </div>
        <button type="button" onClick={play} className="btn btn-sun">▶️ Play the sound</button>
        {!explorers && (
          <p className="rounded-2xl bg-cream p-3 font-mono text-sm">
            v = f × λ → λ = {V_AIR} ÷ {freq} = {lambda.toFixed(2)} m
          </p>
        )}
      </div>

      <div className="card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <p className="label">🎧 Sound challenges</p>
          <span className="chip bg-sun/40">⭐ {done.size}/{challenges.length}</span>
        </div>
        {current ? (
          <p className="font-display text-xl font-semibold">{current.text} — then press ▶️ Play.</p>
        ) : (
          <p className="animate-pop rounded-2xl bg-leaf/15 p-3 font-display text-xl font-bold text-leaf-ink">🎉 All sound challenges done!</p>
        )}
        <ul className="space-y-1 text-sm">
          {challenges.map((c) => (
            <li key={c.id} className={done.has(c.id) ? "text-leaf-ink" : "text-ink-soft"}>{done.has(c.id) ? "✅" : "⬜"} {c.text}</li>
          ))}
        </ul>
        <div className="space-y-2 rounded-2xl bg-grape/10 p-3">
          <p className="font-semibold">❓ {quiz.q}</p>
          <div className="grid gap-2">
            {quiz.choices.map((c) => (
              <button key={c} type="button" disabled={!!picked} onClick={() => choose(c)} className={`rounded-xl px-3 py-2 text-left font-semibold ${!picked ? "bg-paper hover:bg-sun/30" : c === quiz.answer ? "bg-leaf text-white" : c === picked ? "bg-berry/20" : "bg-paper opacity-60"}`}>{c}</button>
            ))}
          </div>
        </div>
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> {explorers ? "Squashed-up waves (high frequency) = HIGH pitch. Tall waves (big amplitude) = LOUD." : "v = fλ — speed stays the same in air, so double the frequency and you halve the wavelength."}
        </p>
      </div>
    </div>
  );
}
