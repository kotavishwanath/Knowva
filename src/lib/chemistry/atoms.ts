import { isElementSymbol, type ElementSymbol } from "./elements";
import { parseFormula } from "./formula";

const SUBS = "₀₁₂₃₄₅₆₇₈₉";

/**
 * Expands a display formula (“Al₂O₃”, “Ca₃(PO₄)₂”) into a list of atoms.
 * Returns null when the formula isn't a simple parseable compound or exceeds `max` atoms.
 */
export function expandFormula(formula: string, max: number): ElementSymbol[] | null {
  const ascii = formula.split(/[·:]/)[0].replace(/[₀-₉]/g, (d) => String(SUBS.indexOf(d)));
  try {
    const counts = parseFormula(ascii);
    const symbols = Object.keys(counts);
    if (symbols.length === 0 || !symbols.every(isElementSymbol)) return null;
    const list: ElementSymbol[] = [];
    for (const [s, n] of Object.entries(counts)) for (let i = 0; i < n; i++) list.push(s as ElementSymbol);
    return list.length <= max ? list : null;
  } catch {
    return null;
  }
}
