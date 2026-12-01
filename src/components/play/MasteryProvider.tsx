"use client";

import { createContext, use, useCallback, useRef, useState, type ReactNode } from "react";
import { celebrateConcept, type CelebrateResult } from "@/app/actions/progress";
import { getConcept } from "@/lib/curriculum";
import { useProgress } from "./ProgressProvider";

interface Toast extends CelebrateResult {
  key: number;
}

interface MasteryContextValue {
  /** Fire when the child reaches an activity's “Aha!” moment. Idempotent per session. */
  celebrate: (conceptId: string) => void;
  /** Show a lightweight custom toast (e.g. compound discovered). */
  notify: (title: string, body?: string, xp?: number) => void;
}

const MasteryContext = createContext<MasteryContextValue | null>(null);

export function useMastery(): MasteryContextValue {
  const ctx = use(MasteryContext);
  if (!ctx) throw new Error("useMastery must be used inside <MasteryProvider>");
  return ctx;
}

export function MasteryProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const celebrated = useRef(new Set<string>());
  const counter = useRef(0);
  const progress = useProgress();

  const push = useCallback((toast: Omit<Toast, "key">) => {
    const key = ++counter.current;
    // Ignore an identical toast that is already showing, keep at most two on screen.
    setToasts((t) => (t.some((x) => x.title === toast.title) ? t : [...t.slice(-1), { ...toast, key }]));
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), toast.formula ? 6500 : 4500);
  }, []);

  const dismiss = useCallback((key: number) => setToasts((t) => t.filter((x) => x.key !== key)), []);

  const celebrate = useCallback(
    (conceptId: string) => {
      if (celebrated.current.has(conceptId)) return;
      const concept = getConcept(conceptId);
      if (!concept) return;
      celebrated.current.add(conceptId);
      navigator.vibrate?.([30, 40, 60]);
      // Award locally FIRST, so the toast can only ever show XP that is
      // already saved. The server call below is a fire-and-forget backup
      // for the leaderboard and Daily 60 — it never decides the toast.
      const res = progress.discover(conceptId);
      push({
        ok: true,
        isNew: res.isNew,
        xp: res.xp,
        title: concept.title,
        formula: concept.formula,
        bigIdea: concept.bigIdea,
      });
      void celebrateConcept(conceptId).catch(() => {});
    },
    [push, progress],
  );

  const notify = useCallback(
    (title: string, body?: string, xp = 0) => {
      // Save the XP before showing the toast — a toast must never promise
      // XP that isn't already in the progress store.
      const awarded = progress.awardXp(xp);
      push({ ok: true, isNew: true, xp: awarded, title, bigIdea: body });
    },
    [push, progress],
  );

  return (
    <MasteryContext value={{ celebrate, notify }}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-3 top-[calc(4.25rem+env(safe-area-inset-top))] z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:w-96 lg:bottom-24 lg:top-auto"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div key={t.key} role="status" className="pointer-events-auto relative w-full max-w-md animate-pop rounded-3xl bg-ink p-4 pr-10 text-white shadow-2xl">
            <button
              type="button"
              onClick={() => dismiss(t.key)}
              style={{ minHeight: 0 }}
              className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-white/10 text-sm hover:bg-white/20"
              aria-label="Dismiss"
            >
              ✕
            </button>
            <div className="flex items-start gap-3">
              <span className="text-3xl" aria-hidden>{t.formula ? "💡" : "✨"}</span>
              <div className="flex-1">
                <p className="font-display text-lg font-semibold">
                  {t.formula ? "Aha! " : ""}
                  {t.title}
                </p>
                {t.bigIdea && <p className="text-sm text-white/80">{t.bigIdea}</p>}
                {t.formula && (
                  <p className="mt-2 rounded-xl bg-white/10 px-3 py-2 font-mono text-sm">
                    🔓 Formula unlocked: {t.formula}
                  </p>
                )}
              </div>
              {t.xp > 0 && <span className="chip bg-sun text-ink">+{t.xp} XP</span>}
            </div>
          </div>
        ))}
      </div>
    </MasteryContext>
  );
}
