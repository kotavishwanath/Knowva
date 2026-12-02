"use client";

import { createContext, use, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import {
  awardXp as awardXpPure,
  completeTutorial as completeTutorialPure,
  discoverConcept as discoverConceptPure,
  emptyClientProgress,
  loadClientProgress,
  markTaught as markTaughtPure,
  progressKey,
  recordCompound as recordCompoundPure,
  recordReview as recordReviewPure,
  recordTrick as recordTrickPure,
  saveClientProgress,
  setLanguages as setLanguagesPure,
  type ClientProgress,
} from "@/lib/client-progress";
import type { LanguageState } from "@/lib/languages";

/**
 * The progress store lives in a module-level external store (one per
 * browser tab) so every component — hub, /parents, Bloop, tricks, languages
 * — reads the same state and re-renders the moment any award lands.
 * It is keyed by learner id and persisted to localStorage on every change.
 * Because the store (not the server) is the source of truth, navigating
 * between pages can never zero or disagree about progress.
 */

const EMPTY: ClientProgress = emptyClientProgress();

let learnerId: string | null = null;
let current: ClientProgress = EMPTY;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function getSnapshot(): ClientProgress {
  return current;
}

function getServerSnapshot(): ClientProgress {
  return EMPTY;
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

function bindLearner(id: string | null) {
  if (id === learnerId) return;
  learnerId = id;
  current = id && typeof window !== "undefined" ? loadClientProgress(id) : EMPTY;
  emit();
}

function mutate<T>(fn: (draft: ClientProgress) => T): T {
  const next: ClientProgress =
    typeof structuredClone === "function" ? structuredClone(current) : JSON.parse(JSON.stringify(current));
  const result = fn(next);
  current = next;
  if (learnerId && typeof window !== "undefined") saveClientProgress(learnerId, next);
  emit();
  return result;
}

export interface ProgressApi {
  state: ClientProgress;
  discover: (conceptId: string, opts?: { awardXp?: boolean }) => { isNew: boolean; xp: number };
  markTaught: (conceptId: string) => void;
  recordCompound: (compoundId: string) => boolean;
  recordTrick: (trickId: string) => number;
  recordReview: (conceptId: string, correct: boolean) => { lockedIn: boolean };
  awardXp: (n: number) => number;
  setLanguages: (next: LanguageState) => void;
  completeTutorial: (tutorialId: string, score: number) => { awarded: boolean; xp: number };
}

const ProgressContext = createContext<ProgressApi | null>(null);

export function useProgress(): ProgressApi {
  const ctx = use(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside <ProgressProvider>");
  return ctx;
}

export function ProgressProvider({ learnerId: id, children }: { learnerId?: string | null; children: ReactNode }) {
  // Bind before children render so their first snapshot is this learner's
  // (when the id isn't known yet, <ProgressLearner> binds it later).
  if (id !== undefined && typeof window !== "undefined") bindLearner(id);

  // Keep other tabs in sync: a write in another tab re-reads here.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (learnerId && e.key === progressKey(learnerId)) {
        current = loadClientProgress(learnerId);
        emit();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const api = useMemo<ProgressApi>(
    () => ({
      state,
      discover: (conceptId, opts) => mutate((d) => discoverConceptPure(d, conceptId, opts)),
      markTaught: (conceptId) => mutate((d) => markTaughtPure(d, conceptId)),
      recordCompound: (compoundId) => mutate((d) => recordCompoundPure(d, compoundId)),
      recordTrick: (trickId) => mutate((d) => recordTrickPure(d, trickId)),
      recordReview: (conceptId, correct) => mutate((d) => recordReviewPure(d, conceptId, correct)),
      awardXp: (n) => mutate((d) => awardXpPure(d, n)),
      setLanguages: (next) => mutate((d) => setLanguagesPure(d, next)),
      completeTutorial: (tutorialId, score) => mutate((d) => completeTutorialPure(d, tutorialId, score)),
    }),
    [state],
  );

  return <ProgressContext value={api}>{children}</ProgressContext>;
}

/**
 * Binds the store to a learner that is resolved later — e.g. from the cookie inside a
 * <Suspense> boundary — so reading the cookie never blocks prerendering the page shell.
 */
export function ProgressLearner({ id }: { id: string | null }) {
  useEffect(() => bindLearner(id), [id]);
  return null;
}
