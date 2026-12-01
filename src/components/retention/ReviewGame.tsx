"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { submitReview } from "@/app/actions/progress";
import type { AgeTier } from "@/lib/tiers";
import { buzz, useSpeak } from "@/components/play/useSpeak";
import { useProgress } from "@/components/play/ProgressProvider";

export interface ReviewCard {
  conceptId: string;
  title: string;
  q: string;
  options: string[];
  answer: number;
  why: string;
}

const SECONDS = 60;

export function ReviewGame({ cards, tier, practice }: { cards: ReviewCard[]; tier: AgeTier; practice: boolean }) {
  const [started, setStarted] = useState(false);
  const [left, setLeft] = useState(SECONDS);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState({ right: 0, xp: 0, lockedIn: 0 });
  const [, startTransition] = useTransition();
  const router = useRouter();
  const speak = useSpeak();
  const progress = useProgress();
  const sprouts = tier === "sprouts";

  const done = idx >= cards.length || left <= 0;
  const card = cards[idx];

  useEffect(() => {
    if (!started || done) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => window.clearInterval(id);
  }, [started, done]);

  function begin() {
    setStarted(true);
    if (sprouts && cards[0]) void speak(cards[0].q);
  }

  function choose(i: number) {
    if (picked !== null || !card) return;
    setPicked(i);
    const correct = i === card.answer;
    buzz(correct ? [20, 20, 50] : 80);
    if (sprouts) void speak(correct ? "Yes! " + card.why : "Good try! " + card.why);
    startTransition(async () => {
      const res = await submitReview({ conceptId: card.conceptId, correct, practice });
      if (res.ok) {
        // Mirror the award locally so the XP and the 3 → 14 → 30-day
        // schedule show in the hub and /parents even if the server
        // backup write lands on a different lambda instance.
        progress.awardXp(res.xp);
        if (!practice) progress.recordReview(card.conceptId, correct);
      }
      setScore((s) => ({
        right: s.right + (correct ? 1 : 0),
        xp: s.xp + (res.ok ? res.xp : 0),
        lockedIn: s.lockedIn + (res.ok && res.lockedIn ? 1 : 0),
      }));
    });
  }

  function next() {
    const n = idx + 1;
    setIdx(n);
    setPicked(null);
    if (sprouts && cards[n]) void speak(cards[n].q);
  }

  function again() {
    // Finished real reviews are saved — reload to get a fresh practice round from the server.
    if (!practice) return router.refresh();
    setIdx(0);
    setPicked(null);
    setLeft(SECONDS);
    setScore({ right: 0, xp: 0, lockedIn: 0 });
    setStarted(true);
    if (sprouts && cards[0]) void speak(cards[0].q);
  }

  if (cards.length === 0) return <p className="card p-6">No puzzles yet — go discover something!</p>;

  if (!started) {
    return (
      <div className="card flex flex-col items-center gap-4 p-10 text-center">
        <span className="text-7xl">⏱️</span>
        <p className="font-display text-2xl font-semibold">{cards.length} puzzle{cards.length > 1 ? "s" : ""} · 60 seconds</p>
        <button type="button" onClick={begin} className="btn btn-sun text-xl">Start!</button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="card animate-pop space-y-3 p-6 text-center sm:p-10">
        <span className="text-7xl">{score.right === cards.length ? "🏆" : "🌟"}</span>
        <p className="font-display text-3xl font-bold">
          {score.right}/{cards.length} correct
        </p>
        {score.xp > 0 && <p className="chip mx-auto bg-sun">+{score.xp} XP</p>}
        {score.lockedIn > 0 && <p className="text-leaf-ink">🔒 {score.lockedIn} concept{score.lockedIn > 1 ? "s" : ""} locked in for life!</p>}
        {!practice && <p className="text-sm text-ink-soft">Correct answers come back later (14 → 30 days). Misses return tomorrow.</p>}
        <div className="flex flex-col justify-center gap-3 pt-3 sm:flex-row">
          <button type="button" onClick={again} className="btn btn-sun">
            🔁 {practice ? "Play again" : "Practice round"}
          </button>
          <Link href="/play" className="btn btn-primary">
            🗺️ Back to the worlds
          </Link>
          <Link href="/play/teach" className="btn btn-ghost">
            👾 Teach Bloop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card space-y-5 p-6">
      <div className="flex items-center justify-between">
        <span className="chip bg-cream">{idx + 1}/{cards.length} · {card.title}</span>
        <span className={`font-mono text-2xl font-bold ${left <= 10 ? "text-berry" : ""}`}>⏱ {left}s</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-ink/10">
        <div className="h-full bg-grape transition-all duration-1000" style={{ width: `${(left / SECONDS) * 100}%` }} />
      </div>
      <div className="flex items-start gap-3">
        <p className={`flex-1 font-display font-semibold ${sprouts ? "text-5xl" : "text-2xl"}`}>{card.q}</p>
        {sprouts && (
          <button type="button" onClick={() => void speak(card.q)} className="text-3xl" aria-label="Hear the question">🔊</button>
        )}
      </div>
      <div className={`grid gap-3 ${card.options.length <= 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
        {card.options.map((o, i) => (
          <button
            key={o}
            type="button"
            onClick={() => choose(i)}
            disabled={picked !== null}
            className={`rounded-2xl px-4 py-4 font-semibold transition ${sprouts ? "text-5xl" : "text-lg"} ${
              picked === null ? "bg-cream hover:bg-sun/40" : i === card.answer ? "bg-leaf text-white" : picked === i ? "bg-berry/20" : "bg-cream opacity-60"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="animate-pop space-y-3">
          <p className="rounded-2xl bg-cream p-3 text-sm">{picked === card.answer ? "✅ " : "💡 "}{card.why}</p>
          <button type="button" onClick={next} className="btn btn-primary">Next →</button>
        </div>
      )}
    </div>
  );
}
