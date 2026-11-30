"use client";

import { useEffect, useState } from "react";
import type { AgeTier } from "@/lib/tiers";
import { pick, rint } from "@/lib/tricks";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";
import { buzz } from "@/components/play/useSpeak";

interface Side {
  x: number;
  k: number;
}
interface Puzzle {
  left: Side;
  right: Side;
  answer: number;
}

const GOAL = 3;

function makePuzzle(lens: AgeTier): Puzzle {
  const x = rint(1, 7);
  const kind = lens === "builders" ? pick(["add", "times", "two-step"] as const) : pick(["two-step", "both-sides", "both-sides"] as const);
  if (kind === "add") {
    const b = rint(1, 9);
    return { left: { x: 1, k: b }, right: { x: 0, k: x + b }, answer: x };
  }
  if (kind === "times") {
    const a = rint(2, 5);
    return { left: { x: a, k: 0 }, right: { x: 0, k: a * x }, answer: x };
  }
  if (kind === "two-step") {
    const a = rint(2, 4);
    const b = rint(1, 8);
    return { left: { x: a, k: b }, right: { x: 0, k: a * x + b }, answer: x };
  }
  const c = rint(1, 3);
  const a = c + rint(1, 3);
  const b = rint(0, 6);
  const d = (a - c) * x + b;
  return { left: { x: a, k: b }, right: { x: c, k: d }, answer: x };
}

const sideText = (s: Side) => {
  const parts = [s.x ? `${s.x === 1 ? "" : s.x}x` : "", s.k || !s.x ? String(s.k) : ""].filter(Boolean);
  return parts.join(" + ");
};

function Pan({ side }: { side: Side }) {
  const boxes = Math.min(side.x, 8);
  const blocks = Math.min(side.k, 24);
  return (
    <div className="flex min-h-24 w-full flex-wrap content-end items-end justify-center gap-1 rounded-b-[40px] border-4 border-t-0 border-ink/40 bg-paper/80 p-2">
      {Array.from({ length: boxes }, (_, i) => (
        <span key={`x${i}`} className="grid size-9 place-items-center rounded-lg bg-grape font-display font-bold text-white shadow">x</span>
      ))}
      {side.x > 8 && <span className="font-bold">+{side.x - 8}x</span>}
      {Array.from({ length: blocks }, (_, i) => (
        <span key={`k${i}`} className="size-5 rounded bg-sun shadow-[0_2px_0_0_#d99a00]" />
      ))}
      {side.k > 24 && <span className="font-bold">+{side.k - 24}</span>}
    </div>
  );
}

/** Builders & Masters: solve equations by keeping a balance scale level — do the same to both sides. */
export function BalanceScale({ lens }: { lens: AgeTier }) {
  const [puzzle, setPuzzle] = useState<Puzzle>(() => makePuzzle(lens));
  const [left, setLeft] = useState<Side>(puzzle.left);
  const [right, setRight] = useState<Side>(puzzle.right);
  const [amount, setAmount] = useState(1);
  const [steps, setSteps] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [solvedCount, setSolvedCount] = useState(0);
  const [solved, setSolved] = useState(false);
  const { celebrate } = useMastery();
  const report = useReportState();
  const masters = lens === "masters";

  useEffect(() => {
    report(`Balance scale (${lens}): started with ${sideText(puzzle.left)} = ${sideText(puzzle.right)}. Now ${sideText(left)} = ${sideText(right)}. Steps so far: ${steps.join("; ") || "none"}.`);
  }, [lens, puzzle, left, right, steps, report]);

  function apply(nl: Side, nr: Side, label: string) {
    setLeft(nl);
    setRight(nr);
    setSteps((s) => [...s, `${label} → ${sideText(nl)} = ${sideText(nr)}`]);
    setMsg(null);
    buzz(10);
    const isSolved = (a: Side, b: Side) => a.x === 1 && a.k === 0 && b.x === 0;
    if (isSolved(nl, nr) || isSolved(nr, nl)) {
      setSolved(true);
      buzz([30, 30, 80]);
      const n = solvedCount + 1;
      setSolvedCount(n);
      if (n >= GOAL) celebrate("algebra-balance");
    }
  }

  function takeBlocks() {
    if (left.k < amount || right.k < amount) return setMsg(`There aren't ${amount} blocks on both sides to take away.`);
    apply({ ...left, k: left.k - amount }, { ...right, k: right.k - amount }, `− ${amount} from both sides`);
  }

  function divide() {
    if (amount < 2) return setMsg("Dividing by 1 doesn't change anything — pick 2 or more.");
    const ok = [left.x, left.k, right.x, right.k].every((v) => v % amount === 0);
    if (!ok) return setMsg(`Not everything splits into ${amount} equal groups — try a different number (or tidy the blocks first).`);
    apply({ x: left.x / amount, k: left.k / amount }, { x: right.x / amount, k: right.k / amount }, `÷ ${amount} both sides`);
  }

  function takeBox() {
    if (left.x < 1 || right.x < 1) return setMsg("You need an x-box on BOTH sides to take one away.");
    apply({ ...left, x: left.x - 1 }, { ...right, x: right.x - 1 }, "− x from both sides");
  }

  function nextPuzzle() {
    const p = makePuzzle(lens);
    setPuzzle(p);
    setLeft(p.left);
    setRight(p.right);
    setSteps([]);
    setMsg(null);
    setSolved(false);
    setAmount(1);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
      <div className="card space-y-4 p-5">
        <div className="flex items-center justify-between">
          <p className="label">⚖️ Keep it balanced</p>
          <span className="chip bg-sun/40">✅ {Math.min(solvedCount, GOAL)}/{GOAL}</span>
        </div>
        <p className="text-center font-mono text-4xl font-bold">
          {sideText(left)} = {sideText(right)}
        </p>
        <div className="relative px-2 pt-4">
          <div className="mx-auto h-3 w-[92%] rounded-full bg-tangerine" />
          <div className="mx-auto h-24 w-3 bg-tangerine-ink" />
          <div className="absolute inset-x-2 top-7 grid grid-cols-2 gap-6">
            <Pan side={left} />
            <Pan side={right} />
          </div>
          <div className="mx-auto h-3 w-32 rounded-full bg-tangerine-ink" />
        </div>
        <p className="text-center text-sm text-ink-soft">
          <span className="mr-1 inline-block size-4 rounded bg-grape align-middle" /> = one mystery x-box ·
          <span className="mx-1 inline-block size-3 rounded bg-sun align-middle" /> = 1
        </p>
      </div>

      <div className="card space-y-4 p-5">
        {solved ? (
          <div className="animate-pop space-y-3 rounded-2xl bg-leaf/15 p-4 text-leaf-ink">
            <p className="font-display text-2xl font-bold">🎉 x = {puzzle.answer}</p>
            <p className="text-sm text-ink">Check: put {puzzle.answer} back into {sideText(puzzle.left)} = {sideText(puzzle.right)} — both sides match!</p>
            <button type="button" onClick={nextPuzzle} className="btn btn-sun">Next puzzle →</button>
          </div>
        ) : (
          <>
            <p className="font-semibold">Get one x-box alone on a side. Whatever you do to one pan, do to the other!</p>
            <div className="flex items-center gap-3">
              <span className="label">Amount</span>
              <button type="button" onClick={() => setAmount((a) => Math.max(1, a - 1))} className="btn btn-ghost px-3 py-1" aria-label="Less">−</button>
              <span className="w-8 text-center font-mono text-2xl font-bold">{amount}</span>
              <button type="button" onClick={() => setAmount((a) => Math.min(12, a + 1))} className="btn btn-ghost px-3 py-1" aria-label="More">+</button>
            </div>
            <div className="grid gap-2">
              <button type="button" onClick={takeBlocks} className="btn btn-ghost justify-start">🟨 Take {amount} block{amount > 1 ? "s" : ""} off both sides</button>
              <button type="button" onClick={divide} className="btn btn-ghost justify-start">➗ Split both sides into {amount} equal group{amount > 1 ? "s" : ""}</button>
              {masters && <button type="button" onClick={takeBox} className="btn btn-ghost justify-start">🟪 Take one x-box off both sides</button>}
              <button type="button" onClick={() => { setLeft(puzzle.left); setRight(puzzle.right); setSteps([]); setMsg(null); }} className="text-sm font-semibold underline">↺ Start again</button>
            </div>
            {msg && <p className="animate-pop rounded-2xl bg-berry/10 p-3 text-sm font-semibold text-berry">{msg}</p>}
          </>
        )}
        {steps.length > 0 && (
          <ol className="space-y-1 rounded-2xl bg-cream p-3 font-mono text-sm">
            {steps.map((s, i) => (
              <li key={i}>{i + 1}. {s}</li>
            ))}
          </ol>
        )}
        <p className="rounded-2xl bg-cream p-3 text-sm">
          🧠 <strong>Trick:</strong> undo in reverse — get rid of the plain numbers first (subtract), then split the x-boxes (divide).
          {masters && " With x on both sides, take x-boxes off until they're only on one side."}
        </p>
      </div>
    </div>
  );
}
