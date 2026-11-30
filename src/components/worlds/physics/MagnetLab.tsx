"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { pick } from "@/lib/tricks";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";

const OBJECTS = [
  { id: "clip", emoji: "📎", name: "paper clip", magnetic: true, why: "Paper clips are steel — steel contains iron." },
  { id: "teddy", emoji: "🧸", name: "teddy bear", magnetic: false, why: "Fluffy fabric isn't metal at all." },
  { id: "nail", emoji: "🔩", name: "steel screw", magnetic: true, why: "Steel screws contain iron." },
  { id: "foil", emoji: "🌯", name: "kitchen foil", magnetic: false, why: "Tricky! Foil is aluminium — a metal, but NOT a magnetic one." },
  { id: "spoon", emoji: "🥄", name: "steel spoon", magnetic: true, why: "Steel cutlery is mostly iron." },
  { id: "pencil", emoji: "✏️", name: "pencil", magnetic: false, why: "Wood and graphite aren't magnetic." },
  { id: "scissors", emoji: "✂️", name: "scissors", magnetic: true, why: "The blades are steel." },
  { id: "duck", emoji: "🦆", name: "rubber duck", magnetic: false, why: "Rubber isn't magnetic." },
  { id: "ring", emoji: "💍", name: "gold ring", magnetic: false, why: "Gold is a metal, but magnets don't attract it." },
  { id: "cup", emoji: "🥤", name: "plastic cup", magnetic: false, why: "Plastic isn't magnetic." },
] as const;
type ObjectId = (typeof OBJECTS)[number]["id"];
type Pole = "N" | "S";

function newPoleRound(): { fixed: Pole; moving: Pole } {
  return { fixed: pick(["N", "S"] as const), moving: pick(["N", "S"] as const) };
}

function BarMagnet({ left, right }: { left: Pole; right: Pole }) {
  const color = (p: Pole) => (p === "N" ? "bg-berry" : "bg-sky");
  return (
    <div className="flex h-14 w-36 overflow-hidden rounded-xl font-display text-2xl font-bold text-white shadow">
      <span className={`grid flex-1 place-items-center ${color(left)}`}>{left}</span>
      <span className={`grid flex-1 place-items-center ${color(right)}`}>{right}</span>
    </div>
  );
}

/** Sprouts & Explorers: which things a magnet picks up — and (Explorers) which poles attract or repel. */
export function MagnetLab({ lens }: { lens: AgeTier }) {
  const explorers = lens === "explorers";
  const [stuck, setStuck] = useState<Set<ObjectId>>(new Set());
  const [notStuck, setNotStuck] = useState<Set<ObjectId>>(new Set());
  const [last, setLast] = useState<{ id: ObjectId; predicted?: boolean } | null>(null);
  const [predictFor, setPredictFor] = useState<ObjectId | null>(null);
  const [itemScore, setItemScore] = useState(0);
  const [poles, setPoles] = useState(newPoleRound);
  const [poleGuess, setPoleGuess] = useState<"attract" | "repel" | null>(null);
  const [poleScore, setPoleScore] = useState(0);
  const { celebrate } = useMastery();
  const report = useReportState();
  const speak = useSpeak();

  const tested = stuck.size + notStuck.size;
  const poleTruth = poles.fixed !== poles.moving ? "attract" : "repel";

  useEffect(() => {
    report(`Magnet lab (${lens}): ${tested}/${OBJECTS.length} objects tested. Sticks: ${[...stuck].join(", ") || "none"}. ${explorers ? `Pole game: ${poles.fixed} meets ${poles.moving}, guess ${poleGuess ?? "none"}, score ${poleScore}.` : ""}`);
  }, [lens, tested, stuck, explorers, poles, poleGuess, poleScore, report]);

  function maybeCelebrate(items: number, poleRight: number) {
    if (items >= OBJECTS.length && (!explorers || poleRight >= 3)) celebrate("magnets");
  }

  function test(id: ObjectId, predicted?: boolean) {
    const o = OBJECTS.find((x) => x.id === id)!;
    setLast({ id, predicted });
    setPredictFor(null);
    if (o.magnetic) {
      setStuck((s) => new Set(s).add(id));
      buzz([15, 20, 40]);
    } else {
      setNotStuck((s) => new Set(s).add(id));
      buzz(60);
    }
    let score = itemScore;
    if (predicted !== undefined && predicted === o.magnetic) {
      score += 1;
      setItemScore(score);
    }
    if (!explorers) void speak(o.magnetic ? `Click! The ${o.name} sticks to the magnet!` : `The ${o.name} doesn't stick.`);
    maybeCelebrate(tested + (stuck.has(id) || notStuck.has(id) ? 0 : 1), poleScore);
  }

  function tap(id: ObjectId) {
    if (stuck.has(id) || notStuck.has(id)) return;
    if (explorers) setPredictFor(id);
    else test(id);
  }

  function guessPoles(g: "attract" | "repel") {
    setPoleGuess(g);
    if (g === poleTruth) {
      buzz([20, 30, 60]);
      const n = poleScore + 1;
      setPoleScore(n);
      maybeCelebrate(tested, n);
    } else buzz(80);
  }

  const lastObj = last ? OBJECTS.find((o) => o.id === last.id) : null;
  const predictObj = predictFor ? OBJECTS.find((o) => o.id === predictFor) : null;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <div className="card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <p className="label">🧲 What does a magnet pick up?</p>
            <span className="chip bg-sun/40">Tested {tested}/{OBJECTS.length}</span>
          </div>
          <div className="flex min-h-28 flex-wrap items-center justify-center gap-1 rounded-3xl bg-berry/10 p-3">
            <span className="text-6xl" aria-hidden>🧲</span>
            {[...stuck].map((id) => (
              <span key={id} className="animate-pop text-4xl">{OBJECTS.find((o) => o.id === id)!.emoji}</span>
            ))}
          </div>
          <div className="grid grid-cols-5 gap-2">
            {OBJECTS.map((o) => {
              const done = stuck.has(o.id) || notStuck.has(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  onClick={() => tap(o.id)}
                  aria-label={o.name}
                  disabled={stuck.has(o.id)}
                  className={`grid aspect-square place-items-center rounded-2xl text-4xl transition ${stuck.has(o.id) ? "opacity-20" : notStuck.has(o.id) ? "bg-ink/5 grayscale" : predictFor === o.id ? "bg-sun ring-4 ring-ink/20" : "bg-cream hover:scale-105"} ${last?.id === o.id && !o.magnetic ? "animate-wiggle" : ""}`}
                >
                  {o.emoji}
                  {done && !stuck.has(o.id) && <span className="sr-only">(not magnetic)</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="card space-y-4 p-5">
          {predictObj ? (
            <div className="space-y-3">
              <p className="font-display text-2xl font-semibold">{predictObj.emoji} Will the {predictObj.name} stick?</p>
              <div className="grid grid-cols-2 gap-2">
                <button type="button" onClick={() => test(predictObj.id, true)} className="btn btn-ghost">🧲 Yes, it sticks</button>
                <button type="button" onClick={() => test(predictObj.id, false)} className="btn btn-ghost">❌ No</button>
              </div>
            </div>
          ) : lastObj ? (
            <div className={`animate-pop rounded-2xl p-4 ${lastObj.magnetic ? "bg-leaf/15 text-leaf-ink" : "bg-cream"}`} key={lastObj.id}>
              <p className="font-display text-2xl font-bold">{lastObj.emoji} {lastObj.magnetic ? "CLICK — it sticks!" : "Nope, it doesn't stick."}</p>
              {last?.predicted !== undefined && <p className="text-sm font-semibold">{last.predicted === lastObj.magnetic ? "✅ Your prediction was right!" : "😮 Not what you predicted!"}</p>}
              <p className="text-sm text-ink">{lastObj.why}</p>
            </div>
          ) : (
            <p className={`font-display font-semibold ${explorers ? "text-xl" : "text-3xl"}`}>{explorers ? "Tap an object, predict, then test it!" : "Tap a thing to test it with the magnet! 🧲"}</p>
          )}
          {explorers && <p className="text-sm">Predictions right: <strong>{itemScore}</strong></p>}
          <p className="rounded-2xl bg-cream p-3 text-sm">
            🧠 <strong>Trick:</strong> Magnets grab <strong>iron</strong> and things made with it (like steel). Not every metal is magnetic — gold, foil and copper aren&apos;t!
          </p>
        </div>
      </div>

      {explorers && (
        <div className="card space-y-4 p-5">
          <div className="flex items-center justify-between">
            <p className="label">↔️ Pole game: push or pull?</p>
            <span className="chip bg-sun/40">✅ {Math.min(poleScore, 3)}/3</span>
          </div>
          <div className="flex items-center justify-center gap-2 py-4">
            <BarMagnet left={poles.fixed === "N" ? "S" : "N"} right={poles.fixed} />
            <div className={`flex items-center transition-all duration-700 ${poleGuess === null ? "ml-10" : poleTruth === "attract" ? "ml-0" : "ml-24"}`}>
              <BarMagnet left={poles.moving} right={poles.moving === "N" ? "S" : "N"} />
            </div>
          </div>
          <p className="text-center font-semibold">The {poles.fixed} pole faces the {poles.moving} pole. What happens?</p>
          {poleGuess === null ? (
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => guessPoles("attract")} className="btn btn-ghost">🤝 Pull together</button>
              <button type="button" onClick={() => guessPoles("repel")} className="btn btn-ghost">↔️ Push apart</button>
            </div>
          ) : (
            <div className={`animate-pop rounded-2xl p-3 text-sm font-semibold ${poleGuess === poleTruth ? "bg-leaf/15 text-leaf-ink" : "bg-berry/10 text-berry"}`}>
              {poleTruth === "attract" ? "They SNAP together — opposite poles attract." : "They PUSH apart — like poles repel."}{" "}
              <button type="button" onClick={() => { setPoles(newPoleRound()); setPoleGuess(null); }} className="underline">Try another →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
