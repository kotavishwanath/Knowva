"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { useSpeak } from "./useSpeak";

const QUICK_PROMPTS: Record<AgeTier, { label: string; text: string }[]> = {
  sprouts: [
    { label: "🤔", text: "Why?" },
    { label: "😕", text: "I'm stuck. Can you help?" },
    { label: "👀", text: "What should I try next?" },
  ],
  explorers: [
    { label: "🤔 Why does this happen?", text: "Why does this happen?" },
    { label: "😕 I'm stuck", text: "I'm stuck. Can you give me a clue?" },
    { label: "🏠 Where is this at home?", text: "Where can I see this at home?" },
  ],
  builders: [
    { label: "💡 Hint please", text: "Can I have a hint without the answer?" },
    { label: "📈 Explain the graph", text: "What is the graph telling me?" },
    { label: "🌍 Real-world use", text: "Where is this used in the real world?" },
  ],
  masters: [
    { label: "💡 Nudge me", text: "Give me a Socratic nudge, not the answer." },
    { label: "🧮 Check my reasoning", text: "Can you check my reasoning so far?" },
    { label: "📝 Exam angle", text: "How might this come up in an exam?" },
  ],
};

export interface NovaChatProps {
  conceptId?: string;
  tier: AgeTier;
  /** Returns a short description of the live simulation state. */
  getContext?: () => string;
  endpoint?: string;
  title?: string;
  avatar?: string;
}

export function NovaChat({ conceptId, tier, getContext, endpoint = "/api/nova", title = "Nova", avatar = "🦉" }: NovaChatProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const speak = useSpeak();
  const transport = useMemo(() => new DefaultChatTransport({ api: endpoint }), [endpoint]);
  const { messages, sendMessage, status, error, setMessages } = useChat({ id: `${endpoint}:${conceptId ?? "free"}`, transport });
  const scroller = useRef<HTMLDivElement>(null);
  const spoken = useRef<string | null>(null);
  const busy = status === "submitted" || status === "streaming";
  const readAloud = tier === "sprouts" || tier === "explorers";

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!readAloud || status !== "ready") return;
    const last = messages.at(-1);
    if (!last || last.role !== "assistant" || spoken.current === last.id) return;
    spoken.current = last.id;
    const text = last.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ");
    if (text) void speak(text);
  }, [messages, status, readAloud, speak]);

  function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    void sendMessage({ text: clean }, { body: { conceptId, tier, context: getContext?.().slice(0, 600) } });
    setInput("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] right-4 z-40 size-14 place-items-center rounded-full bg-grape text-3xl text-white shadow-[0_6px_0_0_var(--color-grape-ink)] transition hover:scale-105 lg:bottom-5 lg:right-5 lg:grid lg:size-16 ${open ? "hidden" : "grid"}`}
        aria-expanded={open}
        aria-label={open ? `Close ${title}` : `Ask ${title} for a hint`}
      >
        <span aria-hidden className={open ? "" : "animate-float"}>{open ? "✕" : avatar}</span>
      </button>

      {open && (
        <section
          className="fixed inset-x-0 bottom-0 z-50 flex h-[85dvh] animate-pop flex-col overflow-hidden rounded-t-3xl border-2 border-ink/10 bg-paper shadow-2xl sm:inset-x-auto sm:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] sm:right-4 sm:h-[min(560px,70vh)] sm:w-[400px] sm:rounded-3xl lg:bottom-24"
          aria-label={`${title} chat`}
        >
          <header className="flex items-center gap-3 bg-grape px-5 py-3 text-white">
            <span className="text-2xl" aria-hidden>{avatar}</span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg font-semibold">{title}</p>
              <p className="text-xs text-white/80">I ask questions instead of giving answers 😉</p>
            </div>
            {messages.length > 0 && (
              <button type="button" className="text-xs underline" style={{ minHeight: 0 }} onClick={() => setMessages([])}>Clear</button>
            )}
            <button type="button" onClick={() => setOpen(false)} className="grid size-9 shrink-0 place-items-center rounded-full bg-white/15 text-lg hover:bg-white/25" aria-label={`Close ${title}`}>
              ✕
            </button>
          </header>

          <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-4">
            {messages.length === 0 && (
              <p className="rounded-2xl bg-cream p-3 text-sm text-ink-soft">
                {tier === "sprouts" ? "👋 Tap a face below!" : "Stuck? Curious? Ask me anything about what you're playing with."}
              </p>
            )}
            {messages.map((m) => (
              <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2 text-sm ${
                    m.role === "user" ? "bg-ink text-white" : "bg-grape/10 text-ink"
                  }`}
                >
                  {m.parts.map((p, i) => (p.type === "text" ? <span key={i}>{p.text}</span> : null))}
                  {m.role === "assistant" && readAloud && status === "ready" && (
                    <button
                      type="button"
                      className="ml-2 align-middle text-base"
                      aria-label="Read aloud"
                      onClick={() => void speak(m.parts.map((p) => (p.type === "text" ? p.text : "")).join(" "))}
                    >
                      🔊
                    </button>
                  )}
                </div>
              </div>
            ))}
            {status === "submitted" && <p className="text-sm text-ink-soft">{title} is thinking…</p>}
            {error && (
              <p role="alert" className="rounded-2xl bg-berry/10 p-3 text-sm text-berry">
                {title} couldn&apos;t answer just now. Try again in a moment!
              </p>
            )}
          </div>

          <div className="space-y-2 border-t-2 border-ink/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="flex flex-wrap gap-2">
              {QUICK_PROMPTS[tier].map((q) => (
                <button
                  key={q.label}
                  type="button"
                  disabled={busy}
                  onClick={() => send(q.text)}
                  className={`rounded-full bg-cream px-3 py-1.5 font-semibold transition hover:bg-sun/40 disabled:opacity-50 ${
                    tier === "sprouts" ? "text-3xl" : "text-xs"
                  }`}
                >
                  {q.label}
                </button>
              ))}
            </div>
            {tier !== "sprouts" && (
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  send(input);
                }}
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder={`Ask ${title}…`}
                  className="flex-1 rounded-2xl border-2 border-ink/10 bg-cream px-3 py-2 text-sm outline-none focus:border-grape"
                />
                <button type="submit" disabled={busy || !input.trim()} className="btn btn-primary px-4 py-2 text-base">
                  ↑
                </button>
              </form>
            )}
          </div>
        </section>
      )}
    </>
  );
}
