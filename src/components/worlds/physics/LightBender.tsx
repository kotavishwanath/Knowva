"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useReportState } from "@/components/play/WorldShell";
import { useSpeak } from "@/components/play/useSpeak";
import { Feedback, GoalChip, LabGrid, Options, Panel, useGoal } from "@/components/play/kit";

const RAINBOW = [
  { name: "Red", c: "#ef4444" },
  { name: "Orange", c: "#f97316" },
  { name: "Yellow", c: "#facc15" },
  { name: "Green", c: "#22c55e" },
  { name: "Blue", c: "#3b82f6" },
  { name: "Indigo", c: "#4f46e5" },
  { name: "Violet", c: "#a855f7" },
] as const;
const SCRAMBLE = [[4, 0, 6, 2, 5, 1, 3], [2, 6, 1, 4, 0, 3, 5], [5, 3, 0, 6, 1, 4, 2]];
const deg = (r: number) => (r * 180) / Math.PI;
const rad = (d: number) => (d * Math.PI) / 180;

const QUIZ = [
  { q: "Which colour bends the MOST in a prism?", options: ["Violet", "Red", "Green"], answer: 0, why: "Violet light slows down the most in glass, so it bends the most." },
  { q: "Light going from air into glass…", options: ["Slows down and bends towards the normal", "Speeds up and goes straight"], answer: 0, why: "Glass is optically denser, so light slows and bends towards the normal." },
  { q: "To see a rainbow you need…", options: ["Sun behind you and raindrops in front", "A dark cloudy night"], answer: 0, why: "Each raindrop is a tiny prism splitting sunlight." },
];

/** Sprouts: make a rainbow and put its colours in order. Explorers → Masters: refraction, Snell's law and total internal reflection. */
export function LightBender({ lens }: { lens: AgeTier }) {
  const sprouts = lens === "sprouts";
  const masters = lens === "masters";
  const [on, setOn] = useState(false);
  const [order, setOrder] = useState<number[]>([]);
  const [round, setRound] = useState(0);
  const [angle, setAngle] = useState(40);
  const [glass, setGlass] = useState(true);
  const [inside, setInside] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const goal = useGoal("refraction-spectrum", sprouts ? 2 : 3);
  const report = useReportState();
  const speak = useSpeak();

  const n = glass ? 1.5 : 1.33;
  const s = inside ? n * Math.sin(rad(angle)) : Math.sin(rad(angle)) / n;
  const tir = s > 1;
  const r = tir ? angle : deg(Math.asin(s));
  const critical = deg(Math.asin(1 / n));

  const quiz = (() => {
    if (lens === "explorers") return QUIZ[round % QUIZ.length];
    const i = [30, 45, 60][round % 3];
    if (masters && round % 2 === 1) {
      const a = Math.round(critical);
      return { q: `What is the critical angle for ${glass ? "glass (n = 1.5)" : "water (n = 1.33)"}?`, options: [`${a}°`, `${a + 15}°`, "90°"], answer: 0, why: `sin c = 1 ÷ n → c = ${critical.toFixed(1)}°. Beyond it, light can't escape: total internal reflection.` };
    }
    const right = deg(Math.asin(Math.sin(rad(i)) / 1.5));
    return { q: `Light hits glass (n = 1.5) at ${i}°. What is the angle inside?`, options: [`${right.toFixed(0)}°`, `${i}°`, `${Math.min(89, i + 12)}°`], answer: 0, why: `sin r = sin ${i}° ÷ 1.5 → r = ${right.toFixed(1)}°. It bends towards the normal.` };
  })();
  const shift = round % quiz.options.length;
  const options = [...quiz.options.slice(shift), ...quiz.options.slice(0, shift)];
  const answer = options.indexOf(quiz.options[quiz.answer]);

  useEffect(() => {
    report(sprouts ? `Rainbow maker: torch ${on ? "on" : "off"}, ${order.length}/7 colours in order.` : `Light bender (${lens}): ${inside ? "glass→air" : "air→" + (glass ? "glass" : "water")} at ${angle}°, refracted ${tir ? "— total internal reflection" : `${r.toFixed(1)}°`}. Question: ${quiz.q}`);
  }, [sprouts, on, order.length, lens, inside, glass, angle, tir, r, quiz.q, report]);

  if (sprouts) {
    const scramble = SCRAMBLE[round % SCRAMBLE.length];
    const tap = (k: number) => {
      if (k !== order.length) {
        void speak(`Not yet! What comes after ${order.length ? RAINBOW[order.length - 1].name : "the start"}?`);
        return;
      }
      const next = [...order, k];
      setOrder(next);
      void speak(RAINBOW[k].name);
      if (next.length === 7) {
        goal.hit(true);
        void speak("You made a rainbow! Red, orange, yellow, green, blue, indigo, violet!");
      }
    };
    return (
      <div className="card space-y-5 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <p className="font-display text-xl font-semibold">🌈 Rainbow maker</p>
          <GoalChip score={goal.score} goal={goal.goal} />
        </div>
        <svg viewBox="0 0 320 170" className="h-auto w-full rounded-3xl bg-ink" role="img" aria-label={on ? "Torch light splitting into a rainbow through a prism" : "Torch switched off"}>
          <text x={22} y={100} fontSize={34}>🔦</text>
          {on && <line x1={62} y1={88} x2={150} y2={88} stroke="#fff" strokeWidth={6} />}
          <polygon points="150,40 200,130 100,130" fill="#bfe3ff55" stroke="#bfe3ff" strokeWidth={2} />
          {on &&
            RAINBOW.map((c, i) => (
              <line key={c.name} x1={172} y1={92} x2={312} y2={60 + i * 14} stroke={c.c} strokeWidth={order.includes(i) ? 7 : 3} opacity={order.includes(i) ? 1 : 0.35} />
            ))}
        </svg>
        {!on ? (
          <button type="button" onClick={() => { setOn(true); void speak("Wow! The white light splits into a rainbow! Tap the colours in order, starting with red."); }} className="btn btn-sun w-full text-2xl">🔦 Switch on the torch</button>
        ) : (
          <>
            <p className="text-center font-display text-xl">Tap the colours in rainbow order: {order.length < 7 ? `${order.length}/7` : "🎉 done!"}</p>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
              {scramble.map((k) => (
                <button key={k} type="button" onClick={() => tap(k)} disabled={order.includes(k)} className="aspect-square rounded-2xl text-xs font-bold text-white shadow-[inset_0_-4px_0_rgb(0_0_0/0.2)] transition disabled:opacity-30" style={{ background: RAINBOW[k].c }} aria-label={RAINBOW[k].name}>
                  {RAINBOW[k].name}
                </button>
              ))}
            </div>
            {order.length === 7 && (
              <button type="button" onClick={() => { setOrder([]); setRound((x) => x + 1); }} className="btn btn-primary w-full">🌈 Again!</button>
            )}
          </>
        )}
        <p className="rounded-2xl bg-grape/10 p-3 text-sm">🧠 Remember the rainbow: <strong>R</strong>ichard <strong>O</strong>f <strong>Y</strong>ork <strong>G</strong>ave <strong>B</strong>attle <strong>I</strong>n <strong>V</strong>ain.</p>
      </div>
    );
  }

  const L = 110;
  const X = 160;
  const Y = 120;
  return (
    <LabGrid>
      <Panel title="🔦 Light bender" right={<GoalChip score={goal.score} goal={goal.goal} />}>
        <svg viewBox="0 0 320 240" className="h-auto w-full rounded-2xl" role="img" aria-label={`Ray at ${angle} degrees, ${tir ? "totally internally reflected" : `refracted to ${r.toFixed(0)} degrees`}`}>
          <rect x={0} y={0} width={320} height={120} fill={inside ? "#bfe3ff" : "#f6f3ff"} />
          <rect x={0} y={120} width={320} height={120} fill={inside ? "#f6f3ff" : glass ? "#bfe3ff" : "#93c5fd88"} />
          <text x={8} y={18} fontSize={12} fontWeight={700} fill="#4b4370">{inside ? (glass ? "glass" : "water") : "air"}</text>
          <text x={8} y={234} fontSize={12} fontWeight={700} fill="#4b4370">{inside ? "air" : glass ? "glass" : "water"}</text>
          <line x1={X} y1={10} x2={X} y2={230} stroke="#4b4370" strokeDasharray="5 5" />
          <line x1={X - L * Math.sin(rad(angle))} y1={Y - L * Math.cos(rad(angle))} x2={X} y2={Y} stroke="#ef4444" strokeWidth={4} />
          {tir ? (
            <line x1={X} y1={Y} x2={X + L * Math.sin(rad(angle))} y2={Y - L * Math.cos(rad(angle))} stroke="#ef4444" strokeWidth={4} />
          ) : (
            <line x1={X} y1={Y} x2={X + L * Math.sin(rad(r))} y2={Y + L * Math.cos(rad(r))} stroke="#ef4444" strokeWidth={4} />
          )}
          <text x={X - 52} y={70} fontSize={13} fontWeight={700}>{angle}°</text>
          <text x={X + 14} y={tir ? 70 : 190} fontSize={13} fontWeight={700}>{tir ? "TIR!" : `${r.toFixed(0)}°`}</text>
        </svg>
        <label className="block">
          <span className="label">Angle of incidence: {angle}°</span>
          <input type="range" min={0} max={80} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full" />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setGlass((g) => !g)} className="btn btn-ghost py-2 text-base">{glass ? "🪟 Glass (n = 1.5)" : "💧 Water (n = 1.33)"}</button>
          {masters && <button type="button" onClick={() => setInside((v) => !v)} aria-pressed={inside} className="btn btn-ghost py-2 text-base">{inside ? "⬆️ Leaving the glass" : "⬇️ Entering the glass"}</button>}
        </div>
        {masters && <p className="font-mono text-sm">n₁ sin θ₁ = n₂ sin θ₂ · critical angle = {critical.toFixed(1)}°</p>}
      </Panel>
      <Panel title="🌈 Spectrum & questions">
        <svg viewBox="0 0 320 110" className="h-auto w-full rounded-2xl bg-ink" role="img" aria-label="A prism splitting white light into a spectrum">
          <line x1={10} y1={62} x2={120} y2={62} stroke="#fff" strokeWidth={5} />
          <polygon points="130,15 175,95 85,95" fill="#bfe3ff44" stroke="#bfe3ff" strokeWidth={2} />
          {RAINBOW.map((c, i) => <line key={c.name} x1={148} y1={66} x2={312} y2={38 + i * 9} stroke={c.c} strokeWidth={4} />)}
        </svg>
        <p className="font-display text-lg font-semibold">{quiz.q}</p>
        <Options options={options} answer={answer} picked={picked} onPick={(i) => { setPicked(i); goal.hit(i === answer); }} cols="grid-cols-1" />
        {picked !== null && (
          <Feedback ok={picked === answer}>
            {picked === answer ? "✅ " : "💡 "}
            {quiz.why}
            <button type="button" onClick={() => { setRound((x) => x + 1); setPicked(null); }} className="btn btn-sun mt-3 w-full">Next question →</button>
          </Feedback>
        )}
      </Panel>
    </LabGrid>
  );
}
