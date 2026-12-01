"use client";

import { useEffect, useState } from "react";
import { useReportState } from "@/components/play/WorldShell";
import { buzz, useSpeak } from "@/components/play/useSpeak";
import { GoalChip, Options, rng, useGoal } from "@/components/play/kit";

const FRIENDS = [
  { who: "🐶", food: "🦴", name: "Puppy", treat: "bones" },
  { who: "🐱", food: "🐟", name: "Kitty", treat: "fish" },
  { who: "🐰", food: "🥕", name: "Bunny", treat: "carrots" },
  { who: "🐻", food: "🍯", name: "Bear", treat: "honey pots" },
  { who: "🐵", food: "🍌", name: "Monkey", treat: "bananas" },
] as const;
const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const GOAL = 4;

function roundFor(round: number) {
  const r = rng(round + 11);
  const friend = FRIENDS[round % FRIENDS.length];
  const n = r(1, round < 3 ? 5 : 10);
  const mode = round % 2 === 0 ? ("feed" as const) : ("count" as const);
  const wrong = [...new Set([n + 1 > 10 ? n - 2 : n + 1, n - 1 < 1 ? n + 2 : n - 1])];
  const options = [n, ...wrong].map(String);
  const shift = r(0, options.length - 1);
  return { friend, n, mode, options: [...options.slice(shift), ...options.slice(0, shift)], answer: (options.length - shift) % options.length };
}

/** Sprouts: count out treats for hungry animals (one-to-one counting), then say how many without counting from 1. */
export function CountFeed() {
  const [round, setRound] = useState(0);
  const [plate, setPlate] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [fed, setFed] = useState<null | boolean>(null);
  const goal = useGoal("counting-to-ten", GOAL);
  const report = useReportState();
  const speak = useSpeak();
  const q = roundFor(round);

  useEffect(() => {
    report(`Count & feed: ${q.friend.name} wants ${q.n} ${q.friend.treat}. Mode ${q.mode}. On the plate: ${plate}. Score ${goal.score}/${GOAL}.`);
  }, [q, plate, goal.score, report]);

  function add() {
    if (fed !== null || plate >= 10) return;
    const n = plate + 1;
    setPlate(n);
    buzz(10);
    void speak(WORDS[n]);
  }

  function serve() {
    const ok = plate === q.n;
    setFed(ok);
    goal.hit(ok);
    void speak(ok ? `Yum! ${WORDS[q.n]} ${q.friend.treat}. Thank you!` : plate < q.n ? "I'm still hungry! I need more." : "Too many! I'm full.");
  }

  function pick(i: number) {
    setPicked(i);
    const ok = i === q.answer;
    goal.hit(ok);
    void speak(ok ? `Yes! ${WORDS[q.n]}!` : `Let's count together: ${Array.from({ length: q.n }, (_, k) => WORDS[k + 1]).join(", ")}.`);
  }

  function next() {
    const nr = round + 1;
    setRound(nr);
    setPlate(0);
    setPicked(null);
    setFed(null);
    const nq = roundFor(nr);
    void speak(nq.mode === "feed" ? `${nq.friend.name} wants ${WORDS[nq.n]} ${nq.friend.treat}!` : "How many can you see?");
  }

  const finished = q.mode === "feed" ? fed === true : picked === q.answer;
  const tried = q.mode === "feed" ? fed !== null : picked !== null;

  return (
    <div className="card space-y-5 p-4 sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <p className="font-display text-xl font-semibold">{q.mode === "feed" ? `🍽️ Feed ${q.friend.name}` : "👀 How many?"}</p>
        <GoalChip score={goal.score} goal={GOAL} />
      </div>

      {q.mode === "feed" ? (
        <>
          <button
            type="button"
            onClick={() => void speak(`${q.friend.name} wants ${WORDS[q.n]} ${q.friend.treat}!`)}
            className="flex w-full items-center justify-center gap-4 rounded-3xl bg-sky/10 p-4"
            aria-label={`${q.friend.name} wants ${q.n} ${q.friend.treat}. Hear it`}
          >
            <span className={`text-7xl ${fed === true ? "animate-wiggle" : ""}`} aria-hidden>{q.friend.who}</span>
            <span className="rounded-3xl bg-paper px-4 py-2 font-display text-5xl font-bold shadow">
              {q.n} <span aria-hidden>{q.friend.food}</span>
            </span>
          </button>
          <div className="min-h-28 rounded-3xl border-4 border-dashed border-ink/15 bg-cream p-3" aria-label={`${plate} on the plate`}>
            <div className="flex flex-wrap justify-center gap-2">
              {Array.from({ length: plate }, (_, i) => (
                <span key={i} className="grid animate-pop place-items-center text-4xl" aria-hidden>
                  {q.friend.food}
                  <span className="text-xs font-bold text-ink-soft">{i + 1}</span>
                </span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <button type="button" onClick={add} disabled={fed !== null} className="col-span-2 rounded-3xl bg-sun py-4 text-4xl shadow-[0_5px_0_0_#d99a00] disabled:opacity-40" aria-label={`Add one ${q.friend.food}`}>
              ➕ {q.friend.food}
            </button>
            <button type="button" onClick={() => { setPlate(0); setFed(null); }} className="rounded-3xl bg-cream text-3xl" aria-label="Empty the plate">↺</button>
          </div>
          {fed === null ? (
            <button type="button" onClick={serve} disabled={plate === 0} className="btn btn-primary w-full text-2xl">🍽️ Serve!</button>
          ) : null}
        </>
      ) : (
        <>
          <div className="rounded-3xl bg-sky/10 p-4">
            <div className="mx-auto grid max-w-xs grid-cols-5 place-items-center gap-2">
              {Array.from({ length: q.n }, (_, i) => (
                <span key={i} className="text-4xl" aria-hidden>{q.friend.food}</span>
              ))}
            </div>
          </div>
          <Options options={q.options} answer={q.answer} picked={picked} onPick={pick} big cols="grid-cols-3" />
        </>
      )}

      {tried && (
        <div className={`animate-pop space-y-3 rounded-2xl p-3 text-center font-display text-2xl ${finished ? "bg-leaf/15" : "bg-sun/25"}`}>
          <p>{finished ? `🎉 Yes — ${q.n}!` : q.mode === "feed" ? (plate < q.n ? "😋 More please!" : "🤢 Too many!") : `It's ${q.n}! 🔢`}</p>
          {finished || q.mode === "count" ? (
            <button type="button" onClick={next} className="btn btn-sun kv-glow w-full">Next friend →</button>
          ) : (
            <button type="button" onClick={() => setFed(null)} className="btn btn-ghost w-full">Try again</button>
          )}
        </div>
      )}
    </div>
  );
}
