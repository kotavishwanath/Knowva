export const INGREDIENTS = {
  lemon: { name: "Lemon juice", emoji: "🍋", kind: "acid" },
  vinegar: { name: "Vinegar", emoji: "🫙", kind: "acid" },
  soda: { name: "Baking soda", emoji: "🧁", kind: "base" },
  yeast: { name: "Yeast", emoji: "🍞", kind: "living" },
  sugar: { name: "Sugar", emoji: "🍬", kind: "food" },
  water: { name: "Warm water", emoji: "💧", kind: "liquid" },
  milk: { name: "Milk", emoji: "🥛", kind: "food" },
  cabbage: { name: "Red cabbage juice", emoji: "🥬", kind: "indicator" },
  salt: { name: "Salt", emoji: "🧂", kind: "food" },
  ice: { name: "Ice", emoji: "🧊", kind: "solid" },
} as const;

export type IngredientId = keyof typeof INGREDIENTS;
export const INGREDIENT_IDS = Object.keys(INGREDIENTS) as IngredientId[];

export type KitchenEffect =
  | "balloon-big"
  | "balloon-slow"
  | "color-pink"
  | "color-green"
  | "curds"
  | "freeze"
  | "dissolve"
  | "none";

export interface KitchenResult {
  title: string;
  effect: KitchenEffect;
  newSubstance: boolean;
  story: string;
  /** The “Why does this happen?” quest. */
  quest?: { question: string; options: string[]; answer: number; reveal: string };
}

const FIZZ_QUEST = {
  question: "What blew up the balloon?",
  options: ["Air that was already in the bottle", "A brand-new gas made by the mixture", "Steam from hot lemon"],
  answer: 1,
  reveal:
    "The sour acid and the baking soda (a base) swapped atoms and made carbon dioxide gas — a substance that wasn't there before. That's a chemical reaction!",
};

const RESULTS: Record<string, KitchenResult> = {
  "lemon+soda": {
    title: "Fizz-tastic!",
    effect: "balloon-big",
    newSubstance: true,
    story: "The mixture fizzed like crazy and the balloon puffed up!",
    quest: FIZZ_QUEST,
  },
  "soda+vinegar": {
    title: "Volcano!",
    effect: "balloon-big",
    newSubstance: true,
    story: "WHOOSH! Foam everywhere and a huge balloon.",
    quest: FIZZ_QUEST,
  },
  "sugar+water+yeast": {
    title: "Slow rise",
    effect: "balloon-slow",
    newSubstance: true,
    story: "Nothing at first… then the balloon slowly, slowly grew.",
    quest: {
      question: "Why does bread dough rise like this balloon?",
      options: ["Yeast eats sugar and breathes out gas", "Sugar is fluffy", "Water is light"],
      answer: 0,
      reveal:
        "Yeast is alive! It munches sugar and breathes out carbon dioxide. In dough, the bubbles get trapped and the bread rises.",
    },
  },
  "sugar+yeast": {
    title: "Sleepy yeast",
    effect: "none",
    newSubstance: false,
    story: "Hmm… nothing happened. The yeast seems to be asleep.",
  },
  "cabbage+lemon": {
    title: "Pink potion",
    effect: "color-pink",
    newSubstance: true,
    story: "The purple juice turned bright pink!",
    quest: {
      question: "Purple cabbage juice turns pink with lemon. What does that tell us about lemon?",
      options: ["It's an acid", "It's a base", "It's water"],
      answer: 0,
      reveal: "Red cabbage juice is a colour detective: pink means acid, green-blue means base.",
    },
  },
  "cabbage+vinegar": {
    title: "Pink potion",
    effect: "color-pink",
    newSubstance: true,
    story: "Purple → pink! Something sour is going on.",
  },
  "cabbage+soda": {
    title: "Green goo",
    effect: "color-green",
    newSubstance: true,
    story: "Whoa, the purple juice went green-blue!",
    quest: {
      question: "Lemon made it pink, baking soda made it green. So baking soda is…",
      options: ["An acid", "A base (the opposite of acid)", "A sugar"],
      answer: 1,
      reveal: "Acids and bases are opposites — and they cancel each other out when they meet.",
    },
  },
  "milk+vinegar": {
    title: "Milk plastic!",
    effect: "curds",
    newSubstance: true,
    story: "The milk went lumpy — you can squish the lumps into shapes!",
    quest: {
      question: "Why did the milk go lumpy?",
      options: ["The acid made milk proteins clump together", "The milk froze", "The vinegar evaporated"],
      answer: 0,
      reveal: "Acid makes a milk protein called casein clump up. People once made buttons from it!",
    },
  },
  "lemon+milk": {
    title: "Curdled!",
    effect: "curds",
    newSubstance: true,
    story: "Lumpy bits appeared — just like making paneer or cottage cheese.",
  },
  "ice+salt": {
    title: "Super-cold!",
    effect: "freeze",
    newSubstance: false,
    story: "The thermometer plunged below zero — colder than plain ice!",
    quest: {
      question: "How do people use salt + ice?",
      options: ["To make ice cream freeze", "To make tea hotter", "To blow up balloons"],
      answer: 0,
      reveal: "Salt makes ice melt at a lower temperature, so it pulls heat from around it. Perfect for ice cream — and gritting roads.",
    },
  },
  "sugar+water": {
    title: "Disappearing sugar",
    effect: "dissolve",
    newSubstance: false,
    story: "The sugar vanished… but the water tastes sweet. It's still there!",
    quest: {
      question: "Is this a brand-new substance?",
      options: ["No — the sugar is just hiding in the water", "Yes — it became water"],
      answer: 0,
      reveal: "Dissolving is a reversible change. Let the water evaporate and the sugar crystals come back.",
    },
  },
  "salt+water": {
    title: "Salty sea",
    effect: "dissolve",
    newSubstance: false,
    story: "The salt disappeared — but taste it and you'll know it's there.",
  },
};

export function kitchenKey(ids: readonly IngredientId[]): string {
  return [...new Set(ids)].sort().join("+");
}

export function mixKitchen(ids: readonly IngredientId[]): KitchenResult {
  const result = RESULTS[kitchenKey(ids)];
  if (result) return result;
  const hasAcid = ids.some((i) => INGREDIENTS[i].kind === "acid");
  const hasBase = ids.some((i) => INGREDIENTS[i].kind === "base");
  if (hasAcid && hasBase) {
    return { ...RESULTS["lemon+soda"], story: "Fizz! Even with the extra ingredients, the acid and baking soda found each other." };
  }
  return {
    title: "Nothing new…",
    effect: "none",
    newSubstance: false,
    story: "No fizz, no colour change. That's a clue too! What did the fizzy mixtures have in common?",
  };
}
