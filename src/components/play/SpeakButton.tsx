"use client";

import { useState } from "react";
import { LANG_INFO, type Lang } from "@/lib/languages";
import { speakIn, speechId, useIsSpeaking } from "./speakIn";

/** A speaker icon that stands out on any background (the 🔊 emoji is grey and easy to miss). */
export function SpeakerIcon({ className = "size-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M3.5 9.5h3.8L12 5.5v13l-4.7-4H3.5z" fill="currentColor" />
      <path d="M15.8 9a4.2 4.2 0 0 1 0 6" />
      <path d="M18.6 6.2a8.2 8.2 0 0 1 0 11.6" />
    </svg>
  );
}

const BOX = { sm: "size-10 text-lg", md: "size-12 text-2xl", lg: "size-16 text-3xl", xl: "size-20 text-4xl" } as const;
const GLYPH = { sm: "size-5", md: "size-6", lg: "size-8", xl: "size-10" } as const;

/**
 * The “hear it” button: plays a word in a native voice (🐢 = slowly) and glows while it speaks.
 * Always shown — if a browser has no voices at all, tapping says so instead of failing silently.
 */
export function SpeakButton({
  text,
  lang,
  slow = false,
  label,
  size = "md",
  className = "",
}: {
  text: string;
  lang: Lang;
  slow?: boolean;
  /** Visible text next to the icon, e.g. “Listen”. Without it the button is a square icon. */
  label?: string;
  size?: keyof typeof BOX;
  className?: string;
}) {
  const speaking = useIsSpeaking(speechId(text, lang, slow));
  const [silent, setSilent] = useState(false);
  const tone = slow ? "border-2 border-ink/10 bg-paper text-ink shadow-[0_4px_0_0_rgb(31_22_64/0.18)]" : "bg-sky text-white shadow-[0_4px_0_0_#1d6fd6]";
  const shape = label
    ? `inline-flex items-center gap-2 rounded-2xl px-4 py-2 font-display font-semibold ${size === "sm" ? "text-sm" : "text-base"}`
    : `grid shrink-0 place-items-center rounded-2xl ${BOX[size]}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setSilent(!speakIn(text, lang, slow))}
        aria-label={`${slow ? "Listen slowly to" : "Listen to"} “${text}” in ${LANG_INFO[lang].name}`}
        className={`${shape} ${tone} transition active:translate-y-0.5 active:shadow-none ${speaking ? "ring-4 ring-sky/40" : ""} ${className}`}
        style={label ? undefined : { minHeight: 0 }}
      >
        {slow ? (
          <span className={speaking ? "animate-pulse" : ""} aria-hidden>🐢</span>
        ) : (
          <SpeakerIcon className={`${label ? "size-5" : GLYPH[size]} ${speaking ? "animate-pulse" : ""}`} />
        )}
        {label}
      </button>
      {silent && (
        <span role="status" className="text-xs font-semibold text-berry">
          🔇 This browser can&apos;t play voices — try Chrome, Edge or Safari.
        </span>
      )}
    </>
  );
}
