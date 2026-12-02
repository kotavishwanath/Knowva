/**
 * Step-by-step tutorials (ahaboard-style): one worked example at a time,
 * a drawn diagram, a "Why?" hint at every step, a check question before
 * moving on, then a recap and a short quiz. Text-only, no account, no
 * paid service — and completion XP goes through the same client progress
 * store as everything else (see client-progress.ts), so it survives
 * navigation and shows in the hub and /parents.
 */
import type { World } from "./curriculum";

export type TutorialDiagram = "derivative" | "mole" | "pendulum" | "none";

export interface TutorialCheck {
  question: string;
  options: readonly string[];
  answer: number;
  hint: string;
}

export interface TutorialStep {
  title: string;
  text: string;
  hint: string;
  diagram: TutorialDiagram;
  check?: TutorialCheck;
}

export interface TutorialQuizQuestion {
  question: string;
  options: readonly string[];
  answer: number;
  why: string;
}

export interface Tutorial {
  id: string;
  title: string;
  emoji: string;
  conceptId: string;
  world: World;
  intro: string;
  steps: readonly TutorialStep[];
  recap: readonly string[];
  quiz: readonly TutorialQuizQuestion[];
}

export const TUTORIALS: Record<string, Tutorial> = {
  "derivative-x2": {
    id: "derivative-x2",
    title: "What is a derivative, really?",
    emoji: "📐",
    conceptId: "quadratic-optimisation",
    world: "maths",
    intro: "A derivative is just the slope of a curve at one single point — how fast something is changing right there. We'll work it out for y = x² at x = 3, one small step at a time.",
    steps: [
      {
        title: "Slope means “how steep?”",
        text: "On a straight line, slope is rise over run — how much y goes up when x goes up by 1. On a curve the steepness keeps changing, so we ask: how steep is it exactly at one point?",
        hint: "Think of a hill: the slope at your feet is what matters right now, not the average slope of the whole hill.",
        diagram: "derivative",
      },
      {
        title: "First, the average slope from x = 3 to x = 4",
        text: "At x = 3, y = 3² = 9. At x = 4, y = 4² = 16. The slope between those two points is (16 − 9) ÷ (4 − 3) = 7 ÷ 1 = 7.",
        hint: "Average slope = (change in y) ÷ (change in x). Work out y at both ends first, then divide.",
        diagram: "derivative",
        check: {
          question: "What is the average slope of y = x² between x = 3 and x = 4?",
          options: ["3", "7", "9", "16"],
          answer: 1,
          hint: "y goes from 9 to 16 (up 7) while x goes from 3 to 4 (up 1). 7 ÷ 1 = ?",
        },
      },
      {
        title: "Now squeeze the gap smaller",
        text: "From x = 3 to x = 3.1, y goes from 9 to 9.61 — slope (9.61 − 9) ÷ 0.1 = 6.1. From x = 2.9 to x = 3, the slope is 5.9. The smaller the gap, the closer the slope gets to 6.",
        hint: "A big gap averages over a long stretch of curve. A tiny gap only sees the steepness right at the point.",
        diagram: "derivative",
        check: {
          question: "As the gap around x = 3 gets smaller and smaller, the slope is heading towards…",
          options: ["5", "6", "7", "9"],
          answer: 1,
          hint: "The slopes we found were 7, then 6.1, then 5.9. Which number are they closing in on?",
        },
      },
      {
        title: "The rule: d/dx (x²) = 2x",
        text: "That “heading towards” value is the derivative. For y = x² the derivative is 2x — so at x = 3 the slope is 2 × 3 = 6, at x = 5 it's 10, and at x = 0 it's 0 (flat at the bottom of the curve).",
        hint: "The power rule: bring the 2 down in front and drop the power by one. x² becomes 2x¹, which is just 2x.",
        diagram: "derivative",
        check: {
          question: "What is the derivative of y = x² at x = 5?",
          options: ["5", "7", "10", "25"],
          answer: 2,
          hint: "The derivative is 2x. Put x = 5 in: 2 × 5 = ?",
        },
      },
    ],
    recap: [
      "A derivative is the slope of a curve at one single point.",
      "Average slope = (change in y) ÷ (change in x) — shrink the gap to find the slope at a point.",
      "For y = x², the derivative is 2x.",
      "At x = 3 the slope is 6; at the bottom of the curve (x = 0) the slope is 0.",
    ],
    quiz: [
      {
        question: "What does dy/dx measure?",
        options: ["The area under a curve", "The slope of the curve at a point", "The highest point of a curve", "The length of a curve"],
        answer: 1,
        why: "dy/dx is the slope — how fast y is changing when x changes, right at that point.",
      },
      {
        question: "What is the derivative of y = x² at x = 4?",
        options: ["4", "6", "8", "16"],
        answer: 2,
        why: "The derivative is 2x, so at x = 4 it's 2 × 4 = 8.",
      },
      {
        question: "Where is the slope of y = x² equal to zero?",
        options: ["x = −2", "x = 0", "x = 1", "Nowhere"],
        answer: 1,
        why: "2x = 0 when x = 0 — the very bottom of the curve, where it's flat.",
      },
    ],
  },
  "moles-carbon": {
    id: "moles-carbon",
    title: "Moles: counting atoms by weighing them",
    emoji: "⚗️",
    conceptId: "balancing-equations",
    world: "chemistry",
    intro: "Atoms are far too tiny to count one by one — so chemists count them by weighing. One “mole” is a chemist's dozen: 6.02 × 10²³ things. Let's see how 12 g of carbon becomes exactly 1 mole.",
    steps: [
      {
        title: "A mole is just a huge number",
        text: "A dozen means 12. A mole means 6.02 × 10²³ — that's 602,000,000,000,000,000,000,000. One mole of anything always contains that many particles, whether they're atoms, molecules or ions.",
        hint: "Chemists picked that number so that 1 mole of an element in grams is easy to remember — keep reading.",
        diagram: "mole",
      },
      {
        title: "Carbon's relative atomic mass is 12",
        text: "Every element has a relative atomic mass (Ar). Carbon's Ar is 12, which means one carbon atom is 12 times heavier than one twelfth of a carbon-12 atom — the standard. The magic: 1 mole of carbon weighs exactly 12 g.",
        hint: "Ar is just a number from the periodic table. For carbon it's 12, for magnesium it's 24, for oxygen it's 16.",
        diagram: "mole",
        check: {
          question: "How many moles are in 12 g of carbon (Ar = 12)?",
          options: ["0.5 mol", "1 mol", "2 mol", "12 mol"],
          answer: 1,
          hint: "Moles = mass ÷ Ar. Here that's 12 ÷ 12.",
        },
      },
      {
        title: "The formula: moles = mass ÷ Ar",
        text: "12 g of magnesium has Ar = 24, so moles = 12 ÷ 24 = 0.5 mol. Same mass, different element, different number of moles — because magnesium atoms are heavier, so fewer of them fit in 12 g.",
        hint: "Heavier atoms means fewer atoms per gram. Always divide the mass by that element's Ar.",
        diagram: "mole",
        check: {
          question: "How many moles are in 24 g of magnesium (Ar = 24)?",
          options: ["0.5 mol", "1 mol", "2 mol", "24 mol"],
          answer: 1,
          hint: "24 ÷ 24 = 1.",
        },
      },
      {
        title: "Why it matters: recipes that scale",
        text: "Chemical equations are written in moles: C + O₂ → CO₂ means 1 mole of carbon reacts with 1 mole of oxygen. Knowing moles lets you weigh out exactly the right amount of each chemical — no guessing, no waste.",
        hint: "A balanced equation is a mole recipe. 1 mol C (12 g) + 1 mol O₂ (32 g) → 1 mol CO₂ (44 g).",
        diagram: "mole",
        check: {
          question: "The equation C + O₂ → CO₂ tells us 1 mol of carbon reacts with 1 mol of oxygen. What mass of oxygen is that? (Ar of O = 16)",
          options: ["16 g", "32 g", "12 g", "44 g"],
          answer: 1,
          hint: "O₂ is two oxygen atoms: 2 × 16 g per mole = 32 g.",
        },
      },
    ],
    recap: [
      "A mole is 6.02 × 10²³ particles — a chemist's way of counting atoms.",
      "Moles = mass (g) ÷ Ar (relative atomic mass).",
      "12 g of carbon (Ar = 12) is exactly 1 mole.",
      "Balanced equations are mole recipes: they tell you the exact masses that react.",
    ],
    quiz: [
      {
        question: "How many particles are in 1 mole?",
        options: ["12", "1,000", "6.02 × 10²³", "1,000,000"],
        answer: 2,
        why: "A mole is defined as 6.02 × 10²³ particles — Avogadro's number.",
      },
      {
        question: "How many moles are in 48 g of carbon (Ar = 12)?",
        options: ["2 mol", "4 mol", "12 mol", "48 mol"],
        answer: 1,
        why: "Moles = mass ÷ Ar = 48 ÷ 12 = 4 mol.",
      },
      {
        question: "How many moles are in 8 g of oxygen atoms, O (Ar = 16)?",
        options: ["0.5 mol", "1 mol", "2 mol", "16 mol"],
        answer: 0,
        why: "8 ÷ 16 = 0.5 mol. Careful — that's oxygen atoms; O₂ molecules would be different!",
      },
    ],
  },
  "pendulum-period": {
    id: "pendulum-period",
    title: "How long does a pendulum take to swing?",
    emoji: "🕰️",
    conceptId: "pendulum",
    world: "physics",
    intro: "A pendulum's swing time — its period — doesn't depend on how heavy the bob is, or how far you pull it (for small swings). It depends on just one thing: the length of the string. Let's work out the rule.",
    steps: [
      {
        title: "Period means “one full swing”",
        text: "The period (T) is the time for one complete swing: out and back again. A playground swing and a grandfather clock are both pendulums — the clock just has a very carefully chosen length.",
        hint: "One period = there and back. Half a swing (there only) is half a period.",
        diagram: "pendulum",
      },
      {
        title: "The rule: T = 2π√(L ÷ g)",
        text: "T is the period in seconds, L is the string length in metres, and g is gravity — 9.8 m/s² on Earth. Longer string, longer period. Heavier bob? It doesn't appear in the formula at all, so it doesn't matter.",
        hint: "π is about 3.14 and 2π is about 6.28. The square root is the tricky part — a string 4× longer only doubles the period.",
        diagram: "pendulum",
        check: {
          question: "What happens to the period if you double the length of the string?",
          options: ["It doubles", "It halves", "It grows by about 1.4× (√2)", "It doesn't change"],
          answer: 2,
          hint: "The period depends on the square root of the length. √2 is about 1.4.",
        },
      },
      {
        title: "Try it: a 0.50 m string",
        text: "L = 0.50 m, g = 9.8. L ÷ g = 0.50 ÷ 9.8 ≈ 0.051. √0.051 ≈ 0.226. T = 2π × 0.226 ≈ 6.28 × 0.226 ≈ 1.42 seconds. That's exactly what the Pendulum Lab measures.",
        hint: "Work inside out: divide first, square-root second, then multiply by 2π (about 6.28).",
        diagram: "pendulum",
        check: {
          question: "A pendulum on a 0.50 m string has a period of about…",
          options: ["0.71 s", "1.42 s", "2.84 s", "6.28 s"],
          answer: 1,
          hint: "2π × √(0.50 ÷ 9.8) ≈ 6.28 × 0.226.",
        },
      },
      {
        title: "Design one: a 2-second pendulum",
        text: "Grandfather clocks tick once a second, so their pendulum takes 2 seconds for a full swing. Rearranging the rule: L = g × (T ÷ 2π)². With T = 2 s: L = 9.8 × (2 ÷ 6.28)² ≈ 9.8 × 0.101 ≈ 0.99 m — about a metre long.",
        hint: "Square the whole (T ÷ 2π) bit. (2 ÷ 6.28) is about 0.318, and 0.318² is about 0.101.",
        diagram: "pendulum",
        check: {
          question: "About how long must a pendulum be to swing with a 2-second period?",
          options: ["0.25 m", "0.50 m", "1 m", "2 m"],
          answer: 2,
          hint: "L = 9.8 × (2 ÷ 2π)² ≈ 9.8 × 0.10 ≈ 1 m.",
        },
      },
    ],
    recap: [
      "The period T is the time for one full swing — out and back.",
      "T = 2π√(L ÷ g): it depends on the string length, not the bob's mass.",
      "A 0.50 m pendulum takes about 1.42 s per swing.",
      "A 2-second pendulum (like a grandfather clock) needs a string about 1 m long.",
    ],
    quiz: [
      {
        question: "What does the period of a pendulum depend on?",
        options: ["The mass of the bob", "How far you pull it", "The length of the string", "The colour of the bob"],
        answer: 2,
        why: "Only the length (and gravity). Mass and swing size don't change the period for small swings.",
      },
      {
        question: "A pendulum has a period of 1.42 s on a 0.50 m string. What is the period on a 2.00 m string?",
        options: ["1.42 s", "2.00 s", "2.84 s", "5.68 s"],
        answer: 2,
        why: "The string is 4× longer, so the period grows by √4 = 2×: 1.42 × 2 = 2.84 s.",
      },
      {
        question: "Why does a grandfather clock's pendulum need to be about 1 m long?",
        options: ["So it looks grand", "So it ticks once a second (2 s period)", "So it never stops", "So it swings further"],
        answer: 1,
        why: "A 1 m pendulum has a period of about 2 s — one second each way, so it ticks once a second.",
      },
    ],
  },
};
