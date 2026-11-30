import type { AgeTier } from "./tiers";

export type TrickVisual =
  | { kind: "dots"; a: number; b: number }
  | { kind: "ten-frame"; a: number; b: number }
  | { kind: "fingers"; n: number }
  | { kind: "dice"; n: number }
  | { kind: "eleven"; n: number };

export interface TrickQuestion {
  prompt: string;
  /** Read aloud for pre-readers. */
  speak?: string;
  answer: number | string;
  hint: string;
  choices?: string[];
  tolerance?: number;
  visual?: TrickVisual;
}

export interface Trick {
  id: string;
  tiers: readonly AgeTier[];
  emoji: string;
  title: string;
  /** The short, sticky thing to remember. */
  rule: string;
  /** Why it works — the understanding behind the shortcut. */
  why: string;
  example: { q: string; steps: string[]; visual?: TrickVisual };
  make: () => TrickQuestion;
}

export const rint = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
export const shuffle = <T,>(arr: readonly T[]): T[] => arr.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);

/** A multiple-choice question: the right answer plus up to 3 shuffled distractors. */
export function choiceQ(prompt: string, answer: string, options: readonly string[], hint: string, speak?: string): TrickQuestion {
  // Small category sets (Push/Pull, Solid/Liquid/Gas…) keep a stable order so buttons don't jump around.
  if (options.length <= 3 && options.includes(answer)) return { prompt, answer, hint, speak, choices: [...options] };
  const distractors = shuffle([...new Set(options)].filter((o) => o !== answer)).slice(0, 3);
  return { prompt, answer, hint, speak, choices: shuffle([answer, ...distractors]) };
}

export function tricksFor(tricks: readonly Trick[], tier: AgeTier): Trick[] {
  return tricks.filter((t) => t.tiers.includes(tier));
}

/** A random trick plus a fresh question from it (for the mixed sprint). */
export function randomQuestion(tricks: readonly Trick[]): { trick: Trick; q: TrickQuestion } {
  const trick = pick(tricks);
  return { trick, q: trick.make() };
}

export function checkAnswer(q: TrickQuestion, input: string): boolean {
  if (q.choices) return input === q.answer;
  const v = Number(input.replace(/[−–]/g, "-").replace(/[^0-9.\-]/g, ""));
  if (!input.trim() || !Number.isFinite(v)) return false;
  return Math.abs(v - Number(q.answer)) <= (q.tolerance ?? 1e-9);
}

const startsCapital = (w: string) => /^[A-Z](?:[a-z]|$)/.test(w);

/**
 * Finds the memory sentence inside a rule so the trick video can animate its first letters
 * (e.g. “OIL RIG: Oxidation Is Loss…”, “Richard Of York Gave Battle In Vain”). Null if there isn't one.
 */
export function mnemonicWords(rule: string): string[] | null {
  const acronym = rule.match(/^([A-Z]{2,}(?:\s[A-Z]{2,})?)\s*:/);
  if (acronym) {
    const letters = acronym[1].replace(/\s/g, "").split("");
    const rest = rule.slice(acronym[0].length).split(/[\s,;.()]+/).filter(Boolean);
    const out: string[] = [];
    for (const w of rest) {
      if (out.length < letters.length && w[0] === letters[out.length]) out.push(w);
    }
    if (out.length === letters.length) return out;
  }
  for (const part of rule.split(/→|:|—|\.\s/)) {
    if (part.includes("=")) continue;
    const ws = part
      .replace(/\(.*?\)/g, " ")
      .replace(/[‘’'"“”,!;.]/g, " ")
      .split(/\s+/)
      .filter((w) => /[A-Za-z]/.test(w));
    if (ws.length < 3 || ws.filter((w) => w.length >= 3).length < ws.length / 2) continue;
    const caps = ws.filter(startsCapital).length;
    if ((ws.length === 3 && caps === 3) || (ws.length >= 4 && caps / ws.length >= 0.8)) return ws;
  }
  return null;
}
