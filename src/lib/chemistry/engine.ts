import {
  ELEMENTS,
  MAX_ELEMENTS,
  MIN_ELEMENTS,
  elementKey,
  type ElementInfo,
  type ElementSymbol,
} from "./elements";
import {
  HEAT_LEVELS,
  HIGH_PRESSURE_ATM,
  findRecipe,
  heatLevel,
  type BondType,
  type Modifiers,
  type Recipe,
  type Requirements,
} from "./recipes";
import { toSubscript } from "./formula";

export type MissingCondition = keyof Requirements;

export interface PredictedCompound {
  formula: string;
  name: string;
  bond: BondType;
  explanation: string;
}

export type ReactionOutcome =
  | { kind: "invalid"; key: string; reason: string }
  | { kind: "success"; key: string; recipe: Recipe }
  | { kind: "hazard"; key: string; title: string; explanation: string; recipe?: Recipe }
  | { kind: "needs"; key: string; missing: MissingCondition[]; hints: string[] }
  | { kind: "predicted"; key: string; compound: PredictedCompound }
  | { kind: "none"; key: string; reason: string; hint: string };

const NEED_HINTS: Record<MissingCondition, string> = {
  heat: "The atoms are only bumping gently. What could give them more energy when they collide?",
  highPressure: "These gases are spread far apart. What if you squeezed them much closer together?",
  water: "Some reactions need a liquid helper to let electrons move. Is something wet missing?",
  catalyst: "There's a big energy hill in the way. Could a helper lower the hill without getting used up?",
};

export function missingConditions(req: Requirements | undefined, mods: Modifiers): MissingCondition[] {
  if (!req) return [];
  const missing: MissingCondition[] = [];
  if (req.heat && HEAT_LEVELS.indexOf(heatLevel(mods.heat)) < HEAT_LEVELS.indexOf(req.heat)) {
    missing.push("heat");
  }
  if (req.highPressure && mods.pressure < HIGH_PRESSURE_ATM) missing.push("highPressure");
  if (req.water && !mods.water) missing.push("water");
  if (req.catalyst && !mods.catalyst) missing.push("catalyst");
  return missing;
}

export function react(symbols: readonly ElementSymbol[], mods: Modifiers): ReactionOutcome {
  const unique = [...new Set(symbols)];
  const key = elementKey(unique);
  if (unique.length < MIN_ELEMENTS || unique.length > MAX_ELEMENTS) {
    return {
      kind: "invalid",
      key,
      reason: `Drop between ${MIN_ELEMENTS} and ${MAX_ELEMENTS} different elements into the dome.`,
    };
  }

  const recipe = findRecipe(key);
  if (recipe) {
    const missing = missingConditions(recipe.requires, mods);
    if (missing.length > 0) {
      return { kind: "needs", key, missing, hints: missing.map((m) => NEED_HINTS[m]) };
    }
    if (recipe.hazard) {
      return { kind: "hazard", key, title: "What If? Hazard Mode", explanation: recipe.hazard, recipe };
    }
    return { kind: "success", key, recipe };
  }

  const infos = unique.map((s) => ELEMENTS[s]);

  const superheavy = infos.find((e) => e.superheavy);
  if (superheavy) {
    return {
      kind: "none",
      key,
      reason: `Only a handful of ${superheavy.name} atoms have ever existed — made one at a time in particle accelerators, and gone in seconds or less. There's never been enough to make anything you could hold!`,
      hint: "Which elements are common enough to find in your kitchen or the air around you?",
    };
  }

  const radioactive = infos.find((e) => e.radioactive);
  if (radioactive) {
    return {
      kind: "hazard",
      key,
      title: "☢️ Radioactive!",
      explanation: `${radioactive.name}'s nucleus is unstable — it falls apart and fires out invisible radiation that can damage living cells. Scientists only work with it using shielding, remote tools and radiation badges, in very small amounts.`,
    };
  }

  const alkali = infos.find((e) => e.category === "alkali");
  if (mods.water && alkali) {
    return {
      kind: "hazard",
      key,
      title: "What If? Hazard Mode",
      explanation: `${alkali.name} is so desperate to give away its spare electron that water rips it off instantly. Hydrogen gas forms, the metal melts from the heat — and the hydrogen can explode. The further down group 1, the more violent it gets. Scientists only do this with a pea-sized piece behind a safety screen.`,
    };
  }

  const noble = infos.find((e) => e.kind === "noble");
  if (noble) {
    return {
      kind: "none",
      key,
      reason: `${noble.name} is a noble gas: its hands are already full, so it doesn't need to hold anyone. That's why it's used where you DON'T want reactions — like inside light bulbs and glowing signs.`,
      hint: "Swap the noble gas for an atom that has spare or empty hands. (Masters: a few heavy noble gases DO react with the grabbiest element of all…)",
    };
  }

  if (unique.length === 2) {
    const predicted = predictByHands(ELEMENTS[unique[0]], ELEMENTS[unique[1]]);
    if (predicted) return { kind: "predicted", key, compound: predicted };
  }

  if (infos.every((e) => e.kind === "giver")) {
    return {
      kind: "none",
      key,
      reason: "Every atom here wants to GIVE hands away — nobody is there to catch them. Metals like this melt together into alloys instead of new compounds.",
      hint: "Which kind of atom would happily catch a spare electron?",
    };
  }
  if (infos.every((e) => e.kind === "taker")) {
    return {
      kind: "none",
      key,
      reason: "Everyone here is grabbing for hands and nobody is giving. They squabble rather than settle down.",
      hint: "What if you invited an atom with spare hands to the party?",
    };
  }
  return {
    kind: "none",
    key,
    reason: "These atoms could link up, but not into an everyday material we know about. Real chemists discover new ones all the time!",
    hint: "Try removing one element. Which pair inside this group has matching hands?",
  };
}

const ANION_NAME: Partial<Record<ElementSymbol, string>> = {
  O: "oxide",
  Cl: "chloride",
  S: "sulfide",
  N: "nitride",
  P: "phosphide",
  H: "hydride",
  C: "carbide",
  Si: "silicide",
  F: "fluoride",
  Br: "bromide",
  I: "iodide",
  Se: "selenide",
  Te: "telluride",
  As: "arsenide",
  Sb: "antimonide",
  B: "boride",
  Ge: "germanide",
};

const PREFIX = ["", "mono", "di", "tri", "tetra", "penta", "hexa", "hepta", "octa"];

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

function part(symbol: string, n: number): string {
  return n === 1 ? symbol : `${symbol}${toSubscript(String(n))}`;
}

/**
 * The “magnetic LEGO hands” rule: atoms combine so that every spare hand is
 * caught (ionic) or every empty hand is shared (covalent).
 */
export function predictByHands(a: ElementInfo, b: ElementInfo): PredictedCompound | null {
  if (a.hands === 0 || b.hands === 0) return null;
  if (a.kind === "giver" && b.kind === "giver") return null;

  const [giver, other] = a.kind === "giver" ? [a, b] : b.kind === "giver" ? [b, a] : [null, null];

  if (giver && other) {
    // Metals only form simple binary compounds with takers (and hydrogen, as hydrides).
    if (other.kind === "sharer" && other.symbol !== "H") return null;
    const l = (giver.hands * other.hands) / gcd(giver.hands, other.hands);
    const nGiver = l / giver.hands;
    const nOther = l / other.hands;
    return {
      formula: part(giver.symbol, nGiver) + part(other.symbol, nOther),
      name: `${giver.name} ${ANION_NAME[other.symbol] ?? other.name.toLowerCase()}`,
      bond: "ionic",
      explanation: `${giver.name} has ${giver.hands} spare hand${giver.hands > 1 ? "s" : ""}; ${other.name} needs ${other.hands}. ${nGiver} × ${giver.hands} = ${nOther} × ${other.hands}, so every hand is caught.`,
    };
  }

  // Covalent: two non-metals share.
  let [first, second] = (a.en ?? 2) <= (b.en ?? 2) ? [a, b] : [b, a];
  if (first.symbol === "H" && second.group < 16) [first, second] = [second, first];
  else if (second.symbol === "H" && first.group >= 16) [first, second] = [second, first];

  const l = (first.hands * second.hands) / gcd(first.hands, second.hands);
  const n1 = l / first.hands;
  const n2 = l / second.hands;
  const secondName = ANION_NAME[second.symbol] ?? second.name.toLowerCase();
  const name = `${n1 > 1 ? PREFIX[n1] : ""}${first.name.toLowerCase()} ${
    n2 > 1 ? PREFIX[n2] : n1 > 1 ? "mono" : ""
  }${secondName}`
    .replace("monoo", "mono")
    .replace(/^./, (c) => c.toUpperCase());

  return {
    formula: part(first.symbol, n1) + part(second.symbol, n2),
    name,
    bond: "covalent",
    explanation: `Both atoms want more hands, so they share pairs. ${first.name} offers ${first.hands} and ${second.name} needs ${second.hands}: ${n1} × ${first.hands} = ${n2} × ${second.hands}.`,
  };
}

export interface EnergyProfile {
  deltaH: number;
  /** Activation energy in arbitrary display units (relative). */
  activation: number;
  catalysedActivation: number;
}

export function energyProfile(recipe: Recipe): EnergyProfile | null {
  if (recipe.deltaH === undefined) return null;
  const heat = recipe.requires?.heat ?? "room";
  const base = { room: 40, warm: 80, hot: 130, blazing: 190 }[heat];
  return { deltaH: recipe.deltaH, activation: base, catalysedActivation: Math.round(base * 0.55) };
}
