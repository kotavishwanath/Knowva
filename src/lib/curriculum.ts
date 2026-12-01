import type { AgeTier } from "./tiers";
import type { Region } from "./regions";
import { MORE_CONCEPTS } from "./curriculum-more";

export const WORLDS = ["maths", "physics", "chemistry"] as const;
export type World = (typeof WORLDS)[number];

export const WORLD_INFO: Record<
  World,
  { name: string; tagline: string; emoji: string; gradient: string }
> = {
  chemistry: {
    name: "Real-Life Alchemy",
    tagline: "Mix, heat and squeeze atoms into the stuff in your house.",
    emoji: "⚗️",
    gradient: "from-grape to-berry",
  },
  physics: {
    name: "Everyday Mechanics",
    tagline: "Drop, swing, wire and brake your way to Newton.",
    emoji: "🎢",
    gradient: "from-sky to-leaf",
  },
  maths: {
    name: "Visual & Tangibles",
    tagline: "Blocks, pizzas, mirrors, lasers, bridges and lemonade empires.",
    emoji: "🍕",
    gradient: "from-sun to-tangerine",
  },
};

export interface ReviewQuestion {
  readonly q: string;
  readonly options: readonly string[];
  readonly answer: number;
  readonly why: string;
}

export interface Concept {
  readonly id: string;
  readonly world: World;
  readonly title: string;
  /** Kid-friendly “aha” sentence. */
  readonly bigIdea: string;
  readonly tiers: readonly AgeTier[];
  /** Unlocked only after the child discovers the pattern. */
  readonly formula?: string;
  /** Socratic nudges used when Nova is offline. Never give the answer. */
  readonly hints: readonly string[];
  /** Ideas a good explanation should mention (offline Feynman grading). */
  readonly keywords: readonly string[];
  readonly standards: Readonly<Record<Region, readonly string[]>>;
  readonly review: readonly ReviewQuestion[];
}

function C<const T extends Concept>(c: T): T {
  return c;
}

const BASE_CONCEPTS = [
  // ───────────────────────────── Chemistry ─────────────────────────────
  C({
    id: "states-of-matter",
    world: "chemistry",
    title: "Melting, Evaporating & Raining",
    bigIdea: "Heat makes ice turn to water, and water turn to cloud. Cooling turns it back!",
    tiers: ["sprouts", "explorers"],
    hints: [
      "What happens to an ice lolly on a sunny day?",
      "Where do you think the puddle goes after the sun shines on it for a long time?",
      "What could make the cloud cold enough to give the water back?",
    ],
    keywords: ["heat", "melt", "water", "ice", "cloud", "evaporate", "cool", "rain"],
    standards: {
      UK: ["EYFS · Understanding the World (The Natural World)", "KS2 Year 4 Science · States of matter"],
      US: ["NGSS K-PS3-1 · Sunlight warms Earth's surface", "NGSS 2-PS1-4 · Heating & cooling changes can be reversed"],
      AU: ["ACARA Year 5 Chemical sciences · Solids, liquids & gases (ACSSU077)"],
      IN: ["NEP 2020 Foundational Stage · Play-based environmental awareness", "CBSE Class 9 Science · Matter in Our Surroundings"],
    },
    review: [
      { q: "☀️ + 🧊 = ?", options: ["💧", "🪨", "🔥"], answer: 0, why: "Warm sun melts ice into water." },
      { q: "💧 + lots of ☀️ = ?", options: ["🧊", "☁️", "🌳"], answer: 1, why: "Hot water evaporates into a cloud of vapour." },
      { q: "Which change makes rain?", options: ["Warming a cloud", "Cooling a cloud", "Shaking a cloud"], answer: 1, why: "Cool vapour condenses back into drops." },
    ],
  }),
  C({
    id: "kitchen-reactions",
    world: "chemistry",
    title: "Kitchen Alchemy: Acids, Bases & Gas",
    bigIdea: "An acid (lemon, vinegar) plus a base (baking soda) makes brand-new carbon dioxide gas.",
    tiers: ["explorers", "builders"],
    formula: "acid + NaHCO₃ → salt + H₂O + CO₂↑",
    hints: [
      "What is the balloon filling up with — could it be something invisible?",
      "Which of your ingredients tastes sour? What might sour things have in common?",
      "Did the mixture change into something new, or could you un-mix it?",
    ],
    keywords: ["acid", "base", "baking soda", "gas", "carbon dioxide", "co2", "bubbles", "new substance"],
    standards: {
      UK: ["KS2 Year 5 Science · Properties & changes of materials (acid on bicarbonate of soda)"],
      US: ["NGSS 5-PS1-4 · Mixing substances can make new substances"],
      AU: ["ACARA Year 6 Chemical sciences · Reversible & irreversible changes (ACSSU095)"],
      IN: ["CBSE Class 7 Science · Acids, Bases and Salts", "CBSE Class 10 Science · Acids, Bases and Salts"],
    },
    review: [
      { q: "Lemon juice + baking soda makes…", options: ["A gas that fizzes", "Nothing happens", "Ice"], answer: 0, why: "Acid + base releases carbon dioxide gas." },
      { q: "Why does bread dough rise?", options: ["Yeast makes CO₂ bubbles", "Flour is light", "Ovens push it up"], answer: 0, why: "Yeast eats sugar and breathes out CO₂, which gets trapped." },
      { q: "Vinegar is an…", options: ["Acid", "Base", "Metal"], answer: 0, why: "Vinegar contains acetic acid — that's the sour taste." },
    ],
  }),
  C({
    id: "chemical-bonding",
    world: "chemistry",
    title: "Atoms Holding Hands (Bonding)",
    bigIdea: "Atoms with spare electrons give them to atoms that are missing some — or they share.",
    tiers: ["builders", "masters"],
    formula: "Na⁺ + Cl⁻ → NaCl  ·  charges balance to zero",
    hints: [
      "How many spare 'hands' does sodium have? How many is chlorine missing?",
      "If magnesium has two spare hands, how many chlorines could it hold?",
      "Do both of these atoms want to give hands away? Who will catch them?",
    ],
    keywords: ["electron", "give", "take", "share", "ionic", "covalent", "valence", "outer shell", "charge"],
    standards: {
      UK: ["KS3 Chemistry · Atoms, elements and compounds", "GCSE Chemistry · Bonding, structure & properties of matter"],
      US: ["NGSS MS-PS1-1 · Models of atomic composition", "NGSS HS-PS1-2 · Outermost electron states predict reactions"],
      AU: ["ACARA Year 8 · Elements, compounds & mixtures (ACSSU152)", "ACARA Year 10 · Atomic structure & the periodic table (ACSSU186)"],
      IN: ["CBSE Class 9 Science · Atoms and Molecules", "CBSE Class 10 Science · Carbon and its Compounds (covalent bonds)"],
    },
    review: [
      { q: "Sodium has 1 spare electron, chlorine needs 1. They form…", options: ["NaCl", "NaCl₂", "Na₂Cl"], answer: 0, why: "One given, one taken — charges cancel 1:1." },
      { q: "Magnesium gives 2 electrons; chlorine takes 1. Formula?", options: ["MgCl", "MgCl₂", "Mg₂Cl"], answer: 1, why: "Two chlorines are needed to catch both electrons." },
      { q: "Carbon and oxygen usually…", options: ["Share electrons (covalent)", "Swap electrons (ionic)", "Ignore each other"], answer: 0, why: "Two non-metals share electron pairs." },
    ],
  }),
  C({
    id: "reaction-conditions",
    world: "chemistry",
    title: "Heat, Pressure & Catalysts",
    bigIdea: "Some reactions only happen if you heat them, squeeze them, or add a helper (catalyst).",
    tiers: ["builders", "masters"],
    formula: "N₂ + 3H₂ ⇌ 2NH₃  (450 °C, 200 atm, Fe catalyst)",
    hints: [
      "The atoms are right but nothing happened. What could give them more energy to meet?",
      "What if the particles were squeezed closer together?",
      "Is there something that could help the reaction without being used up?",
    ],
    keywords: ["heat", "temperature", "pressure", "catalyst", "energy", "collide", "faster", "activation"],
    standards: {
      UK: ["GCSE Chemistry · The rate and extent of chemical change", "GCSE Chemistry · Using resources (Haber process)"],
      US: ["NGSS HS-PS1-5 · Temperature & concentration affect reaction rate", "NGSS HS-PS1-6 · Refine a chemical system at equilibrium"],
      AU: ["ACARA Year 10 · Reactions occur at different rates (ACSSU187)"],
      IN: ["CBSE Class 10 Science · Chemical Reactions and Equations", "ICSE Class 10 Chemistry · Study of compounds: Ammonia"],
    },
    review: [
      { q: "A catalyst…", options: ["Speeds a reaction and isn't used up", "Is a product", "Stops reactions"], answer: 0, why: "Catalysts lower the energy barrier and come out unchanged." },
      { q: "Heating usually makes reactions…", options: ["Faster", "Slower", "Impossible"], answer: 0, why: "Hotter particles collide more often and harder." },
      { q: "The Haber process makes…", options: ["Ammonia", "Salt", "Glass"], answer: 0, why: "N₂ + 3H₂ ⇌ 2NH₃ — the basis of most fertiliser." },
    ],
  }),
  C({
    id: "energy-changes",
    world: "chemistry",
    title: "Exothermic vs Endothermic",
    bigIdea: "Some reactions give out heat (fire), others soak heat in (cold packs).",
    tiers: ["masters"],
    formula: "ΔH = Σ bonds broken − Σ bonds formed  (ΔH < 0 exothermic)",
    hints: [
      "On your energy curve, are the products higher or lower than where you started?",
      "If energy left the reaction, where did it go?",
      "Why might a cold pack need to 'borrow' heat from your skin?",
    ],
    keywords: ["exothermic", "endothermic", "release", "absorb", "bond", "energy", "delta h", "activation energy"],
    standards: {
      UK: ["GCSE Chemistry · Energy changes (reaction profiles)"],
      US: ["NGSS HS-PS1-4 · Energy change depends on bond energy"],
      AU: ["ACARA Year 9 · Chemical reactions involve energy transfer (ACSSU179)"],
      IN: ["CBSE Class 10 Science · Chemical Reactions and Equations (exo/endothermic)"],
    },
    review: [
      { q: "ΔH is negative. The reaction is…", options: ["Exothermic", "Endothermic", "Neutral"], answer: 0, why: "Energy leaves the system, so products sit lower." },
      { q: "Photosynthesis is…", options: ["Endothermic", "Exothermic"], answer: 0, why: "Plants absorb light energy to build glucose." },
      { q: "The 'hill' on an energy curve is the…", options: ["Activation energy", "Product", "Catalyst"], answer: 0, why: "Particles need enough energy to get over it." },
    ],
  }),
  C({
    id: "balancing-equations",
    world: "chemistry",
    title: "Balancing Equations",
    bigIdea: "Atoms are never created or destroyed — just rearranged.",
    tiers: ["masters"],
    formula: "Σ atoms (reactants) = Σ atoms (products)",
    hints: [
      "Count the oxygen atoms on each side. Do they match?",
      "You can't change a formula — but you can change how many molecules you use.",
      "Try fixing the element that appears in the fewest places first.",
    ],
    keywords: ["atoms", "conserved", "mass", "coefficient", "same number", "both sides", "rearranged"],
    standards: {
      UK: ["KS3 Chemistry · Conservation of mass", "GCSE Chemistry · Quantitative chemistry"],
      US: ["NGSS MS-PS1-5 · Atoms are conserved", "NGSS HS-PS1-7 · Mathematical conservation of mass"],
      AU: ["ACARA Year 9 · Mass is conserved in reactions (ACSSU178)"],
      IN: ["CBSE Class 9 Science · Atoms and Molecules (law of conservation of mass)", "CBSE Class 10 Science · Balanced chemical equations"],
    },
    review: [
      { q: "Balance: _H₂ + O₂ → 2H₂O", options: ["1", "2", "4"], answer: 1, why: "4 H atoms on the right need 2 H₂ on the left." },
      { q: "Balance: N₂ + _H₂ → 2NH₃", options: ["2", "3", "6"], answer: 1, why: "6 H on the right need 3 H₂." },
      { q: "In a sealed flask, mass after a reaction is…", options: ["The same", "Bigger", "Smaller"], answer: 0, why: "Atoms are only rearranged." },
    ],
  }),

  C({
    id: "everyday-compounds",
    world: "chemistry",
    title: "Chemistry in My House",
    bigIdea: "Everything in your home — salt, toothpaste, windows, phone batteries — is elements joined together.",
    tiers: ["builders", "masters"],
    hints: [
      "Which room does this clue point to? What's kept there?",
      "Is it something you eat, wash with, build with or charge?",
      "Which elements could make something white and crunchy… or shiny and hard?",
    ],
    keywords: ["elements", "compound", "made of", "joined", "everyday", "materials", "house"],
    standards: {
      UK: ["KS2 Year 5 Science · Properties and changes of materials", "KS3 Chemistry · Atoms, elements and compounds"],
      US: ["NGSS 5-PS1-3 · Identify materials by their properties", "NGSS MS-PS1-3 · Synthetic materials come from natural resources"],
      AU: ["ACARA Year 8 · Elements, compounds & mixtures (ACSSU152)"],
      IN: ["CBSE Class 8 Science · Materials: Metals and Non-metals"],
    },
    review: [
      { q: "Table salt is made of…", options: ["Sodium + chlorine", "Sodium + oxygen", "Carbon + chlorine"], answer: 0, why: "NaCl: one giver, one taker." },
      { q: "Toothpaste fluoride protects teeth. Its element is…", options: ["Fluorine", "Iron", "Neon"], answer: 0, why: "Fluoride comes from fluorine, the grabbiest element." },
      { q: "Rust forms from iron, oxygen and…", options: ["Water", "Salt only", "Sunlight"], answer: 0, why: "Water lets the electrons move so iron oxidises fast." },
    ],
  }),
  C({
    id: "flame-tests",
    world: "chemistry",
    title: "Flame Colours & Fireworks",
    bigIdea: "Heat lifts electrons to higher levels; when they drop back they give out light of a colour unique to each metal.",
    tiers: ["explorers", "builders", "masters"],
    formula: "E = hf  ·  each electron jump emits one exact colour (wavelength)",
    hints: [
      "Which metals made a red flame? Were they all the same red?",
      "Why might sodium street lights be that orange colour?",
      "If you wanted a green firework, which salt would you pack in?",
    ],
    keywords: ["electron", "energy", "level", "light", "colour", "heat", "metal", "jump", "wavelength"],
    standards: {
      UK: ["GCSE Chemistry · Identification of ions (flame tests)"],
      US: ["NGSS HS-PS1-1 · Electron patterns & the periodic table", "NGSS HS-PS4-3 · Light as waves and particles"],
      AU: ["ACARA Year 10 · Atomic structure & the periodic table (ACSSU186)"],
      IN: ["CBSE Class 11 Chemistry · s-Block elements (flame colours)", "ICSE Class 10 Chemistry · Analytical chemistry"],
    },
    review: [
      { q: "A lilac flame means…", options: ["Potassium", "Sodium", "Copper"], answer: 0, why: "Potassium's flame is pale lilac." },
      { q: "Green fireworks usually contain…", options: ["Barium", "Strontium", "Sodium"], answer: 0, why: "Barium compounds burn apple-green." },
      { q: "Flame colours come from electrons…", options: ["Falling back to lower energy levels", "Leaving the atom forever", "Turning into protons"], answer: 0, why: "Each drop releases a precise packet of light." },
    ],
  }),
  C({
    id: "acids-bases-ph",
    world: "chemistry",
    title: "The pH Rainbow",
    bigIdea: "Acids and alkalis are opposites on a 0–14 scale; mix them in the right amounts and they cancel out to neutral.",
    tiers: ["explorers", "builders", "masters"],
    formula: "acid + alkali → salt + water  ·  pH = −log₁₀[H⁺]",
    hints: [
      "Which liquids taste sour? Where did they land on the rainbow?",
      "What colour do you get halfway between the acid and the alkali?",
      "How many drops did it take to reach purple? What if the acid was stronger?",
    ],
    keywords: ["acid", "alkali", "base", "neutral", "ph", "indicator", "colour", "neutralise", "7"],
    standards: {
      UK: ["KS3 Chemistry · Acids, alkalis and the pH scale", "GCSE Chemistry · Neutralisation & titration"],
      US: ["NGSS MS-PS1-2 · Properties before and after substances interact", "NGSS HS-PS1-6 · Refining chemical systems"],
      AU: ["ACARA Year 9 · Reactions of acids (ACSSU179)"],
      IN: ["CBSE Class 7 Science · Acids, Bases and Salts", "CBSE Class 10 Science · Acids, Bases and Salts (pH scale)"],
    },
    review: [
      { q: "pH 7 is…", options: ["Neutral", "Strong acid", "Strong alkali"], answer: 0, why: "Pure water sits right in the middle." },
      { q: "Lemon juice is roughly pH…", options: ["2", "7", "12"], answer: 0, why: "It's quite acidic — that's the sour taste." },
      { q: "Adding alkali to acid makes the pH…", options: ["Rise towards 7", "Fall towards 0", "Stay the same"], answer: 0, why: "The alkali cancels out the acid (neutralisation)." },
    ],
  }),
  C({
    id: "molecular-shapes",
    world: "chemistry",
    title: "Molecule Builder (Bonds & Shapes)",
    bigIdea: "Atoms share electrons until every hand is held — and the pairs push apart to give each molecule its 3-D shape.",
    tiers: ["masters"],
    formula: "VSEPR: electron pairs repel → linear 180°, trigonal 120°, tetrahedral 109.5°",
    hints: [
      "Count the hands on each atom. Is every one being held?",
      "Could two atoms share more than one pair?",
      "Lone pairs push harder than bonding pairs. What does that do to the angle?",
    ],
    keywords: ["covalent", "shared pair", "double bond", "lone pair", "repel", "shape", "angle", "tetrahedral", "octet"],
    standards: {
      UK: ["GCSE Chemistry · Covalent bonding (dot-and-cross diagrams)"],
      US: ["NGSS HS-PS1-2 · Outermost electron states", "NGSS HS-PS2-6 · Molecular structure and function"],
      AU: ["ACARA Year 10 · Atomic structure & the periodic table (ACSSU186)"],
      IN: ["CBSE Class 10 Science · Carbon and its Compounds (electron-dot structures)", "CBSE Class 11 Chemistry · Chemical Bonding & Molecular Structure (VSEPR)"],
    },
    review: [
      { q: "CO₂ contains…", options: ["Two double bonds", "Two single bonds", "One triple bond"], answer: 0, why: "Carbon shares two pairs with each oxygen." },
      { q: "The shape of methane (CH₄) is…", options: ["Tetrahedral", "Flat square", "Linear"], answer: 0, why: "Four bonding pairs spread to 109.5°." },
      { q: "Water is bent because…", options: ["Oxygen's two lone pairs push the bonds together", "Hydrogen is heavy", "It's an ionic bond"], answer: 0, why: "Lone pairs repel more strongly — about 104.5°." },
    ],
  }),
  C({
    id: "chemistry-tricks",
    world: "chemistry",
    title: "Memory Tricks (Chemistry)",
    bigIdea: "A good memory trick is a shortcut to the idea — OIL RIG works because electrons really do move.",
    tiers: ["sprouts", "explorers", "builders", "masters"],
    formula: "OIL RIG · PANIC · MASH · HOFBrINCl · n = m ÷ Mr",
    hints: [
      "Which memory sentence fits this? Say it out loud.",
      "Can you explain WHY the trick works, not just what it says?",
      "Try the trick on an example you already know the answer to.",
    ],
    keywords: ["mnemonic", "electrons", "oxidation", "reduction", "anode", "cathode", "charge", "acid", "alkali", "why it works"],
    standards: {
      UK: ["KS1–KS2 Science · States of matter & changes of materials", "KS3 Chemistry · Periodic table & pure substances", "GCSE Chemistry · Redox, electrolysis & amount of substance"],
      US: ["NGSS 2-PS1-4 · Reversible & irreversible changes", "NGSS MS-PS1-2 · Properties before & after reactions", "NGSS HS-PS1-1 · Periodic patterns of outer electrons"],
      AU: ["ACARA Years 1–6 · Materials & changes of state", "ACARA Years 8–10 · Atoms, compounds & chemical reactions"],
      IN: ["NCERT Classes 6–8 Science · Changes around us, acids & bases", "CBSE Classes 9–10 Science · Atoms & molecules, metals, redox"],
    },
    review: [
      { q: "OIL RIG: oxidation is…", options: ["Loss of electrons", "Gain of electrons", "Gain of oxygen only"], answer: 0, why: "Oxidation Is Loss, Reduction Is Gain." },
      { q: "PANIC: the cathode is…", options: ["Negative", "Positive"], answer: 0, why: "Positive Anode, Negative Is Cathode." },
      { q: "Zinc + hydrochloric acid → …", options: ["Zinc chloride + hydrogen", "Zinc sulfate + hydrogen", "Zinc oxide + water"], answer: 0, why: "MASH — and hydrochloric acid makes chlorides." },
    ],
  }),

  // ───────────────────────────── Chemistry (more) ─────────────────────────────
  C({
    id: "dissolving",
    world: "chemistry",
    title: "Dissolve Detective",
    bigIdea: "Some solids break into pieces too small to see and spread through water — they're still there, just invisible!",
    tiers: ["sprouts", "explorers"],
    formula: "Faster dissolving: hotter · stirred · smaller pieces",
    hints: ["Where do you think the sugar went? Could you still taste it?", "Did the sand do the same thing as the salt?", "What could you change to make it dissolve faster?"],
    keywords: ["dissolve", "soluble", "insoluble", "solution", "stir", "hot", "invisible", "still there"],
    standards: {
      UK: ["KS2 Year 5 Science · Properties & changes of materials (dissolving)"],
      US: ["NGSS 2-PS1-1 · Classify materials by properties", "NGSS 5-PS1-4 · Mixing substances"],
      AU: ["ACARA Year 5 · Solids, liquids and gases (ACSSU077)"],
      IN: ["NCERT Class 6 Science · Separation of Substances (solutions)"],
    },
    review: [
      { q: "Which one dissolves in water?", options: ["🧂 Salt", "🏖️ Sand", "🪨 Pebbles"], answer: 0, why: "Salt breaks up and spreads out invisibly." },
      { q: "Sugar dissolves fastest in…", options: ["Hot, stirred water", "Cold, still water"], answer: 0, why: "Heat and stirring bring water to the sugar faster." },
      { q: "When salt dissolves, it is…", options: ["Still there, just invisible", "Gone forever"], answer: 0, why: "You can still taste it — and get it back by evaporating." },
    ],
  }),
  C({
    id: "water-cycle",
    world: "chemistry",
    title: "The Water Cycle Machine",
    bigIdea: "The same water goes round and round: up as vapour, into clouds, down as rain and back to the sea.",
    tiers: ["sprouts", "explorers"],
    formula: "Evaporation → Condensation → Precipitation → Collection",
    hints: ["How does water get from the sea up into the sky?", "Why do clouds form high up where it's cold?", "Where does rain go after it lands?"],
    keywords: ["evaporate", "vapour", "condense", "cloud", "rain", "precipitation", "collect", "sun", "cycle"],
    standards: {
      UK: ["KS2 Year 4 Science · States of matter (the water cycle)"],
      US: ["NGSS 5-ESS2-1 · Earth's systems interact (hydrosphere)", "NGSS MS-ESS2-4 · Cycling of water"],
      AU: ["ACARA Year 7 · Water as a resource & the water cycle (ACSSU222)"],
      IN: ["NCERT Class 6 Science · Water (the water cycle)"],
    },
    review: [
      { q: "Water vapour cooling into clouds is…", options: ["Condensation", "Evaporation", "Collection"], answer: 0, why: "Gas → liquid droplets when it cools." },
      { q: "What makes water evaporate from the sea?", options: ["☀️ The Sun's heat", "🌙 The Moon", "🐟 Fish"], answer: 0, why: "Heat gives water particles energy to escape." },
      { q: "Rain, snow and hail are all…", options: ["Precipitation", "Condensation"], answer: 0, why: "Water falling from clouds." },
    ],
  }),
  C({
    id: "particle-model",
    world: "chemistry",
    title: "Particle Box (States & Pressure)",
    bigIdea: "Everything is made of tiny moving particles — heat them and they move more: vibrate → slide → fly.",
    tiers: ["explorers", "builders", "masters"],
    formula: "solid < melting point < liquid < boiling point < gas · pV ≈ constant (fixed temperature)",
    hints: ["What happens to the particles as you heat them?", "Why can a gas be squashed but a solid can't?", "Where does gas pressure actually come from?"],
    keywords: ["particles", "vibrate", "slide", "move", "energy", "melting point", "boiling point", "collide", "pressure"],
    standards: {
      UK: ["KS3 Chemistry · The particulate nature of matter", "GCSE Physics · Particle model & gas pressure"],
      US: ["NGSS MS-PS1-4 · Particle motion, temperature & state", "NGSS HS-PS3-2 · Energy at the particle scale"],
      AU: ["ACARA Year 8 · Particle model of matter (ACSSU151)"],
      IN: ["NCERT Class 9 Science · Matter in Our Surroundings"],
    },
    review: [
      { q: "In a solid, particles…", options: ["Vibrate in fixed places", "Fly about freely", "Don't move at all"], answer: 0, why: "They're held in a pattern but still jiggle." },
      { q: "Oxygen at 20 °C is a…", options: ["Gas", "Liquid", "Solid"], answer: 0, why: "It boils at −183 °C — far below room temperature." },
      { q: "Squash a gas into half the space → pressure…", options: ["Roughly doubles", "Halves", "Stays the same"], answer: 0, why: "Twice as many wall hits every second." },
    ],
  }),
  C({
    id: "atomic-structure",
    world: "chemistry",
    title: "Atom Builder (Protons, Neutrons, Electrons)",
    bigIdea: "Protons decide the element, neutrons change the mass, and electrons decide the charge and how it reacts.",
    tiers: ["builders", "masters"],
    formula: "mass number = protons + neutrons · charge = protons − electrons",
    hints: ["What happens to the element if you add a proton?", "What changes if you add a neutron instead?", "How many electrons fit in each shell?"],
    keywords: ["proton", "neutron", "electron", "nucleus", "shell", "isotope", "ion", "charge", "mass number"],
    standards: {
      UK: ["KS3 Chemistry · Atoms & the periodic table", "GCSE Chemistry · Atomic structure, isotopes & ions"],
      US: ["NGSS MS-PS1-1 · Atomic composition of substances", "NGSS HS-PS1-1 · Periodic patterns & outer electrons"],
      AU: ["ACARA Year 9 · Atomic structure (ACSSU177)"],
      IN: ["NCERT Class 9 Science · Structure of the Atom"],
    },
    review: [
      { q: "Which particle decides the element?", options: ["Proton", "Neutron", "Electron"], answer: 0, why: "The atomic number is the number of protons." },
      { q: "Na⁺ has…", options: ["One fewer electron than protons", "One extra proton", "One extra neutron"], answer: 0, why: "Losing a negative electron leaves a 1+ charge." },
      { q: "Carbon-12 and carbon-14 differ in their number of…", options: ["Neutrons", "Protons", "Electrons"], answer: 0, why: "They're isotopes — same element, different neutrons." },
    ],
  }),
  C({
    id: "separating-mixtures",
    world: "chemistry",
    title: "Separation Station",
    bigIdea: "Mixtures can be pulled apart by using a difference between the substances — size, dissolving, boiling point or magnetism.",
    tiers: ["explorers", "builders"],
    formula: "sieve (size) · filter (insoluble) · evaporate (dissolved) · distil · chromatography",
    hints: ["What's different about the two things in the mixture?", "Has one of them dissolved?", "Does the order of your steps matter?"],
    keywords: ["sieve", "filter", "evaporate", "magnet", "distil", "chromatography", "mixture", "soluble", "insoluble"],
    standards: {
      UK: ["KS2 Year 5 Science · Separating mixtures", "KS3 Chemistry · Pure & impure substances (filtration, distillation, chromatography)"],
      US: ["NGSS 5-PS1-3 · Identify materials by properties", "NGSS MS-PS1-2 · Properties of substances"],
      AU: ["ACARA Year 7 · Mixtures & separation techniques (ACSSU113)"],
      IN: ["NCERT Class 6 Science · Separation of Substances", "NCERT Class 9 Science · Is Matter Around Us Pure?"],
    },
    review: [
      { q: "Best way to get salt back from salty water?", options: ["Evaporate", "Filter", "Sieve"], answer: 0, why: "Dissolved salt passes through a filter; boiling the water away leaves it behind." },
      { q: "Iron filings mixed with sand — use a…", options: ["Magnet", "Filter"], answer: 0, why: "Only the iron is magnetic." },
      { q: "To get pure salt from rock salt: dissolve, then…", options: ["Filter, then evaporate", "Evaporate, then filter"], answer: 0, why: "Filter out the sand first, then dry out the salty water." },
    ],
  }),

  // ───────────────────────────── Physics ─────────────────────────────
  C({
    id: "gravity-falling",
    world: "physics",
    title: "Falling: Gravity & Air",
    bigIdea: "Gravity pulls everything down the same way — air is what slows the feather.",
    tiers: ["sprouts", "explorers"],
    formula: "g ≈ 9.8 m/s² (same for every object without air)",
    hints: [
      "Which one do you think will splash first? Why?",
      "What is pushing up on the feather as it falls?",
      "What would happen on the Moon, where there's no air?",
    ],
    keywords: ["gravity", "pull", "down", "air", "resistance", "feather", "moon", "same"],
    standards: {
      UK: ["EYFS · Understanding the World", "KS2 Year 5 Science · Forces (gravity & air resistance)"],
      US: ["NGSS K-PS2-1 · Pushes & pulls", "NGSS 5-PS2-1 · Gravity pulls objects down"],
      AU: ["ACARA Foundation · How objects move (ACSSU005)", "ACARA Year 7 · Earth's gravity (ACSSU118)"],
      IN: ["NEP 2020 Foundational Stage · Play-based exploration", "CBSE Class 9 Science · Gravitation"],
    },
    review: [
      { q: "🪶 or 🎳 — which lands first (with air)?", options: ["🎳", "🪶"], answer: 0, why: "Air pushes back on the light, wide feather." },
      { q: "On the Moon (no air) 🪶 and 🎳 land…", options: ["Together", "Feather first", "Ball first"], answer: 0, why: "Without air, gravity accelerates both equally." },
      { q: "Gravity pulls things…", options: ["⬇️", "⬆️", "➡️"], answer: 0, why: "Towards the centre of the Earth." },
    ],
  }),
  C({
    id: "balance-moments",
    world: "physics",
    title: "Seesaws & Levers (Moments)",
    bigIdea: "A small weight far away can balance a big weight close in.",
    tiers: ["explorers", "builders"],
    formula: "Moment = Force × distance  ·  balanced when clockwise = anticlockwise",
    hints: [
      "What happens if the heavy dog moves closer to the middle?",
      "Could two cats balance one dog? Where would they need to sit?",
      "Does distance from the middle matter as much as weight?",
    ],
    keywords: ["distance", "weight", "middle", "pivot", "balance", "far", "close", "lever", "moment"],
    standards: {
      UK: ["KS2 Year 5 Science · Forces (levers, pulleys & gears)", "KS3 Physics · Moments"],
      US: ["NGSS 3-PS2-1 · Balanced & unbalanced forces"],
      AU: ["ACARA Year 7 · Unbalanced forces change motion (ACSSU117)"],
      IN: ["CBSE Class 8 Science · Force and Pressure", "ICSE Class 10 Physics · Force (moments & equilibrium)"],
    },
    review: [
      { q: "A 6 kg dog sits 2 m from the middle. Where must a 3 kg cat sit?", options: ["1 m", "4 m", "6 m"], answer: 1, why: "6 × 2 = 3 × 4." },
      { q: "To lift something heavy with a lever, push…", options: ["Far from the pivot", "Right at the pivot"], answer: 0, why: "Bigger distance → bigger turning effect." },
      { q: "A seesaw balances when…", options: ["Turning effects are equal", "Weights are equal"], answer: 0, why: "Weight × distance must match on both sides." },
    ],
  }),
  C({
    id: "energy-conversion",
    world: "physics",
    title: "Potential ↔ Kinetic Energy",
    bigIdea: "Height stores energy; speed spends it. Friction turns some into heat.",
    tiers: ["builders", "masters"],
    formula: "mgh = ½mv²  →  v = √(2gh)",
    hints: [
      "Where on the ramp is the skater fastest? What's special about that spot?",
      "If you turn friction up, where does the 'missing' energy go?",
      "How high must the start be for the coaster to make it round the loop?",
    ],
    keywords: ["height", "speed", "potential", "kinetic", "friction", "heat", "convert", "stored", "energy"],
    standards: {
      UK: ["KS3 Physics · Energy stores & transfers", "GCSE Physics · Kinetic & gravitational potential energy"],
      US: ["NGSS 4-PS3-1 · Speed relates to energy", "NGSS MS-PS3-1 · Kinetic energy, mass & speed", "NGSS MS-PS3-2 · Potential energy"],
      AU: ["ACARA Year 8 · Energy appears in different forms (ACSSU155)"],
      IN: ["CBSE Class 9 Science · Work and Energy"],
    },
    review: [
      { q: "At the very bottom of the ramp the skater has max…", options: ["Kinetic energy", "Potential energy"], answer: 0, why: "All the height has turned into speed." },
      { q: "Dropping from 4× the height makes you…", options: ["2× faster", "4× faster", "16× faster"], answer: 0, why: "v = √(2gh), so speed grows with √h." },
      { q: "Friction turns movement energy into…", options: ["Heat", "Height", "Mass"], answer: 0, why: "Rubbing surfaces warm up." },
    ],
  }),
  C({
    id: "circuits",
    world: "physics",
    title: "Circuits & Short Circuits",
    bigIdea: "Electricity needs a complete loop; a shortcut with no resistance makes a dangerous rush.",
    tiers: ["explorers", "builders", "masters"],
    formula: "V = I × R  ·  P = V × I",
    hints: [
      "Is there a complete loop from the battery, through the fan, and back?",
      "What happens to the electron traffic when there's nothing slowing it down?",
      "Why do you think the breaker switched itself off?",
    ],
    keywords: ["loop", "complete", "switch", "current", "resistance", "voltage", "short", "breaker", "electrons"],
    standards: {
      UK: ["KS2 Year 4 & 6 Science · Electricity", "KS3 Physics · Current, voltage & resistance"],
      US: ["NGSS 4-PS3-2 · Energy transfer by electric currents", "NGSS 4-PS3-4 · Devices that convert energy"],
      AU: ["ACARA Year 6 · Electrical circuits (ACSSU097)"],
      IN: ["CBSE Class 6–7 Science · Electricity and Circuits", "CBSE Class 10 Science · Electricity (Ohm's law)"],
    },
    review: [
      { q: "A bulb lights only when the circuit is…", options: ["Complete (closed)", "Broken (open)"], answer: 0, why: "Electrons need a full loop." },
      { q: "12 V across 4 Ω gives a current of…", options: ["3 A", "48 A", "0.33 A"], answer: 0, why: "I = V ÷ R." },
      { q: "A short circuit is dangerous because current…", options: ["Gets huge", "Stops"], answer: 0, why: "Almost zero resistance → enormous current & heat." },
    ],
  }),
  C({
    id: "forces-braking",
    world: "physics",
    title: "F = ma & Stopping Distances",
    bigIdea: "Friction is the force that stops a car — less grip means a much longer stop.",
    tiers: ["masters"],
    formula: "F = μmg = ma  ·  d = v·tᵣ + v²/(2μg)",
    hints: [
      "If you double your speed, what happens to your braking distance?",
      "Which force actually decelerates the car? What does it depend on?",
      "Why does rain change μ, and how does that change the stop?",
    ],
    keywords: ["friction", "force", "mass", "acceleration", "speed", "squared", "reaction", "grip", "wet"],
    standards: {
      UK: ["GCSE Physics · Forces (Newton's 2nd law & stopping distances)"],
      US: ["NGSS HS-PS2-1 · F = ma", "NGSS MS-PS2-2 · Motion depends on net force & mass"],
      AU: ["ACARA Year 10 · Laws of physics describe motion (ACSSU229)"],
      IN: ["CBSE Class 9 Science · Force and Laws of Motion", "CBSE Class 9 Science · Motion"],
    },
    review: [
      { q: "Double the speed → braking distance becomes…", options: ["4×", "2×", "Same"], answer: 0, why: "d ∝ v²." },
      { q: "On ice (μ↓), braking deceleration…", options: ["Falls", "Rises"], answer: 0, why: "a = μg." },
      { q: "Thinking distance depends on…", options: ["Speed × reaction time", "Brake pads"], answer: 0, why: "The car keeps moving before you react." },
    ],
  }),
  C({
    id: "escape-velocity",
    world: "physics",
    title: "Orbits & Escape Velocity",
    bigIdea: "Go fast enough sideways and you keep missing the ground — faster still and you leave forever.",
    tiers: ["masters"],
    formula: "v_orbit = √(GM/r)  ·  v_escape = √(2GM/r)",
    hints: [
      "Why would escaping a small Moon be easier than escaping Earth?",
      "What's the ratio between escape speed and orbit speed?",
      "Where does the rocket's kinetic energy go as it climbs?",
    ],
    keywords: ["gravity", "mass", "radius", "orbit", "escape", "kinetic", "potential", "square root", "speed"],
    standards: {
      UK: ["GCSE Physics · Space physics (orbital motion)"],
      US: ["NGSS HS-PS2-4 · Newton's law of gravitation", "NGSS HS-ESS1-4 · Orbital motion"],
      AU: ["ACARA Year 10 · Laws of physics describe motion (ACSSU229)"],
      IN: ["CBSE Class 9 Science · Gravitation", "CBSE Class 11 Physics · Gravitation (stretch)"],
    },
    review: [
      { q: "Earth's escape velocity is about…", options: ["11.2 km/s", "1.1 km/s", "112 km/s"], answer: 0, why: "√(2GM/r) with Earth's M and r." },
      { q: "v_escape ÷ v_orbit =", options: ["√2", "2", "1"], answer: 0, why: "Compare √(2GM/r) with √(GM/r)." },
      { q: "A smaller, lighter planet has an escape speed that is…", options: ["Lower", "Higher"], answer: 0, why: "Less mass means weaker gravity." },
    ],
  }),
  C({
    id: "physics-tricks",
    world: "physics",
    title: "Memory Tricks (Physics)",
    bigIdea: "The best shortcuts come from the physics itself — sound is slow, so counting seconds tells you how far away the storm is.",
    tiers: ["sprouts", "explorers", "builders", "masters"],
    formula: "ROY G BIV · D = S × T · V = IR · P = I²R · KE ∝ v²",
    hints: [
      "Which memory sentence or triangle fits this question?",
      "Cover up the thing you want — what's left?",
      "Why does the trick work? Try it on numbers you already know.",
    ],
    keywords: ["mnemonic", "triangle", "speed", "distance", "time", "voltage", "current", "resistance", "squared", "why it works"],
    standards: {
      UK: ["KS1–KS2 Science · Forces, magnets, light, electricity & space", "KS3 Physics · Motion, forces & electricity", "GCSE Physics · Equations of motion, waves & radioactivity"],
      US: ["NGSS K-PS2-1 · Pushes & pulls", "NGSS 3-PS2-3 · Magnetic interactions", "NGSS MS-PS4-2 · Waves & light", "NGSS HS-PS2-1 · Motion & forces"],
      AU: ["ACARA Years F–4 · Pushes, pulls & magnets", "ACARA Years 7–10 · Forces, energy, waves & motion"],
      IN: ["NCERT Classes 6–8 Science · Motion, light, electricity & magnets", "CBSE Classes 9–10 Science · Motion, electricity & magnetic effects"],
    },
    review: [
      { q: "Flash to boom: 12 seconds. The storm is about…", options: ["4 km away", "12 km away", "36 km away"], answer: 0, why: "Sound travels about 1 km every 3 seconds." },
      { q: "Very Intelligent Rabbit: V = …", options: ["I × R", "I ÷ R", "R ÷ I"], answer: 0, why: "Voltage = current × resistance." },
      { q: "Double the speed → kinetic energy × …", options: ["4", "2", "8"], answer: 0, why: "KE = ½mv², and 2² = 4." },
    ],
  }),

  C({
    id: "floating-density",
    world: "physics",
    title: "Float or Sink (Density)",
    bigIdea: "Floating isn't about heavy or light — it's about heavy FOR ITS SIZE compared with the water.",
    tiers: ["sprouts", "explorers", "builders"],
    formula: "density = mass ÷ volume · floats if less dense than the liquid",
    hints: ["Is it heavy for its size, or light for its size?", "Why does a huge ship float but a tiny coin sink?", "What changes if you add lots of salt to the water?"],
    keywords: ["float", "sink", "density", "mass", "volume", "upthrust", "push up", "salt", "heavy for its size"],
    standards: {
      UK: ["EYFS · Understanding the World (floating & sinking)", "KS3 Physics · Density & upthrust"],
      US: ["NGSS 2-PS1-1 · Properties of materials", "NGSS MS-PS1-2 · Density as a characteristic property"],
      AU: ["ACARA Foundation · Objects are made of materials (ACSSU003)", "ACARA Year 8 · Properties of matter"],
      IN: ["NCERT Class 9 Science · Gravitation (floating & relative density)"],
    },
    review: [
      { q: "A big football floats because it is…", options: ["Light for its size", "Very heavy"], answer: 0, why: "Low density — lots of air inside." },
      { q: "An object of 40 g and 50 cm³ in water will…", options: ["Float", "Sink"], answer: 0, why: "0.8 g/cm³ is less than water's 1.0." },
      { q: "An egg sinks in tap water. In very salty water it…", options: ["Floats", "Sinks faster"], answer: 0, why: "Salty water is denser than the egg." },
    ],
  }),
  C({
    id: "light-shadows",
    world: "physics",
    title: "Shadow Puppets (Light)",
    bigIdea: "Light travels in straight lines — a shadow is the gap where something blocked it.",
    tiers: ["sprouts", "explorers"],
    formula: "Closer to the light → bigger shadow",
    hints: ["Which way does light travel from the torch?", "What happens to the shadow when the puppet moves towards the torch?", "Why does clear plastic hardly make a shadow?"],
    keywords: ["light", "straight line", "shadow", "block", "opaque", "translucent", "transparent", "closer", "bigger"],
    standards: {
      UK: ["KS2 Year 3 Science · Light (shadows)", "KS2 Year 6 Science · Light travels in straight lines"],
      US: ["NGSS 1-PS4-3 · Materials and light", "NGSS K-PS3-1 · Sunlight's effect"],
      AU: ["ACARA Year 5 · Light from a source forms shadows (ACSSU080)"],
      IN: ["NCERT Class 6 Science · Light, Shadows and Reflections"],
    },
    review: [
      { q: "Move a puppet closer to the torch — the shadow gets…", options: ["Bigger", "Smaller"], answer: 0, why: "It blocks a wider cone of light." },
      { q: "Which makes the darkest shadow?", options: ["Card (opaque)", "Tracing paper", "Clear plastic"], answer: 0, why: "Opaque materials block all the light." },
      { q: "The Sun is on your left. Your shadow is on your…", options: ["Right", "Left"], answer: 0, why: "Shadows fall away from the light." },
    ],
  }),
  C({
    id: "magnets",
    world: "physics",
    title: "Magnet Lab",
    bigIdea: "Magnets attract iron and steel, and their poles push or pull: opposites attract, likes repel.",
    tiers: ["sprouts", "explorers"],
    formula: "N + S attract · N + N or S + S repel",
    hints: ["What do all the things that stuck have in common?", "Is every metal magnetic?", "What happens if you flip one magnet round?"],
    keywords: ["magnet", "attract", "repel", "iron", "steel", "north", "south", "pole", "magnetic"],
    standards: {
      UK: ["KS2 Year 3 Science · Forces & magnets"],
      US: ["NGSS 3-PS2-3 · Magnetic interactions", "NGSS 3-PS2-4 · Solve a problem with magnets"],
      AU: ["ACARA Year 4 · Forces can be exerted by one object on another (ACSSU076)"],
      IN: ["NCERT Class 6 Science · Fun with Magnets"],
    },
    review: [
      { q: "Which does a magnet pick up?", options: ["📎 Steel paper clip", "🌯 Kitchen foil", "🧸 Teddy"], answer: 0, why: "Steel contains iron; foil is aluminium." },
      { q: "North pole meets north pole — they…", options: ["Push apart", "Pull together"], answer: 0, why: "Like poles repel." },
      { q: "Is every metal magnetic?", options: ["No — mainly iron, steel, nickel, cobalt", "Yes, all of them"], answer: 0, why: "Gold, copper and aluminium aren't." },
    ],
  }),
  C({
    id: "pendulum",
    world: "physics",
    title: "Pendulum Lab (Fair Tests)",
    bigIdea: "A pendulum's swing time depends only on its length — not on how heavy it is or how far you pull it (for small swings).",
    tiers: ["builders", "masters"],
    formula: "T = 2π√(L ÷ g)",
    hints: ["Change only ONE thing at a time — why does that matter?", "Did a heavier bob swing faster or slower?", "How much longer must the string be to double the swing time?"],
    keywords: ["period", "length", "mass", "angle", "fair test", "variable", "gravity", "square root", "swing"],
    standards: {
      UK: ["KS3 Working scientifically · Variables & fair tests", "A-level Physics · Simple harmonic motion (stretch)"],
      US: ["NGSS MS-PS2-2 · Plan an investigation of motion", "NGSS HS-PS2-1 · Newton's laws & motion"],
      AU: ["ACARA Year 10 · Planning investigations (ACSIS199)"],
      IN: ["NCERT Class 7 Science · Motion and Time (simple pendulum)"],
    },
    review: [
      { q: "Which changes a pendulum's swing time?", options: ["String length", "Bob mass", "Bob colour"], answer: 0, why: "T = 2π√(L/g) — no mass in the formula." },
      { q: "To double the swing time, make the string…", options: ["4× longer", "2× longer"], answer: 0, why: "T ∝ √L, so √4 = 2." },
      { q: "A fair test changes…", options: ["One thing at a time", "Everything at once"], answer: 0, why: "So you know what caused the difference." },
    ],
  }),
  C({
    id: "waves-sound",
    world: "physics",
    title: "Sound Waves Studio",
    bigIdea: "Sound is a vibration: frequency sets the pitch, amplitude sets the loudness, and v = fλ links them to wavelength.",
    tiers: ["explorers", "builders", "masters"],
    formula: "v = f × λ (speed of sound in air ≈ 340 m/s)",
    hints: ["What happens to the wave picture when the note gets higher?", "Which slider makes it louder — and what does the wave look like?", "If the speed stays the same, what must happen to λ when f doubles?"],
    keywords: ["vibration", "frequency", "pitch", "amplitude", "loud", "wavelength", "hertz", "speed", "v = fλ"],
    standards: {
      UK: ["KS2 Year 4 Science · Sound (pitch & volume)", "KS3 Physics · Waves (frequency, amplitude)", "GCSE Physics · Wave speed equation"],
      US: ["NGSS 1-PS4-1 · Vibrating materials make sound", "NGSS MS-PS4-1 · Wave amplitude & energy"],
      AU: ["ACARA Year 8 · Energy & waves", "ACARA Year 10 · Wave models"],
      IN: ["NCERT Class 8 Science · Sound", "NCERT Class 9 Science · Sound (v = fλ)"],
    },
    review: [
      { q: "Higher frequency means a…", options: ["Higher pitch", "Louder sound", "Slower wave"], answer: 0, why: "More vibrations per second." },
      { q: "A 340 Hz sound in air has a wavelength of about…", options: ["1 m", "340 m", "0.1 m"], answer: 0, why: "λ = 340 ÷ 340." },
      { q: "Bigger amplitude means a…", options: ["Louder sound", "Higher pitch"], answer: 0, why: "Bigger vibrations carry more energy." },
    ],
  }),

  // ───────────────────────────── Maths ─────────────────────────────
  C({
    id: "counting-composing",
    world: "maths",
    title: "Number Blocks: Snap & Split",
    bigIdea: "Numbers are made of smaller numbers — 3 and 2 snap together to make 5.",
    tiers: ["sprouts", "explorers"],
    formula: "3 + 2 = 5",
    hints: ["How many blocks are in each tower?", "If you snap them together, will there be more or the same?", "Can you split 5 a different way?"],
    keywords: ["count", "together", "add", "more", "split", "snap", "make"],
    standards: {
      UK: ["EYFS · Mathematics (Number)", "KS1 Year 1 Maths · Number & place value"],
      US: ["CCSS K.CC.B.4 · Counting & cardinality", "CCSS K.OA.A.3 · Decompose numbers ≤ 10"],
      AU: ["ACARA Foundation Mathematics · Number: counting & partitioning"],
      IN: ["NEP 2020 Foundational Stage · NIPUN Bharat numeracy", "NCERT Class 1 Mathematics"],
    },
    review: [
      { q: "🟦🟦 + 🟦 = ?", options: ["3", "2", "4"], answer: 0, why: "Two blocks and one block make three." },
      { q: "🟥🟥🟥 + 🟥🟥 = ?", options: ["5", "6", "4"], answer: 0, why: "3 and 2 make 5." },
      { q: "Which tower is taller? 🟨🟨🟨🟨 or 🟨🟨", options: ["4", "2"], answer: 0, why: "4 blocks is more than 2." },
    ],
  }),
  C({
    id: "fractions-sharing",
    world: "maths",
    title: "Fair Shares (Fractions)",
    bigIdea: "A fraction is a fair share: cut into equal slices and count how many you get.",
    tiers: ["explorers", "builders"],
    formula: "a pizzas ÷ b friends = a⁄b pizza each",
    hints: [
      "Does everyone have the same number of slices?",
      "How many slices should you cut so that 3 friends can share fairly?",
      "If you cut into 8 instead of 4, what happens to the size of each slice?",
    ],
    keywords: ["equal", "fair", "slices", "share", "half", "quarter", "numerator", "denominator", "same size"],
    standards: {
      UK: ["KS1 Year 2 Maths · Fractions", "KS2 Year 3 Maths · Fractions"],
      US: ["CCSS 1.G.A.3 · Halves & fourths of circles", "CCSS 3.NF.A.1 · Understanding 1⁄b"],
      AU: ["ACARA Years 2–4 Mathematics · Number: fractions"],
      IN: ["NCERT Classes 3–5 Mathematics · Fractions as equal sharing"],
    },
    review: [
      { q: "4 friends share 1 pizza fairly. Each gets…", options: ["1⁄4", "1⁄2", "4"], answer: 0, why: "One whole split into 4 equal parts." },
      { q: "Which is bigger?", options: ["1⁄3", "1⁄8"], answer: 0, why: "Fewer slices means bigger slices." },
      { q: "2 pizzas shared by 4 friends gives each…", options: ["1⁄2 pizza", "2 pizzas", "1⁄8 pizza"], answer: 0, why: "2 ÷ 4 = 1⁄2." },
    ],
  }),
  C({
    id: "percentages",
    world: "maths",
    title: "Store Discount Detective (Percentages)",
    bigIdea: "‘Percent’ means ‘out of 100’ — 25% off means you pay 75 out of every 100.",
    tiers: ["builders", "masters"],
    formula: "sale price = price × (1 − p⁄100)",
    hints: [
      "What is 10% of this price? Can you build 30% out of that?",
      "If you get 25% off, what percentage do you still pay?",
      "Is ‘£5 off’ always better than ‘20% off’? When does it flip?",
    ],
    keywords: ["percent", "out of 100", "discount", "multiply", "pay", "10%", "fraction", "decimal"],
    standards: {
      UK: ["KS2 Year 6 Maths · Ratio & proportion (percentages)", "KS3 Maths · Ratio, proportion & rates of change"],
      US: ["CCSS 6.RP.A.3c · Percent of a quantity", "CCSS 7.RP.A.3 · Discounts & markdowns"],
      AU: ["ACARA Years 7–8 Mathematics · Percentages & discounts"],
      IN: ["CBSE Class 7–8 Mathematics · Comparing Quantities (discount)"],
    },
    review: [
      { q: "20% off a 50 price tag. You pay…", options: ["40", "30", "45"], answer: 0, why: "20% of 50 is 10." },
      { q: "50% is the same as…", options: ["½", "⅕", "¼"], answer: 0, why: "50 out of 100." },
      { q: "Which is cheaper on an 80 item?", options: ["25% off", "15 off"], answer: 0, why: "25% of 80 = 20, which beats 15." },
    ],
  }),
  C({
    id: "mental-maths-tricks",
    world: "maths",
    title: "Speed Tricks (Mental Maths)",
    bigIdea: "Every shortcut works for a reason — understand the reason and you'll never forget the trick.",
    tiers: ["sprouts", "explorers", "builders", "masters"],
    formula: "Make 10 · ×9 fingers · ×11 split · (a − b)(a + b) = a² − b²",
    hints: [
      "Is there a friendly number nearby — like 10, 50 or 100?",
      "Can you split the problem into two easy steps?",
      "Why does the trick work? Try it on a small number you already know.",
    ],
    keywords: ["make 10", "double", "halve", "split", "round number", "pattern", "digit sum", "why it works"],
    standards: {
      UK: ["KS1–KS2 Maths · Mental calculation (number bonds, doubles, ×10/×100)", "KS3 Maths · Mental arithmetic & estimation"],
      US: ["CCSS 1.OA.C.6 · Strategies: making ten, near doubles", "CCSS 3.OA.D.9 · Patterns in the multiplication table", "CCSS 4.OA.B.4 · Factors & multiples"],
      AU: ["ACARA Years 1–6 Mathematics · Mental strategies for number facts"],
      IN: ["NCERT Classes 3–8 Mathematics · Mental arithmetic & number patterns (incl. Vedic methods)"],
    },
    review: [
      { q: "8 + 5: make 10 first. 8 + 2 = 10, then 10 + …?", options: ["3", "5", "2"], answer: 0, why: "5 splits into 2 + 3." },
      { q: "45² =", options: ["2025", "1625", "2045"], answer: 0, why: "4 × 5 = 20, then add 25 on the end." },
      { q: "1000 − 368 =", options: ["632", "742", "642"], answer: 0, why: "All from 9 (6, 3), last from 10 (2)." },
    ],
  }),
  C({
    id: "shapes-everyday",
    world: "maths",
    title: "Shape Hunt",
    bigIdea: "Shapes are hiding everywhere — a cookie is a circle, a pizza slice is a triangle, a honeycomb is full of hexagons.",
    tiers: ["sprouts"],
    hints: ["How many corners can you count?", "Is it round like a ball, or does it have pointy corners?", "Can you find the same shape somewhere in your kitchen?"],
    keywords: ["circle", "triangle", "square", "hexagon", "corners", "sides", "round"],
    standards: {
      UK: ["EYFS · Mathematics (shape, space & measure)", "KS1 Year 1 Maths · Properties of shapes"],
      US: ["CCSS K.G.A.2 · Name shapes regardless of orientation or size", "CCSS K.G.B.4 · Analyze and compare shapes"],
      AU: ["ACARA Foundation Mathematics · Space: shapes in the environment"],
      IN: ["NEP 2020 Foundational Stage · Shapes & spatial understanding", "NCERT Class 1 Mathematics · Shapes"],
    },
    review: [
      { q: "🔺 has how many corners?", options: ["3", "4", "6"], answer: 0, why: "A triangle has 3 corners and 3 sides." },
      { q: "🍪 is a…", options: ["⚪", "🔺", "🟧"], answer: 0, why: "A cookie is round — a circle!" },
      { q: "🐝 bees build…", options: ["⬡", "⚪", "🔺"], answer: 0, why: "Honeycomb cells are hexagons — 6 sides." },
    ],
  }),
  C({
    id: "symmetry",
    world: "maths",
    title: "Mirror Symmetry",
    bigIdea: "A shape is symmetrical when one half is the mirror image of the other — like butterfly wings.",
    tiers: ["explorers", "builders"],
    formula: "A cell at column c mirrors to column (n − 1 − c)",
    hints: [
      "If this square is 1 step from the mirror line, how far away should its twin be?",
      "Fold the picture in your head along the line. Do both halves land on top of each other?",
      "How many different ways could you fold a square so the halves match?",
    ],
    keywords: ["mirror", "line", "half", "same", "distance", "fold", "reflection", "match"],
    standards: {
      UK: ["KS2 Year 4 Maths · Lines of symmetry", "KS3 Maths · Reflections"],
      US: ["CCSS 4.G.A.3 · Lines of symmetry", "CCSS 8.G.A.1 · Properties of reflections"],
      AU: ["ACARA Years 3–4 Mathematics · Space: symmetry"],
      IN: ["NCERT Class 6–7 Mathematics · Symmetry"],
    },
    review: [
      { q: "How many lines of symmetry does a square have?", options: ["4", "2", "1"], answer: 0, why: "Two straight through the middles and two diagonals." },
      { q: "A dot 2 squares left of the mirror line appears…", options: ["2 squares right", "4 squares right", "On the line"], answer: 0, why: "Mirror images are the same distance away." },
      { q: "Which letter is symmetrical?", options: ["A", "F", "R"], answer: 0, why: "A vertical line splits A into matching halves." },
    ],
  }),
  C({
    id: "angles-reflection",
    world: "maths",
    title: "Laser Angles",
    bigIdea: "A beam bounces off a mirror at the same angle it hit it — angles let you aim light anywhere.",
    tiers: ["builders", "masters"],
    formula: "angle of incidence = angle of reflection  ·  angles on a straight line = 180°",
    hints: [
      "Look at the dashed line sticking straight out of the mirror. Compare the two angles either side of it.",
      "If you turn the mirror by 10°, how much does the bounced beam turn?",
      "Which way should the mirror face so the beam goes straight up?",
    ],
    keywords: ["angle", "incidence", "reflection", "equal", "normal", "degrees", "mirror", "bounce"],
    standards: {
      UK: ["KS2 Year 6 Maths · Angles on a straight line", "KS3 Physics · Light: reflection"],
      US: ["CCSS 7.G.B.5 · Supplementary & adjacent angles", "NGSS 4-PS4-2 · Light reflecting from objects"],
      AU: ["ACARA Year 7 Mathematics · Angles on straight lines & at a point"],
      IN: ["CBSE Class 7 Mathematics · Lines and Angles", "CBSE Class 10 Science · Light – Reflection and Refraction"],
    },
    review: [
      { q: "A beam hits a mirror at 30° to the normal. It leaves at…", options: ["30°", "60°", "90°"], answer: 0, why: "Angle of incidence = angle of reflection." },
      { q: "Turn a mirror by 10° and the reflected beam turns…", options: ["20°", "10°", "5°"], answer: 0, why: "Both angles change, so the beam turns twice as much." },
      { q: "Angles on a straight line add up to…", options: ["180°", "90°", "360°"], answer: 0, why: "A straight line is half a full turn." },
    ],
  }),
  C({
    id: "trigonometry",
    world: "maths",
    title: "Bridge Builder (Trigonometry)",
    bigIdea: "In a right-angled triangle, one angle and one side are enough to work out every other side.",
    tiers: ["masters"],
    formula: "tan θ = opp ⁄ adj  ·  sin θ = opp ⁄ hyp  ·  a² + b² = c²",
    hints: [
      "Label the sides: which one is opposite the angle, which is next to it, which is the longest?",
      "Which ratio uses exactly the two sides you know (or want)?",
      "Could Pythagoras give you the third side without any angles at all?",
    ],
    keywords: ["tan", "sin", "cos", "opposite", "adjacent", "hypotenuse", "pythagoras", "right angle", "ratio"],
    standards: {
      UK: ["GCSE Maths · Trigonometry & Pythagoras' theorem"],
      US: ["CCSS HSG-SRT.C.8 · Trig ratios & Pythagoras in applied problems"],
      AU: ["ACARA Years 9–10 Mathematics · Pythagoras & trigonometry"],
      IN: ["CBSE Class 10 Mathematics · Some Applications of Trigonometry (heights & distances)"],
    },
    review: [
      { q: "A 3 m and 4 m right-angle pair has hypotenuse…", options: ["5 m", "7 m", "12 m"], answer: 0, why: "√(9 + 16) = 5." },
      { q: "You know the angle and the adjacent side. To find the height, use…", options: ["tan", "sin", "cos"], answer: 0, why: "tan θ = opposite ÷ adjacent." },
      { q: "tan 45° =", options: ["1", "0", "√2"], answer: 0, why: "Opposite and adjacent are equal at 45°." },
    ],
  }),
  C({
    id: "quadratic-optimisation",
    world: "maths",
    title: "Lemonade Pricing (Quadratics)",
    bigIdea: "Price too low and you earn little per cup; too high and nobody buys. The best price is at the top of a curve.",
    tiers: ["masters"],
    formula: "P(p) = (p − c)(a − bp)  ·  max at p = (a⁄b + c)⁄2",
    hints: [
      "What happens to the number of cups sold as the price rises?",
      "Your profit curve goes up then down. What's special about the very top?",
      "Can you find where the curve crosses zero, and use symmetry?",
    ],
    keywords: ["profit", "price", "demand", "quadratic", "maximum", "vertex", "symmetry", "curve"],
    standards: {
      UK: ["GCSE Maths (Higher) · Quadratic functions & turning points"],
      US: ["CCSS HSF-IF.C.8a · Complete the square to find extreme values"],
      AU: ["ACARA Year 10 Mathematics · Algebra: quadratics"],
      IN: ["CBSE Class 10 Mathematics · Quadratic Equations"],
    },
    review: [
      { q: "A parabola P = −2(p−3)² + 8 is highest when p =", options: ["3", "8", "−2"], answer: 0, why: "Vertex form (p − h)² gives h." },
      { q: "If demand falls as price rises, revenue…", options: ["Rises then falls", "Always rises"], answer: 0, why: "Price × quantity forms a hump." },
      { q: "Zeros at p = 1 and p = 5 → best price is", options: ["3", "6", "2.5"], answer: 0, why: "The vertex is halfway between the roots." },
    ],
  }),
  C({
    id: "compound-interest",
    world: "maths",
    title: "Compound Growth",
    bigIdea: "Reinvested profit earns profit of its own — growth that snowballs.",
    tiers: ["masters"],
    formula: "A = P(1 + r⁄n)ⁿᵗ",
    hints: [
      "Is the growth the same amount each year, or the same percentage?",
      "What happens if you reinvest monthly instead of yearly?",
      "Roughly how long until your money doubles at 10%?",
    ],
    keywords: ["percent", "reinvest", "exponential", "multiply", "each year", "interest on interest", "doubling", "compound"],
    standards: {
      UK: ["GCSE Maths · Growth & decay (compound interest)"],
      US: ["CCSS HSF-LE.A.1c · Growth by a constant percent rate", "CCSS HSA-SSE.B.3c · Exponential expressions"],
      AU: ["ACARA Year 10 Mathematics · Compound interest"],
      IN: ["CBSE Class 8 Mathematics · Comparing Quantities (compound interest)"],
    },
    review: [
      { q: "100 at 10% compounded yearly for 2 years =", options: ["121", "120", "110"], answer: 0, why: "100 × 1.1 × 1.1." },
      { q: "Compound growth graphs look…", options: ["Curved upward", "Straight"], answer: 0, why: "Each year multiplies the last." },
      { q: "Rule of 72: at 8% money doubles in about…", options: ["9 years", "72 years", "8 years"], answer: 0, why: "72 ÷ 8 = 9." },
    ],
  }),
  C({
    id: "patterns-sequences",
    world: "maths",
    title: "Pattern Train (Sequences)",
    bigIdea: "Patterns repeat or grow by a rule — spot the rule and you can predict any carriage, even the 100th.",
    tiers: ["sprouts", "explorers", "builders"],
    formula: "Linear sequence: nth term = dn + (first term − d)",
    hints: ["What part of the pattern repeats?", "How much does it go up (or down) each time?", "Could you jump straight to carriage 10 without counting?"],
    keywords: ["pattern", "repeat", "next", "rule", "add", "difference", "sequence", "nth term", "predict"],
    standards: {
      UK: ["EYFS · Mathematics (patterns)", "KS2 Year 6 Maths · Algebra (linear sequences)", "KS3 Maths · nth term of arithmetic sequences"],
      US: ["CCSS K.CC.A.2 · Count forward", "CCSS 4.OA.C.5 · Generate & analyze patterns", "CCSS 5.OA.B.3 · Numerical patterns from rules"],
      AU: ["ACARA Foundation · Patterns (ACMNA005)", "ACARA Year 7 · Linear relationships"],
      IN: ["NCERT Class 1–5 Mathematics · Patterns", "CBSE Class 10 Mathematics · Arithmetic Progressions"],
    },
    review: [
      { q: "🍎🍌🍎🍌🍎 … what's next?", options: ["🍌", "🍎", "🍇"], answer: 0, why: "Apple, banana repeats." },
      { q: "3, 7, 11, 15, …", options: ["19", "18", "21"], answer: 0, why: "It adds 4 each time." },
      { q: "5, 8, 11, 14 … the nth term is…", options: ["3n + 2", "5n + 3", "n + 3"], answer: 0, why: "Up by 3, and 3 × 1 + 2 = 5." },
    ],
  }),
  C({
    id: "telling-time",
    world: "maths",
    title: "Clock Shop (Telling the Time)",
    bigIdea: "The short hand shows the hour; the long hand counts minutes in fives all the way round.",
    tiers: ["sprouts", "explorers"],
    formula: "Each clock number = 5 minutes for the long hand",
    hints: ["Which hand is the short one? What does it point to?", "Where is the long hand at half past?", "If the long hand points to 4, how many fives is that?"],
    keywords: ["hour", "minute", "o'clock", "half past", "quarter", "hand", "five", "to", "past"],
    standards: {
      UK: ["KS1 Year 1–2 Maths · Measurement (tell the time to o'clock, half past, 5 minutes)"],
      US: ["CCSS 1.MD.B.3 · Tell time in hours & half-hours", "CCSS 2.MD.C.7 · Tell time to the nearest 5 minutes"],
      AU: ["ACARA Years 1–3 Mathematics · Time (ACMMG020, ACMMG039)"],
      IN: ["NCERT Class 2–3 Mathematics · Time"],
    },
    review: [
      { q: "Long hand on 12, short hand on 3:", options: ["3 o'clock", "12 o'clock", "half past 3"], answer: 0, why: "Long hand up = o'clock; short hand shows 3." },
      { q: "Long hand on the 6 means…", options: ["Half past", "6 o'clock", "Quarter past"], answer: 0, why: "6 × 5 = 30 minutes." },
      { q: "Long hand on the 9 means…", options: ["Quarter to", "Quarter past", "9 minutes past"], answer: 0, why: "45 minutes past = 15 minutes to the next hour." },
    ],
  }),
  C({
    id: "coordinates",
    world: "maths",
    title: "Treasure Map (Coordinates)",
    bigIdea: "Two numbers pin down any spot on a grid: across first (x), then up (y).",
    tiers: ["explorers", "builders", "masters"],
    formula: "(x, y) · reflect in y-axis: (x, y) → (−x, y)",
    hints: ["Which number tells you how far ALONG to go?", "What happens if you swap the two numbers?", "Where do the negative numbers live on the grid?"],
    keywords: ["coordinate", "x", "y", "along", "up", "axis", "origin", "quadrant", "translate", "reflect"],
    standards: {
      UK: ["KS2 Year 4 Maths · Position & direction (first quadrant)", "KS2 Year 6 Maths · Four quadrants, translations & reflections"],
      US: ["CCSS 5.G.A.1 · Coordinate system", "CCSS 6.NS.C.6 · Points on the coordinate plane", "CCSS 8.G.A.3 · Transformations with coordinates"],
      AU: ["ACARA Year 6 · Cartesian coordinate system (ACMMG143)"],
      IN: ["CBSE Class 9 Mathematics · Coordinate Geometry"],
    },
    review: [
      { q: "In (4, 2), the 4 tells you to go…", options: ["Across", "Up"], answer: 0, why: "Along the corridor, then up the stairs." },
      { q: "(3, 1) moved 2 up lands on…", options: ["(3, 3)", "(5, 1)", "(1, 3)"], answer: 0, why: "Up changes y only." },
      { q: "Reflect (2, −5) in the y-axis →", options: ["(−2, −5)", "(2, 5)", "(−5, 2)"], answer: 0, why: "The y-axis flips the sign of x." },
    ],
  }),
  C({
    id: "algebra-balance",
    world: "maths",
    title: "Balance Scale (Solving Equations)",
    bigIdea: "An equation is a balanced scale — do the same thing to both sides and it stays balanced until x is alone.",
    tiers: ["builders", "masters"],
    formula: "ax + b = c → x = (c − b) ÷ a",
    hints: ["What could you take off both pans without tipping the scale?", "Once only x-boxes are left, how can you share them out?", "How can you check your answer?"],
    keywords: ["equation", "balance", "both sides", "subtract", "divide", "inverse", "unknown", "solve", "check"],
    standards: {
      UK: ["KS3 Maths · Solve linear equations", "GCSE Maths · Equations with unknowns on both sides"],
      US: ["CCSS 6.EE.B.7 · One-step equations", "CCSS 7.EE.B.4a · px + q = r", "CCSS 8.EE.C.7 · Linear equations in one variable"],
      AU: ["ACARA Year 7 · Solve simple linear equations (ACMNA179)", "ACARA Year 8 · Linear equations (ACMNA194)"],
      IN: ["NCERT Class 7–8 Mathematics · Simple / Linear Equations in One Variable"],
    },
    review: [
      { q: "x + 5 = 12, so x =", options: ["7", "17", "5"], answer: 0, why: "Take 5 off both sides." },
      { q: "3x = 18, so x =", options: ["6", "15", "54"], answer: 0, why: "Share both sides into 3 groups." },
      { q: "5x + 2 = 3x + 10, so x =", options: ["4", "6", "2"], answer: 0, why: "Take 3x off: 2x + 2 = 10 → 2x = 8." },
    ],
  }),
  C({
    id: "probability",
    world: "maths",
    title: "Dice Lab (Probability)",
    bigIdea: "Probability = favourable ways ÷ all equally likely ways — and the more you experiment, the closer you get to it.",
    tiers: ["builders", "masters"],
    formula: "P(event) = favourable outcomes ÷ total outcomes",
    hints: ["How many ways can this happen? How many outcomes are there altogether?", "Why do your bars wobble after only a few rolls?", "Why is 7 the most common total with two dice?"],
    keywords: ["probability", "chance", "outcome", "equally likely", "fraction", "experiment", "theory", "relative frequency", "law of large numbers"],
    standards: {
      UK: ["KS3 Maths · Probability (experimental & theoretical)", "GCSE Maths · Sample spaces & relative frequency"],
      US: ["CCSS 7.SP.C.6 · Approximate probability by experiment", "CCSS 7.SP.C.8 · Compound events"],
      AU: ["ACARA Year 7 · Sample spaces (ACMSP167)", "ACARA Year 9 · Two-step experiments (ACMSP225)"],
      IN: ["NCERT Class 8 Mathematics · Data Handling (chance)", "CBSE Class 10 Mathematics · Probability"],
    },
    review: [
      { q: "P(rolling a 6) on one die =", options: ["1⁄6", "1⁄2", "6⁄6"], answer: 0, why: "One face out of six." },
      { q: "With two dice, the most likely total is…", options: ["7", "12", "2"], answer: 0, why: "6 combinations make 7." },
      { q: "Rolling 1000 times instead of 10 makes results…", options: ["Closer to the theory", "More random"], answer: 0, why: "The law of large numbers." },
    ],
  }),
] as const satisfies readonly Concept[];

export const CONCEPTS = [...BASE_CONCEPTS, ...MORE_CONCEPTS] as const;

export type ConceptId = (typeof CONCEPTS)[number]["id"];

const CONCEPT_MAP = new Map<string, Concept>(CONCEPTS.map((c) => [c.id, c]));

export function getConcept(id: string): Concept | undefined {
  return CONCEPT_MAP.get(id);
}

export function isConceptId(id: string): id is ConceptId {
  return CONCEPT_MAP.has(id);
}

export const CONCEPT_IDS = CONCEPTS.map((c) => c.id) as [ConceptId, ...ConceptId[]];

export function conceptsFor(world: World, tier?: AgeTier): Concept[] {
  return (CONCEPTS as readonly Concept[]).filter(
    (c) => c.world === world && (!tier || c.tiers.includes(tier)),
  );
}
