"use client";

import { useCallback, useRef } from "react";
import { getNarrationUrl } from "@/app/actions/narration";

function browserSpeak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.92;
  u.pitch = 1.15;
  window.speechSynthesis.speak(u);
}

/**
 * Voice narration for pre-readers. Uses a cached TTS clip from Vercel Blob when
 * available, falling back to the browser's built-in speech synthesis.
 */
export function useSpeak() {
  const cache = useRef(new Map<string, string | null>());
  const current = useRef<HTMLAudioElement | null>(null);
  const serverTts = useRef(true);

  return useCallback(async (text: string) => {
    current.current?.pause();
    let url = cache.current.get(text);
    if (url === undefined && serverTts.current) {
      const TIMEOUT = Symbol("timeout");
      const res = await Promise.race([
        getNarrationUrl(text).catch(() => null),
        new Promise<typeof TIMEOUT>((resolve) => window.setTimeout(() => resolve(TIMEOUT), 2500)),
      ]);
      // A timeout usually means the clip is still being generated — retry next time.
      url = res === TIMEOUT ? null : res;
      if (res !== TIMEOUT) cache.current.set(text, url);
      // `null` means server TTS isn't configured (or is rate-limited): use the browser voice from now on.
      if (res === null) serverTts.current = false;
    }
    if (url) {
      try {
        const audio = new Audio(url);
        current.current = audio;
        await audio.play();
        return;
      } catch {
        // Autoplay blocked or network error: fall through to speech synthesis.
      }
    }
    browserSpeak(text);
  }, []);
}

export function buzz(pattern: number | number[] = 20) {
  if (typeof navigator !== "undefined") navigator.vibrate?.(pattern);
}
