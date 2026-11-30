"use client";

import { useEffect, useState } from "react";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

type Stage = "ice" | "water" | "cloud" | "rain";

const LINES = {
  start: "Look! An ice cube. Tap the sun to warm it up!",
  melt: "The warm sun is melting the ice. Now it's water! Splash!",
  evaporate: "More sun! The water is floating up, up, up into a cloud!",
  condense: "Brrr! The cloud got cold and it's raining. Pitter patter!",
  freeze: "Brrr! The water froze back into ice!",
  alreadyIce: "The ice is already super cold. Try the sun!",
  higher: "The cloud floats higher and higher. Make it cold to bring the water back!",
  done: "Wow! You made ice, water, cloud and rain. That's the water cycle!",
} as const;

/** Sprouts lens: 100% voice + touch. Ice → water → cloud → rain. */
export function SunnyIce() {
  const [stage, setStage] = useState<Stage>("ice");
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const speak = useSpeak();
  const { celebrate } = useMastery();
  const report = useReportState();
  const [greeted, setGreeted] = useState(false);

  useEffect(() => {
    report(`Sprouts water-cycle game. Current state: ${stage}. Transitions seen: ${[...seen].join(", ") || "none"}.`);
  }, [stage, seen, report]);

  function say(line: keyof typeof LINES) {
    void speak(LINES[line]);
  }

  function mark(step: string) {
    const next = new Set(seen).add(step);
    setSeen(next);
    if (["melt", "evaporate", "condense"].every((s) => next.has(s))) {
      celebrate("states-of-matter");
      window.setTimeout(() => say("done"), 2200);
    }
  }

  function warm() {
    buzz(15);
    if (stage === "ice") { setStage("water"); mark("melt"); say("melt"); }
    else if (stage === "water" || stage === "rain") { setStage("cloud"); mark("evaporate"); say("evaporate"); }
    else say("higher");
  }

  function cool() {
    buzz(15);
    if (stage === "cloud") { setStage("rain"); mark("condense"); say("condense"); }
    else if (stage === "water" || stage === "rain") { setStage("ice"); say("freeze"); }
    else say("alreadyIce");
  }

  return (
    <div className="card overflow-hidden p-0">
      <div className="relative h-[380px] bg-linear-to-b from-sky/40 to-sky/10">
        <div className="absolute inset-x-0 bottom-0 h-20 bg-leaf/50" />
        {!greeted && stage === "ice" && seen.size === 0 && (
          <button
            type="button"
            className="absolute left-4 top-4 rounded-full bg-paper px-4 py-2 text-3xl shadow"
            aria-label="Hear instructions"
            onClick={() => { setGreeted(true); say("start"); }}
          >
            🔊
          </button>
        )}
        <div className="absolute inset-0 grid place-items-center">
          {stage === "ice" && <span className="text-[9rem] animate-pop" aria-label="Ice cube">🧊</span>}
          {stage === "water" && <span className="mt-40 h-16 w-64 animate-pop rounded-[50%] bg-sky/70" aria-label="Puddle of water" />}
          {stage === "cloud" && (
            <div className="relative -mt-24 animate-float" aria-label="Cloud">
              <span className="text-[9rem]">☁️</span>
              {[0, 1, 2].map((i) => (
                <span key={i} className="absolute bottom-0 text-3xl animate-rise" style={{ left: `${30 + i * 30}%`, animationDelay: `${i * 0.5}s` }}>💨</span>
              ))}
            </div>
          )}
          {stage === "rain" && (
            <div className="relative -mt-24" aria-label="Rain cloud">
              <span className="text-[9rem]">🌧️</span>
              <span className="absolute -bottom-36 left-1/2 h-10 w-56 -translate-x-1/2 rounded-[50%] bg-sky/60" />
            </div>
          )}
        </div>
        <div className="absolute right-4 top-4 flex gap-2" aria-hidden>
          {["melt", "evaporate", "condense"].map((s) => (
            <span key={s} className={`grid size-10 place-items-center rounded-full text-xl ${seen.has(s) ? "bg-sun" : "bg-white/50"}`}>
              {s === "melt" ? "💧" : s === "evaporate" ? "☁️" : "🌧️"}
            </span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 p-5">
        <button type="button" onClick={warm} className="rounded-3xl bg-sun py-6 text-7xl shadow-[0_6px_0_0_#d99a00] transition active:translate-y-1" aria-label="Warm it with the sun">
          ☀️
        </button>
        <button type="button" onClick={cool} className="rounded-3xl bg-sky/30 py-6 text-7xl shadow-[0_6px_0_0_var(--color-sky)] transition active:translate-y-1" aria-label="Cool it down">
          ❄️
        </button>
      </div>
    </div>
  );
}
