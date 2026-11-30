const SUB = "₀₁₂₃₄₅₆₇₈₉";

export function toSubscript(digits: string): string {
  return digits.replace(/[0-9]/g, (d) => SUB[Number(d)]);
}

/** “Fe2O3” → “Fe₂O₃” */
export function prettyFormula(ascii: string): string {
  return ascii.replace(/([A-Za-z)\]])(\d+)/g, (_, a: string, n: string) => a + toSubscript(n));
}

export type AtomCounts = Record<string, number>;

/** Parses ASCII formulas such as "Ca(OH)2", "C6H12O6", "Cu2CO3(OH)2". */
export function parseFormula(formula: string): AtomCounts {
  let i = 0;

  function readNumber(): number {
    const start = i;
    while (i < formula.length && /[0-9]/.test(formula[i])) i++;
    return start === i ? 1 : Number(formula.slice(start, i));
  }

  function readGroup(): AtomCounts {
    const counts: AtomCounts = {};
    while (i < formula.length && formula[i] !== ")") {
      if (formula[i] === "(") {
        i++;
        const inner = readGroup();
        if (formula[i] !== ")") throw new Error(`Unbalanced parentheses in ${formula}`);
        i++;
        const mult = readNumber();
        for (const [el, n] of Object.entries(inner)) counts[el] = (counts[el] ?? 0) + n * mult;
      } else if (/[A-Z]/.test(formula[i])) {
        let el = formula[i++];
        while (i < formula.length && /[a-z]/.test(formula[i])) el += formula[i++];
        const n = readNumber();
        counts[el] = (counts[el] ?? 0) + n;
      } else {
        throw new Error(`Unexpected “${formula[i]}” in ${formula}`);
      }
    }
    return counts;
  }

  const result = readGroup();
  if (i !== formula.length) throw new Error(`Unexpected “)” in ${formula}`);
  return result;
}

export function sideTotals(formulas: readonly string[], coefficients: readonly number[]): AtomCounts {
  const totals: AtomCounts = {};
  formulas.forEach((f, idx) => {
    const c = coefficients[idx] ?? 0;
    for (const [el, n] of Object.entries(parseFormula(f))) totals[el] = (totals[el] ?? 0) + n * c;
  });
  return totals;
}

export interface BalanceCheck {
  balanced: boolean;
  elements: { element: string; left: number; right: number }[];
}

export function checkBalance(
  reactants: readonly string[],
  products: readonly string[],
  left: readonly number[],
  right: readonly number[],
): BalanceCheck {
  const l = sideTotals(reactants, left);
  const r = sideTotals(products, right);
  const all = [...new Set([...Object.keys(l), ...Object.keys(r)])];
  const elements = all.map((element) => ({ element, left: l[element] ?? 0, right: r[element] ?? 0 }));
  const positive = [...left, ...right].every((c) => Number.isInteger(c) && c > 0);
  return { balanced: positive && elements.every((e) => e.left === e.right), elements };
}

export const BALANCE_PUZZLES = [
  { id: "water", reactants: ["H2", "O2"], products: ["H2O"], story: "Rocket fuel: hydrogen burning" },
  { id: "rust", reactants: ["Fe", "O2"], products: ["Fe2O3"], story: "A bike left out in the rain" },
  { id: "methane", reactants: ["CH4", "O2"], products: ["CO2", "H2O"], story: "The gas hob in your kitchen" },
  { id: "haber", reactants: ["N2", "H2"], products: ["NH3"], story: "Fertiliser that feeds the world" },
  { id: "salt", reactants: ["Na", "Cl2"], products: ["NaCl"], story: "Making table salt" },
  { id: "respiration", reactants: ["C6H12O6", "O2"], products: ["CO2", "H2O"], story: "How your cells release energy" },
  { id: "aluminium", reactants: ["Al", "O2"], products: ["Al2O3"], story: "Aluminium's invisible armour" },
] as const;
