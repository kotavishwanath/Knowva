"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { analyzeSnap, askAboutSnap } from "@/app/actions/snap";
import type { SnapBreakdown } from "@/db/schema";
import { useMastery } from "@/components/play/MasteryProvider";
import { SpeakerIcon } from "@/components/play/SpeakButton";
import { useDictation } from "@/components/play/useDictation";
import { useSpeak } from "@/components/play/useSpeak";

const PRESETS = [
  { id: "toaster", label: "Toaster", emoji: "🍞" },
  { id: "leaf", label: "Leaf", emoji: "🍃" },
  { id: "bicycle-gear", label: "Bike gears", emoji: "🚲" },
  { id: "frosty-window", label: "Frosty window", emoji: "❄️" },
  { id: "kettle", label: "Kettle", emoji: "🫖" },
  { id: "fridge-magnet", label: "Fridge magnet", emoji: "🧲" },
];

const SCANNING = [
  "🔍 Looking closely…",
  "🧠 Working out what it is…",
  "⚗️ Finding the science inside…",
  "✍️ Writing it up for you…",
  "🛰️ Lots of explorers are snapping right now — nearly there!",
];

/** Downscale to ≤1024 px JPEG in the browser: smaller uploads, and EXIF (incl. GPS) is stripped. */
async function prepare(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/jpeg", 0.85),
  );
}

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export function SnapAsk({ aiReady }: { aiReady: boolean }) {
  const [preview, setPreview] = useState<string | null>(null);
  const [photo, setPhoto] = useState<Blob | null>(null);
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<{ id: number; breakdown: SnapBreakdown } | null>(null);
  const [error, setError] = useState<{ text: string; canRetry: boolean } | null>(null);
  const [step, setStep] = useState(0);
  const [pending, start] = useTransition();
  const camera = useRef<HTMLInputElement>(null);
  const gallery = useRef<HTMLInputElement>(null);
  const questionId = useId();
  const runs = useRef(0);
  const answerArea = useRef<HTMLDivElement>(null);
  const { notify } = useMastery();
  const dictation = useDictation((text) => setQuestion(text.slice(0, 300)));

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  // While Nova works, show what it's doing so a 5–15 s wait feels alive.
  useEffect(() => {
    if (!pending) return;
    const timer = window.setInterval(() => setStep((s) => Math.min(s + 1, SCANNING.length - 1)), 3000);
    return () => window.clearInterval(timer);
  }, [pending]);

  function run(fd: FormData) {
    setError(null);
    setResult(null);
    setStep(0);
    // On phones the answer appears below the buttons, so bring it into view.
    if (window.matchMedia("(max-width: 1023px)").matches) {
      window.requestAnimationFrame(() => answerArea.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
    start(async () => {
      let res = await analyzeSnap(fd);
      if (!res.ok && res.reason === "busy") {
        // Free AI tiers sometimes need a breather: one quiet automatic retry before bothering the child.
        await wait(3500);
        res = await analyzeSnap(fd);
      }
      if (!res.ok) {
        setError({ text: res.error, canRetry: res.reason === "busy" || res.reason === "limit" });
        return;
      }
      runs.current += 1;
      setResult({ id: runs.current, breakdown: res.breakdown });
      notify(`Scanned: ${res.breakdown.object}`, "Science found hiding in everyday life!", 10);
    });
  }

  function send(blob: Blob | null) {
    const fd = new FormData();
    if (blob) fd.set("photo", new File([blob], "snap.jpg", { type: "image/jpeg" }));
    if (question.trim()) fd.set("question", question.trim());
    run(fd);
  }

  async function onFile(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ""; // so picking the same photo again still works
    if (!file) return;
    try {
      const blob = await prepare(file);
      setPreview(URL.createObjectURL(blob));
      setPhoto(blob);
      send(blob);
    } catch {
      setError({ text: "That photo couldn't be opened. Try a JPG or PNG.", canRetry: false });
    }
  }

  function preset(id: string) {
    setPreview(null);
    setPhoto(null);
    const fd = new FormData();
    fd.set("preset", id);
    run(fd);
  }

  const asking = question.trim().length > 0;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div className="space-y-4">
        <div className="card flex flex-col items-center gap-4 p-5 text-center sm:p-6">
          {preview ? (
            <Image src={preview} alt="Your snap" width={320} height={240} unoptimized className="h-auto max-h-60 w-auto rounded-2xl object-contain" />
          ) : (
            <span className="text-7xl" aria-hidden>📷</span>
          )}
          {aiReady && (
            <div className="w-full text-left">
              <label htmlFor={questionId} className="label">
                Your question (optional)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  id={questionId}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  maxLength={300}
                  placeholder="e.g. How does it make steam?"
                  className="min-w-0 flex-1 rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3"
                />
                {dictation.supported && (
                  <button
                    type="button"
                    onClick={dictation.listening ? dictation.stop : dictation.start}
                    aria-label={dictation.listening ? "Stop listening" : "Say your question"}
                    className={`grid size-12 shrink-0 place-items-center rounded-2xl text-xl ${dictation.listening ? "animate-pulse bg-berry text-white" : "bg-cream"}`}
                    style={{ minHeight: 0 }}
                  >
                    🎤
                  </button>
                )}
              </div>
            </div>
          )}
          <input ref={camera} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => void onFile(e.currentTarget)} />
          <input ref={gallery} type="file" accept="image/*" className="hidden" onChange={(e) => void onFile(e.currentTarget)} />
          <div className="grid w-full gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => camera.current?.click()} disabled={pending} className="btn btn-sun">
              📷 Snap a photo
            </button>
            <button type="button" onClick={() => gallery.current?.click()} disabled={pending} className="btn btn-ghost">
              🖼️ Upload a picture
            </button>
          </div>
          {aiReady && asking && (
            <button type="button" onClick={() => send(photo)} disabled={pending} className="btn btn-primary w-full">
              💬 {photo ? "Ask about this photo" : "Just ask Nova"}
            </button>
          )}
          {!aiReady && process.env.NODE_ENV !== "production" && (
            <p className="rounded-2xl bg-tangerine/15 p-3 text-left text-sm">
              🔧 <strong>For grown-ups:</strong> add a free <code>GROQ_API_KEY</code> to <code>.env.local</code> and restart the dev server so Nova can look at photos and answer questions.
            </p>
          )}
          <p className="text-xs text-ink-soft">Photos are shrunk and location data removed before upload. Snap objects, not people.</p>
        </div>
        <div className="card p-5">
          <p className="label mb-3">…or explore something from around the house</p>
          <div className="grid grid-cols-3 gap-2">
            {PRESETS.map((p) => (
              <button key={p.id} type="button" disabled={pending} onClick={() => preset(p.id)} className="flex flex-col items-center gap-1 rounded-2xl bg-cream p-3 transition hover:bg-sun/40">
                <span className="text-3xl" aria-hidden>{p.emoji}</span>
                <span className="text-xs font-bold">{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={answerArea} className="min-w-0 scroll-mt-20 space-y-4" aria-live="polite">
        {error && (
          <div role="alert" className="card space-y-3 border-berry/40 p-5">
            <p className="font-semibold text-berry">{error.text}</p>
            {error.canRetry && (photo || asking) && (
              <button type="button" onClick={() => send(photo)} disabled={pending} className="btn btn-sun">
                🔄 Try again
              </button>
            )}
          </div>
        )}
        {pending && (
          <div className="card grid h-80 place-items-center p-6 text-center">
            <p className="animate-pulse font-display text-2xl">{SCANNING[step]}</p>
          </div>
        )}
        {result && !pending && <Breakdown key={result.id} breakdown={result.breakdown} aiReady={aiReady} />}
        {!result && !pending && !error && (
          <div className="card grid h-80 place-items-center p-6 text-center text-ink-soft">
            <p>
              Your science breakdown appears here ✨
              <span className="mt-2 block text-sm">Tip: ask a question with your photo, like “Why does it get hot?”</span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function ReadAloud({ text, small = false }: { text: string; small?: boolean }) {
  const speak = useSpeak();
  return (
    <button
      type="button"
      onClick={() => void speak(text)}
      aria-label="Read it to me"
      title="Read it to me"
      className={`grid shrink-0 place-items-center rounded-2xl bg-sky text-white shadow-[0_4px_0_0_#1d6fd6] active:translate-y-0.5 active:shadow-none ${small ? "size-9" : "size-12"}`}
      style={{ minHeight: 0 }}
    >
      <SpeakerIcon className={small ? "size-5" : "size-6"} />
    </button>
  );
}

function Breakdown({ breakdown: b, aiReady }: { breakdown: SnapBreakdown; aiReady: boolean }) {
  const steps = b.howItWorks ?? [];
  const numbers = b.numbers ?? [];
  return (
    <div className="animate-pop space-y-4">
      <div className="card space-y-3 p-5">
        <div className="flex items-center gap-4">
          <span className="text-6xl" aria-hidden>{b.emoji}</span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-3xl font-bold">{b.object}</h2>
            {b.alsoCouldBe && <p className="text-sm text-ink-soft">…or it might be: {b.alsoCouldBe}</p>}
          </div>
          <ReadAloud text={[b.answer, b.summary ?? b.physics].filter(Boolean).join(" ")} />
        </div>
        {b.summary && <p className="text-lg">{b.summary}</p>}
      </div>

      {b.answer && (
        <div className="card border-sky/40 bg-sky/10 p-5">
          <p className="label">💬 You asked{b.question ? `: “${b.question}”` : ""}</p>
          <p className="mt-1 text-lg">{b.answer}</p>
        </div>
      )}

      {steps.length > 0 && (
        <div className="card p-5">
          <p className="label">⚙️ How it works</p>
          <ol className="mt-3 space-y-2">
            {steps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sun text-sm font-bold" aria-hidden>
                  {i + 1}
                </span>
                <span>{s}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Lens emoji="🔢" title="Maths" text={b.maths} tint="bg-sun/20" />
        <Lens emoji="🧲" title="Physics" text={b.physics} tint="bg-sky/15" />
        <Lens emoji="⚗️" title="Chemistry" text={b.chemistry} tint="bg-grape/15" />
      </div>

      {numbers.length > 0 && (
        <div className="card p-5">
          <p className="label">📏 Numbers to know</p>
          <dl className="mt-3 grid gap-2 sm:grid-cols-2">
            {numbers.map((n, i) => (
              <div key={i} className="rounded-2xl bg-cream px-4 py-2">
                <dt className="text-xs text-ink-soft">{n.label}</dt>
                {n.value && <dd className="font-display text-lg font-semibold">{n.value}</dd>}
              </div>
            ))}
          </dl>
        </div>
      )}

      {b.safety && (
        <div role="note" className="card border-tangerine/50 bg-tangerine/10 p-5">
          <p className="label">⚠️ Stay safe</p>
          <p className="mt-1">{b.safety}</p>
        </div>
      )}
      {b.funFact && (
        <div className="card bg-grape/10 p-5">
          <p className="label">🤯 Fun fact</p>
          <p className="mt-1">{b.funFact}</p>
        </div>
      )}
      {b.tryThis && (
        <div className="card bg-leaf/10 p-5">
          <p className="label">🧪 Try this at home</p>
          <p className="mt-1">{b.tryThis}</p>
        </div>
      )}
      {aiReady && <FollowUps breakdown={b} />}
    </div>
  );
}

type Turn = { id: number; q: string; a?: string; error?: string };

function FollowUps({ breakdown: b }: { breakdown: SnapBreakdown }) {
  const [thread, setThread] = useState<Turn[]>([]);
  const [text, setText] = useState("");
  const [pending, start] = useTransition();
  const ids = useRef(0);
  const dictation = useDictation((t) => setText(t.slice(0, 300)));
  // Short notes keep follow-ups light on the free AI tier's per-minute token budget.
  const notes = [b.summary, b.answer, b.howItWorks?.join(" ")].filter(Boolean).join("\n").slice(0, 1500);
  const suggestions = (b.questions ?? []).filter((q) => !thread.some((t) => t.q === q));

  function ask(raw: string, past = thread) {
    const question = raw.trim().slice(0, 300);
    if (!question || pending) return;
    const history = past.filter((t) => t.a).slice(-3).map((t) => ({ q: t.q, a: t.a ?? "" }));
    ids.current += 1;
    const id = ids.current;
    setText("");
    setThread([...past, { id, q: question }]);
    start(async () => {
      const res = await askAboutSnap({ question, object: b.object, notes, history });
      setThread((th) => th.map((t) => (t.id !== id ? t : res.ok ? { ...t, a: res.answer } : { ...t, error: res.error })));
    });
  }

  return (
    <section className="card space-y-4 p-5" aria-label="Ask Nova more">
      <p className="font-display text-xl font-semibold">💬 Ask Nova more about the {b.object.toLowerCase()}</p>
      {thread.length > 0 && (
        <ol className="space-y-3">
          {thread.map((t) => (
            <li key={t.id} className="space-y-2">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-4 py-2 text-white">{t.q}</p>
              {t.a ? (
                <div className="flex max-w-[95%] items-start gap-3 rounded-2xl rounded-bl-md bg-sky/10 px-4 py-3">
                  <p className="min-w-0 flex-1">{t.a}</p>
                  <ReadAloud text={t.a} small />
                </div>
              ) : t.error ? (
                <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-berry/10 px-4 py-2 text-sm text-berry">
                  {t.error}
                  <button type="button" onClick={() => ask(t.q, thread.filter((x) => x.id !== t.id))} disabled={pending} className="font-bold underline" style={{ minHeight: 0 }}>
                    Try again
                  </button>
                </p>
              ) : (
                <p className="w-fit animate-pulse rounded-2xl bg-sky/10 px-4 py-2">🦉 Nova is thinking…</p>
              )}
            </li>
          ))}
        </ol>
      )}
      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {suggestions.map((q) => (
            <button key={q} type="button" onClick={() => ask(q)} disabled={pending} className="rounded-full bg-cream px-3 py-2 text-left text-sm font-semibold hover:bg-sun/40">
              {q}
            </button>
          ))}
        </div>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(text);
        }}
        className="flex gap-2"
      >
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
          placeholder="Ask anything about it…"
          aria-label="Ask Nova a follow-up question"
          className="min-w-0 flex-1 rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3"
        />
        {dictation.supported && (
          <button
            type="button"
            onClick={dictation.listening ? dictation.stop : dictation.start}
            aria-label={dictation.listening ? "Stop listening" : "Say your question"}
            className={`grid size-12 shrink-0 place-items-center rounded-2xl text-xl ${dictation.listening ? "animate-pulse bg-berry text-white" : "bg-cream"}`}
            style={{ minHeight: 0 }}
          >
            🎤
          </button>
        )}
        <button type="submit" disabled={!text.trim() || pending} className="btn btn-primary shrink-0">
          Ask
        </button>
      </form>
    </section>
  );
}

function Lens({ emoji, title, text, tint }: { emoji: string; title: string; text: string; tint: string }) {
  return (
    <article className={`card p-5 ${tint}`}>
      <p className="font-display text-xl font-semibold">{emoji} {title}</p>
      <p className="mt-2 text-sm">{text}</p>
    </article>
  );
}
