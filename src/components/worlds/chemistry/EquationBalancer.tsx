"use client";

import { useEffect, useState } from "react";
import { BALANCE_PUZZLES, checkBalance, prettyFormula } from "@/lib/chemistry/formula";
import { useMastery } from "@/components/play/MasteryProvider";
import { useReportState } from "@/components/play/WorldShell";

function gcdAll(nums: number[]): number {
  const g = (a: number, b: number): number => (b === 0 ? a : g(b, a % b));
  return nums.reduce((acc, n) => g(acc, n));
}

function Side({ formulas, coeffs, onChange }: { formulas: readonly string[]; coeffs: number[]; onChange: (c: number[]) => void }) {
  return (
    <>
      {formulas.map((f, i) => (
        <span key={f} className="flex items-center gap-1">
          {i > 0 && <span className="mx-1 text-ink-soft">+</span>}
          <span className="inline-flex items-center overflow-hidden rounded-xl border-2 border-ink/15 bg-paper">
            <button type="button" className="px-2 py-1 hover:bg-cream" aria-label={`Decrease ${f}`} onClick={() => onChange(coeffs.map((c, j) => (j === i ? Math.max(1, c - 1) : c)))}>−</button>
            <span className="w-7 text-center font-mono text-lg font-bold">{coeffs[i]}</span>
            <button type="button" className="px-2 py-1 hover:bg-cream" aria-label={`Increase ${f}`} onClick={() => onChange(coeffs.map((c, j) => (j === i ? Math.min(12, c + 1) : c)))}>+</button>
          </span>
          <span className="font-display text-2xl font-bold">{prettyFormula(f)}</span>
        </span>
      ))}
    </>
  );
}

/** Masters lens: conservation of mass — tweak coefficients until every atom balances. */
export function EquationBalancer() {
  const [idx, setIdx] = useState(0);
  const puzzle = BALANCE_PUZZLES[idx];
  const [left, setLeft] = useState<number[]>(() => puzzle.reactants.map(() => 1));
  const [right, setRight] = useState<number[]>(() => puzzle.products.map(() => 1));
  const [solved, setSolved] = useState<Set<string>>(new Set());
  const { celebrate } = useMastery();
  const report = useReportState();

  const check = checkBalance(puzzle.reactants, puzzle.products, left, right);
  const simplest = gcdAll([...left, ...right]) === 1;

  useEffect(() => {
    report(
      `Equation balancer: ${puzzle.reactants.join(" + ")} → ${puzzle.products.join(" + ")} with coefficients [${left.join(", ")}] → [${right.join(", ")}]. Atom tally: ${check.elements
        .map((e) => `${e.element} ${e.left}/${e.right}`)
        .join(", ")}. Balanced: ${check.balanced}.`,
    );
  }, [puzzle, left, right, check, report]);

  function update(nextLeft: number[], nextRight: number[]) {
    setLeft(nextLeft);
    setRight(nextRight);
    const ok = checkBalance(puzzle.reactants, puzzle.products, nextLeft, nextRight).balanced;
    if (ok && gcdAll([...nextLeft, ...nextRight]) === 1 && !solved.has(puzzle.id)) {
      const next = new Set(solved).add(puzzle.id);
      setSolved(next);
      if (next.size >= 3) celebrate("balancing-equations");
    }
  }

  function pick(i: number) {
    setIdx(i);
    setLeft(BALANCE_PUZZLES[i].reactants.map(() => 1));
    setRight(BALANCE_PUZZLES[i].products.map(() => 1));
  }

  return (
    <div className="card space-y-5 p-5">
      <div className="flex flex-wrap gap-2">
        {BALANCE_PUZZLES.map((p, i) => (
          <button
            key={p.id}
            type="button"
            onClick={() => pick(i)}
            className={`rounded-full px-3 py-1 text-sm font-bold ${i === idx ? "bg-ink text-white" : solved.has(p.id) ? "bg-leaf/20 text-leaf-ink" : "bg-cream"}`}
          >
            {solved.has(p.id) ? "✓ " : ""}
            {p.story}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-cream p-5">
        <Side formulas={puzzle.reactants} coeffs={left} onChange={(c) => update(c, right)} />
        <span className="mx-3 text-2xl">→</span>
        <Side formulas={puzzle.products} coeffs={right} onChange={(c) => update(left, c)} />
      </div>

      <table className="w-full text-center text-sm">
        <thead>
          <tr className="label">
            <th className="py-1">Atom</th>
            <th>Reactants</th>
            <th>Products</th>
          </tr>
        </thead>
        <tbody>
          {check.elements.map((e) => (
            <tr key={e.element} className={e.left === e.right ? "text-leaf-ink" : "text-berry"}>
              <td className="py-1 font-bold">{e.element}</td>
              <td className="font-mono">{e.left}</td>
              <td className="font-mono">{e.right}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className={`rounded-2xl p-3 text-center font-display text-lg font-semibold ${check.balanced ? "bg-leaf/15 text-leaf-ink" : "bg-sun/20"}`}>
        {check.balanced
          ? simplest
            ? "⚖️ Balanced! Every atom is conserved."
            : "Balanced — but can you simplify the coefficients?"
          : "Not balanced yet: atoms can't appear or vanish."}
      </p>
      <p className="text-center text-xs text-ink-soft">
        Solve 3 to unlock mastery · {solved.size}/{BALANCE_PUZZLES.length} solved
      </p>
    </div>
  );
}
