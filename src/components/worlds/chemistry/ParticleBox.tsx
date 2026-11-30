"use client";

import { useEffect, useRef, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

const W = 480;
const H = 300;
const N = 36;
const R = 8;

const SUBSTANCES = {
  water: { name: "Water", mp: 0, bp: 100, color: "#3a8dff" },
  ethanol: { name: "Ethanol", mp: -114, bp: 78, color: "#8b5cf6" },
  oxygen: { name: "Oxygen", mp: -218, bp: -183, color: "#ff4f81" },
  wax: { name: "Candle wax", mp: 60, bp: 370, color: "#ff8a3d" },
  iron: { name: "Iron", mp: 1538, bp: 2862, color: "#6b7280" },
} as const;
type SubId = keyof typeof SUBSTANCES;
type Phase = "solid" | "liquid" | "gas";

const phaseAt = (s: SubId, t: number): Phase => (t < SUBSTANCES[s].mp ? "solid" : t < SUBSTANCES[s].bp ? "liquid" : "gas");
const rangeOf = (s: SubId) => ({ min: Math.max(-273, SUBSTANCES[s].mp - 80), max: SUBSTANCES[s].bp + 80 });
const PHASE_INFO: Record<Phase, { emoji: string; text: string }> = {
  solid: { emoji: "🧊", text: "SOLID — particles packed in rows, just vibrating on the spot." },
  liquid: { emoji: "💧", text: "LIQUID — particles still touching, but sliding past each other." },
  gas: { emoji: "💨", text: "GAS — particles far apart, zooming in every direction." },
};
const TRANSITIONS: Record<string, string> = { "solid>liquid": "melt", "liquid>gas": "boil", "gas>liquid": "condense", "liquid>solid": "freeze" };
const EXPLORER_GOALS = ["melt", "boil", "condense", "freeze"] as const;
const QUIZ_SUBS: SubId[] = ["oxygen", "iron", "ethanol", "wax", "water"];

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hx: number;
  hy: number;
}

function initParticles(): P[] {
  const cols = 6;
  const gap = R * 2 + 2;
  const ox = W / 2 - ((cols - 1) * gap) / 2;
  const oy = H - R - 4 - (cols - 1) * gap;
  return Array.from({ length: N }, (_, i) => {
    const hx = ox + (i % cols) * gap;
    const hy = oy + Math.floor(i / cols) * gap;
    return { x: hx, y: hy, vx: Math.random() - 0.5, vy: Math.random() - 0.5, hx, hy };
  });
}

/** Moves every particle one frame. Returns how many wall hits happened (for the pressure gauge). */
function step(ps: P[], phase: Phase, energy: number, right: number): number {
  if (phase === "solid") {
    const amp = 0.5 + energy * 2.5;
    for (const p of ps) {
      p.x = p.hx + (Math.random() - 0.5) * amp * 2;
      p.y = p.hy + (Math.random() - 0.5) * amp * 2;
      p.vx = 0;
      p.vy = 0;
    }
    return 0;
  }
  let hits = 0;
  const liquid = phase === "liquid";
  const speed = liquid ? 0.8 + energy * 1.6 : 2 + energy * 4;
  const top = liquid ? H * 0.45 : R;
  for (const p of ps) {
    p.vx += (Math.random() - 0.5) * (liquid ? 0.6 : 0.2);
    p.vy += (Math.random() - 0.5) * (liquid ? 0.6 : 0.2) + (liquid ? 0.08 : 0);
    const v = Math.hypot(p.vx, p.vy) || 1;
    const k = 0.9 + 0.1 * (speed / v);
    p.vx *= k;
    p.vy *= k;
    p.x += p.vx;
    p.y += p.vy;
    if (p.x < R) { p.x = R; p.vx = Math.abs(p.vx); hits++; }
    if (p.x > right - R) { p.x = right - R; p.vx = -Math.abs(p.vx); hits++; }
    if (p.y < top) { p.y = top; p.vy = Math.abs(p.vy); hits++; }
    if (p.y > H - R) { p.y = H - R; p.vy = -Math.abs(p.vy); hits++; }
  }
  if (liquid) {
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        const a = ps[i];
        const b = ps[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy);
        if (d > 0 && d < R * 2) {
          const push = (R * 2 - d) / 2;
          a.x -= (dx / d) * push;
          a.y -= (dy / d) * push;
          b.x += (dx / d) * push;
          b.y += (dy / d) * push;
        }
      }
    }
  }
  return hits;
}

/** Explorers → Masters: the particle model of solids, liquids and gases. Masters squash and heat a gas to see pressure change. */
export function ParticleBox({ lens }: { lens: AgeTier }) {
  const explorers = lens === "explorers";
  const masters = lens === "masters";
  const [sub, setSub] = useState<SubId>("water");
  const [temp, setTemp] = useState(explorers ? -20 : 20);
  const [syringe, setSyringe] = useState(false);
  const [width, setWidth] = useState(W);
  const [squeezed, setSqueezed] = useState(false);
  const [pressure, setPressure] = useState(0);
  const [goals, setGoals] = useState<Set<string>>(new Set());
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizPick, setQuizPick] = useState<string | null>(null);
  const [quizRight, setQuizRight] = useState(0);
  const [gasAnswers, setGasAnswers] = useState<Record<string, string>>({});
  const { celebrate } = useMastery();
  const report = useReportState();
  const canvas = useRef<HTMLCanvasElement>(null);
  const particles = useRef<P[] | null>(null);
  const params = useRef({ phase: "liquid" as Phase, energy: 0.5, right: W, color: "#3a8dff" });
  const hits = useRef(0);

  const effectiveSub: SubId = syringe ? "oxygen" : sub;
  const effectiveTemp = temp;
  const phase = syringe ? "gas" : phaseAt(effectiveSub, effectiveTemp);
  const { min, max } = syringe ? { min: -150, max: 300 } : rangeOf(effectiveSub);
  const s = SUBSTANCES[effectiveSub];
  const energy =
    phase === "solid" ? (effectiveTemp - min) / Math.max(1, s.mp - min) : phase === "liquid" ? (effectiveTemp - s.mp) / Math.max(1, s.bp - s.mp) : (effectiveTemp - (syringe ? -150 : s.bp)) / Math.max(1, max - (syringe ? -150 : s.bp));

  useEffect(() => {
    params.current = { phase, energy: Math.max(0, Math.min(1, energy)), right: syringe ? width : W, color: s.color };
  }, [phase, energy, syringe, width, s.color]);

  useEffect(() => {
    particles.current ??= initParticles();
    let raf = 0;
    const draw = () => {
      const ctx = canvas.current?.getContext("2d");
      const ps = particles.current;
      if (ctx && ps) {
        const { phase: ph, energy: e, right, color } = params.current;
        hits.current += step(ps, ph, e, right);
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = "#fff8ec";
        ctx.fillRect(0, 0, right, H);
        if (right < W) {
          ctx.fillStyle = "#1f164022";
          ctx.fillRect(right, 0, W - right, H);
          ctx.fillStyle = "#1f1640";
          ctx.fillRect(right - 3, 0, 6, H);
        }
        ctx.fillStyle = color;
        for (const p of ps) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, R, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const id = window.setInterval(() => {
      const right = params.current.right;
      setPressure(Math.round((hits.current / (2 * (right + H))) * 1000));
      hits.current = 0;
    }, 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  const quizSub = QUIZ_SUBS[quizIndex % QUIZ_SUBS.length];
  const quizAnswer = phaseAt(quizSub, 20);

  useEffect(() => {
    report(
      `Particle box (${lens}): ${SUBSTANCES[effectiveSub].name} at ${effectiveTemp} °C is a ${phase}. ${syringe ? `Gas syringe width ${Math.round((width / W) * 100)}%, pressure gauge ${pressure}.` : ""} Goals done: ${[...goals].join(", ") || "none"}.`,
    );
  }, [lens, effectiveSub, effectiveTemp, phase, syringe, width, pressure, goals, report]);

  function changeTemp(t: number) {
    const before = phaseAt(sub, temp);
    const after = phaseAt(sub, t);
    setTemp(t);
    if (syringe || before === after) return;
    const goal = TRANSITIONS[`${before}>${after}`];
    if (goal && !goals.has(goal)) {
      const next = new Set(goals).add(goal);
      setGoals(next);
      buzz([20, 30, 60]);
      if (explorers && EXPLORER_GOALS.every((g) => next.has(g))) celebrate("particle-model");
    }
  }

  function chooseSub(id: SubId) {
    setSub(id);
    setTemp(20);
  }

  function answerQuiz(p: Phase) {
    if (quizPick) return;
    setQuizPick(p);
    if (p === quizAnswer) {
      buzz([20, 30, 60]);
      const n = quizRight + 1;
      setQuizRight(n);
      if (lens === "builders" && n >= 3) celebrate("particle-model");
    } else buzz(80);
  }

  function gasDone(answers: Record<string, string>, didSqueeze: boolean) {
    if (didSqueeze && answers.squash === "Roughly doubles" && answers.heat === "Goes up") celebrate("particle-model");
  }

  function answerGas(id: string, choice: string, correct: string) {
    if (gasAnswers[id]) return;
    const next = { ...gasAnswers, [id]: choice };
    setGasAnswers(next);
    if (choice === correct) buzz([20, 30, 60]);
    else buzz(80);
    gasDone(next, squeezed);
  }

  function squeeze(w: number) {
    setWidth(w);
    if (w <= W * 0.55 && !squeezed) {
      setSqueezed(true);
      gasDone(gasAnswers, true);
    }
  }

  const gasQuestions = [
    { id: "squash", q: "Squash the gas into HALF the space. The pressure…", correct: "Roughly doubles", choices: ["Roughly doubles", "Halves", "Stays the same"] },
    { id: "heat", q: "Heat the gas but keep the space the same. The pressure…", correct: "Goes up", choices: ["Goes up", "Goes down", "Stays the same"] },
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-4 p-4">
        <canvas ref={canvas} width={W} height={H} className="h-auto w-full rounded-3xl border-2 border-ink/10" aria-label={`Particles of ${SUBSTANCES[effectiveSub].name} as a ${phase}`} role="img" />
        <div className="flex flex-wrap items-center gap-2">
          <span className="chip bg-cream text-base">{PHASE_INFO[phase].emoji} {SUBSTANCES[effectiveSub].name} at {effectiveTemp} °C</span>
          {syringe && <span className="chip bg-grape/15 font-mono">Pressure gauge: {pressure}</span>}
        </div>
        <label className="block">
          <span className="label">🌡️ Temperature: {effectiveTemp} °C</span>
          <input type="range" min={min} max={max} value={Math.max(min, Math.min(max, effectiveTemp))} onChange={(e) => changeTemp(Number(e.target.value))} className="w-full" />
        </label>
        {syringe && (
          <label className="block">
            <span className="label">🧪 Squash the syringe: {Math.round((width / W) * 100)}% of the space</span>
            <input type="range" min={W * 0.4} max={W} value={width} onChange={(e) => squeeze(Number(e.target.value))} className="w-full" />
          </label>
        )}
        {!explorers && !syringe && (
          <div className="flex flex-wrap gap-2">
            {(Object.keys(SUBSTANCES) as SubId[]).map((id) => (
              <button key={id} type="button" onClick={() => chooseSub(id)} aria-pressed={sub === id} className={`rounded-full px-3 py-1 text-sm font-bold ${sub === id ? "bg-ink text-white" : "bg-cream"}`}>
                {SUBSTANCES[id].name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="card space-y-4 p-5">
        <p className="rounded-2xl bg-cream p-3 font-semibold">{PHASE_INFO[phase].text}</p>
        {!syringe && (
          <p className="text-sm text-ink-soft">
            {SUBSTANCES[effectiveSub].name} melts at {SUBSTANCES[effectiveSub].mp} °C and boils at {SUBSTANCES[effectiveSub].bp} °C.
          </p>
        )}

        {explorers && (
          <div className="space-y-1">
            <p className="label">Challenges</p>
            {EXPLORER_GOALS.map((g) => (
              <p key={g} className={goals.has(g) ? "font-semibold text-leaf-ink" : "text-ink-soft"}>
                {goals.has(g) ? "✅" : "⬜"} {g === "melt" ? "Melt the ice" : g === "boil" ? "Boil the water" : g === "condense" ? "Cool the steam back into water (condense)" : "Freeze it again"}
              </p>
            ))}
          </div>
        )}

        {lens === "builders" && (
          <div className="space-y-2 rounded-2xl bg-grape/10 p-3">
            <p className="font-semibold">❓ At room temperature (20 °C), {SUBSTANCES[quizSub].name.toLowerCase()} is a…</p>
            <div className="grid grid-cols-3 gap-2">
              {(["solid", "liquid", "gas"] as const).map((p) => (
                <button key={p} type="button" disabled={!!quizPick} onClick={() => answerQuiz(p)} className={`rounded-xl py-2 font-semibold capitalize ${!quizPick ? "bg-paper hover:bg-sun/30" : p === quizAnswer ? "bg-leaf text-white" : p === quizPick ? "bg-berry/20" : "bg-paper opacity-60"}`}>{p}</button>
              ))}
            </div>
            {quizPick && (
              <p className="text-sm">
                It melts at {SUBSTANCES[quizSub].mp} °C and boils at {SUBSTANCES[quizSub].bp} °C, so at 20 °C it&apos;s a <strong>{quizAnswer}</strong>.{" "}
                <button type="button" onClick={() => { setQuizIndex((i) => i + 1); setQuizPick(null); }} className="font-bold underline">Next →</button>
              </p>
            )}
            <p className="text-xs text-ink-soft">Correct: {quizRight}/3 · Tip: pick the substance and slide to 20 °C to check.</p>
          </div>
        )}

        {masters && (
          <div className="space-y-3">
            <button type="button" onClick={() => { setSyringe((v) => !v); setTemp(20); setWidth(W); }} className={`btn w-full ${syringe ? "btn-primary" : "btn-sun"}`}>
              {syringe ? "⬅️ Back to changing state" : "🧪 Gas syringe: explore pressure"}
            </button>
            {syringe &&
              gasQuestions.map((g) => (
                <div key={g.id} className="space-y-2 rounded-2xl bg-grape/10 p-3">
                  <p className="font-semibold">{g.q}</p>
                  <div className="grid gap-1">
                    {g.choices.map((c) => (
                      <button key={c} type="button" disabled={!!gasAnswers[g.id]} onClick={() => answerGas(g.id, c, g.correct)} className={`rounded-xl px-3 py-1.5 text-left text-sm font-semibold ${!gasAnswers[g.id] ? "bg-paper hover:bg-sun/30" : c === g.correct ? "bg-leaf text-white" : c === gasAnswers[g.id] ? "bg-berry/20" : "bg-paper opacity-60"}`}>{c}</button>
                    ))}
                  </div>
                </div>
              ))}
            {syringe && !squeezed && <p className="text-sm text-ink-soft">Squash the syringe to about half and watch the gauge.</p>}
          </div>
        )}
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> {masters && syringe ? "Pressure comes from particles hitting the walls. Less space or faster particles (hotter) → more hits each second → more pressure." : "Heating gives particles more energy: vibrate → slide → fly. Cooling does the reverse."}
        </p>
      </div>
    </div>
  );
}
