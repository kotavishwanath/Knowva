"use client";

import { useState } from "react";
import { TUTORIAL_XP } from "@/lib/client-progress";
import type { Tutorial, TutorialDiagram } from "@/lib/tutorials";
import { useProgress } from "./ProgressProvider";

type Phase = "intro" | "steps" | "recap" | "quiz" | "done";

/**
 * Step-by-step tutorial player (ahaboard-style, text-first): one numbered
 * step at a time, a hand-drawn SVG diagram, a "Why?" hint, a check
 * question that must be answered before moving on (a wrong answer gives a
 * hint, never just the answer), then a recap, a 3-question quiz, and XP
 * through the shared client progress store.
 */
export function TutorialMode({ tutorial }: { tutorial: Tutorial }) {
  const progress = useProgress();
  const alreadyDone = !!progress.state.tutorials[tutorial.id];
  const [phase, setPhase] = useState<Phase>("intro");
  const [stepIdx, setStepIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [checkState, setCheckState] = useState<"idle" | "right" | "wrong">("idle");
  const [quizPicked, setQuizPicked] = useState<Record<number, number>>({});
  const [awarded, setAwarded] = useState<number | null>(null);

  const step = tutorial.steps[stepIdx];
  const totalSteps = tutorial.steps.length;

  function start() {
    setPhase("steps");
    setStepIdx(0);
    setShowHint(false);
    setPicked(null);
    setCheckState("idle");
  }

  function answerCheck(i: number) {
    if (!step.check || checkState === "right") return;
    setPicked(i);
    setCheckState(i === step.check.answer ? "right" : "wrong");
  }

  function nextStep() {
    if (stepIdx + 1 < totalSteps) {
      setStepIdx(stepIdx + 1);
      setShowHint(false);
      setPicked(null);
      setCheckState("idle");
    } else {
      setPhase("recap");
    }
  }

  function quizScore() {
    return tutorial.quiz.reduce((n, q, i) => n + (quizPicked[i] === q.answer ? 1 : 0), 0);
  }

  function finishQuiz() {
    const score = quizScore();
    const res = progress.completeTutorial(tutorial.id, score);
    // Completing the tutorial discovers its concept (no extra +50 — the
    // tutorial XP is the reward), so it shows in the hub and /parents.
    progress.discover(tutorial.conceptId, { awardXp: false });
    setAwarded(res.awarded ? res.xp : 0);
    setPhase("done");
  }

  const quizAnswered = tutorial.quiz.every((_, i) => quizPicked[i] !== undefined);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex items-center gap-2" aria-label="Tutorial progress">
        {(["intro", "steps", "recap", "quiz", "done"] as Phase[]).map((p) => (
          <span key={p} className={`h-2 flex-1 rounded-full ${phase === p ? "bg-grape" : "bg-ink/10"}`} />
        ))}
      </div>

      {phase === "intro" && (
        <div className="card space-y-4 p-6 text-center sm:p-8">
          <span className="text-7xl" aria-hidden>{tutorial.emoji}</span>
          <h2 className="font-display text-3xl font-bold">{tutorial.title}</h2>
          <p className="text-ink-soft">{tutorial.intro}</p>
          <p className="text-sm font-bold">📝 {totalSteps} steps · 🧠 {tutorial.quiz.length}-question quiz · ⭐ +{TUTORIAL_XP} XP</p>
          {alreadyDone && <p className="chip mx-auto bg-leaf/20">✅ Completed before — you can redo it, but the XP is already yours</p>}
          <button type="button" onClick={start} className="btn btn-sun text-xl">Teach me step by step →</button>
        </div>
      )}

      {phase === "steps" && step && (
        <div className="card space-y-4 p-5 sm:p-6">
          <p className="label">Step {stepIdx + 1} of {totalSteps}</p>
          <h2 className="font-display text-2xl font-bold">{step.title}</h2>
          <TutorialDiagram kind={step.diagram} />
          <p className="text-ink-soft">{step.text}</p>
          <div>
            <button type="button" onClick={() => setShowHint((v) => !v)} aria-expanded={showHint} className="text-sm font-bold text-grape-ink underline">
              🤔 {showHint ? "Hide the why" : "Why?"}
            </button>
            {showHint && <p className="mt-2 animate-pop rounded-2xl bg-sky/10 p-3 text-sm">{step.hint}</p>}
          </div>
          {step.check && (
            <div className="space-y-2 rounded-3xl bg-cream p-4">
              <p className="font-display text-lg font-semibold">✏️ Check: {step.check.question}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {step.check.options.map((o, i) => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => answerCheck(i)}
                    disabled={checkState === "right"}
                    className={`rounded-2xl px-4 py-3 font-display font-bold transition ${
                      picked === i
                        ? checkState === "right"
                          ? "bg-leaf text-white"
                          : "bg-berry/20"
                        : "bg-paper hover:bg-sun/40"
                    }`}
                  >
                    {o}
                  </button>
                ))}
              </div>
              {checkState === "wrong" && (
                <p className="animate-pop rounded-2xl bg-berry/10 p-3 text-sm font-semibold text-berry">💡 Not quite — {step.check.hint}</p>
              )}
              {checkState === "right" && <p className="animate-pop text-sm font-bold text-leaf-ink">✅ Exactly right!</p>}
            </div>
          )}
          <button
            type="button"
            onClick={nextStep}
            disabled={!!step.check && checkState !== "right"}
            className={`btn w-full text-xl ${!step.check || checkState === "right" ? "btn-sun" : "btn-ghost"}`}
          >
            {stepIdx + 1 < totalSteps ? "Next step →" : "See the recap →"}
          </button>
        </div>
      )}

      {phase === "recap" && (
        <div className="card space-y-4 p-5 sm:p-6">
          <h2 className="font-display text-2xl font-bold">📝 Recap — the big ideas</h2>
          <ul className="space-y-2">
            {tutorial.recap.map((r) => (
              <li key={r} className="flex items-start gap-2 rounded-2xl bg-cream px-3 py-2 text-sm font-semibold">
                <span aria-hidden>✅</span> {r}
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setPhase("quiz")} className="btn btn-sun w-full text-xl">Take the quiz →</button>
        </div>
      )}

      {phase === "quiz" && (
        <div className="space-y-4">
          {tutorial.quiz.map((q, qi) => {
            const pickedQ = quizPicked[qi];
            return (
              <div key={q.question} className="card space-y-3 p-5">
                <p className="font-display text-lg font-semibold">Q{qi + 1}. {q.question}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {q.options.map((o, i) => (
                    <button
                      key={o}
                      type="button"
                      onClick={() => setQuizPicked((s) => ({ ...s, [qi]: i }))}
                      className={`rounded-2xl px-4 py-3 font-display font-bold transition ${
                        pickedQ === i ? (i === q.answer ? "bg-leaf text-white" : "bg-berry/20") : "bg-cream hover:bg-sun/40"
                      }`}
                    >
                      {o}
                    </button>
                  ))}
                </div>
                {pickedQ !== undefined && (
                  <p className={`animate-pop rounded-2xl p-3 text-sm ${pickedQ === q.answer ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
                    {pickedQ === q.answer ? "✅ " : "💡 "}{q.why}
                  </p>
                )}
              </div>
            );
          })}
          <button type="button" onClick={finishQuiz} disabled={!quizAnswered} className={`btn w-full text-xl ${quizAnswered ? "btn-sun" : "btn-ghost"}`}>
            Finish &amp; claim XP →
          </button>
        </div>
      )}

      {phase === "done" && (
        <div className="card mx-auto max-w-xl animate-pop space-y-4 p-6 text-center sm:p-8">
          <span className="text-7xl" aria-hidden>🏆</span>
          <p className="font-display text-3xl font-bold">Tutorial complete!</p>
          <p className="text-ink-soft">You worked through “{tutorial.title}” step by step — and proved it in the quiz.</p>
          <div className="flex justify-center gap-3">
            <span className="chip bg-sun">+{awarded ?? 0} XP</span>
            <span className="chip bg-leaf/20">🎯 {quizScore()}/{tutorial.quiz.length} in the quiz</span>
          </div>
          {(awarded ?? 0) === 0 && <p className="text-sm text-ink-soft">You&apos;d already earned the XP for this one — it&apos;s saved in your hub and parent dashboard.</p>}
          <button
            type="button"
            onClick={() => {
              setPhase("intro");
              setQuizPicked({});
            }}
            className="btn btn-ghost"
          >
            ↺ Do it again
          </button>
        </div>
      )}
    </div>
  );
}

function TutorialDiagram({ kind }: { kind: TutorialDiagram }) {
  if (kind === "derivative") {
    return (
      <svg viewBox="0 0 320 190" className="w-full rounded-3xl bg-cream" role="img" aria-label="Graph of y equals x squared with a tangent line at x equals 3">
        <line x1="20" y1="160" x2="305" y2="160" stroke="#1f2240" strokeWidth="2" />
        <line x1="32" y1="10" x2="32" y2="172" stroke="#1f2240" strokeWidth="2" />
        <text x="292" y="155" fontSize="13" fontWeight="bold" fill="#1f2240">x</text>
        <text x="38" y="22" fontSize="13" fontWeight="bold" fill="#1f2240">y</text>
        <path d="M40,152 Q170,142 292,18" fill="none" stroke="#7c5cbf" strokeWidth="3" />
        <line x1="140" y1="140" x2="252" y2="52" stroke="#e07840" strokeWidth="2.5" strokeDasharray="6 4" />
        <circle cx="196" cy="96" r="6" fill="#e5484d" />
        <circle cx="238" cy="62" r="5" fill="#1f2240" />
        <text x="150" y="122" fontSize="12" fill="#1f2240">(3, 9)</text>
        <text x="212" y="48" fontSize="12" fill="#1f2240">(4, 16)</text>
        <text x="150" y="182" fontSize="13" fontWeight="bold" fill="#e07840">tangent: slope 6 at x = 3</text>
      </svg>
    );
  }
  if (kind === "mole") {
    return (
      <svg viewBox="0 0 320 190" className="w-full rounded-3xl bg-cream" role="img" aria-label="A balance scale with 12 grams of carbon on one side and one mole on the other">
        <line x1="60" y1="55" x2="260" y2="55" stroke="#1f2240" strokeWidth="3" />
        <path d="M160,55 L146,92 L174,92 Z" fill="#e07840" />
        <line x1="160" y1="92" x2="160" y2="130" stroke="#1f2240" strokeWidth="2" />
        <line x1="60" y1="55" x2="60" y2="105" stroke="#1f2240" strokeWidth="2" />
        <line x1="260" y1="55" x2="260" y2="105" stroke="#1f2240" strokeWidth="2" />
        <path d="M28,105 Q60,138 92,105 Z" fill="#7c5cbf" opacity="0.35" />
        <path d="M228,105 Q260,138 292,105 Z" fill="#3f9e58" opacity="0.35" />
        <circle cx="60" cy="98" r="10" fill="#1f2240" />
        <circle cx="260" cy="98" r="10" fill="#1f2240" />
        <text x="60" y="162" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1f2240">12 g carbon</text>
        <text x="260" y="162" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1f2240">1 mole</text>
        <text x="160" y="30" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1f2240">they balance!</text>
      </svg>
    );
  }
  if (kind === "pendulum") {
    return (
      <svg viewBox="0 0 320 190" className="w-full rounded-3xl bg-cream" role="img" aria-label="A pendulum swinging, with its string length L marked">
        <path d="M98,132 Q160,168 222,132" fill="none" stroke="#7c5cbf" strokeWidth="2" strokeDasharray="5 5" />
        <line x1="160" y1="28" x2="222" y2="132" stroke="#1f2240" strokeWidth="3" />
        <circle cx="160" cy="28" r="6" fill="#1f2240" />
        <circle cx="222" cy="132" r="15" fill="#e07840" />
        <text x="200" y="78" fontSize="13" fontWeight="bold" fill="#1f2240">L</text>
        <text x="52" y="122" fontSize="12" fill="#1f2240">swing</text>
        <text x="240" y="122" fontSize="12" fill="#1f2240">swing</text>
        <text x="160" y="182" fontSize="13" fontWeight="bold" textAnchor="middle" fill="#1f2240">T = 2π√(L ÷ g)</text>
      </svg>
    );
  }
  return null;
}
