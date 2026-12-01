"use client";

import { useSyncExternalStore } from "react";
import { LANG_INFO, isLang, type Lang } from "@/lib/languages";

/* ───── Saying words out loud with a native voice (browser speech synthesis) ───── */

// Novelty and retro voices (macOS “Eddy”, “Grandma”, “Bubbles”…) are fun but poor models for pronunciation.
const ODD_VOICE = /\b(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|kathy|ralph)\b/i;

/** This browser's voices for a language, best first: native accent (de-DE…), natural/enhanced quality, no novelty voices. */
function voicesFor(lang: Lang): SpeechSynthesisVoice[] {
  const accent = LANG_INFO[lang].voice.toLowerCase();
  return window.speechSynthesis
    .getVoices()
    .flatMap((v) => {
      const code = v.lang.toLowerCase().replace("_", "-");
      if (code !== lang && !code.startsWith(`${lang}-`)) return [];
      const quality = /natural|neural|premium|enhanced/i.test(v.name) ? 3 : /google/i.test(v.name) ? 2 : 0;
      return [{ v, score: (code === accent ? 4 : 2) + quality - (ODD_VOICE.test(v.name) ? 10 : 0) }];
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.v);
}

let current: SpeechSynthesisUtterance | null = null; // a live reference stops Chrome dropping it mid-word
let generation = 0; // only the most recent tap may speak
let speakingId: string | null = null;
const speakingListeners = new Set<() => void>();

function setSpeaking(id: string | null) {
  if (speakingId === id) return;
  speakingId = id;
  speakingListeners.forEach((l) => l());
}

export const speechId = (text: string, lang: Lang, slow = false) => `${lang}|${slow ? "slow" : "normal"}|${text}`;

/** Speaks a word with a native voice for its language. Returns false when this browser can't speak at all. */
export function speakIn(text: string, lang: Lang, slow = false): boolean {
  const synth = typeof window === "undefined" ? undefined : window.speechSynthesis;
  if (!synth || typeof SpeechSynthesisUtterance === "undefined") return false;
  const id = speechId(text, lang, slow);
  // The best two voices, then the browser's own pick for the language (e.g. when a network voice fails offline).
  const candidates: (SpeechSynthesisVoice | undefined)[] = [...voicesFor(lang).slice(0, 2), undefined];
  const gen = ++generation;

  const say = (attempt: number) => {
    if (gen !== generation) return; // a newer word was tapped in the meantime
    const u = new SpeechSynthesisUtterance(text);
    u.lang = LANG_INFO[lang].voice;
    const voice = candidates[attempt];
    if (voice) u.voice = voice;
    u.rate = slow ? 0.6 : 0.9;
    u.onstart = () => {
      if (current === u) setSpeaking(id);
    };
    u.onend = () => {
      if (current === u) setSpeaking(null);
    };
    u.onerror = (e) => {
      if (current !== u) return;
      if (e.error !== "interrupted" && e.error !== "canceled" && e.error !== "not-allowed" && attempt + 1 < candidates.length) say(attempt + 1);
      else setSpeaking(null);
    };
    current = u;
    synth.resume(); // Chrome can get stuck "paused" after the tab was in the background
    synth.speak(u);
  };

  setSpeaking(id);
  if (synth.speaking || synth.pending) {
    current = null; // ignore the interrupted word's events
    synth.cancel();
    // Chrome can swallow an utterance queued in the same tick as cancel().
    window.setTimeout(() => say(0), 80);
  } else {
    say(0);
  }
  // Never leave a button looking busy if the browser stays silent.
  window.setTimeout(() => {
    if (speakingId === id && !synth.speaking && !synth.pending) setSpeaking(null);
  }, 4000);
  return true;
}

let primed = false;
function subscribeSpeaking(cb: () => void) {
  speakingListeners.add(cb);
  if (!primed) {
    primed = true;
    // Chrome loads its voices lazily — ask early so the very first tap already gets the native voice.
    window.speechSynthesis?.getVoices();
  }
  return () => {
    speakingListeners.delete(cb);
  };
}

/** True while this exact word (at this speed) is being spoken — used to animate its button. */
export function useIsSpeaking(id: string): boolean {
  return useSyncExternalStore(subscribeSpeaking, () => speakingId === id, () => false);
}

const KEY = "knowva:learning-lang";
const EVENT = "knowva-lang";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

/** The language the child chose in Language Quest (null until they pick one). Hydration-safe. */
export function useLearningLang(): Lang | null {
  const v = useSyncExternalStore(
    subscribe,
    () => window.localStorage.getItem(KEY),
    () => null,
  );
  return v && isLang(v) ? v : null;
}

export function rememberLearningLang(lang: Lang) {
  window.localStorage.setItem(KEY, lang);
  window.dispatchEvent(new Event(EVENT));
}
