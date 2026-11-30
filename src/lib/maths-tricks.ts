import type { AgeTier } from "./tiers";

export type TrickVisual =
  | { kind: "dots"; a: number; b: number }
  | { kind: "ten-frame"; a: number; b: number }
  | { kind: "fingers"; n: number }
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

const rint = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
const shuffle = <T,>(arr: T[]): T[] => arr.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map(([, v]) => v);
const choicesAround = (n: number) => shuffle([...new Set([n, n + 1, Math.max(1, n - 1), n + 2])].slice(0, 3)).map(String);
const digitSum = (n: number) => String(n).split("").reduce((s, d) => s + Number(d), 0);
const pad2 = (n: number) => String(n).padStart(2, "0");

export const TRICKS: readonly Trick[] = [
  // ───────── Sprouts (2–5) ─────────
  {
    id: "count-on",
    tiers: ["sprouts"],
    emoji: "👆",
    title: "Start big, count on",
    rule: "Start with the BIG number, then count on.",
    why: "You already know how many are in the big group — so you only need to count the little group.",
    example: { q: "2 + 5", steps: ["Start at 5 — the big one!", "Count on: 6… 7", "2 + 5 = 7"], visual: { kind: "dots", a: 2, b: 5 } },
    make: () => {
      const big = rint(3, 6);
      const small = rint(1, 3);
      return {
        prompt: `${small} + ${big}`,
        speak: `${small} and ${big}. Start with the big number, ${big}, and count on. How many altogether?`,
        answer: String(small + big),
        hint: `Start at ${big} and count on ${small}.`,
        choices: choicesAround(small + big),
        visual: { kind: "dots", a: small, b: big },
      };
    },
  },
  {
    id: "doubles",
    tiers: ["sprouts"],
    emoji: "👯",
    title: "Doubles are twins",
    rule: "Doubles are twins — the same number two times.",
    why: "Two hands with the same fingers up! Once you know your doubles, you can use them everywhere.",
    example: { q: "3 + 3", steps: ["3 fingers on this hand", "3 fingers on that hand", "3 + 3 = 6"], visual: { kind: "dots", a: 3, b: 3 } },
    make: () => {
      const n = rint(1, 5);
      return {
        prompt: `${n} + ${n}`,
        speak: `Double ${n}. ${n} and ${n} more. How many?`,
        answer: String(2 * n),
        hint: `Hold up ${n} fingers on each hand.`,
        choices: choicesAround(2 * n),
        visual: { kind: "dots", a: n, b: n },
      };
    },
  },

  // ───────── Explorers (6–9) ─────────
  {
    id: "make-ten",
    tiers: ["explorers"],
    emoji: "🔟",
    title: "Make 10 first",
    rule: "Make 10 first, then add what's left.",
    why: "10 is the friendliest number. Filling up to 10 turns a tricky sum into ‘10 + something’.",
    example: { q: "8 + 5", steps: ["8 needs 2 more to make 10", "Split 5 into 2 + 3", "8 + 2 = 10, then 10 + 3 = 13"], visual: { kind: "ten-frame", a: 8, b: 5 } },
    make: () => {
      const a = rint(6, 9);
      const b = rint(11 - a, 9);
      return { prompt: `${a} + ${b}`, answer: a + b, hint: `${a} needs ${10 - a} to make 10. Split ${b} into ${10 - a} + ${b - (10 - a)}.`, visual: { kind: "ten-frame", a, b } };
    },
  },
  {
    id: "near-doubles",
    tiers: ["explorers"],
    emoji: "🧦",
    title: "Near doubles",
    rule: "Next-door numbers? Double the smaller one, then add 1.",
    why: "6 + 7 is just 6 + 6 with one extra. Doubles are easy to remember, so use them!",
    example: { q: "6 + 7", steps: ["6 + 6 = 12 (a double)", "7 is one more than 6", "12 + 1 = 13"] },
    make: () => {
      const n = rint(3, 15);
      const flip = Math.random() < 0.5;
      return { prompt: flip ? `${n + 1} + ${n}` : `${n} + ${n + 1}`, answer: 2 * n + 1, hint: `${n} + ${n} = ${2 * n}, then add 1.` };
    },
  },
  {
    id: "add-nine",
    tiers: ["explorers"],
    emoji: "9️⃣",
    title: "Adding 9",
    rule: "Adding 9? Add 10, then take 1 away.",
    why: "9 is just 1 less than 10 — and adding 10 is easy because only the tens digit changes.",
    example: { q: "47 + 9", steps: ["47 + 10 = 57", "57 − 1 = 56"] },
    make: () => {
      const a = rint(12, 89);
      return { prompt: `${a} + 9`, answer: a + 9, hint: `${a} + 10 = ${a + 10}, now take away 1.` };
    },
  },
  {
    id: "nine-fingers",
    tiers: ["explorers", "builders"],
    emoji: "🖐️",
    title: "×9 on your fingers",
    rule: "×9: fold down that finger — tens on the left, ones on the right.",
    why: "9 × n = 10 × n − n. The fingers left of the fold are the tens (n − 1) and the ones on the right are 10 − n. Notice the digits always add up to 9!",
    example: { q: "9 × 4", steps: ["Hold up all 10 fingers", "Fold down finger number 4", "3 fingers on the left, 6 on the right → 36"], visual: { kind: "fingers", n: 4 } },
    make: () => {
      const n = rint(2, 10);
      return { prompt: `9 × ${n}`, answer: 9 * n, hint: `Fold finger ${n}: ${n - 1} on the left, ${10 - n} on the right.`, visual: { kind: "fingers", n } };
    },
  },
  {
    id: "times-ten",
    tiers: ["explorers", "builders"],
    emoji: "➡️",
    title: "×10 and ×100",
    rule: "×10: every digit jumps one place to the left. ×100: two places.",
    why: "Each place is worth 10 times the place to its right — so multiplying by 10 moves every digit up one place, and a 0 fills the empty ones place.",
    example: { q: "46 × 10", steps: ["4 tens become 4 hundreds", "6 ones become 6 tens", "The ones place is empty → 0. Answer: 460"] },
    make: () => {
      const a = rint(2, 99);
      const m = pick([10, 10, 100] as const);
      return { prompt: `${a} × ${m}`, answer: a * m, hint: `Move each digit ${m === 10 ? "one place" : "two places"} left and fill the gap${m === 100 ? "s" : ""} with 0.` };
    },
  },
  {
    id: "times-five",
    tiers: ["explorers", "builders"],
    emoji: "✋",
    title: "×5 = half of ×10",
    rule: "×5? Multiply by 10, then halve it.",
    why: "5 is half of 10, so 5 lots of something is half of 10 lots.",
    example: { q: "18 × 5", steps: ["18 × 10 = 180", "Half of 180 = 90"] },
    make: () => {
      const n = rint(4, 40);
      return { prompt: `${n} × 5`, answer: 5 * n, hint: `${n} × 10 = ${10 * n}. Now halve it.` };
    },
  },

  // ───────── Builders (10–13) ─────────
  {
    id: "times-eleven",
    tiers: ["builders"],
    emoji: "🪄",
    title: "×11 magic",
    rule: "Two-digit × 11: split the digits apart and put their sum in the middle.",
    why: "× 11 = × 10 + × 1. The two copies overlap by one place, so the middle digit is the sum of the two digits. If the sum is 10 or more, carry the 1 to the front: 78 × 11 = 7(15)8 → 858.",
    example: { q: "52 × 11", steps: ["Split the digits: 5 _ 2", "5 + 2 = 7 goes in the middle", "52 × 11 = 572"], visual: { kind: "eleven", n: 52 } },
    make: () => {
      const n = rint(12, 98);
      const t = Math.floor(n / 10);
      const o = n % 10;
      return { prompt: `${n} × 11`, answer: 11 * n, hint: `${t} _ ${o}: the middle is ${t} + ${o} = ${t + o}${t + o >= 10 ? " — carry the 1 to the front!" : "."}`, visual: { kind: "eleven", n } };
    },
  },
  {
    id: "square-five",
    tiers: ["builders", "masters"],
    emoji: "🎯",
    title: "Squaring numbers ending in 5",
    rule: "Ends in 5? Multiply the front by the next number up, then stick 25 on the end.",
    why: "(10n + 5)² = 100n² + 100n + 25 = 100 × n(n + 1) + 25. So the front is n × (n + 1) and the last two digits are always 25.",
    example: { q: "35²", steps: ["Front digit 3, next number up 4", "3 × 4 = 12", "Stick 25 on the end → 1225"] },
    make: () => {
      const n = rint(1, 9);
      return { prompt: `${10 * n + 5}²`, answer: (10 * n + 5) ** 2, hint: `${n} × ${n + 1} = ${n * (n + 1)}, then put 25 on the end.` };
    },
  },
  {
    id: "percent-swap",
    tiers: ["builders", "masters"],
    emoji: "🔄",
    title: "Percentage swap",
    rule: "x% of y = y% of x — swap to whichever is easier!",
    why: "x% of y means x × y ÷ 100, and you can multiply in any order. 8% of 50 sounds hard, but 50% of 8 is just half of 8.",
    example: { q: "8% of 50", steps: ["Swap it: 50% of 8", "Half of 8 = 4"] },
    make: () => {
      const y = pick([25, 50] as const);
      const x = y === 50 ? rint(1, 24) * 2 : rint(1, 12) * 4;
      return { prompt: `${x}% of ${y}`, answer: (x * y) / 100, hint: `Swap: ${y}% of ${x} — that's ${y === 50 ? "half" : "a quarter"} of ${x}.` };
    },
  },
  {
    id: "double-double",
    tiers: ["builders"],
    emoji: "✌️",
    title: "Double, double",
    rule: "×4 = double, double. ×8 = double, double, double.",
    why: "4 = 2 × 2 and 8 = 2 × 2 × 2 — and doubling is the easiest thing to do in your head.",
    example: { q: "23 × 4", steps: ["Double 23 = 46", "Double 46 = 92"] },
    make: () => {
      const n = rint(12, 75);
      const m = pick([4, 8] as const);
      return { prompt: `${n} × ${m}`, answer: n * m, hint: `Double ${n} = ${2 * n}${m === 8 ? `, double again = ${4 * n}, and once more` : ", and double again"}.` };
    },
  },
  {
    id: "divisible-3",
    tiers: ["builders", "masters"],
    emoji: "🧮",
    title: "Divisible by 3 or 9?",
    rule: "Add up the digits. If that total divides by 3 (or 9), so does the number!",
    why: "10 = 9 + 1, 100 = 99 + 1, 1000 = 999 + 1… so every number is a multiple of 9 plus its digit sum. Multiples of 9 are also multiples of 3.",
    example: { q: "Does 528 divide by 3?", steps: ["5 + 2 + 8 = 15", "15 is in the 3 times table → yes, 528 ÷ 3 = 176", "15 isn't a multiple of 9 → 528 doesn't divide by 9"] },
    make: () => {
      const d = pick([3, 9] as const);
      const yes = Math.random() < 0.5;
      let n = rint(100, 9999);
      if (yes) n = Math.ceil(n / d) * d;
      else if (n % d === 0) n += 1;
      const s = digitSum(n);
      return { prompt: `Does ${n} divide exactly by ${d}?`, answer: s % d === 0 ? "Yes" : "No", choices: ["Yes", "No"], hint: `Digit sum: ${String(n).split("").join(" + ")} = ${s}. Is ${s} in the ${d} times table?` };
    },
  },
  {
    id: "from-1000",
    tiers: ["builders"],
    emoji: "🏦",
    title: "Taking away from 1000",
    rule: "From 1000? All from 9, and the last from 10.",
    why: "1000 = 999 + 1. Subtracting from 999 never needs borrowing — each digit is just 9 minus it — then the extra 1 goes on the last digit.",
    example: { q: "1000 − 368", steps: ["9 − 3 = 6", "9 − 6 = 3", "10 − 8 = 2 → 632"] },
    make: () => {
      let n = rint(101, 989);
      if (n % 10 === 0) n += 3;
      const [a, b, c] = String(n).split("").map(Number);
      return { prompt: `1000 − ${n}`, answer: 1000 - n, hint: `9 − ${a} = ${9 - a}, 9 − ${b} = ${9 - b}, 10 − ${c} = ${10 - c}.` };
    },
  },
  {
    id: "times-25",
    tiers: ["builders", "masters"],
    emoji: "🪙",
    title: "×25 = quarters",
    rule: "×25? Multiply by 100, then divide by 4.",
    why: "25 is a quarter of 100 — like four 25p (or 25¢) coins making a pound (or a dollar).",
    example: { q: "36 × 25", steps: ["36 × 100 = 3600", "3600 ÷ 4 = 900"] },
    make: () => {
      const n = rint(1, 30) * 4;
      return { prompt: `${n} × 25`, answer: 25 * n, hint: `${n} × 100 = ${100 * n}. Now halve twice.` };
    },
  },

  // ───────── Masters (14–16) ─────────
  {
    id: "diff-squares",
    tiers: ["masters"],
    emoji: "🟰",
    title: "Difference of two squares",
    rule: "Numbers either side of a round number? (a − b)(a + b) = a² − b².",
    why: "Expand it: a² + ab − ab − b². The middle terms cancel, leaving a² − b². So 48 × 52 is really 50² − 2².",
    example: { q: "48 × 52", steps: ["Both are 2 away from 50", "50² − 2² = 2500 − 4", "= 2496"] },
    make: () => {
      const a = pick([20, 30, 40, 50, 60, 70, 80, 90] as const);
      const b = rint(1, 6);
      return { prompt: `${a - b} × ${a + b}`, answer: a * a - b * b, hint: `Both are ${b} away from ${a}: ${a}² − ${b}² = ${a * a} − ${b * b}.` };
    },
  },
  {
    id: "square-near-100",
    tiers: ["masters"],
    emoji: "💯",
    title: "Squaring near 100",
    rule: "Just under 100? Take the gap away, then write the gap squared as two digits.",
    why: "(100 − d)² = 100(100 − 2d) + d² = 100 × (n − d) + d². The first part gives the front digits; d² fills the last two places.",
    example: { q: "97²", steps: ["Gap from 100: 3", "97 − 3 = 94", "3² = 09 → 9409"] },
    make: () => {
      const n = rint(91, 99);
      const d = 100 - n;
      return { prompt: `${n}²`, answer: n * n, hint: `Gap ${d}: ${n} − ${d} = ${n - d}, and ${d}² = ${pad2(d * d)}.` };
    },
  },
  {
    id: "rule-72",
    tiers: ["masters"],
    emoji: "📈",
    title: "Rule of 72",
    rule: "Money doubles in about 72 ÷ (interest rate) years.",
    why: "Doubling means (1 + r)ᵗ = 2, so t = ln 2 ÷ ln(1 + r) ≈ 0.69 ÷ r. Using 72 instead of 69 corrects for real rates — and 72 divides neatly by 2, 3, 4, 6, 8, 9 and 12.",
    example: { q: "6% interest", steps: ["72 ÷ 6 = 12", "≈ 12 years to double (exact: 11.9)"] },
    make: () => {
      const r = pick([2, 3, 4, 6, 8, 9, 12, 18, 24] as const);
      return { prompt: `Roughly how many years to double at ${r}% a year?`, answer: 72 / r, hint: `72 ÷ ${r}` };
    },
  },
  {
    id: "sqrt-estimate",
    tiers: ["masters"],
    emoji: "√",
    title: "Estimating square roots",
    rule: "√n ≈ a + (n − a²) ÷ 2a, where a² is the nearest square below.",
    why: "Near a², the square-root curve is almost a straight line with gradient 1 ÷ 2a — so each extra 1 adds about 1/(2a).",
    example: { q: "√50", steps: ["Nearest square below: 49, so a = 7", "50 − 49 = 1, and 1 ÷ 14 ≈ 0.07", "√50 ≈ 7.07 (true value 7.071)"] },
    make: () => {
      let n = rint(10, 150);
      if (Number.isInteger(Math.sqrt(n))) n += 1;
      const a = Math.floor(Math.sqrt(n));
      return { prompt: `√${n} to 1 decimal place`, answer: Math.round(Math.sqrt(n) * 10) / 10, tolerance: 0.11, hint: `a = ${a} (${a}² = ${a * a}). ${a} + ${n - a * a} ÷ ${2 * a}` };
    },
  },
  {
    id: "sin-pattern",
    tiers: ["masters"],
    emoji: "📐",
    title: "Exact trig values",
    rule: "sin 0°, 30°, 45°, 60°, 90° = √0, √1, √2, √3, √4 — all over 2. Cos goes backwards.",
    why: "These come from the equilateral triangle (30°, 60°) and the right-angled isosceles triangle (45°). The √0…√4 pattern makes them impossible to forget.",
    example: { q: "sin 60° and cos 60°", steps: ["sin 60° = √3/2", "cos runs backwards, so cos 60° = sin 30°", "cos 60° = √1/2 = 1/2"] },
    make: () => {
      const angles = [0, 30, 45, 60, 90] as const;
      const labels = ["0", "1/2", "√2/2", "√3/2", "1"];
      const idx = rint(0, 4);
      const fn = pick(["sin", "cos"] as const);
      const correct = labels[fn === "sin" ? idx : 4 - idx];
      const others = shuffle(labels.filter((l) => l !== correct)).slice(0, 3);
      return { prompt: `${fn} ${angles[idx]}° = ?`, answer: correct, choices: shuffle([correct, ...others]), hint: fn === "sin" ? `sin ${angles[idx]}° = √${idx}/2` : `cos ${angles[idx]}° = sin ${90 - angles[idx]}° = √${4 - idx}/2` };
    },
  },
  {
    id: "percent-multipliers",
    tiers: ["masters"],
    emoji: "🏷️",
    title: "Percentage multipliers",
    rule: "Chain % changes by multiplying: +20% is ×1.2, −25% is ×0.75.",
    why: "Each change acts on the NEW amount, so the multipliers stack. That's why +20% then −20% gives ×0.96 — a 4% drop, not zero!",
    example: { q: "+20% then −20%", steps: ["1.2 × 0.8 = 0.96", "0.96 is 4% less than 1", "Overall: −4%"] },
    make: () => {
      const p = pick([10, 20, 25, 50] as const);
      const q = pick([10, 20, 25, 50] as const);
      const overall = Math.round(((1 + p / 100) * (1 - q / 100) - 1) * 10000) / 100;
      return {
        prompt: `A price rises ${p}% then falls ${q}%. Overall % change? (use − for a drop)`,
        answer: overall,
        tolerance: 0.06,
        hint: `${(1 + p / 100).toFixed(2)} × ${(1 - q / 100).toFixed(2)} = ${((1 + p / 100) * (1 - q / 100)).toFixed(4)}`,
      };
    },
  },
  {
    id: "factor-pair",
    tiers: ["masters"],
    emoji: "🧩",
    title: "Factorising quadratics fast",
    rule: "x² + bx + c: find two numbers that MULTIPLY to c and ADD to b.",
    why: "(x + m)(x + n) = x² + (m + n)x + mn — so b is the sum and c is the product of the two numbers.",
    example: { q: "x² + 7x + 12", steps: ["Pairs that multiply to 12: 1×12, 2×6, 3×4", "Which pair adds to 7? 3 + 4", "(x + 3)(x + 4)"] },
    make: () => {
      const m = rint(1, 9);
      const n = rint(1, 9);
      return { prompt: `x² + ${m + n}x + ${m * n} = (x + ${m})(x + ?)`, answer: n, hint: `${m} × ? = ${m * n} and ${m} + ? = ${m + n}` };
    },
  },
];

export function tricksFor(tier: AgeTier): Trick[] {
  return TRICKS.filter((t) => t.tiers.includes(tier));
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
