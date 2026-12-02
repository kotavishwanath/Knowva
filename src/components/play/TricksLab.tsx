"use client";

import { useEffect, useRef, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { checkAnswer, randomQuestion, tricksFor, type Trick, type TrickQuestion } from "@/lib/tricks";
import { useMastery } from "@/components/play/MasteryProvider";
import { useProgress } from "@/components/play/ProgressProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";
import { TrickVisualView } from "@/components/play/TrickVisual";
import { TrickVideo } from "@/components/play/TrickVideo";
import { centerInRow } from "@/lib/scroll";

const TO_MASTER = 5;
const SPRINT_SECONDS = 60;

/** Strip emoji so text-to-speech reads “Floats”, not “up arrow floats”. */
const plain = (s: string | number) => String(s).replace(/[\p{Extended_Pictographic}\u{FE0F}\u{20E3}]/gu, "").trim();

/** Draws a question that wasn't asked in the last few turns (falls back to a repeat if the trick has very few). */
function freshQuestion<T extends { prompt: string }>(draw: () => T, recent: string[]): T {
  let q = draw();
  for (let i = 0; i < 15 && recent.includes(q.prompt); i++) q = draw();
  recent.push(q.prompt);
  if (recent.length > 4) recent.shift();
  return q;
}

function promptSize(prompt: string, short: string, medium: string) {
  return prompt.length <= 12 ? short : prompt.length <= 28 ? medium : "text-xl";
}

function choiceLayout(choices: string[], sprouts: boolean) {
  const longest = Math.max(...choices.map((c) => c.length));
  const cols = choices.length === 2 ? "grid-cols-2" : choices.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4";
  if (longest > 14) return { grid: "grid-cols-1 sm:grid-cols-2", text: "px-3 text-base" };
  if (longest > 4) return { grid: choices.length === 4 ? "grid-cols-2" : cols, text: sprouts ? "text-2xl" : "text-lg" };
  return { grid: cols, text: sprouts ? "text-4xl" : "text-xl" };
}

/** Memorable shortcuts for any world — each with the “why”, a worked example, practice and a 60-second sprint. */
export function TricksLab({ lens, tricks: all, conceptId, title }: { lens: AgeTier; tricks: readonly Trick[]; conceptId: string; title: string }) {
  const tricks = tricksFor(all, lens);
  const [selectedId, setSelectedId] = useState(tricks[0]?.id);
  // Practice counts live in the client progress store now — they used to
  // be plain useState, so leaving a trick (or the world) reset them to 0.
  const progress = useProgress();
  const stats = progress.state.tricks;
  const [sprint, setSprint] = useState(false);
  const { celebrate, notify } = useMastery();
  const report = useReportState();
  const sprouts = lens === "sprouts";
  const trick = tricks.find((t) => t.id === selectedId) ?? tricks[0];
  const masteredCount = tricks.filter((t) => (stats[t.id] ?? 0) >= TO_MASTER).length;

  useEffect(() => {
    report(
      `${title} (${lens}). ${sprint ? "Doing a 60-second sprint." : `Studying the "${trick?.title}" trick: ${trick?.rule}`} Tricks mastered: ${masteredCount}/${tricks.length}.`,
    );
  }, [title, lens, sprint, trick, masteredCount, tricks.length, report]);

  function recordCorrect(id: string) {
    const next = progress.recordTrick(id);
    if (next === TO_MASTER) {
      const t = tricks.find((x) => x.id === id);
      notify(`⭐ Trick mastered: ${t?.title}`, t?.rule);
      const count = tricks.filter((x) => (x.id === id ? next : (stats[x.id] ?? 0)) >= TO_MASTER).length;
      if (count >= Math.min(3, tricks.length)) celebrate(conceptId);
    }
  }

  if (!trick) return <p className="card p-6">No tricks for this lens yet.</p>;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
      <aside className="card space-y-3 p-3 sm:p-4 lg:self-start">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold sm:text-xl">🧠 {title}</h3>
          <span className="chip shrink-0 bg-sun/40 text-xs">⭐ {masteredCount}/{tricks.length}</span>
        </div>
        <ul className="kv-swipe -mx-3 flex snap-x gap-2 overflow-x-auto px-3 pb-1 sm:-mx-4 sm:px-4 lg:mx-0 lg:block lg:max-h-[36rem] lg:space-y-1.5 lg:overflow-y-auto lg:px-0 lg:pb-0 lg:pr-1">
          {tricks.map((t) => {
            const n = stats[t.id] ?? 0;
            return (
              <li key={t.id} className="shrink-0 snap-start">
                <button
                  type="button"
                  onClick={(e) => {
                    setSelectedId(t.id);
                    setSprint(false);
                    centerInRow(e.currentTarget);
                  }}
                  aria-pressed={!sprint && t.id === trick.id}
                  className={`flex w-40 items-center gap-2 rounded-2xl px-3 py-2 text-left transition lg:w-full lg:gap-3 ${!sprint && t.id === trick.id ? "bg-ink text-white" : "bg-cream hover:bg-sun/30"}`}
                >
                  <span className="text-2xl" aria-hidden>{t.emoji}</span>
                  <span className="flex-1 text-sm font-bold leading-tight">{t.title}</span>
                  <span className="text-xs" aria-label={`${Math.min(n, TO_MASTER)} of ${TO_MASTER}`}>{n >= TO_MASTER ? "⭐" : `${n}/${TO_MASTER}`}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {!sprouts && (
          <button type="button" onClick={() => setSprint(true)} className={`btn w-full ${sprint ? "bg-grape text-white" : "btn-sun"}`}>
            ⚡ 60-second sprint
          </button>
        )}
      </aside>

      {sprint ? (
        <Sprint tricks={tricks} onCorrect={recordCorrect} onDone={(score) => score >= 10 && celebrate(conceptId)} />
      ) : (
        <TrickCard key={`${lens}:${trick.id}`} trick={trick} sprouts={sprouts} onCorrect={() => recordCorrect(trick.id)} progress={stats[trick.id] ?? 0} />
      )}
    </div>
  );
}

function TrickCard({ trick, sprouts, onCorrect, progress }: { trick: Trick; sprouts: boolean; onCorrect: () => void; progress: number }) {
  const [step, setStep] = useState(0);
  const [showWhy, setShowWhy] = useState(false);
  const speak = useSpeak();

  return (
    <div className="space-y-5">
      <section className="card grid grid-cols-[minmax(0,1fr)] gap-5 p-4 sm:p-5 md:grid-cols-2">
        <div className="md:sticky md:top-20 md:col-start-2 md:row-start-1 md:self-start">
          <TrickVideo trick={trick} sprouts={sprouts} />
        </div>
        <div className="space-y-4 md:col-start-1 md:row-start-1">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-2xl font-bold">
            <span aria-hidden>{trick.emoji}</span> {trick.title}
          </h3>
          <button type="button" onClick={() => void speak(trick.rule)} className="rounded-full bg-cream px-3 py-1 text-xl" aria-label="Read the trick aloud">🔊</button>
        </div>
        <div className="rounded-2xl border-2 border-dashed border-grape/40 bg-grape/10 p-4">
          <p className="label">📌 Remember</p>
          <p className={`font-display font-semibold ${sprouts ? "text-2xl" : "text-xl"}`}>{trick.rule}</p>
        </div>

        <div className="space-y-2">
          <p className="label">Watch it work · {trick.example.q}</p>
          {trick.example.visual && <TrickVisualView v={trick.example.visual} />}
          <ol className="space-y-1.5">
            {trick.example.steps.slice(0, step + 1).map((s, i) => (
              <li key={s} className="flex animate-pop items-center gap-2 rounded-xl bg-cream px-3 py-2 font-semibold">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-ink text-xs text-white">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          {step < trick.example.steps.length - 1 ? (
            <button
              type="button"
              onClick={() => {
                const n = step + 1;
                setStep(n);
                if (sprouts) void speak(trick.example.steps[n]);
              }}
              className="btn btn-ghost py-1.5 text-sm"
            >
              Next step ▶
            </button>
          ) : (
            <button type="button" onClick={() => setStep(0)} className="text-sm font-semibold underline">↺ Replay</button>
          )}
        </div>

        {!sprouts && (
          <div>
            <button type="button" onClick={() => setShowWhy((w) => !w)} aria-expanded={showWhy} className="text-sm font-bold text-grape-ink underline">
              🤔 {showWhy ? "Hide" : "Why does this work?"}
            </button>
            {showWhy && <p className="mt-2 animate-pop rounded-2xl bg-sky/10 p-3 text-sm">{trick.why}</p>}
          </div>
        )}
        </div>
      </section>

      <Practice trick={trick} sprouts={sprouts} onCorrect={onCorrect} progress={progress} />
    </div>
  );
}

function Practice({ trick, sprouts, onCorrect, progress }: { trick: Trick; sprouts: boolean; onCorrect: () => void; progress: number }) {
  const [q, setQ] = useState<TrickQuestion | null>(null);
  const [input, setInput] = useState("");
  const [result, setResult] = useState<null | boolean>(null);
  const [hint, setHint] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [streak, setStreak] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const recent = useRef<string[]>([]);
  const speak = useSpeak();

  useEffect(() => {
    if (result !== null) nextRef.current?.focus();
  }, [result]);

  function next() {
    const nq = freshQuestion(trick.make, recent.current);
    setQ(nq);
    setInput("");
    setResult(null);
    setHint(false);
    setRevealed(false);
    if (sprouts) void speak(plain(nq.speak ?? nq.prompt));
    window.setTimeout(() => inputRef.current?.focus(), 30);
  }

  function reveal() {
    if (!q || result !== null) return;
    setRevealed(true);
    setResult(false);
    setStreak(0);
    if (!q.choices) setInput(String(q.answer));
    if (sprouts) void speak(`The answer is ${plain(q.answer)}.`);
  }

  function submit(value: string) {
    if (!q || result !== null) return;
    setInput(value);
    const ok = checkAnswer(q, value);
    setResult(ok);
    if (ok) {
      buzz([20, 30, 50]);
      setStreak((s) => s + 1);
      onCorrect();
      if (sprouts) void speak("Yes! Well done!");
    } else {
      buzz(80);
      setStreak(0);
      if (sprouts) void speak(`Good try! It's ${plain(q.answer)}.`);
    }
  }

  return (
    <section className="card space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-display text-xl font-semibold">✏️ Your turn</p>
        <div className="flex flex-wrap gap-2 whitespace-nowrap text-xs font-bold">
          <span className="chip bg-cream">🔥 Streak {streak}</span>
          <span className="chip bg-sun/40">{progress >= TO_MASTER ? "⭐ Mastered" : `${progress}/${TO_MASTER} to master`}</span>
        </div>
      </div>

      {!q ? (
        <button type="button" onClick={next} className="btn btn-sun w-full">▶️ Try the trick</button>
      ) : (
        <div className="space-y-3">
          {q.visual && <TrickVisualView v={q.visual} reveal={hint || result !== null} />}
          <div className="flex items-center justify-between gap-2">
            <p className={`font-display font-bold ${promptSize(q.prompt, sprouts ? "text-5xl" : "text-3xl", sprouts ? "text-3xl" : "text-2xl")}`}>{q.prompt}</p>
            {sprouts && (
              <button type="button" onClick={() => void speak(plain(q.speak ?? q.prompt))} className="text-3xl" aria-label="Hear the question">🔊</button>
            )}
          </div>

          {q.choices ? (
            <div className={`grid gap-2 ${choiceLayout(q.choices, sprouts).grid}`}>
              {q.choices.map((c, _i, choices) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => submit(c)}
                  disabled={result !== null}
                  className={`rounded-2xl py-3 font-display font-bold transition ${choiceLayout(choices, sprouts).text} ${
                    result === null ? "bg-cream hover:bg-sun/40" : c === q.answer ? "bg-leaf text-white" : input === c ? "bg-berry/20" : "bg-cream opacity-60"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          ) : (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                submit(input);
              }}
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                inputMode="decimal"
                disabled={result !== null}
                aria-label="Your answer"
                placeholder="Answer"
                className="w-40 rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3 font-mono text-2xl outline-none focus:border-grape"
              />
              <button type="submit" disabled={result !== null || !input.trim()} className="btn btn-primary">Check</button>
            </form>
          )}

          {result === null && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button type="button" onClick={() => setHint(true)} className="text-sm font-semibold text-grape-ink underline">
                💡 Use the trick (hint)
              </button>
              <button type="button" onClick={reveal} className="rounded-full bg-cream px-3 py-1 text-sm font-semibold hover:bg-sun/40">
                👀 Show me the answer
              </button>
            </div>
          )}
          {hint && result === null && <p className="animate-pop rounded-2xl bg-grape/10 p-3 text-sm">{q.hint}</p>}

          {result !== null && (
            <div className={`animate-pop space-y-3 rounded-2xl p-3 text-sm font-semibold ${result ? "bg-leaf/15 text-leaf-ink" : revealed ? "bg-sky/10 text-sky-ink" : "bg-berry/10 text-berry"}`}>
              <p>
                {result ? "✅ Correct!" : revealed ? `👀 The answer is ${q.answer}.` : `Not quite — it's ${q.answer}.`}{" "}
                <span className="font-normal text-ink">{result ? `📌 ${trick.rule}` : q.hint}</span>
              </p>
              {revealed && <p className="font-normal text-ink">No worries — watch the video again, then try the next one. You&apos;ve got this! 💪</p>}
              <button
                ref={nextRef}
                type="button"
                onClick={next}
                className={`btn w-full sm:w-auto ${result ? "btn-sun kv-glow text-xl" : "btn-primary"}`}
              >
                Next question →
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function Sprint({ tricks, onCorrect, onDone }: { tricks: Trick[]; onCorrect: (id: string) => void; onDone: (score: number) => void }) {
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(SPRINT_SECONDS);
  const [current, setCurrent] = useState<{ trick: Trick; q: TrickQuestion } | null>(null);
  const [input, setInput] = useState("");
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<{ prompt: string; answer: string | number; trick: string }[]>([]);
  const [flash, setFlash] = useState<null | "ok" | "no">(null);
  const [best, setBest] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const recent = useRef<string[]>([]);
  const finished = started && left <= 0;

  useEffect(() => {
    if (!started || finished) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => window.clearInterval(id);
  }, [started, finished]);

  function draw() {
    const pick = freshQuestion(() => {
      const r = randomQuestion(tricks);
      return { ...r, prompt: r.q.prompt };
    }, recent.current);
    setCurrent({ trick: pick.trick, q: pick.q });
    setInput("");
    window.setTimeout(() => inputRef.current?.focus(), 20);
  }

  function begin() {
    setStarted(true);
    setLeft(SPRINT_SECONDS);
    setScore(0);
    setMissed([]);
    draw();
  }

  function answer(value: string) {
    if (!current || finished) return;
    if (checkAnswer(current.q, value)) {
      setScore((s) => s + 1);
      onCorrect(current.trick.id);
      setFlash("ok");
      buzz(15);
    } else {
      setMissed((m) => [...m, { prompt: current.q.prompt, answer: current.q.answer, trick: current.trick.rule }]);
      setFlash("no");
      buzz(60);
    }
    window.setTimeout(() => setFlash(null), 250);
    draw();
  }

  function finish() {
    setBest((b) => Math.max(b, score));
    onDone(score);
    setStarted(false);
    setCurrent(null);
  }

  if (!started && !finished) {
    return (
      <div className="card flex flex-col items-center justify-center gap-4 p-6 text-center sm:p-10">
        <span className="text-7xl" aria-hidden>⚡</span>
        <p className="font-display text-2xl font-semibold">60 seconds. Every trick. Mixed up.</p>
        <p className="text-sm text-ink-soft">Use the shortcuts to answer as many as you can. Best this session: {best}</p>
        <button type="button" onClick={begin} className="btn btn-sun text-xl">Go!</button>
      </div>
    );
  }

  if (finished) {
    return (
      <div className="card animate-pop space-y-4 p-5 sm:p-8">
        <p className="text-center font-display text-4xl font-bold">⏱️ {score} correct!</p>
        {missed.length > 0 && (
          <div className="space-y-2">
            <p className="label">Tricks to revisit</p>
            <ul className="space-y-1.5 text-sm">
              {missed.slice(0, 6).map((m, i) => (
                <li key={i} className="rounded-xl bg-cream px-3 py-2">
                  <strong>{m.prompt}</strong> = {m.answer} <span className="text-ink-soft">· {m.trick}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => { finish(); begin(); }} className="btn btn-sun">Again!</button>
          <button type="button" onClick={finish} className="btn btn-ghost">Done</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`card space-y-4 p-4 transition-colors sm:p-6 ${flash === "ok" ? "bg-leaf/10" : flash === "no" ? "bg-berry/10" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="chip min-w-0 truncate bg-cream">{current?.trick.emoji} {current?.trick.title}</span>
        <span className={`shrink-0 font-mono text-2xl font-bold ${left <= 10 ? "text-berry" : ""}`}>⏱ {left}s</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full bg-grape transition-all duration-1000" style={{ width: `${(left / SPRINT_SECONDS) * 100}%` }} />
      </div>
      {current && (
        <>
          <p className={`font-display font-bold ${promptSize(current.q.prompt, "text-4xl", "text-2xl")}`}>{current.q.prompt}</p>
          {current.q.choices ? (
            <div className={`grid gap-2 ${choiceLayout(current.q.choices, false).grid}`}>
              {current.q.choices.map((c, _i, choices) => (
                <button key={c} type="button" onClick={() => answer(c)} className={`rounded-2xl bg-cream py-3 font-display font-bold hover:bg-sun/40 ${choiceLayout(choices, false).text}`}>
                  {c}
                </button>
              ))}
            </div>
          ) : (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (input.trim()) answer(input);
              }}
            >
              <input ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} inputMode="decimal" aria-label="Your answer" className="w-40 rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3 font-mono text-2xl outline-none focus:border-grape" />
              <button type="submit" className="btn btn-primary">↵</button>
            </form>
          )}
        </>
      )}
      <p className="text-sm font-bold">Score: {score}</p>
    </div>
  );
}
