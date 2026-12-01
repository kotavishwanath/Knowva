"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { mnemonicWords, type Trick } from "@/lib/tricks";
import { demoFor, voicePace } from "@/lib/trick-demos";
import { DemoStage } from "./DemoStage";
import { TrickVisualView } from "./TrickVisual";
import { useSpeak } from "./useSpeak";

type Scene = { kind: "title" } | { kind: "question" } | { kind: "step"; i: number } | { kind: "rule" } | { kind: "demo" };

const plain = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{20E3}]/gu, "").trim();

/** Make maths symbols read naturally by text-to-speech. */
function speakable(s: string) {
  return plain(s)
    .replace(/×/g, " times ")
    .replace(/÷/g, " divided by ")
    .replace(/[−–]/g, " minus ")
    .replace(/=/g, " equals ")
    .replace(/→/g, ", then ")
    .replace(/²/g, " squared")
    .replace(/√/g, " square root of ")
    .replace(/%/g, " percent")
    .replace(/\s+/g, " ")
    .trim();
}

const countWords = (s: string) => s.split(/\s+/).filter(Boolean).length;

function scenesFor(trick: Trick, withDemo: boolean): Scene[] {
  return [
    { kind: "title" },
    { kind: "question" },
    ...trick.example.steps.map((_, i) => ({ kind: "step" as const, i })),
    { kind: "rule" },
    ...(withDemo ? [{ kind: "demo" as const }] : []),
  ];
}

function narration(trick: Trick, s: Scene): string {
  if (s.kind === "title") return `${trick.title}!`;
  if (s.kind === "question") return `Watch this. ${trick.example.q}`;
  if (s.kind === "step") return trick.example.steps[s.i];
  if (s.kind === "demo") return ""; // the demo speaks its own captions
  return `Remember: ${trick.rule}`;
}

function duration(trick: Trick, s: Scene, voice: boolean): number {
  const m = s.kind === "rule" ? mnemonicWords(trick.rule) : null;
  const base =
    s.kind === "title" ? 1800 : s.kind === "question" ? 2400 : s.kind === "step" ? 2800 : Math.max(4000, m ? m.length * 350 + 3600 : countWords(trick.rule) * 260 + 2400);
  return voice ? Math.max(base, countWords(speakable(narration(trick, s))) * 430 + 900) : base;
}

/** Colour the numbers so the eye follows the maths. */
function highlight(text: string): ReactNode[] {
  return text.split(/(\d+(?:[.,]\d+)*)/).map((part, i) => (i % 2 === 1 ? <span key={i} className="text-sun">{part}</span> : part));
}

function TitleScene({ trick }: { trick: Trick }) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
      <span className="animate-float">
        <span className="kv-word inline-block text-7xl">{trick.emoji}</span>
      </span>
      <p className="kv-up font-display text-2xl font-bold" style={{ animationDelay: "0.35s" }}>{trick.title}</p>
      <p className="kv-up text-[11px] font-bold uppercase tracking-[0.25em] text-white/60" style={{ animationDelay: "0.7s" }}>🎬 Trick video</p>
    </div>
  );
}

function QuestionScene({ trick }: { trick: Trick }) {
  const q = trick.example.q;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-5 text-center">
      <p className="kv-up text-xs font-bold uppercase tracking-widest text-white/70">👀 Watch this…</p>
      <p className={`kv-word font-display font-bold ${q.length <= 12 ? "text-5xl" : q.length <= 30 ? "text-3xl" : "text-2xl"}`} style={{ animationDelay: "0.2s" }}>
        {highlight(q)}
      </p>
      {trick.example.visual && (
        <div className="kv-up origin-top scale-90" style={{ animationDelay: "0.6s" }}>
          <TrickVisualView v={trick.example.visual} />
        </div>
      )}
    </div>
  );
}

function StepScene({ trick, i }: { trick: Trick; i: number }) {
  const steps = trick.example.steps;
  const last = i === steps.length - 1;
  return (
    <div className="flex h-full flex-col justify-center gap-2 p-5">
      <p className="text-xs font-bold text-white/60">{trick.example.q}</p>
      {steps.slice(0, i).map((s, k) => (
        <p key={k} className="flex items-center gap-2 text-sm text-white/55">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/15 text-[10px]">✓</span>
          {s}
        </p>
      ))}
      <div className="kv-up flex items-start gap-3 rounded-2xl bg-white/10 p-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sun font-display font-bold text-ink">{i + 1}</span>
        <p className={`font-display font-bold leading-snug ${steps[i].length <= 28 ? "text-2xl" : "text-xl"}`}>{highlight(steps[i])}</p>
      </div>
      {last && trick.example.visual && (
        <div className="kv-up mt-1 origin-top scale-90" style={{ animationDelay: "0.5s" }}>
          <TrickVisualView v={trick.example.visual} />
        </div>
      )}
      {last && <p className="kv-word self-center text-3xl" style={{ animationDelay: "0.4s" }}>✨</p>}
    </div>
  );
}

function RuleScene({ trick, sprouts }: { trick: Trick; sprouts: boolean }) {
  const m = mnemonicWords(trick.rule);
  if (m) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-4 text-center">
        <p className="kv-up text-xs font-bold uppercase tracking-widest text-white/70">📌 Remember</p>
        <div className="flex flex-wrap justify-center gap-x-2.5 gap-y-3">
          {m.map((w, i) => (
            <span key={i} className="kv-word flex flex-col items-center" style={{ animationDelay: `${0.3 + i * 0.35}s` }}>
              <span className={`font-display font-bold leading-none text-sun ${m.length > 10 ? "text-2xl" : "text-4xl"}`}>{w.match(/[A-Z]/)?.[0] ?? w[0]}</span>
              <span className={`font-semibold text-white/90 ${m.length > 10 ? "text-[10px]" : "text-xs"}`}>{w}</span>
            </span>
          ))}
        </div>
        <p className="kv-up text-sm leading-snug text-white/80" style={{ animationDelay: `${0.6 + m.length * 0.35}s` }}>{trick.rule}</p>
      </div>
    );
  }
  const words = trick.rule.split(/\s+/);
  const size = sprouts || trick.rule.length < 60 ? "text-2xl" : trick.rule.length < 110 ? "text-xl" : "text-lg";
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-5 text-center">
      <p className="kv-up text-xs font-bold uppercase tracking-widest text-white/70">📌 Remember</p>
      <p className={`font-display font-bold leading-snug ${size}`}>
        {words.map((w, i) => (
          <span key={i} className={`kv-word mr-[0.28em] inline-block ${/[A-Z]{2,}/.test(w) ? "text-sun" : /\d/.test(w) ? "text-[#7dd3fc]" : ""}`} style={{ animationDelay: `${0.25 + i * 0.22}s` }}>
            {w}
          </span>
        ))}
      </p>
    </div>
  );
}

/** A short auto-playing “video” built from the trick: title → example → each step → the rule → a real-life demo. */
export function TrickVideo({ trick, sprouts }: { trick: Trick; sprouts: boolean }) {
  const demo = useMemo(() => demoFor(trick.id), [trick.id]);
  const scenes = useMemo(() => scenesFor(trick, demo !== null), [trick, demo]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(false);
  const [voice, setVoice] = useState(sprouts);
  const [run, setRun] = useState(0);
  const speak = useSpeak();
  const scene = scenes[index];
  const pace = demo && voice ? voicePace(demo) : 1;
  const dur = scene.kind === "demo" && demo ? Math.round(demo.dur * pace * 1000) + 900 : duration(trick, scene, voice);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(() => {
      if (index >= scenes.length - 1) {
        setPlaying(false);
        setEnded(true);
      } else setIndex(index + 1);
    }, dur);
    return () => window.clearTimeout(id);
  }, [playing, index, dur, scenes.length, run]);

  useEffect(() => {
    const text = narration(trick, scene);
    if (playing && voice && text) void speak(speakable(text));
  }, [playing, voice, trick, scene, speak, run]);

  const onCaption = useCallback((text: string) => {
    if (voice) void speak(speakable(text));
  }, [voice, speak]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function go(i: number) {
    setIndex(i);
    setEnded(false);
    setPlaying(true);
    setRun((r) => r + 1);
  }

  function toggle() {
    if (ended) return go(0);
    if (!playing) setRun((r) => r + 1);
    else window.speechSynthesis?.cancel();
    setPlaying((p) => !p);
  }

  return (
    <figure className="overflow-hidden rounded-3xl bg-ink text-white shadow-[0_6px_0_0_rgb(31_22_64/0.25)]" aria-label={`Animated video: ${trick.title}`}>
      <div
        className="relative aspect-[4/3] overflow-hidden"
        style={{ backgroundImage: "radial-gradient(circle at 15% 10%, rgb(139 92 246 / 0.55), transparent 45%), radial-gradient(circle at 90% 95%, rgb(58 141 255 / 0.45), transparent 45%)" }}
      >
        <span className="pointer-events-none absolute -bottom-2 right-2 animate-float text-7xl opacity-15" aria-hidden>{trick.emoji}</span>
        <div key={`${index}-${run}`} className="absolute inset-0" aria-live="polite">
          {scene.kind === "title" && <TitleScene trick={trick} />}
          {scene.kind === "question" && <QuestionScene trick={trick} />}
          {scene.kind === "step" && <StepScene trick={trick} i={scene.i} />}
          {scene.kind === "rule" && <RuleScene trick={trick} sprouts={sprouts} />}
          {scene.kind === "demo" && demo && <DemoStage key={pace} demo={demo} playing={playing} pace={pace} onCaption={onCaption} />}
        </div>
        {ended && (
          <button type="button" onClick={() => go(0)} style={{ minHeight: 0 }} className="kv-up absolute bottom-3 right-3 rounded-full bg-sun px-4 py-2 font-display font-bold text-ink shadow-lg">
            ↺ Watch again
          </button>
        )}
      </div>
      <figcaption className="flex items-center gap-2 bg-black/30 px-3 py-2">
        <button type="button" onClick={toggle} style={{ minHeight: 0 }} className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-lg hover:bg-white/25" aria-label={playing ? "Pause video" : ended ? "Replay video" : "Play video"}>
          {playing ? "⏸" : ended ? "↺" : "▶"}
        </button>
        <div className="flex flex-1 gap-1" role="group" aria-label="Video scenes">
          {scenes.map((s, i) => (
            <button key={i} type="button" onClick={() => go(i)} style={{ minHeight: 0 }} className="group flex h-7 flex-1 items-center" aria-label={`Jump to scene ${i + 1}`}>
              <span className="block h-2 w-full overflow-hidden rounded-full bg-white/20 transition group-hover:bg-white/30">
                {i < index || (i === index && ended) ? (
                  <span className="block h-full w-full bg-sun" />
                ) : i === index ? (
                  <span
                    key={`${run}-${dur}`}
                    className="block h-full bg-sun"
                    style={{ animation: `kv-progress ${dur}ms linear forwards`, animationPlayState: playing ? "running" : "paused" }}
                  />
                ) : null}
              </span>
            </button>
          ))}
        </div>
        <button type="button" onClick={() => setVoice((v) => !v)} aria-pressed={voice} style={{ minHeight: 0 }} className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-lg hover:bg-white/25" aria-label={voice ? "Turn voice off" : "Turn voice on"}>
          {voice ? "🔊" : "🔇"}
        </button>
      </figcaption>
    </figure>
  );
}
