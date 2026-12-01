"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { gradeTeaching, type TeachGrade } from "@/app/actions/teach";
import { WORLD_INFO, type World } from "@/lib/curriculum";
import type { AgeTier } from "@/lib/tiers";
import { useMastery } from "@/components/play/MasteryProvider";
import { useProgress } from "@/components/play/ProgressProvider";
import { useDictation } from "@/components/play/useDictation";
import { useSpeak } from "@/components/play/useSpeak";
import { WordSpark } from "@/components/play/WordSpark";

interface Option {
  id: string;
  title: string;
  world: World;
}

export function TeachBloop({ tier, options }: { tier: AgeTier; options: Option[] }) {
  const [conceptId, setConceptId] = useState<string | null>(null);
  const { state } = useProgress();
  const concept = options.find((o) => o.id === conceptId);
  // Discovered/taught status comes from the client progress store — the
  // same store the worlds write to — so Bloop can never say "Not
  // discovered yet" about something just played.
  const isDiscovered = (id: string) => !!state.mastery[id];
  const isTaught = (id: string) => (state.mastery[id]?.level ?? 0) >= 2;
  const sorted = useMemo(
    () => [...options].sort((a, b) => Number(isDiscovered(b.id)) - Number(isDiscovered(a.id)) || a.title.localeCompare(b.title)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [options, state.mastery],
  );

  if (!concept) {
    return (
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {sorted.map((o) => (
          <button key={o.id} type="button" onClick={() => setConceptId(o.id)} className="card p-5 text-left transition hover:-translate-y-0.5">
            <span className="text-2xl">{WORLD_INFO[o.world].emoji}</span>
            <p className="mt-1 font-display text-lg font-semibold">{o.title}</p>
            <p className="text-xs font-bold text-ink-soft">{isTaught(o.id) ? "🎓 Taught" : isDiscovered(o.id) ? "💡 Discovered — ready to teach" : "Not discovered yet"}</p>
          </button>
        ))}
      </div>
    );
  }

  return <Lesson key={concept.id} tier={tier} concept={concept} onBack={() => setConceptId(null)} />;
}

function Lesson({ tier, concept, onBack }: { tier: AgeTier; concept: Option; onBack: () => void }) {
  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/teach" }), []);
  const { messages, sendMessage, status, error } = useChat({ id: `teach:${concept.id}`, transport });
  const [input, setInput] = useState("");
  const [grade, setGrade] = useState<TeachGrade | null>(null);
  const [gradeError, setGradeError] = useState<string | null>(null);
  const [grading, startGrading] = useTransition();
  const { notify } = useMastery();
  const progress = useProgress();
  const speak = useSpeak();
  const spoken = useRef<string | null>(null);
  const busy = status === "submitted" || status === "streaming";
  const dictation = useDictation((text) => setInput((prev) => (prev ? `${prev} ${text}` : text)));

  const explanations = messages
    .filter((m) => m.role === "user")
    .map((m) => m.parts.map((p) => (p.type === "text" ? p.text : "")).join(" "));

  useEffect(() => {
    if (tier !== "sprouts" && tier !== "explorers") return;
    const last = messages.at(-1);
    if (status !== "ready" || !last || last.role !== "assistant" || spoken.current === last.id) return;
    spoken.current = last.id;
    void speak(last.parts.map((p) => (p.type === "text" ? p.text : "")).join(" "));
  }, [messages, status, tier, speak]);

  function send() {
    const text = input.trim();
    if (!text || busy) return;
    void sendMessage({ text }, { body: { conceptId: concept.id, tier } });
    setInput("");
  }

  function check() {
    setGradeError(null);
    startGrading(async () => {
      const res = await gradeTeaching({ conceptId: concept.id, explanations });
      if (!res.ok) {
        setGradeError(res.error);
        return;
      }
      setGrade(res.grade);
      if (res.grade.passed) {
        // Record the teaching locally so the topic shows "Taught" in the
        // list and on /parents even if the server backup write fails.
        progress.markTaught(concept.id);
        notify(`You taught Bloop: ${concept.title}!`, res.grade.praise, res.grade.xp);
      }
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <div className="card flex h-[560px] flex-col overflow-hidden">
        <header className="flex items-center gap-3 border-b-2 border-ink/10 p-4">
          <button type="button" onClick={onBack} className="text-sm underline">← Topics</button>
          <p className="flex-1 font-display text-lg font-semibold">Teaching: {concept.title}</p>
        </header>
        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          <div className="flex items-start gap-3">
            <span className="text-4xl animate-float" aria-hidden>👾</span>
            <p className="rounded-2xl bg-grape/10 px-4 py-2 text-sm">
              Hello Earthling! What is “{concept.title}”? On my planet we don&apos;t have that. Can you explain it to me? 🥺
            </p>
          </div>
          {messages.map((m) => (
            <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex items-start gap-3"}>
              {m.role === "assistant" && <span className="text-3xl" aria-hidden>👾</span>}
              <p className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${m.role === "user" ? "bg-ink text-white" : "bg-grape/10"}`}>
                {m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
              </p>
            </div>
          ))}
          {status === "submitted" && <p className="text-sm text-ink-soft">Bloop is scratching its antennae…</p>}
          {error && <p className="text-sm text-berry">Bloop lost signal. Try again!</p>}
        </div>
        <form className="flex gap-2 border-t-2 border-ink/10 p-3" onSubmit={(e) => { e.preventDefault(); send(); }}>
          {dictation.supported && (
            <button
              type="button"
              onClick={dictation.listening ? dictation.stop : dictation.start}
              className={`grid size-12 place-items-center rounded-2xl text-2xl ${dictation.listening ? "animate-pulse bg-berry text-white" : "bg-cream"}`}
              aria-label={dictation.listening ? "Stop listening" : "Speak your explanation"}
            >
              🎤
            </button>
          )}
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1000}
            placeholder={tier === "sprouts" ? "Tap 🎤 and talk to Bloop" : "Explain it to Bloop in your own words…"}
            className="flex-1 rounded-2xl border-2 border-ink/10 bg-cream px-3 py-2 text-sm outline-none focus:border-grape"
          />
          <button type="submit" disabled={busy || !input.trim()} className="btn btn-primary px-4 py-2 text-base">Teach</button>
        </form>
      </div>

      <aside className="card space-y-4 p-5">
        <h2 className="font-display text-xl font-semibold">🎓 Does Bloop get it?</h2>
        <p className="text-sm text-ink-soft">Explain at least twice, answering Bloop&apos;s questions. Then ask Bloop to explain it back.</p>
        <button type="button" onClick={check} disabled={explanations.length < 2 || grading} className="btn btn-sun w-full">
          {grading ? "Bloop is thinking…" : "Did Bloop understand?"}
        </button>
        {gradeError && <p className="text-sm text-berry">{gradeError}</p>}
        {grade && (
          <div className="animate-pop space-y-3">
            <div className="h-4 overflow-hidden rounded-full bg-ink/10">
              <div className={`h-full ${grade.passed ? "bg-leaf" : "bg-sun"}`} style={{ width: `${grade.score}%` }} />
            </div>
            <p className="font-display text-2xl font-bold">{grade.passed ? "🎉 Bloop gets it!" : "🤔 Bloop is nearly there"} <span className="text-base text-ink-soft">({grade.score}/100)</span></p>
            <p className="text-sm italic">“{grade.praise}”</p>
            {grade.understood.length > 0 && (
              <ul className="space-y-1 text-sm">
                {grade.understood.map((u) => <li key={u}>✅ {u}</li>)}
              </ul>
            )}
            <p className="rounded-2xl bg-cream p-3 text-sm">💭 {grade.gap}</p>
          </div>
        )}
        <WordSpark conceptId={concept.id} world={concept.world} sprouts={tier === "sprouts"} />
      </aside>
    </div>
  );
}
