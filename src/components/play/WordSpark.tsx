"use client";

import Link from "next/link";
import { useState } from "react";
import { FOREIGN, LANG_INFO, packsForConcept, type Lang } from "@/lib/languages";
import { SpeakButton, SpeakerIcon } from "./SpeakButton";
import { speakIn, useLearningLang } from "./speakIn";

/**
 * A “Did you know?” side note: a word from the current topic in German, Spanish or Italian,
 * with buttons to hear it (normal and slow) — so even non-readers can learn it.
 */
export function WordSpark({ conceptId, world, sprouts = false, className = "" }: { conceptId: string; world?: string; sprouts?: boolean; className?: string }) {
  const packs = packsForConcept(conceptId, world);
  const items = packs.flatMap((p) => p.words.map((w) => ({ w, p })));
  const preferred = useLearningLang();
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<Lang | null>(null);
  const { w, p } = items[i % items.length];
  const lang: Lang = picked ?? (preferred && preferred !== "en" ? preferred : FOREIGN[i % FOREIGN.length]);
  const info = LANG_INFO[lang];
  const word = w[lang];

  return (
    <aside className={`card space-y-3 border-grape/25 bg-linear-to-r from-grape/10 to-sky/10 p-3 sm:p-4 ${className}`} aria-label="Did you know? A word in another language">
      <div className="flex items-start gap-3">
        <span className={`grid shrink-0 place-items-center rounded-2xl bg-paper shadow-sm ${sprouts ? "size-16 text-5xl" : "size-12 text-3xl"}`} aria-hidden>
          {w.e}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-grape-ink">
            💬 Did you know? · {p.emoji} {p.title}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <p className={`font-display leading-snug ${sprouts ? "text-xl" : "text-lg"}`}>
              In {info.name} <span aria-hidden>{info.flag}</span>, <strong>{w.en}</strong> is{" "}
              <strong className="whitespace-nowrap text-grape-ink">{word}</strong>
            </p>
            <span className="flex flex-wrap items-center gap-2">
              <SpeakButton text={word} lang={lang} label="Listen" size={sprouts ? "md" : "sm"} />
              <SpeakButton text={word} lang={lang} slow label="Slowly" size={sprouts ? "md" : "sm"} />
            </span>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {FOREIGN.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => {
              setPicked(l);
              speakIn(w[l], l);
            }}
            aria-pressed={lang === l}
            aria-label={`${LANG_INFO[l].name}: ${w[l]} — tap to hear it`}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${lang === l ? "bg-ink text-white" : "bg-paper"}`}
            style={{ minHeight: 0 }}
          >
            {LANG_INFO[l].flag} {w[l]}
            <SpeakerIcon className={`size-3.5 ${lang === l ? "text-white" : "text-sky"}`} />
          </button>
        ))}
        <button type="button" onClick={() => setI((n) => n + 1)} className="ml-auto rounded-full bg-sun px-3 py-1 text-xs font-bold" style={{ minHeight: 0 }}>
          Next word →
        </button>
        <Link href="/play/teach/languages" className="rounded-full px-2 py-1 text-xs font-bold text-grape-ink underline">
          Practise with Bloop
        </Link>
      </div>
    </aside>
  );
}
