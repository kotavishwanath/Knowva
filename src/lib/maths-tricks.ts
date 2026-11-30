import { choiceQ, pick, rint, shuffle, type Trick } from "./tricks";

const choicesAround = (n: number) => shuffle([...new Set([n, n + 1, Math.max(1, n - 1), n + 2])].slice(0, 3)).map(String);
const digitSum = (n: number) => String(n).split("").reduce((s, d) => s + Number(d), 0);
const pad2 = (n: number) => String(n).padStart(2, "0");
/** Digital root: keep adding digits until one digit is left. */
const dr = (n: number) => (n === 0 ? 0 : 1 + ((n - 1) % 9));
const sup = (n: number) => String(n).split("").map((d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(d)]).join("");
const DICE_HINTS = ["Just one, right in the middle.", "Two dots in opposite corners.", "A slide of three.", "Four corners.", "Four corners and one in the middle.", "Two rows of three."] as const;
const ROMAN: readonly (readonly [number, string])[] = [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
function romanParts(n: number): [string, number][] {
  const out: [string, number][] = [];
  let r = n;
  for (const [v, s] of ROMAN) {
    while (r >= v) {
      out.push([s, v]);
      r -= v;
    }
  }
  return out;
}
const signed = (k: number, v: string) => (k === 0 ? "" : ` ${k > 0 ? "+" : "−"} ${Math.abs(k) === 1 && v ? "" : Math.abs(k)}${v}`);
const quadratic = (b: number, c: number) => `x²${signed(b, "x")}${signed(c, "")}`;
const neg = (k: number) => (k < 0 ? `−${-k}` : String(k));

export const MATHS_TRICKS: readonly Trick[] = [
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

  // ───────── More tricks · Sprouts ─────────
  {
    id: "hand-of-five",
    tiers: ["sprouts"],
    emoji: "🖐️",
    title: "A hand makes 5",
    rule: "One hand = 5 fingers. Fingers up + fingers down = 5.",
    why: "Your hand always has 5 fingers, so the ones up and the ones down always make 5 together.",
    example: { q: "3 and ? make 5", steps: ["Hold up 3 fingers", "Count the fingers still down: 2", "3 and 2 make 5"], visual: { kind: "dots", a: 3, b: 2 } },
    make: () => {
      const a = rint(1, 4);
      return {
        prompt: `${a} + ? = 5`,
        speak: `${a} and how many more make 5? Hold up ${a} fingers on one hand.`,
        answer: String(5 - a),
        hint: `Hold up ${a} fingers. How many are still down?`,
        choices: choicesAround(5 - a),
      };
    },
  },
  {
    id: "dice-faces",
    tiers: ["sprouts"],
    emoji: "🎲",
    title: "Dice patterns",
    rule: "Learn the dice patterns — then you can SEE the number without counting!",
    why: "Our eyes spot small patterns instantly. Knowing that 5 looks like 4 corners plus one in the middle makes counting super fast.",
    example: { q: "How many dots?", steps: ["Four corners…", "…plus one in the middle", "That's 5!"], visual: { kind: "dice", n: 5 } },
    make: () => {
      const n = rint(1, 6);
      return { prompt: "How many dots?", speak: "How many dots? Try to see it without counting!", answer: String(n), hint: DICE_HINTS[n - 1], choices: choicesAround(n), visual: { kind: "dice", n } };
    },
  },
  {
    id: "one-more-less",
    tiers: ["sprouts"],
    emoji: "🪜",
    title: "One more, one less",
    rule: "One MORE = the next number up. One LESS = the number just before.",
    why: "Counting is like climbing stairs: one more is one step up, one less is one step down.",
    example: { q: "One more than 4", steps: ["Say 4…", "What comes next? 5!", "One more than 4 is 5"] },
    make: () => {
      const n = rint(2, 9);
      const more = Math.random() < 0.6;
      const ans = more ? n + 1 : n - 1;
      return {
        prompt: `${n} ${more ? "+" : "−"} 1`,
        speak: `What is one ${more ? "more" : "less"} than ${n}?`,
        answer: String(ans),
        hint: more ? `Say ${n}, then the next number.` : `What number comes just before ${n}?`,
        choices: choicesAround(ans),
      };
    },
  },
  {
    id: "skip-twos",
    tiers: ["sprouts"],
    emoji: "🦘",
    title: "Hop in 2s",
    rule: "Counting in 2s: whisper one, SHOUT the next — 2, 4, 6, 8, 10!",
    why: "Counting in 2s skips every other number. Whispering the skipped ones keeps the beat — and it's how you count pairs of socks super fast.",
    example: { q: "2, 4, 6, ?", steps: ["(whisper 7)…", "SHOUT 8!", "2, 4, 6, 8"] },
    make: () => {
      const start = rint(1, 3) * 2;
      const seq = [start, start + 2, start + 4];
      return {
        prompt: `${seq.join(", ")}, ?`,
        speak: `Hop in twos: ${seq.join(", ")}. What comes next?`,
        answer: String(start + 6),
        hint: `Whisper ${start + 5}, then shout the next one.`,
        choices: shuffle([start + 5, start + 6, start + 7]).map(String),
      };
    },
  },

  // ───────── More tricks · Explorers ─────────
  {
    id: "bonds-100",
    tiers: ["explorers", "builders"],
    emoji: "💯",
    title: "Pairs to 100",
    rule: "To make 100: the ones make 10, the tens make 9.",
    why: "When the ones add up to 10 they make an extra ten — so the tens only need to reach 90. 9 tens + 1 ten = 100.",
    example: { q: "37 + ? = 100", steps: ["Ones: 7 + 3 = 10", "Tens: 3 + 6 = 9", "37 + 63 = 100"] },
    make: () => {
      const raw = rint(11, 89);
      const n = raw % 10 === 0 ? raw + 3 : raw;
      const t = Math.floor(n / 10);
      return { prompt: `${n} + ? = 100`, answer: 100 - n, hint: `Ones: ${n % 10} + ${10 - (n % 10)} = 10. Tens: ${t} + ${9 - t} = 9.` };
    },
  },
  {
    id: "halving",
    tiers: ["explorers"],
    emoji: "✂️",
    title: "Halve in two bits",
    rule: "Split it! Halve the tens, halve the ones, then put them back together.",
    why: "Half of a whole is the same as half of each part. 56 = 50 + 6, so half of 56 is 25 + 3.",
    example: { q: "Half of 56", steps: ["56 = 50 + 6", "Half of 50 = 25, half of 6 = 3", "25 + 3 = 28"] },
    make: () => {
      const tens = rint(2, 9) * 10;
      const ones = rint(1, 4) * 2;
      return { prompt: `Half of ${tens + ones}`, answer: (tens + ones) / 2, hint: `Half of ${tens} = ${tens / 2}, half of ${ones} = ${ones / 2}` };
    },
  },
  {
    id: "take-nine",
    tiers: ["explorers"],
    emoji: "↩️",
    title: "Taking away 9",
    rule: "Taking away 9? Take away 10, then add 1 back.",
    why: "9 is one less than 10. Taking away 10 takes 1 too many — so give it back.",
    example: { q: "53 − 9", steps: ["53 − 10 = 43", "You took 1 too many → add it back", "43 + 1 = 44"] },
    make: () => {
      const n = rint(20, 99);
      return { prompt: `${n} − 9`, answer: n - 9, hint: `${n} − 10 = ${n - 10}, then + 1` };
    },
  },
  {
    id: "even-odd",
    tiers: ["explorers"],
    emoji: "👫",
    title: "Even or odd?",
    rule: "Only look at the LAST digit: 0, 2, 4, 6, 8 = even. 1, 3, 5, 7, 9 = odd.",
    why: "Every ten is even (10 = 5 pairs), so the tens, hundreds and thousands can always be paired up. Only the ones digit decides if one is left over.",
    example: { q: "Is 3,457 even or odd?", steps: ["Ignore everything except the last digit", "Last digit = 7", "7 is odd → 3,457 is ODD"] },
    make: () => {
      const n = rint(100, 9999);
      return choiceQ(`${n.toLocaleString("en-GB")} — even or odd?`, n % 2 === 0 ? "Even" : "Odd", ["Even", "Odd"], `Last digit: ${n % 10}`);
    },
  },

  // ───────── More tricks · Builders ─────────
  {
    id: "divide-five",
    tiers: ["builders"],
    emoji: "🔀",
    title: "÷5 = double, then ÷10",
    rule: "Dividing by 5? Double it, then divide by 10.",
    why: "5 is half of 10. Dividing by half as much gives twice the answer — so double first, then ÷10.",
    example: { q: "85 ÷ 5", steps: ["Double 85 = 170", "170 ÷ 10 = 17", "85 ÷ 5 = 17"] },
    make: () => {
      const ans = rint(11, 60);
      return { prompt: `${ans * 5} ÷ 5`, answer: ans, hint: `Double ${ans * 5} = ${ans * 10}, then ÷ 10` };
    },
  },
  {
    id: "fraction-of",
    tiers: ["builders"],
    emoji: "🍰",
    title: "Fraction of an amount",
    rule: "Divide by the bottom, times by the top.",
    why: "The bottom number says how many equal parts to cut it into; the top says how many of those parts you take.",
    example: { q: "3⁄4 of 36", steps: ["÷ bottom: 36 ÷ 4 = 9", "× top: 9 × 3", "= 27"] },
    make: () => {
      const d = pick([3, 4, 5, 6, 8, 10] as const);
      const top = rint(1, d - 1);
      const part = rint(2, 12);
      return { prompt: `${top}⁄${d} of ${part * d}`, answer: part * top, hint: `${part * d} ÷ ${d} = ${part}, then × ${top}` };
    },
  },
  {
    id: "round-adjust",
    tiers: ["builders", "masters"],
    emoji: "🔧",
    title: "Round, then fix",
    rule: "×9, ×19, ×99: multiply by the round number, then take one lot away.",
    why: "19 = 20 − 1, so 7 × 19 = 7 × 20 − 7. Round numbers are easy to multiply, and fixing up costs just one subtraction.",
    example: { q: "7 × 19", steps: ["7 × 20 = 140", "Take one 7 away", "140 − 7 = 133"] },
    make: () => {
      const r = pick([9, 19, 29, 99] as const);
      const a = rint(3, 12);
      return { prompt: `${a} × ${r}`, answer: a * r, hint: `${a} × ${r + 1} = ${a * (r + 1)}, then − ${a}` };
    },
  },

  // ───────── More tricks · Masters ─────────
  {
    id: "near-100",
    tiers: ["masters"],
    emoji: "🎳",
    title: "Multiplying near 100",
    rule: "Both just under 100? Find each gap. Front = one number minus the other's gap. Back = gap × gap (2 digits).",
    why: "(100 − a)(100 − b) = 100(100 − a − b) + ab. The front part is 100 − a − b hundreds, and the gaps multiply to give the last two digits.",
    example: { q: "97 × 96", steps: ["Gaps: 3 and 4", "Front: 97 − 4 = 93", "Back: 3 × 4 = 12 → 9312"] },
    make: () => {
      const a = rint(1, 9);
      const b = rint(1, 9);
      return { prompt: `${100 - a} × ${100 - b}`, answer: (100 - a) * (100 - b), hint: `Gaps ${a} & ${b}: front ${100 - a} − ${b} = ${100 - a - b}, back ${a} × ${b} = ${pad2(a * b)}` };
    },
  },
  {
    id: "nines-check",
    tiers: ["masters"],
    emoji: "🕵️",
    title: "Casting out nines",
    rule: "Check a multiplication: digit-sum each number, multiply, digit-sum again. It must match the answer's digit sum.",
    why: "A number and its digit sum leave the same remainder ÷ 9 (because 10 = 9 + 1). Remainders multiply just like the numbers do — so a mismatch proves a mistake. (A match doesn't guarantee it's right!)",
    example: { q: "Is 23 × 41 = 953?", steps: ["23 → 5, 41 → 5. 5 × 5 = 25 → 7", "953 → 17 → 8", "7 ≠ 8 → definitely WRONG (it's 943)"] },
    make: () => {
      const a = rint(12, 89);
      const b = rint(12, 89);
      const wrong = Math.random() < 0.5;
      const shown = a * b + (wrong ? pick([1, -1, 2, -2, 10, -10, 100] as const) : 0);
      return choiceQ(
        `🕵️ ${a} × ${b} = ${shown}?`,
        wrong ? "❌ Definitely wrong" : "✅ Could be right",
        ["✅ Could be right", "❌ Definitely wrong"],
        `${a} → ${dr(a)}, ${b} → ${dr(b)}; ${dr(a)} × ${dr(b)} → ${dr(dr(a) * dr(b))}. ${shown} → ${dr(shown)}.`,
      );
    },
  },
  {
    id: "index-laws",
    tiers: ["masters"],
    emoji: "🔼",
    title: "Index laws",
    rule: "Same base: MULTIPLY → add the powers. DIVIDE → subtract them. Power of a power → multiply them.",
    why: "2³ × 2⁴ = (2·2·2) × (2·2·2·2) = seven 2s = 2⁷. Dividing cancels factors, so powers subtract. (2³)⁴ is four lots of three 2s → 2¹².",
    example: { q: "5⁶ ÷ 5²", steps: ["Same base, dividing", "Subtract the powers: 6 − 2", "= 5⁴"] },
    make: () => {
      const base = pick(["2", "3", "5", "x", "a"] as const);
      const m = rint(2, 9);
      const n = rint(2, 6);
      const kind = pick(["mul", "div", "pow"] as const);
      if (kind === "mul") return { prompt: `${base}${sup(m)} × ${base}${sup(n)} = ${base}^?`, answer: m + n, hint: `Add the powers: ${m} + ${n}` };
      if (kind === "div") return { prompt: `${base}${sup(m + n)} ÷ ${base}${sup(n)} = ${base}^?`, answer: m, hint: `Subtract the powers: ${m + n} − ${n}` };
      return { prompt: `(${base}${sup(m)})${sup(n)} = ${base}^?`, answer: m * n, hint: `Multiply the powers: ${m} × ${n}` };
    },
  },

  // ───────── Even more · Sprouts ─────────
  {
    id: "bigger-number",
    tiers: ["sprouts"],
    emoji: "🐊",
    title: "The hungry crocodile",
    rule: "The hungry crocodile always eats the BIGGER number!",
    why: "A crocodile wants the biggest dinner, so its mouth always opens towards the larger number. Later on, its open mouth becomes the > and < signs.",
    example: { q: "3 or 7?", steps: ["3 is small…", "…7 is bigger", "The crocodile eats 7! 🐊"] },
    make: () => {
      const a = rint(1, 10);
      const b = (a + rint(1, 9) - 1) % 10 + 1;
      return choiceQ(`${a}  or  ${b}?`, String(Math.max(a, b)), [String(a), String(b)], "If they were sweets, which would you rather have?", `The crocodile eats the bigger number. Which is bigger, ${a} or ${b}?`);
    },
  },
  {
    id: "shape-sides",
    tiers: ["sprouts", "explorers"],
    emoji: "🔷",
    title: "Shape names count sides",
    rule: "TRI-cycle = 3, QUAD-bike = 4, PENTA = 5, HEXA = 6, OCTO-pus = 8.",
    why: "Shape names come from old number words: a TRIangle has 3 sides like a TRIcycle has 3 wheels; an OCTagon has 8 sides like an OCTopus has 8 legs.",
    example: { q: "How many sides on a hexagon?", steps: ["Hexagon — like a bee's honeycomb", "HEXA means 6", "6 sides!"] },
    make: () => {
      const [shape, sides, hint] = pick([
        ["triangle", 3, "TRI — like a TRIcycle's wheels."],
        ["square", 4, "Count the sides of a window."],
        ["rectangle", 4, "Like a door: top, bottom and two sides."],
        ["pentagon", 5, "PENTA = 5 — one for each finger."],
        ["hexagon", 6, "HEXA = 6 — like a honeycomb cell."],
        ["octagon", 8, "OCTO — like an OCTOpus's legs."],
      ] as const);
      return { prompt: `🔷 Sides on a ${shape}?`, speak: `How many sides does a ${shape} have?`, answer: String(sides), hint, choices: choicesAround(sides) };
    },
  },
  {
    id: "zero-hero",
    tiers: ["sprouts"],
    emoji: "0️⃣",
    title: "Zero changes nothing",
    rule: "Add 0 or take away 0 — the number stays the SAME!",
    why: "Zero means ‘none’. Adding none or taking none away leaves exactly what you started with.",
    example: { q: "4 + 0", steps: ["Start with 4", "Add nothing at all", "Still 4!"] },
    make: () => {
      const n = rint(1, 9);
      const plus = Math.random() < 0.5;
      return { prompt: `${n} ${plus ? "+" : "−"} 0`, speak: `${n} ${plus ? "add" : "take away"} zero. How many?`, answer: String(n), hint: "Zero means none — nothing changes.", choices: shuffle([n, 0, n + 1]).map(String) };
    },
  },
  {
    id: "hand-of-ten",
    tiers: ["sprouts"],
    emoji: "🙌",
    title: "Two hands make 10",
    rule: "Two hands = 10 fingers. Fingers up + fingers down = 10.",
    why: "You always have 10 fingers, so the ones up and the ones down always make 10 together. These ‘friends of 10’ make adding much easier later.",
    example: { q: "7 and ? make 10", steps: ["Hold up 7 fingers", "Count the fingers still down: 3", "7 and 3 make 10"] },
    make: () => {
      const a = rint(1, 9);
      return { prompt: `${a} + ? = 10`, speak: `${a} and how many more make 10? Hold up ${a} fingers.`, answer: String(10 - a), hint: `Hold up ${a} fingers. How many are still down?`, choices: choicesAround(10 - a) };
    },
  },

  // ───────── Even more · Explorers ─────────
  {
    id: "times-three",
    tiers: ["explorers"],
    emoji: "☘️",
    title: "×3 = double + one more",
    rule: "×3? Double it, then add one more lot.",
    why: "3 lots = 2 lots + 1 lot. Doubling is easy, so ×3 becomes double-then-add.",
    example: { q: "14 × 3", steps: ["Double 14 = 28", "Add one more 14", "28 + 14 = 42"] },
    make: () => {
      const n = rint(6, 30);
      return { prompt: `${n} × 3`, answer: 3 * n, hint: `Double ${n} = ${2 * n}, then + ${n}` };
    },
  },
  {
    id: "count-up",
    tiers: ["explorers", "builders"],
    emoji: "🛒",
    title: "Subtract by counting up",
    rule: "Shopkeeper's trick: count UP from the small number to the big one.",
    why: "Subtraction is just the gap between two numbers. Hopping up to a friendly ten first, then on to the big number, avoids borrowing.",
    example: { q: "62 − 38", steps: ["38 → 40 is 2", "40 → 62 is 22", "2 + 22 = 24"] },
    make: () => {
      const a = rint(41, 99);
      const raw = rint(11, a - 11);
      const b = raw % 10 === 0 ? raw + 1 : raw;
      const up = Math.ceil(b / 10) * 10;
      return { prompt: `${a} − ${b}`, answer: a - b, hint: `${b} → ${up} is ${up - b}, ${up} → ${a} is ${a - up}` };
    },
  },
  {
    id: "clock-fives",
    tiers: ["explorers"],
    emoji: "🕐",
    title: "Clock minutes in 5s",
    rule: "Minute hand: count the numbers in 5s. 3 = quarter past, 6 = half past, 9 = quarter to.",
    why: "There are 60 minutes in an hour and 12 numbers on the clock, so each number is 60 ÷ 12 = 5 minutes further round.",
    example: { q: "Minute hand on the 7", steps: ["Count in 5s: 5, 10, 15, 20, 25, 30, 35", "7 fives = 35", "35 minutes past"] },
    make: () => {
      const h = rint(1, 11);
      if (Math.random() < 0.6) return { prompt: `🕐 Minute hand on the ${h}. Minutes past?`, answer: 5 * h, hint: `Count ${h} fives (${h} × 5).` };
      return { prompt: `🕐 ${5 * h} minutes past: minute hand on?`, answer: h, hint: `${5 * h} ÷ 5` };
    },
  },
  {
    id: "roman-numerals",
    tiers: ["explorers", "builders"],
    emoji: "🏛️",
    title: "Roman numerals",
    rule: "I Value Xylophones Like Cows: I 1, V 5, X 10, L 50, C 100. Small BEFORE big = subtract (IV = 4).",
    why: "Romans added symbols together (XVI = 10 + 5 + 1). To avoid writing IIII they put a small symbol in front to mean ‘one less than’: IV = 5 − 1.",
    example: { q: "XIV", steps: ["Split it: X + IV", "X = 10, IV = 5 − 1 = 4", "10 + 4 = 14"] },
    make: () => {
      const n = rint(4, 89);
      const parts = romanParts(n);
      return { prompt: `🏛️ ${parts.map(([s]) => s).join("")} = ?`, answer: n, hint: `${parts.map(([s]) => s).join(" + ")} = ${parts.map(([, v]) => v).join(" + ")}` };
    },
  },

  // ───────── Even more · Builders ─────────
  {
    id: "double-halve",
    tiers: ["builders"],
    emoji: "⚖️",
    title: "Double one, halve the other",
    rule: "Halve one number and double the other — the answer stays the same!",
    why: "Halving one factor and doubling the other is ×½ × 2 = ×1, so nothing changes — but 16 × 25 turns into the much friendlier 4 × 100.",
    example: { q: "16 × 25", steps: ["Halve 16, double 25: 8 × 50", "Again: 4 × 100", "= 400"] },
    make: () => {
      const b = pick([5, 15, 25, 35, 50] as const);
      const a = rint(2, 12) * 2;
      return { prompt: `${a} × ${b}`, answer: a * b, hint: `Halve ${a} → ${a / 2}, double ${b} → ${b * 2}: ${a / 2} × ${b * 2}` };
    },
  },
  {
    id: "decimal-multiply",
    tiers: ["builders", "masters"],
    emoji: "🔢",
    title: "× and ÷ by 0.1, 0.5, 0.25",
    rule: "×0.5 = halve, ÷0.5 = double. ×0.1 = ÷10, ÷0.1 = ×10. ×0.25 = quarter it, ÷0.25 = ×4.",
    why: "0.5 is a half, so multiplying by it halves. Dividing by a half asks ‘how many halves fit?’ — which is double. The same idea works for tenths and quarters.",
    example: { q: "48 ÷ 0.5", steps: ["÷ 0.5 means ‘how many halves?’", "That's double", "48 × 2 = 96"] },
    make: () => {
      const n = rint(2, 30) * 4;
      const [op, d, answer, hint] = pick([
        ["×", "0.5", n / 2, "×0.5 = halve"],
        ["÷", "0.5", n * 2, "÷0.5 = double"],
        ["×", "0.1", n / 10, "×0.1 = ÷10"],
        ["÷", "0.1", n * 10, "÷0.1 = ×10"],
        ["×", "0.25", n / 4, "×0.25 = quarter it"],
        ["÷", "0.25", n * 4, "÷0.25 = ×4"],
      ] as const);
      return { prompt: `${n} ${op} ${d}`, answer, tolerance: 1e-9, hint };
    },
  },
  {
    id: "fdp-facts",
    tiers: ["builders"],
    emoji: "🥧",
    title: "Fraction ↔ percentage facts",
    rule: "Learn the big ones: ½ = 50%, ¼ = 25%, ¾ = 75%, ⅕ = 20%, ⅒ = 10%, ⅛ = 12.5%, ⅓ ≈ 33⅓%.",
    why: "Percent means ‘out of 100’. Turn the fraction into hundredths: ¼ = 25⁄100 = 25%. Once you know ⅕ = 20%, you also know ⅖ = 40%.",
    example: { q: "⅛ as a percentage", steps: ["¼ = 25%", "⅛ is half of ¼", "Half of 25% = 12.5%"] },
    make: () => {
      const facts = [["½", "50%"], ["¼", "25%"], ["¾", "75%"], ["⅕", "20%"], ["⅖", "40%"], ["⅒", "10%"], ["⅛", "12.5%"], ["⅓", "33⅓%"]] as const;
      const [f, p] = pick(facts);
      if (Math.random() < 0.5) return choiceQ(`🥧 ${f} as a percentage?`, p, facts.map(([, x]) => x), "Percent = out of 100.");
      return choiceQ(`🥧 ${p} as a fraction?`, f, facts.map(([x]) => x), "Percent = out of 100.");
    },
  },
  {
    id: "angle-facts",
    tiers: ["builders"],
    emoji: "🧭",
    title: "The angle numbers",
    rule: "Straight line = 180°. Triangle = 180°. Around a point = 360°. Four-sided shape = 360°.",
    why: "A triangle's three corners fit together exactly on a straight line (tear them off and try!), so they make 180°. A four-sided shape splits into two triangles: 2 × 180° = 360°.",
    example: { q: "Triangle with 50° and 70°", steps: ["Triangle = 180°", "50 + 70 = 120", "180 − 120 = 60°"] },
    make: () => {
      const kind = pick(["line", "triangle", "point", "quad"] as const);
      if (kind === "line") {
        const a = rint(2, 16) * 10 + pick([0, 5] as const);
        return { prompt: `📏 Straight line with ${a}°. Other angle?`, answer: 180 - a, hint: `180 − ${a}` };
      }
      if (kind === "triangle") {
        const a = rint(20, 90);
        const b = rint(20, 160 - a);
        return { prompt: `🔺 Triangle: ${a}° and ${b}°. Third angle?`, answer: 180 - a - b, hint: `180 − ${a} − ${b}` };
      }
      if (kind === "point") {
        const a = rint(6, 15) * 10;
        const b = rint(6, 15) * 10;
        return { prompt: `🎯 Around a point: ${a}° and ${b}°. The rest?`, answer: 360 - a - b, hint: `360 − ${a} − ${b}` };
      }
      const a = rint(70, 110);
      const b = rint(70, 110);
      const c = rint(60, 100);
      return { prompt: `⬜ Quadrilateral: ${a}°, ${b}°, ${c}°. Fourth?`, answer: 360 - a - b - c, hint: `360 − ${a} − ${b} − ${c}` };
    },
  },
  {
    id: "triangle-area",
    tiers: ["builders"],
    emoji: "🔺",
    title: "Triangle = half a rectangle",
    rule: "Area of a triangle = ½ × base × height.",
    why: "Draw a rectangle around any triangle — the triangle fills exactly half of it. So work out the rectangle (base × height) and halve it.",
    example: { q: "Base 8 cm, height 5 cm", steps: ["Rectangle: 8 × 5 = 40", "The triangle is half", "40 ÷ 2 = 20 cm²"] },
    make: () => {
      const b = rint(2, 10) * 2;
      const h = rint(2, 12);
      return { prompt: `🔺 Base ${b} cm, height ${h} cm. Area (cm²)?`, answer: (b * h) / 2, hint: `${b} × ${h} = ${b * h}, then halve` };
    },
  },

  // ───────── Even more · Masters ─────────
  {
    id: "polygon-angles",
    tiers: ["masters"],
    emoji: "🛑",
    title: "Polygon angle sums",
    rule: "Interior angles add to (n − 2) × 180°. Each exterior angle of a regular polygon = 360° ÷ n.",
    why: "From one corner you can split any n-sided polygon into (n − 2) triangles, each worth 180°. Walking round the outside you turn a full 360°, shared equally between the n corners.",
    example: { q: "Interior angles of a hexagon", steps: ["n = 6 → 6 − 2 = 4 triangles", "4 × 180°", "= 720°"] },
    make: () => {
      const [name, n] = pick([["pentagon", 5], ["hexagon", 6], ["octagon", 8], ["nonagon", 9], ["decagon", 10], ["dodecagon", 12]] as const);
      if (Math.random() < 0.5) return { prompt: `🛑 Interior angles of a ${name} add to?`, answer: (n - 2) * 180, hint: `(${n} − 2) × 180` };
      return { prompt: `🛑 Each exterior angle of a regular ${name}?`, answer: 360 / n, hint: `360 ÷ ${n}` };
    },
  },
  {
    id: "pythag-triples",
    tiers: ["masters"],
    emoji: "📐",
    title: "Pythagorean triples",
    rule: "Remember 3-4-5, 5-12-13, 8-15-17, 7-24-25 — and their multiples (6-8-10, 9-12-15…).",
    why: "These whole numbers fit a² + b² = c² exactly (9 + 16 = 25). Spot one — even scaled up — and you can skip the square roots.",
    example: { q: "Legs 9 and 12. Hypotenuse?", steps: ["9-12 is 3-4 × 3", "So it's 3-4-5 × 3", "Hypotenuse = 15"] },
    make: () => {
      const base = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]] as const);
      const k = base[0] === 3 ? rint(1, 5) : rint(1, 2);
      const [a, b, c] = [base[0] * k, base[1] * k, base[2] * k];
      if (Math.random() < 0.6) return { prompt: `📐 Right triangle, legs ${a} and ${b}. Hypotenuse?`, answer: c, hint: `${base.join("-")} × ${k}` };
      return { prompt: `📐 Hypotenuse ${c}, one leg ${a}. Other leg?`, answer: b, hint: `${base.join("-")} × ${k}` };
    },
  },
  {
    id: "gauss-sum",
    tiers: ["masters"],
    emoji: "👦",
    title: "Gauss's pairing trick",
    rule: "1 + 2 + … + n = n(n + 1) ÷ 2. Pair up the ends!",
    why: "Young Gauss paired 1 + 100, 2 + 99, 3 + 98… Every pair makes 101, and there are 50 pairs: 50 × 101 = 5050. In general there are n ÷ 2 pairs, each worth n + 1.",
    example: { q: "1 + 2 + … + 100", steps: ["Pairs: 1 + 100, 2 + 99, … each = 101", "100 ÷ 2 = 50 pairs", "50 × 101 = 5050"] },
    make: () => {
      const n = pick([10, 12, 20, 24, 30, 40, 50, 60, 80, 100] as const);
      return { prompt: `👦 1 + 2 + 3 + … + ${n} = ?`, answer: (n * (n + 1)) / 2, hint: `${n / 2} pairs × ${n + 1}` };
    },
  },
  {
    id: "discriminant",
    tiers: ["masters"],
    emoji: "🔍",
    title: "How many roots?",
    rule: "Check b² − 4ac: positive → 2 roots, zero → 1 root, negative → no real roots.",
    why: "b² − 4ac sits under the square root in the quadratic formula. A positive number gives ± two answers, zero gives one, and you can't square-root a negative (in real numbers).",
    example: { q: "x² + 4x + 4", steps: ["b² − 4ac = 16 − 16", "= 0", "Exactly 1 root (x = −2)"] },
    make: () => {
      const kind = pick(["two", "one", "none"] as const);
      let b: number;
      let c: number;
      if (kind === "two") {
        const r = rint(-6, 6);
        const s = r + rint(1, 6);
        b = -(r + s);
        c = r * s;
      } else if (kind === "one") {
        const r = rint(-6, 6) || 2;
        b = -2 * r;
        c = r * r;
      } else {
        b = rint(-4, 4);
        c = Math.floor((b * b) / 4) + rint(1, 6);
      }
      const d = b * b - 4 * c;
      const answer = d > 0 ? "2 roots" : d === 0 ? "1 root" : "No real roots";
      return choiceQ(`🔍 ${quadratic(b, c)} — how many roots?`, answer, ["2 roots", "1 root", "No real roots"], `b² − 4ac = ${b * b} − ${4 * c < 0 ? `(${neg(4 * c)})` : 4 * c} = ${neg(d)}`);
    },
  },
];
