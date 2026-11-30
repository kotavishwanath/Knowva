export const AGE_TIERS = ["sprouts", "explorers", "builders", "masters"] as const;
export type AgeTier = (typeof AGE_TIERS)[number];

export interface TierInfo {
  id: AgeTier;
  name: string;
  ages: readonly [number, number];
  emoji: string;
  paradigm: string;
  description: string;
  /** Tailwind classes for the tier accent. */
  accent: string;
  accentSoft: string;
}

export const TIERS: Record<AgeTier, TierInfo> = {
  sprouts: {
    id: "sprouts",
    name: "Sprouts",
    ages: [2, 5],
    emoji: "🌱",
    paradigm: "Voice, touch & senses",
    description:
      "Zero reading required. Big shapes, haptics, voice narration and object-permanence games.",
    accent: "bg-leaf text-white",
    accentSoft: "bg-leaf/15 text-leaf-ink",
  },
  explorers: {
    id: "explorers",
    name: "Explorers",
    ages: [6, 9],
    emoji: "🧭",
    paradigm: "Story & playground sandbox",
    description:
      "Visual sliders, cartoon helpers and “Why does this happen?” quests.",
    accent: "bg-sky text-white",
    accentSoft: "bg-sky/15 text-sky-ink",
  },
  builders: {
    id: "builders",
    name: "Builders",
    ages: [10, 13],
    emoji: "🛠️",
    paradigm: "Interactive labs & modding",
    description:
      "Graphs appear alongside simulations. Tweak variables to solve engineering puzzles.",
    accent: "bg-tangerine text-white",
    accentSoft: "bg-tangerine/15 text-tangerine-ink",
  },
  masters: {
    id: "masters",
    name: "Masters",
    ages: [14, 16],
    emoji: "🎓",
    paradigm: "Pro simulator & exam mastery",
    description:
      "Vector arrows, live equations, stoichiometry and real-world case studies.",
    accent: "bg-grape text-white",
    accentSoft: "bg-grape/15 text-grape-ink",
  },
};

export const MIN_AGE = 2;
export const MAX_AGE = 16;

export function tierForAge(age: number): AgeTier {
  if (age <= 5) return "sprouts";
  if (age <= 9) return "explorers";
  if (age <= 13) return "builders";
  return "masters";
}

export function isAtLeast(tier: AgeTier, min: AgeTier): boolean {
  return AGE_TIERS.indexOf(tier) >= AGE_TIERS.indexOf(min);
}
