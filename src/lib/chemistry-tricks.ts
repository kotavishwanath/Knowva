import { choiceQ, pick, rint, shuffle, type Trick } from "./tricks";

const FIRST_20 = ["H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca"] as const;
const FIRST_20_WORDS = [
  "Happy", "Hens", "Lick", "Berries", "Boring", "Cows", "Nibble", "On", "Fresh", "Nettles",
  "Naughty", "Magpies", "Always", "Sing", "Pretty", "Songs", "Clever", "Arctic", "Kangaroos", "Can",
] as const;
/** Please Send Lions, Cats, Monkeys And Cute Zebras Into Hot Countries Signed Gordon (C and H left out — they're not metals). */
const REACTIVITY = ["Potassium", "Sodium", "Lithium", "Calcium", "Magnesium", "Aluminium", "Zinc", "Iron", "Copper", "Silver", "Gold"] as const;
const REACTIVITY_WORDS = ["Please", "Send", "Lions", "Cats", "Monkeys", "And", "Zebras", "Into", "Countries", "Signed", "Gordon"] as const;

const MELT = "💧 Melts";
const FREEZE = "🧊 Freezes";
const SOLID = "🧱 Solid";
const LIQUID = "💧 Liquid";
const GAS = "💨 Gas";
const GONE = "✨ Disappears";
const STAYS = "👀 Still there";
const ACID = "🍋 Acid";
const NEUTRAL = "💧 Neutral";
const ALKALI = "🧼 Alkali";
const BACK = "🔁 Can change back";
const NEW = "🆕 New stuff made";
const OX = "Oxidation";
const RED = "Reduction";
const ANODE = "➕ Anode";
const CATHODE = "➖ Cathode";
const EXO = "🔥 Exothermic";
const ENDO = "❄️ Endothermic";
const ANGLES = ["180°", "120°", "109.5°", "107°", "104.5°"] as const;
const FOOD = "😋 Food";
const NOT_FOOD = "🛑 Not food";
const RUSTY = "🟠 Goes rusty";
const NO_RUST = "✨ No rust";
const FIZZ = "🫧 Fizzes";
const NO_FIZZ = "😐 No fizz";
const CYCLE = ["Evaporation", "Condensation", "Precipitation", "Collection"] as const;
const SEPARATE = ["Sieve", "Filter", "Evaporate", "Magnet"] as const;
const GASES = ["Hydrogen", "Oxygen", "Carbon dioxide", "Chlorine"] as const;
const PREFIX = ["Meth", "Eth", "Prop", "But"] as const;
const sub = (n: number) => String(n).split("").map((d) => "₀₁₂₃₄₅₆₇₈₉"[Number(d)]).join("");
const hydrocarbon = (c: number, h: number) => `C${c === 1 ? "" : sub(c)}H${sub(h)}`;
const SOAKS = "🧽 Soaks it up";
const WATERPROOF = "☔ Waterproof";
const HEAT = "🔥 Heat";
const FUEL = "🪵 Fuel";
const OXYGEN = "💨 Oxygen";
const IGNEOUS = "🌋 Igneous";
const SEDIMENTARY = "🪨 Sedimentary";
const METAMORPHIC = "💎 Metamorphic";
const ECM = ["Element", "Compound", "Mixture"] as const;
const PNE = ["Proton", "Neutron", "Electron"] as const;
const ORGANIC = ["Alkane", "Alkene", "Alcohol", "Carboxylic acid", "Ester"] as const;
const LEFT = "⬅️ Left";
const RIGHT = "➡️ Right (more NH₃)";
const NO_SHIFT = "No shift (just faster)";
/** Electron shells for elements 1–20: fill 2, then 8, then 8. */
const shells = (z: number) => [Math.min(z, 2), Math.min(Math.max(z - 2, 0), 8), Math.min(Math.max(z - 10, 0), 8), Math.max(z - 18, 0)].filter((n) => n > 0);

export const CHEMISTRY_TRICKS: readonly Trick[] = [
  // ───────── Sprouts (2–5) ─────────
  {
    id: "melt-freeze",
    tiers: ["sprouts"],
    emoji: "🧊",
    title: "Melt or freeze?",
    rule: "Warm makes things MELT. Cold makes things FREEZE.",
    why: "Heat makes the tiny bits inside wiggle apart so a solid turns runny. Taking heat away lets them huddle back together into a solid.",
    example: { q: "🧊 Ice cube in the sunshine", steps: ["Is it warm or cold? Warm ☀️", "Warm makes things melt", "The ice MELTS into water 💧"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🧊☀️ Ice in the sun", "An ice cube in the sunshine", MELT],
        ["🍭❄️ Juice in the freezer", "Juice in the freezer", FREEZE],
        ["🍫✋ Chocolate in a hot hand", "Chocolate in your warm hand", MELT],
        ["⛄☀️ Snowman on a sunny day", "A snowman on a sunny day", MELT],
        ["💧❄️ Puddle on a frosty night", "A puddle on a frosty night", FREEZE],
        ["🧈🍳 Butter in a hot pan", "Butter in a hot pan", MELT],
        ["🥤❄️ Water in the freezer", "Water in the freezer", FREEZE],
      ] as const);
      return choiceQ(prompt, answer, [MELT, FREEZE], answer === MELT ? "Is it getting warm?" : "Is it getting cold?", `${say}. Does it melt or freeze?`);
    },
  },
  {
    id: "solid-liquid-gas",
    tiers: ["sprouts"],
    emoji: "🧱",
    title: "Solid, liquid or gas?",
    rule: "Solids keep their shape. Liquids pour. Gases float everywhere.",
    why: "In a solid the tiny bits hold hands tightly; in a liquid they slide past each other; in a gas they zoom about and spread out to fill the space.",
    example: { q: "🥛 Milk", steps: ["Can I pour it? Yes!", "Things that pour are liquids", "Milk is a LIQUID 💧"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🧱 Brick", "a brick", SOLID],
        ["🥛 Milk", "milk", LIQUID],
        ["🎈 Air in a balloon", "the air inside a balloon", GAS],
        ["🧊 Ice", "ice", SOLID],
        ["🧃 Juice", "juice", LIQUID],
        ["♨️ Steam", "steam from a kettle", GAS],
        ["🍯 Honey", "honey", LIQUID],
        ["🪨 Rock", "a rock", SOLID],
        ["🫧 Air in bubbles", "the air in bubbles", GAS],
      ] as const);
      return choiceQ(
        prompt,
        answer,
        [SOLID, LIQUID, GAS],
        answer === SOLID ? "Does it keep its shape?" : answer === LIQUID ? "Can you pour it?" : "Does it float about everywhere?",
        `Is ${say} a solid, a liquid, or a gas?`,
      );
    },
  },
  {
    id: "dissolve",
    tiers: ["sprouts"],
    emoji: "🥄",
    title: "Hide in water",
    rule: "Sugar and salt hide in water — they DISSOLVE. Sand and stones don't.",
    why: "Sugar and salt break into pieces too tiny to see and spread through the water. Sand grains stay whole and sink to the bottom.",
    example: { q: "🍬 Sugar in water — stir, stir!", steps: ["Stir it round and round", "Where did it go? It's hiding!", "Sugar DISSOLVES ✨"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🍬 Sugar", "sugar", GONE],
        ["🏖️ Sand", "sand", STAYS],
        ["🧂 Salt", "salt", GONE],
        ["🪨 Pebbles", "pebbles", STAYS],
        ["☕ Hot chocolate powder", "hot chocolate powder", GONE],
        ["🍚 Rice", "rice", STAYS],
        ["🧱 Toy brick", "a toy brick", STAYS],
      ] as const);
      return choiceQ(prompt, answer, [GONE, STAYS], answer === GONE ? "Is it like sugar or salt?" : "Is it like sand or stones?", `Stir ${say} into water. Does it disappear, or is it still there?`);
    },
  },

  // ───────── Explorers (6–9) ─────────
  {
    id: "ph-scale",
    tiers: ["explorers", "builders"],
    emoji: "🌈",
    title: "Read the pH",
    rule: "Under 7 = ACID (sour, like lemon). 7 = NEUTRAL (water). Over 7 = ALKALI (slippery, like soap).",
    why: "pH measures how acidic or alkaline something is on a scale from 0 to 14. Water sits in the middle at 7 — the further from 7, the stronger the acid or alkali.",
    example: { q: "🍋 Lemon juice, pH 2", steps: ["Is 2 under, on or over 7?", "Under 7", "Lemon juice is an ACID 🍋"] },
    make: () => {
      const [item, ph] = pick([
        ["🍋 Lemon juice", 2],
        ["🫙 Vinegar", 3],
        ["🥤 Cola", 3],
        ["🍅 Tomato", 4],
        ["💧 Pure water", 7],
        ["🧂 Salt water", 7],
        ["🧁 Baking soda", 9],
        ["🧼 Soap", 10],
        ["🦷 Toothpaste", 9],
        ["🧽 Oven cleaner", 13],
        ["� Stomach acid", 1],
      ] as const);
      const answer = ph < 7 ? ACID : ph === 7 ? NEUTRAL : ALKALI;
      return choiceQ(`${item}: pH ${ph}`, answer, [ACID, NEUTRAL, ALKALI], `Is ${ph} under, on or over 7?`);
    },
  },
  {
    id: "reversible",
    tiers: ["explorers"],
    emoji: "🔁",
    title: "Can you change it back?",
    rule: "Melting, freezing, dissolving → you CAN change it back. Burning, cooking, rusting → NEW stuff is made.",
    why: "Melting and dissolving only rearrange the same particles, so you can undo them. Burning, cooking and rusting join atoms into brand-new substances — that's a chemical reaction.",
    example: { q: "🍳 Frying an egg", steps: ["Can you un-fry an egg? No!", "Cooking makes new stuff", "It's a chemical change 🆕"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🍫 Melting chocolate", BACK],
        ["🎂 Baking a cake", NEW],
        ["🧊 Freezing water", BACK],
        ["🔥 Burning paper", NEW],
        ["🍳 Frying an egg", NEW],
        ["🧂 Dissolving salt", BACK],
        ["🚲 A bike chain rusting", NEW],
        ["♨️ Boiling water", BACK],
        ["🍞 Toasting bread", NEW],
      ] as const);
      return choiceQ(prompt, answer, [BACK, NEW], answer === BACK ? "Is it melting, freezing, boiling or dissolving?" : "Is it burning, cooking or rusting?");
    },
  },
  {
    id: "state-changes",
    tiers: ["explorers"],
    emoji: "🌡️",
    title: "Heat up, cool down",
    rule: "Heat it UP: solid → liquid → gas. Cool it DOWN: go backwards.",
    why: "Adding heat gives particles energy to break free — first from a solid into a liquid, then into a gas. Removing heat reverses each step.",
    example: { q: "What does boiling do?", steps: ["Boiling needs heat — going UP", "Water (liquid) becomes steam", "Liquid → Gas"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🫠 Melting", "Solid → Liquid"],
        ["🧊 Freezing", "Liquid → Solid"],
        ["🫖 Boiling", "Liquid → Gas"],
        ["☀️ A puddle drying up", "Liquid → Gas"],
        ["🪞 Steam on a cold mirror", "Gas → Liquid"],
        ["🥶 Condensing", "Gas → Liquid"],
      ] as const);
      return choiceQ(prompt, answer, ["Solid → Liquid", "Liquid → Solid", "Liquid → Gas", "Gas → Liquid"], "Is heat going in (UP the ladder) or coming out (DOWN)?");
    },
  },

  // ───────── Builders (10–13) ─────────
  {
    id: "first-20",
    tiers: ["builders", "masters"],
    emoji: "🐔",
    title: "The first 20 elements",
    rule: "Happy Hens Lick Berries, Boring Cows Nibble On Fresh Nettles. Naughty Magpies Always Sing Pretty Songs; Clever Arctic Kangaroos Can!",
    why: "Each word starts with an element's symbol, in atomic-number order (Hens = He, Lick = Li, Nettles = Ne…). Count the words and you've got the proton number.",
    example: { q: "Which element is number 8?", steps: ["Count: Happy Hens Lick Berries Boring Cows Nibble On", "8th word = On", "O = Oxygen"] },
    make: () => {
      const n = rint(1, 20);
      if (Math.random() < 0.6) {
        const near = FIRST_20.slice(Math.max(0, n - 3), Math.min(20, n + 2));
        return choiceQ(`🔢 Element number ${n} is…`, FIRST_20[n - 1], near, `Word ${n}: “${FIRST_20_WORDS[n - 1]}”`);
      }
      return { prompt: `🔢 ${FIRST_20[n - 1]} is element number…?`, answer: n, hint: `Find “${FIRST_20_WORDS[n - 1]}” in the sentence and count the words.` };
    },
  },
  {
    id: "ide-ate",
    tiers: ["builders"],
    emoji: "🏷️",
    title: "-ide vs -ate",
    rule: "-IDE = just two elements. -ATE = oxygen has joined in too.",
    why: "Sodium chlor-IDE is only sodium + chlorine (NaCl). Copper sulf-ATE is copper + sulfur + oxygen (CuSO₄). The ending tells you whether oxygen is hiding inside.",
    example: { q: "Calcium carbonate", steps: ["Ends in -ate", "So oxygen is in there too", "Ca + C + O → 3 elements (CaCO₃)"] },
    make: () => {
      const [name, formula, count] = pick([
        ["Sodium chloride", "NaCl", "2"],
        ["Copper sulfate", "CuSO₄", "3"],
        ["Calcium carbonate", "CaCO₃", "3"],
        ["Magnesium oxide", "MgO", "2"],
        ["Potassium nitrate", "KNO₃", "3"],
        ["Iron sulfide", "FeS", "2"],
        ["Zinc chloride", "ZnCl₂", "2"],
        ["Sodium sulfate", "Na₂SO₄", "3"],
        ["Lithium bromide", "LiBr", "2"],
      ] as const);
      return choiceQ(`🏷️ ${name}: how many elements?`, count, ["2", "3"], count === "2" ? `-ide → just two (${formula})` : `-ate → oxygen too (${formula})`);
    },
  },
  {
    id: "ion-charge",
    tiers: ["builders"],
    emoji: "🤲",
    title: "Ion charge from the group",
    rule: "Groups 1, 2, 3 LOSE electrons → 1+, 2+, 3+. Groups 5, 6, 7 GAIN (8 − group) → 3−, 2−, 1−.",
    why: "Atoms want a full outer shell of 8. Metals find it easier to give away 1–3 electrons; non-metals find it easier to grab 1–3. Each electron carries one negative charge.",
    example: { q: "Oxygen (group 6)", steps: ["6 outer electrons — 2 short of 8", "Easier to grab 2 than lose 6", "O²⁻ → charge 2−"] },
    make: () => {
      const [name, group] = pick([
        ["Sodium", 1], ["Potassium", 1], ["Lithium", 1], ["Magnesium", 2], ["Calcium", 2], ["Aluminium", 3],
        ["Nitrogen", 5], ["Oxygen", 6], ["Sulfur", 6], ["Fluorine", 7], ["Chlorine", 7], ["Bromine", 7],
      ] as const);
      const answer = group <= 3 ? `${group}+` : `${8 - group}−`;
      return choiceQ(
        `🤲 ${name} (group ${group}) ion charge?`,
        answer,
        ["1+", "2+", "3+", "3−", "2−", "1−"],
        group <= 3 ? `Easier to give away ${group} than grab ${8 - group}.` : `Easier to grab ${8 - group} than give away ${group}.`,
      );
    },
  },
  {
    id: "criss-cross",
    tiers: ["builders", "masters"],
    emoji: "✖️",
    title: "Swap and drop",
    rule: "Swap and drop: each ion's charge number becomes the OTHER ion's little number. Then simplify.",
    why: "The compound must have zero overall charge. Swapping the numbers gives exactly enough of each ion to cancel out: 2 × Al³⁺ (+6) balances 3 × O²⁻ (−6).",
    example: { q: "Al³⁺ and O²⁻", steps: ["Al's 3 drops down to O → O₃", "O's 2 drops down to Al → Al₂", "Al₂O₃ (+6 and −6 cancel)"] },
    make: () => {
      const [ions, answer, wrong] = pick([
        ["Al³⁺ + O²⁻", "Al₂O₃", ["AlO", "Al₃O₂", "AlO₃"]],
        ["Mg²⁺ + Cl⁻", "MgCl₂", ["Mg₂Cl", "MgCl", "MgCl₃"]],
        ["Na⁺ + O²⁻", "Na₂O", ["NaO₂", "NaO", "Na₃O"]],
        ["Ca²⁺ + N³⁻", "Ca₃N₂", ["Ca₂N₃", "CaN", "Ca₃N"]],
        ["Al³⁺ + Cl⁻", "AlCl₃", ["Al₃Cl", "AlCl", "AlCl₂"]],
        ["K⁺ + S²⁻", "K₂S", ["KS₂", "KS", "K₃S"]],
        ["Mg²⁺ + O²⁻", "MgO", ["Mg₂O₂", "Mg₂O", "MgO₂"]],
      ] as const);
      return choiceQ(`✖️ ${ions} → ?`, answer, wrong, answer === "MgO" ? "Swap → Mg₂O₂ … can you simplify?" : "Swap the charge numbers and drop them down.");
    },
  },
  {
    id: "mash",
    tiers: ["builders", "masters"],
    emoji: "🥔",
    title: "MASH",
    rule: "MASH: Metal + Acid → Salt + Hydrogen. HydroCHLORIC makes chlorides; SULFURIC makes sulfates.",
    why: "The metal swaps places with the hydrogen in the acid. Hydrogen bubbles off as a gas, and the metal joins the rest of the acid to form a salt named after that acid.",
    example: { q: "Zinc + sulfuric acid", steps: ["MASH → Salt + Hydrogen", "Sulfuric → sulfate", "Zinc sulfate + hydrogen"] },
    make: () => {
      const metal = pick(["Magnesium", "Zinc", "Iron", "Calcium"] as const);
      const acid = pick([
        ["hydrochloric", "chloride"],
        ["sulfuric", "sulfate"],
      ] as const);
      const other = acid[1] === "chloride" ? "sulfate" : "chloride";
      const answer = `${metal} ${acid[1]} + hydrogen`;
      return choiceQ(`🧪 ${metal} + ${acid[0]} acid → ?`, answer, [answer, `${metal} ${other} + hydrogen`, `${metal} ${acid[1]} + water`, `${metal} oxide + hydrogen`], `MASH — and ${acid[0]} makes a ${acid[1]}.`);
    },
  },
  {
    id: "diatomic",
    tiers: ["builders", "masters"],
    emoji: "👯",
    title: "Elements that come in pairs",
    rule: "HOFBrINCl (say ‘Hof-brinkle’): H₂ O₂ F₂ Br₂ I₂ N₂ Cl₂ always come as pairs.",
    why: "On their own these atoms are a few electrons short of a full shell. Two of them share electrons with each other, so as pure elements they're always found as twins.",
    example: { q: "How is oxygen gas written?", steps: ["Is O in HOFBrINCl? Yes — the O", "So it comes in pairs", "Oxygen gas = O₂"] },
    make: () => {
      const answer = pick(["Hydrogen", "Oxygen", "Fluorine", "Bromine", "Iodine", "Nitrogen", "Chlorine"] as const);
      return choiceQ("👯 Which element comes as a pair (X₂)?", answer, ["Helium", "Neon", "Argon", "Sodium", "Carbon", "Iron", "Copper", "Magnesium"], "Which one is in H-O-F-Br-I-N-Cl?");
    },
  },
  {
    id: "neutrons",
    tiers: ["builders", "masters"],
    emoji: "⚛️",
    title: "Counting neutrons",
    rule: "Neutrons = mass number − atomic number (big number − small number).",
    why: "The mass number counts protons + neutrons (electrons weigh almost nothing). The atomic number counts protons only. Subtract, and what's left is the neutrons.",
    example: { q: "Sodium: mass 23, atomic number 11", steps: ["Big − small", "23 − 11", "12 neutrons"] },
    make: () => {
      const [el, a, z] = pick([
        ["Carbon", 12, 6], ["Sodium", 23, 11], ["Chlorine", 35, 17], ["Iron", 56, 26], ["Oxygen", 16, 8],
        ["Aluminium", 27, 13], ["Potassium", 39, 19], ["Calcium", 40, 20], ["Gold", 197, 79], ["Uranium", 238, 92],
      ] as const);
      return { prompt: `⚛️ ${el}: mass ${a}, atomic no. ${z}. Neutrons?`, answer: a - z, hint: `${a} − ${z}` };
    },
  },

  // ───────── Masters (14–16) ─────────
  {
    id: "oil-rig",
    tiers: ["masters"],
    emoji: "🛢️",
    title: "OIL RIG",
    rule: "OIL RIG: Oxidation Is Loss, Reduction Is Gain (of electrons).",
    why: "In redox, electrons move from one species to another. Whatever loses electrons is oxidised; whatever gains them is reduced — both always happen together.",
    example: { q: "Na → Na⁺ + e⁻", steps: ["An electron appears on the right — it's been lost", "Loss = Oxidation (OIL)", "Sodium is oxidised"] },
    make: () => {
      const [eq, answer] = pick([
        ["Na → Na⁺ + e⁻", OX],
        ["Cl₂ + 2e⁻ → 2Cl⁻", RED],
        ["Fe²⁺ → Fe³⁺ + e⁻", OX],
        ["Cu²⁺ + 2e⁻ → Cu", RED],
        ["Mg → Mg²⁺ + 2e⁻", OX],
        ["O₂ + 4e⁻ → 2O²⁻", RED],
        ["Zn → Zn²⁺ + 2e⁻", OX],
        ["Ag⁺ + e⁻ → Ag", RED],
      ] as const);
      return choiceQ(`🛢️ ${eq}`, answer, [OX, RED], "Are electrons on the left (gained) or the right (lost)?");
    },
  },
  {
    id: "panic",
    tiers: ["masters"],
    emoji: "😱",
    title: "PANIC in electrolysis",
    rule: "PANIC: Positive Anode, Negative Is Cathode. And ‘AN OX, RED CAT’: oxidation at the anode, reduction at the cathode.",
    why: "Opposites attract. Positive ions (cations) go to the negative cathode and GAIN electrons (reduction). Negative ions go to the positive anode and LOSE electrons (oxidation).",
    example: { q: "Where does copper coat the electrode?", steps: ["Copper ions are Cu²⁺ — positive", "Positive ions go to the negative electrode", "Negative Is Cathode → Cathode"] },
    make: () => {
      const [prompt, answer] = pick([
        ["⚡ Which electrode is positive?", ANODE],
        ["⚡ Positive metal ions move to the…", CATHODE],
        ["⚡ Copper plates onto the…", CATHODE],
        ["⚡ Chlorine bubbles off brine at the…", ANODE],
        ["⚡ Oxidation happens at the…", ANODE],
        ["⚡ Hydrogen gas forms at the…", CATHODE],
        ["⚡ Negative ions move to the…", ANODE],
      ] as const);
      return choiceQ(prompt, answer, [ANODE, CATHODE], "PANIC: Positive Anode, Negative Is Cathode — and opposites attract.");
    },
  },
  {
    id: "mole-triangle",
    tiers: ["masters"],
    emoji: "🔺",
    title: "The mole triangle",
    rule: "Mass on top, moles × Mr underneath: n = m ÷ Mr, m = n × Mr.",
    why: "Mr is the mass of ONE mole in grams. So the number of moles is just how many lots of Mr fit into the mass you've got.",
    example: { q: "36 g of water (Mr 18)", steps: ["Want moles → cover n", "Left: m over Mr", "36 ÷ 18 = 2 mol"] },
    make: () => {
      const [f, mr] = pick([
        ["H₂O", 18], ["CO₂", 44], ["CH₄", 16], ["O₂", 32], ["NaOH", 40], ["CaCO₃", 100], ["MgO", 40],
      ] as const);
      const n = pick([0.5, 1, 2, 3, 4, 5] as const);
      const m = n * mr;
      if (Math.random() < 0.5) return { prompt: `⚖️ ${m} g of ${f} (Mr ${mr}) = ? mol`, answer: n, hint: `n = m ÷ Mr = ${m} ÷ ${mr}` };
      return { prompt: `⚖️ ${n} mol of ${f} (Mr ${mr}) = ? g`, answer: m, hint: `m = n × Mr = ${n} × ${mr}` };
    },
  },
  {
    id: "reactivity",
    tiers: ["masters"],
    emoji: "🦁",
    title: "Reactivity series",
    rule: "Please Send Lions, Cats, Monkeys And Cute Zebras Into Hot Countries Signed Gordon (K, Na, Li, Ca, Mg, Al, C, Zn, Fe, H, Cu, Ag, Au).",
    why: "Metals higher up lose their outer electrons more easily, so they react faster — and can push (displace) any metal below them out of its compounds. Carbon and hydrogen are slotted in as reference points.",
    example: { q: "Zinc in copper sulfate solution", steps: ["Zebras (Zn) come before Countries (Cu)", "Zinc is more reactive", "Zinc pushes copper out — reaction!"] },
    make: () => {
      const i = rint(0, REACTIVITY.length - 2);
      const j = rint(i + 1, REACTIVITY.length - 1);
      const hint = `${REACTIVITY[i]} = “${REACTIVITY_WORDS[i]}”, ${REACTIVITY[j]} = “${REACTIVITY_WORDS[j]}”. Earlier = more reactive.`;
      if (Math.random() < 0.5) {
        const pair = Math.random() < 0.5 ? [REACTIVITY[i], REACTIVITY[j]] : [REACTIVITY[j], REACTIVITY[i]];
        return choiceQ(`🦁 More reactive: ${pair[0]} or ${pair[1]}?`, REACTIVITY[i], pair, hint);
      }
      const forwards = Math.random() < 0.5;
      const [metal, salt] = forwards ? [REACTIVITY[i], REACTIVITY[j]] : [REACTIVITY[j], REACTIVITY[i]];
      return choiceQ(`🧪 ${metal} into a ${salt.toLowerCase()} salt solution. Reaction?`, forwards ? "✅ Yes — displaces it" : "❌ No reaction", ["✅ Yes — displaces it", "❌ No reaction"], hint);
    },
  },
  {
    id: "exo-endo",
    tiers: ["masters"],
    emoji: "🌡️",
    title: "Exo or endo?",
    rule: "EXOthermic: heat EXITS → surroundings get hot. ENDOthermic: heat ENTERS → surroundings get cold.",
    why: "Making new bonds releases energy; breaking bonds takes it in. If more is released than taken in, heat exits (exo). If more is taken in, heat is pulled in from the surroundings (endo).",
    example: { q: "🧤 A hand warmer", steps: ["Your hands feel warm", "Heat is EXITing the pack", "Exothermic 🔥"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🧤 A hand warmer", EXO],
        ["🧊 An instant ice pack", ENDO],
        ["🔥 Burning fuel", EXO],
        ["🌱 Photosynthesis", ENDO],
        ["🧪 Neutralising acid with alkali", EXO],
        ["🪨 Heating limestone to break it down", ENDO],
        ["🏃 Respiration in your cells", EXO],
        ["🍬 Sherbet fizzing on your tongue (feels cool)", ENDO],
        ["🎆 A firework", EXO],
      ] as const);
      return choiceQ(prompt, answer, [EXO, ENDO], "Do the surroundings get hotter (heat exits) or colder (heat enters)?");
    },
  },
  {
    id: "vsepr",
    tiers: ["masters"],
    emoji: "🧬",
    title: "Bond angles",
    rule: "Electron areas around the centre: 2 → 180°, 3 → 120°, 4 → 109.5°. Each lone pair squeezes off about 2.5°.",
    why: "Electron pairs repel and spread as far apart as possible. Lone pairs are held closer to the central atom and push harder, squeezing the bonds together: CH₄ 109.5° → NH₃ 107° → H₂O 104.5°.",
    example: { q: "NH₃: 3 bonds + 1 lone pair", steps: ["4 pairs → start at 109.5°", "1 lone pair → squeeze ~2.5°", "≈ 107°"] },
    make: () => {
      const [mol, bonds, lone, answer] = pick([
        ["CO₂", 2, 0, "180°"],
        ["BF₃", 3, 0, "120°"],
        ["CH₄", 4, 0, "109.5°"],
        ["NH₃", 3, 1, "107°"],
        ["H₂O", 2, 2, "104.5°"],
      ] as const);
      return choiceQ(
        `🧬 ${mol}: ${bonds} bonding areas, ${lone} lone pair${lone === 1 ? "" : "s"}. Angle?`,
        answer,
        ANGLES,
        `${bonds + lone} electron areas around the centre${lone ? ", minus ~2.5° per lone pair" : ""}.`,
      );
    },
  },

  // ───────── More tricks · Sprouts ─────────
  {
    id: "not-food",
    tiers: ["sprouts"],
    emoji: "🛑",
    title: "Food or not food?",
    rule: "If it's not food, it NEVER goes in your mouth. Always ask a grown-up!",
    why: "Lots of things at home are chemicals that can make you very poorly — even when they look like juice or sweets.",
    example: { q: "🧴 A bottle from under the sink", steps: ["Is it food? No!", "Never in your mouth", "Leave it and tell a grown-up 🛑"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🍌 Banana", "a banana", FOOD],
        ["🧼 Soap", "soap", NOT_FOOD],
        ["🧴 Washing-up liquid", "washing-up liquid", NOT_FOOD],
        ["🍞 Bread", "bread", FOOD],
        ["💊 Tablets that aren't yours", "tablets that aren't yours", NOT_FOOD],
        ["🥕 Carrot", "a carrot", FOOD],
        ["🫧 Dishwasher tablet", "a dishwasher tablet", NOT_FOOD],
        ["🍎 Apple", "an apple", FOOD],
      ] as const);
      return choiceQ(prompt, answer, [FOOD, NOT_FOOD], answer === FOOD ? "Is it something we eat at mealtimes?" : "Not food — never in your mouth!", `Is ${say} food, or not food?`);
    },
  },
  {
    id: "rusty",
    tiers: ["sprouts", "explorers"],
    emoji: "🔩",
    title: "What goes rusty?",
    rule: "Iron + water + air = RUST. Only iron and steel go rusty.",
    why: "Rust is a brand-new substance (iron oxide) made when iron reacts with oxygen and water. Paint, oil or plastic coatings keep the water and air away.",
    example: { q: "🚲 A bike left out in the rain", steps: ["Is it made of steel? Yes", "Is there water and air? Yes", "It goes RUSTY 🟠"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🚲 Bike left in the rain", "a steel bike left out in the rain", RUSTY],
        ["🧸 Plastic toy in the rain", "a plastic toy left in the rain", NO_RUST],
        ["🔩 Iron nail in water", "an iron nail in water", RUSTY],
        ["🥄 Wooden spoon in water", "a wooden spoon in water", NO_RUST],
        ["💍 Gold ring in the bath", "a gold ring in the bath", NO_RUST],
        ["🚪 Steel gate outside", "a steel gate outside in the rain", RUSTY],
        ["🫙 Iron nail in a dry, sealed jar", "an iron nail in a dry jar with the lid on", NO_RUST],
      ] as const);
      return choiceQ(prompt, answer, [RUSTY, NO_RUST], "Is it iron or steel? Is there water AND air?", `Will ${say} go rusty?`);
    },
  },
  {
    id: "fizz",
    tiers: ["sprouts", "explorers"],
    emoji: "🫧",
    title: "Fizz means gas",
    rule: "Bubbles and fizz = a GAS is being made! Vinegar + baking soda always fizzes.",
    why: "Vinegar (an acid) and baking soda react to make a new gas — carbon dioxide. The bubbles are that gas escaping.",
    example: { q: "🫙 Vinegar + baking soda", steps: ["Pour them together…", "WHOOSH — bubbles!", "Bubbles mean a gas was made"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🫙 Vinegar + baking soda", "vinegar and baking soda", FIZZ],
        ["🍋 Lemon juice + baking soda", "lemon juice and baking soda", FIZZ],
        ["💧 Water + sugar", "water and sugar", NO_FIZZ],
        ["💊 Fizzy tablet + water", "a fizzy tablet and water", FIZZ],
        ["🥛 Milk + water", "milk and water", NO_FIZZ],
        ["🧂 Water + salt", "water and salt", NO_FIZZ],
      ] as const);
      return choiceQ(prompt, answer, [FIZZ, NO_FIZZ], answer === FIZZ ? "Is there something sour (an acid) or a fizzy tablet?" : "Do these just mix?", `Mix ${say}. Will it fizz?`);
    },
  },

  // ───────── More tricks · Explorers ─────────
  {
    id: "material-job",
    tiers: ["explorers"],
    emoji: "🧰",
    title: "Pick a material for the job",
    rule: "See-through → GLASS. Waterproof → PLASTIC. Strong & heat-proof → METAL. Soft & warm → WOOL.",
    why: "Every material has properties — how see-through, bendy, strong, waterproof or warm it is. Engineers choose the material whose properties match the job.",
    example: { q: "🪟 What should a window be made of?", steps: ["A window must let light through", "See-through → glass", "Glass!"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["🪟 A window", "Glass", ["Glass", "Wood", "Wool", "Metal"]],
        ["🍳 A saucepan", "Metal", ["Metal", "Plastic", "Wool", "Glass"]],
        ["🧥 A raincoat", "Plastic", ["Plastic", "Wool", "Paper", "Wood"]],
        ["🧣 A cosy scarf", "Wool", ["Wool", "Metal", "Glass", "Wood"]],
        ["✏️ A pencil", "Wood", ["Wood", "Glass", "Wool", "Paper"]],
        ["🔌 The coating on a wire", "Plastic", ["Plastic", "Metal", "Paper", "Glass"]],
        ["🔑 A key", "Metal", ["Metal", "Wool", "Paper", "Glass"]],
      ] as const);
      return choiceQ(`${prompt} should be made of…`, answer, options, "What does it need to be: see-through, waterproof, strong or soft?");
    },
  },
  {
    id: "water-cycle",
    tiers: ["explorers"],
    emoji: "🌧️",
    title: "The water cycle",
    rule: "Every Cloud Pours Constantly → Evaporation, Condensation, Precipitation, Collection.",
    why: "The Sun heats water so it evaporates into vapour; high up it cools and condenses into clouds; drops get heavy and fall (precipitation); they collect in rivers and seas — and round it goes again.",
    example: { q: "What comes after condensation?", steps: ["Every Cloud Pours Constantly", "Condensation = Cloud…", "…next is Pours → Precipitation"] },
    make: () => {
      if (Math.random() < 0.5) {
        const i = rint(0, CYCLE.length - 1);
        return choiceQ(`🔁 What comes after ${CYCLE[i]}?`, CYCLE[(i + 1) % CYCLE.length], CYCLE, "Every Cloud Pours Constantly — and then round again!");
      }
      const [prompt, answer] = pick([
        ["☀️ The Sun turns sea water into vapour", "Evaporation"],
        ["☁️ Vapour cools into clouds", "Condensation"],
        ["🌧️ Rain, snow or hail falls", "Precipitation"],
        ["🏞️ Water gathers in rivers and seas", "Collection"],
      ] as const);
      return choiceQ(prompt, answer, CYCLE, "Every Cloud Pours Constantly.");
    },
  },
  {
    id: "separating",
    tiers: ["explorers", "builders"],
    emoji: "🫗",
    title: "How to separate it",
    rule: "Big bits → SIEVE. Sand from water → FILTER. Salt from water → EVAPORATE. Iron bits → MAGNET.",
    why: "Each method uses a difference between the substances: size (sieve), whether it dissolves (filter), boiling point (evaporate) or magnetism (magnet).",
    example: { q: "Get salt back from salty water", steps: ["Salt is dissolved — a filter won't catch it", "Heat it so the water evaporates", "Salt crystals are left: EVAPORATE"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🧂 Salt back from salty water", "Evaporate"],
        ["🏖️ Sand out of water", "Filter"],
        ["🪨 Pebbles out of sand", "Sieve"],
        ["🧲 Iron filings out of sand", "Magnet"],
        ["☕ Coffee grounds out of coffee", "Filter"],
        ["🍝 Pasta out of the water", "Sieve"],
        ["🍬 Sugar back from sugary water", "Evaporate"],
        ["📎 Steel paper clips out of rice", "Magnet"],
      ] as const);
      return choiceQ(prompt, answer, SEPARATE, "Is it about size, dissolving, or magnetism?");
    },
  },
  {
    id: "indicator-colours",
    tiers: ["explorers", "builders"],
    emoji: "🎨",
    title: "Indicator colours",
    rule: "Universal indicator: RED = strong acid, GREEN = neutral, PURPLE = strong alkali. (Orange/yellow = weak acid, blue = weak alkali.)",
    why: "Indicator is a mix of dyes that change colour at different pH values — like a rainbow running from pH 0 (red) to pH 14 (purple).",
    example: { q: "Indicator turns purple", steps: ["Purple is the far end of the rainbow", "Far end = high pH", "Strong ALKALI"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🟥 Indicator turns red", "Strong acid"],
        ["🟧 Indicator turns orange", "Weak acid"],
        ["🟩 Indicator turns green", "Neutral"],
        ["🟦 Indicator turns blue", "Weak alkali"],
        ["🟪 Indicator turns purple", "Strong alkali"],
      ] as const);
      return choiceQ(prompt, answer, ["Strong acid", "Weak acid", "Neutral", "Weak alkali", "Strong alkali"], "Rainbow order: red (acid) → green (neutral) → purple (alkali).");
    },
  },

  // ───────── More tricks · Builders ─────────
  {
    id: "group-trends",
    tiers: ["builders", "masters"],
    emoji: "📉",
    title: "Group 1 vs group 7",
    rule: "Group 1 metals get MORE reactive going DOWN. Group 7 halogens get LESS reactive going down.",
    why: "Going down a group, atoms get bigger. Group 1 atoms lose their one outer electron more easily (it's further from the nucleus). Group 7 atoms find it harder to pull in an extra electron.",
    example: { q: "Lithium or potassium — more reactive?", steps: ["Both are in group 1", "Potassium is further down", "Group 1: down = MORE → potassium"] },
    make: () => {
      const g1 = Math.random() < 0.5;
      const list = g1 ? (["Lithium", "Sodium", "Potassium", "Rubidium", "Caesium"] as const) : (["Fluorine", "Chlorine", "Bromine", "Iodine"] as const);
      const i = rint(0, list.length - 2);
      const j = rint(i + 1, list.length - 1);
      const pair = Math.random() < 0.5 ? [list[i], list[j]] : [list[j], list[i]];
      return choiceQ(`📉 More reactive: ${pair[0]} or ${pair[1]}?`, g1 ? list[j] : list[i], pair, g1 ? "Group 1: further down = MORE reactive." : "Group 7: further down = LESS reactive.");
    },
  },
  {
    id: "state-symbols",
    tiers: ["builders"],
    emoji: "🔤",
    title: "State symbols",
    rule: "(s) solid · (l) liquid · (g) gas · (aq) dissolved in water — ‘aq’ is short for aqua.",
    why: "State symbols show what form each substance is in during a reaction — a gas bubbling off is (g); salt dissolved in water is (aq).",
    example: { q: "Salt dissolved in water: NaCl(?)", steps: ["It's dissolved in water", "Water = aqua", "NaCl(aq)"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🧂 Salt dissolved in water: NaCl(?)", "(aq)"],
        ["🧊 Ice: H₂O(?)", "(s)"],
        ["♨️ Steam: H₂O(?)", "(g)"],
        ["💧 Liquid water: H₂O(?)", "(l)"],
        ["🫧 CO₂ bubbling off: CO₂(?)", "(g)"],
        ["🧪 Copper sulfate solution: CuSO₄(?)", "(aq)"],
        ["🪨 Chalk: CaCO₃(?)", "(s)"],
        ["🌡️ Mercury in a thermometer: Hg(?)", "(l)"],
      ] as const);
      return choiceQ(prompt, answer, ["(s)", "(l)", "(g)", "(aq)"], "Solid, liquid, gas — or dissolved in water (aqua)?");
    },
  },
  {
    id: "gas-tests",
    tiers: ["builders", "masters"],
    emoji: "🕯️",
    title: "Gas tests",
    rule: "Hydrogen → squeaky POP. Oxygen → RELIGHTS a glowing splint. CO₂ → limewater goes MILKY. Chlorine → BLEACHES damp litmus.",
    why: "Each gas has a reaction you can see: hydrogen burns explosively, oxygen helps things burn, CO₂ makes a cloudy solid with limewater, and chlorine is a bleach.",
    example: { q: "A lit splint gives a squeaky pop", steps: ["Squeaky pop = a tiny explosion", "Hydrogen burning with oxygen in the air", "The gas is HYDROGEN"] },
    make: () => {
      if (Math.random() < 0.7) {
        const [prompt, answer] = pick([
          ["🔥 Lit splint → squeaky pop", "Hydrogen"],
          ["🕯️ A glowing splint relights", "Oxygen"],
          ["🥛 Limewater turns milky", "Carbon dioxide"],
          ["📄 Damp litmus is bleached white", "Chlorine"],
        ] as const);
        return choiceQ(`${prompt}. Which gas?`, answer, GASES, "POP → H₂, RELIGHT → O₂, MILKY → CO₂, BLEACH → Cl₂.");
      }
      const tests = ["Lit splint (pop)", "Glowing splint (relights)", "Limewater (milky)", "Damp litmus (bleached)"] as const;
      const i = rint(0, GASES.length - 1);
      return choiceQ(`🧪 How do you test for ${GASES[i].toLowerCase()}?`, tests[i], tests, "POP → H₂, RELIGHT → O₂, MILKY → CO₂, BLEACH → Cl₂.");
    },
  },
  {
    id: "ion-electrons",
    tiers: ["builders", "masters"],
    emoji: "➖",
    title: "Electrons in an ion",
    rule: "Plus means LOST electrons (subtract). Minus means GAINED electrons (add).",
    why: "A neutral atom has equal protons and electrons. Each electron lost leaves one extra + charge; each one gained adds a − charge. Notice most ions end up with 10 or 18 electrons — the same as a noble gas!",
    example: { q: "Mg²⁺ (12 protons)", steps: ["2+ → lost 2 electrons", "12 − 2", "= 10 electrons"] },
    make: () => {
      const [ion, z, charge] = pick([
        ["Na⁺", 11, 1], ["Mg²⁺", 12, 2], ["Al³⁺", 13, 3], ["K⁺", 19, 1], ["Ca²⁺", 20, 2],
        ["Cl⁻", 17, -1], ["O²⁻", 8, -2], ["F⁻", 9, -1], ["S²⁻", 16, -2], ["N³⁻", 7, -3],
      ] as const);
      return { prompt: `➖ ${ion} (${z} protons). Electrons?`, answer: z - charge, hint: charge > 0 ? `Lost ${charge}: ${z} − ${charge}` : `Gained ${-charge}: ${z} + ${-charge}` };
    },
  },

  // ───────── More tricks · Masters ─────────
  {
    id: "concentration",
    tiers: ["masters"],
    emoji: "🧫",
    title: "Concentration",
    rule: "Concentration = moles ÷ volume in dm³. cm³ → dm³: divide by 1000.",
    why: "Concentration is how many moles are packed into each litre (1 dm³ = 1 litre = 1000 cm³). Always convert to dm³ first, or your answer will be 1000× out.",
    example: { q: "0.5 mol in 250 cm³", steps: ["250 cm³ ÷ 1000 = 0.25 dm³", "0.5 ÷ 0.25", "= 2 mol/dm³"] },
    make: () => {
      const v = pick([100, 200, 250, 500] as const);
      const c = pick([0.5, 1, 2, 4] as const);
      const n = (c * v) / 1000;
      if (Math.random() < 0.5) return { prompt: `🧫 ${n} mol in ${v} cm³. Concentration (mol/dm³)?`, answer: c, tolerance: 1e-6, hint: `${v} cm³ = ${v / 1000} dm³, then ${n} ÷ ${v / 1000}` };
      return { prompt: `🧫 ${v} cm³ of ${c} mol/dm³. Moles?`, answer: n, tolerance: 1e-6, hint: `${c} × ${v / 1000} dm³` };
    },
  },
  {
    id: "organic-prefixes",
    tiers: ["masters"],
    emoji: "🐒",
    title: "Meth, eth, prop, but",
    rule: "Monkeys Eat Peanut Butter → Meth 1, Eth 2, Prop 3, But 4 carbons. Alkanes are CₙH₂ₙ₊₂; alkenes are CₙH₂ₙ.",
    why: "The prefix counts the carbons in the chain. Alkanes have only single bonds, so each carbon holds as many hydrogens as it can (2n + 2). Alkenes have one C=C double bond, so they have 2 fewer hydrogens.",
    example: { q: "Formula of propane?", steps: ["Prop = 3 carbons (Peanut)", "Alkane: H = 2 × 3 + 2 = 8", "C₃H₈"] },
    make: () => {
      const kind = pick(["count", "alkane", "alkene"] as const);
      if (kind === "count") {
        const n = rint(1, 4);
        return { prompt: `🐒 How many carbons in ${PREFIX[n - 1].toLowerCase()}ane?`, answer: n, hint: "Monkeys (1) Eat (2) Peanut (3) Butter (4)." };
      }
      if (kind === "alkane") {
        const n = rint(1, 4);
        return choiceQ(
          `🐒 Formula of ${PREFIX[n - 1].toLowerCase()}ane?`,
          hydrocarbon(n, 2 * n + 2),
          [hydrocarbon(n, 2 * n), hydrocarbon(n, 2 * n + 4), hydrocarbon(n + 1, 2 * n + 2)],
          `${PREFIX[n - 1]} = ${n} carbon${n > 1 ? "s" : ""}; alkane H = 2n + 2.`,
        );
      }
      const n = rint(2, 4);
      return choiceQ(
        `🐒 Formula of ${PREFIX[n - 1].toLowerCase()}ene?`,
        hydrocarbon(n, 2 * n),
        [hydrocarbon(n, 2 * n + 2), hydrocarbon(n, 2 * n - 2), hydrocarbon(n - 1, 2 * n)],
        `${PREFIX[n - 1]} = ${n} carbons; alkene H = 2n.`,
      );
    },
  },

  // ───────── Even more · Sprouts ─────────
  {
    id: "heat-changes",
    tiers: ["sprouts"],
    emoji: "🍳",
    title: "What does heat make?",
    rule: "Heat changes things! Bread → toast, corn → popcorn, egg → cooked egg, ice → water.",
    why: "Heating gives the tiny bits inside food and ice lots of energy, so they change. Some changes can be undone (ice ↔ water) and some can't (toast can't turn back into bread).",
    example: { q: "🌽 Corn kernels + heat", steps: ["Put the corn in a hot pan…", "POP! POP! POP!", "Heat makes POPCORN 🍿"] },
    make: () => {
      const [prompt, say, answer, options] = pick([
        ["🍞 + 🔥 = ?", "Bread plus heat makes…", "🍞 Toast", ["🍞 Toast", "🧊 Ice", "🥛 Milk"]],
        ["🌽 + 🔥 = ?", "Corn plus heat makes…", "🍿 Popcorn", ["🍿 Popcorn", "🧃 Juice", "🧊 Ice"]],
        ["🥚 + 🔥 = ?", "An egg plus heat makes…", "🍳 Cooked egg", ["🍳 Cooked egg", "🐣 A chick", "🧊 Ice"]],
        ["🧊 + 🔥 = ?", "Ice plus heat makes…", "💧 Water", ["💧 Water", "🍞 Toast", "🪨 A rock"]],
        ["🍫 + 🔥 = ?", "Chocolate plus heat makes…", "🫠 Runny chocolate", ["🫠 Runny chocolate", "🍿 Popcorn", "🧊 Ice"]],
        ["🥣 + 🔥 = ?", "Cake mix plus heat in the oven makes…", "🎂 Cake", ["🎂 Cake", "🥛 Milk", "🧊 Ice"]],
      ] as const);
      return choiceQ(prompt, answer, shuffle(options), "Think about what happens in the kitchen when it gets hot!", say);
    },
  },
  {
    id: "air-is-real",
    tiers: ["sprouts"],
    emoji: "🌬️",
    title: "Air is everywhere",
    rule: "Air is all around you! You can't see it, but you can FEEL it (wind) and it fills ‘empty’ things.",
    why: "Air is a gas — a mixture of invisible particles zooming about. It fills bottles and balloons, and when it moves we feel it as wind.",
    example: { q: "🍾 An ‘empty’ bottle", steps: ["Push it under water…", "Bubbles come out!", "It was full of AIR 💨"] },
    make: () => {
      const [prompt, say, answer, options] = pick([
        ["🍾 Inside an ‘empty’ bottle?", "What is inside an empty bottle?", "💨 Air", ["💨 Air", "🚫 Nothing at all"]],
        ["🎈 Inside a balloon?", "What is inside a balloon?", "💨 Air", ["💨 Air", "💧 Water"]],
        ["🪁 What lifts a kite?", "What lifts a kite up into the sky?", "🌬️ Wind", ["🌬️ Wind", "🧲 Magnets"]],
        ["🫧 Bath bubbles are full of…", "What are bath bubbles full of?", "💨 Air", ["💨 Air", "🧽 Sponge"]],
        ["⛵ What pushes a sailing boat?", "What pushes a sailing boat along?", "🌬️ Wind", ["🌬️ Wind", "🐟 Fish"]],
      ] as const);
      return choiceQ(prompt, answer, shuffle(options), "You can't see air — but it's always there!", say);
    },
  },
  {
    id: "soak-up",
    tiers: ["sprouts"],
    emoji: "🧽",
    title: "Soak it up?",
    rule: "Sponges, towels and paper SOAK UP water. Plastic, rubber and foil are WATERPROOF.",
    why: "Sponges and towels are full of tiny gaps that suck water in. Plastic and rubber have no gaps, so water just runs off — perfect for raincoats and wellies.",
    example: { q: "🧽 A sponge in a puddle", steps: ["Does the water disappear into it?", "Yes — the sponge gets heavy and wet", "It SOAKS IT UP"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🧽 Sponge", "a sponge", SOAKS],
        ["🧻 Paper towel", "a paper towel", SOAKS],
        ["🛁 Bath towel", "a bath towel", SOAKS],
        ["🛍️ Plastic bag", "a plastic bag", WATERPROOF],
        ["🥾 Welly boot", "a welly boot", WATERPROOF],
        ["🧥 Raincoat", "a raincoat", WATERPROOF],
        ["🧦 Sock", "a sock", SOAKS],
        ["☂️ Umbrella", "an umbrella", WATERPROOF],
      ] as const);
      return choiceQ(prompt, answer, [SOAKS, WATERPROOF], answer === SOAKS ? "Is it soft and full of tiny gaps?" : "Is it plastic or rubber?", `Does ${say} soak up water, or is it waterproof?`);
    },
  },
  {
    id: "liquid-shape",
    tiers: ["sprouts"],
    emoji: "⭐",
    title: "Liquids take the shape",
    rule: "Liquids take the shape of whatever they're in. Solids keep their own shape.",
    why: "The tiny bits in a liquid can slide past each other, so a liquid flows to fill its container. In a solid they're held tightly in place.",
    example: { q: "🧃 Juice in a star mould, then frozen", steps: ["Pour the juice in — it fills the star", "Freeze it…", "A STAR-shaped ice lolly! ⭐"] },
    make: () => {
      const moulds = ["⭐ Star", "❤️ Heart", "🐟 Fish", "🌙 Moon"] as const;
      const i = rint(0, moulds.length - 1);
      const name = moulds[i].split(" ")[1].toLowerCase();
      return choiceQ(`🧃 Juice frozen in a ${moulds[i]} mould. Ice shape?`, moulds[i], moulds, `Liquids fill the shape they're poured into.`, `Pour juice into a ${name} shaped mould and freeze it. What shape is the ice?`);
    },
  },

  // ───────── Even more · Explorers ─────────
  {
    id: "fire-triangle",
    tiers: ["explorers", "builders"],
    emoji: "🧯",
    title: "The fire triangle",
    rule: "Fire needs HEAT, FUEL and OXYGEN. Take away any one and the fire goes out.",
    why: "Burning is a reaction between a fuel and oxygen that needs heat to keep going. Remove one side of the triangle and the reaction stops.",
    example: { q: "🍳 Putting a lid on a pan fire", steps: ["The lid stops fresh air getting in", "Air brings oxygen", "It removes the OXYGEN 💨"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🍳 A lid on a burning pan removes the…", OXYGEN],
        ["🚒 Firefighters spray water to remove the…", HEAT],
        ["🔥 Turning off the gas cooker removes the…", FUEL],
        ["🧯 A fire blanket removes the…", OXYGEN],
        ["🌲 Clearing a firebreak in a forest removes the…", FUEL],
        ["🕯️ Putting a jar over a candle removes the…", OXYGEN],
      ] as const);
      return choiceQ(prompt, answer, [HEAT, FUEL, OXYGEN], "Heat, fuel, oxygen — which one did they take away?");
    },
  },
  {
    id: "dry-faster",
    tiers: ["explorers"],
    emoji: "👕",
    title: "What dries fastest?",
    rule: "WARM, WINDY and WIDE → water evaporates (dries) faster.",
    why: "Evaporation is water particles escaping into the air. Warmth gives them more energy, wind carries the damp air away, and spreading out gives more surface for them to escape from.",
    example: { q: "👕 Washing on a warm, windy day", steps: ["Warm? ✔  Windy? ✔", "Two of the three Ws!", "It dries FAST"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["👕 Washing dries faster on a…", "Warm, windy day", ["Warm, windy day", "Cold, still day"]],
        ["💧 A puddle dries faster when it's…", "Spread out wide", ["Deep and narrow", "Spread out wide"]],
        ["💇 Wet hair dries faster with a…", "Warm hairdryer", ["Shower cap on", "Warm hairdryer"]],
        ["🍽️ Wet plates dry faster…", "In a warm room", ["In a warm room", "In the fridge"]],
        ["🧺 A towel dries faster when…", "Hung up and spread out", ["Left in a heap", "Hung up and spread out"]],
      ] as const);
      return choiceQ(prompt, answer, options, "Warm, Windy, Wide.");
    },
  },
  {
    id: "dissolve-faster",
    tiers: ["explorers"],
    emoji: "☕",
    title: "Dissolve it faster",
    rule: "HOT, STIRRED and SMALL bits = dissolves faster.",
    why: "Hot water particles move faster and bump the sugar more. Stirring brings fresh water to the sugar. Small grains have more surface for the water to work on.",
    example: { q: "☕ Sugar in hot tea vs iced tea", steps: ["Hot tea is hotter…", "Hot = faster", "It dissolves faster in HOT tea"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["☕ Sugar dissolves faster in…", "Hot tea", ["Iced tea", "Hot tea"]],
        ["🥄 Stirring makes sugar dissolve…", "Faster", ["Faster", "Slower"]],
        ["🍬 Which dissolves faster?", "Sugar granules", ["A sugar cube", "Sugar granules"]],
        ["🧂 Salt dissolves fastest when it's…", "Hot, stirred and fine", ["Hot, stirred and fine", "Cold, still and lumpy"]],
        ["🥛 Hot chocolate powder in COLD milk dissolves…", "Slower", ["Faster", "Slower"]],
      ] as const);
      return choiceQ(prompt, answer, options, "Hot, stirred, small.");
    },
  },
  {
    id: "rock-types",
    tiers: ["explorers"],
    emoji: "🌋",
    title: "Three kinds of rock",
    rule: "IGNEOUS = from fire (cooled lava). SEDIMENTARY = squashed layers (may hold fossils). METAMORPHIC = morphed by heat and pressure.",
    why: "Igneous rock forms when melted rock (magma or lava) cools. Sedimentary rock forms as layers of sand, mud and shells are squashed over millions of years. Metamorphic rock is either kind changed by heat and pressure deep underground.",
    example: { q: "Rock with fossils in layers", steps: ["Layers = laid down bit by bit", "Fossils = squashed shells and bones", "SEDIMENTARY 🪨"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🌋 Formed when lava cooled", IGNEOUS],
        ["🪨 Granite (big crystals, from magma)", IGNEOUS],
        ["⚫ Basalt (from a volcano)", IGNEOUS],
        ["🐚 Has fossils in layers", SEDIMENTARY],
        ["🏖️ Sandstone (squashed sand)", SEDIMENTARY],
        ["⚪ Chalk (tiny sea shells)", SEDIMENTARY],
        ["🏛️ Marble (changed limestone)", METAMORPHIC],
        ["🏠 Slate for roof tiles (changed mudstone)", METAMORPHIC],
      ] as const);
      return choiceQ(prompt, answer, [IGNEOUS, SEDIMENTARY, METAMORPHIC], "Fire, layers, or morphed?");
    },
  },

  // ───────── Even more · Builders ─────────
  {
    id: "element-compound-mixture",
    tiers: ["builders"],
    emoji: "🧩",
    title: "Element, compound or mixture?",
    rule: "ELEMENT = one type of atom. COMPOUND = different atoms chemically JOINED. MIXTURE = different stuff together but NOT joined.",
    why: "Compounds have fixed recipes (H₂O is always 2 H to 1 O) and need a reaction to split them. Mixtures can be any proportions and can be separated by filtering, evaporating or magnets.",
    example: { q: "Sea water", steps: ["Salt and water together", "Not joined — you can evaporate the water off", "MIXTURE"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🎈 Oxygen gas (O₂)", "Element"],
        ["🥇 Pure gold (Au)", "Element"],
        ["🌬️ Nitrogen gas (N₂)", "Element"],
        ["💧 Water (H₂O)", "Compound"],
        ["🧂 Sodium chloride (NaCl)", "Compound"],
        ["🫧 Carbon dioxide (CO₂)", "Compound"],
        ["🌍 Air", "Mixture"],
        ["🌊 Sea water", "Mixture"],
        ["🧲 Iron filings stirred into sulfur powder", "Mixture"],
      ] as const);
      return choiceQ(prompt, answer, ECM, "One type of atom? Joined? Or just mixed?");
    },
  },
  {
    id: "atom-parts",
    tiers: ["builders"],
    emoji: "🎯",
    title: "Inside an atom",
    rule: "P-N-E: Protons Positive, Neutrons Neutral, Electrons nEgative. Protons + neutrons in the nucleus; electrons whizz around outside.",
    why: "Almost all the mass sits in the tiny nucleus (protons and neutrons weigh about the same). Electrons are about 1800× lighter. The number of protons decides which element it is.",
    example: { q: "Which particle has no charge?", steps: ["P-N-E…", "Neutron → Neutral", "The NEUTRON"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["⚛️ Which particle has NO charge?", "Neutron", PNE],
        ["⚛️ Which particle is positive?", "Proton", PNE],
        ["⚛️ Which particle is negative?", "Electron", PNE],
        ["⚛️ Which particle whizzes around outside the nucleus?", "Electron", PNE],
        ["⚛️ The lightest particle is the…", "Electron", PNE],
        ["⚛️ Which number decides the element?", "Protons", ["Neutrons", "Protons", "Electrons"]],
        ["⚛️ The nucleus contains…", "Protons and neutrons", ["Electrons only", "Protons and neutrons", "Protons and electrons"]],
      ] as const);
      return choiceQ(prompt, answer, options, "Protons Positive, Neutrons Neutral, Electrons nEgative.");
    },
  },
  {
    id: "electron-shells",
    tiers: ["builders", "masters"],
    emoji: "🧅",
    title: "Electron shells: 2, 8, 8",
    rule: "Fill shells 2, then 8, then 8. Number of SHELLS = period (row). Electrons in the OUTER shell = group.",
    why: "Each shell holds a limited number of electrons and fills from the inside out. That's why the periodic table has rows (periods) of 2, 8 and 8 — and why elements in the same group, with the same outer electrons, react alike.",
    example: { q: "Sodium (element 11)", steps: ["2 in the first shell, 8 in the second", "1 left over → 2, 8, 1", "3 shells = period 3; 1 outer = group 1"] },
    make: () => {
      const z = rint(1, 20);
      const cfg = shells(z);
      const sym = FIRST_20[z - 1];
      const kind = pick(["config", "period", "group"] as const);
      if (kind === "period") return { prompt: `🧅 Element ${z} (${sym}): which period (row)?`, answer: cfg.length, hint: `Shells: ${cfg.join(", ")} — count them.` };
      if (kind === "group" && ![2, 10, 18].includes(z)) return { prompt: `🧅 Element ${z} (${sym}): which group?`, answer: cfg[cfg.length - 1], hint: `Shells: ${cfg.join(", ")} — how many in the outer one?` };
      const fmt = (s: number[]) => s.join(", ");
      const wrong = [z > 1 ? fmt(shells(z - 1)) : "", z < 20 ? fmt(shells(z + 1)) : "", z > 2 ? fmt([2, z - 2]) : "", z > 8 ? fmt([8, z - 8]) : ""].filter(Boolean);
      return choiceQ(`🧅 Element ${z} (${sym}): electron arrangement?`, fmt(cfg), wrong, `Fill 2, then 8, then 8 — ${z} electrons in total.`);
    },
  },
  {
    id: "neutralisation",
    tiers: ["builders", "masters"],
    emoji: "⚗️",
    title: "Acid + base recipes",
    rule: "Acid + Alkali → Salt + Water. Acid + Carbonate → Salt + Water + Carbon dioxide (it fizzes!).",
    why: "The H⁺ from the acid and the OH⁻ from the alkali join to make water; the leftover ions make the salt. Carbonates also release CO₂, which is the fizz.",
    example: { q: "HCl + NaOH", steps: ["Acid + alkali → salt + water", "Hydrochloric → chloride; sodium from NaOH", "Sodium chloride + water"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["🧪 HCl + NaOH → ?", "Sodium chloride + water", ["Sodium chloride + water", "Sodium chloride + hydrogen", "Sodium oxide + water", "Sodium chlorate + carbon dioxide"]],
        ["🧪 H₂SO₄ + KOH → ?", "Potassium sulfate + water", ["Potassium sulfate + water", "Potassium sulfide + hydrogen", "Potassium oxide + water", "Potassium chloride + water"]],
        ["🧪 HNO₃ + NaOH → ?", "Sodium nitrate + water", ["Sodium nitrate + water", "Sodium nitride + water", "Sodium nitrate + hydrogen", "Sodium oxide + nitrogen"]],
        ["🧪 HCl + CaCO₃ → ?", "Calcium chloride + water + CO₂", ["Calcium chloride + water + CO₂", "Calcium chloride + hydrogen", "Calcium oxide + water", "Calcium carbonate + chlorine"]],
        ["🧪 Acid + alkali always makes…", "Salt + water", ["Salt + water", "Salt + hydrogen", "Just water"]],
        ["🧪 Acid + carbonate makes…", "Salt + water + carbon dioxide", ["Salt + water + carbon dioxide", "Salt + hydrogen", "Salt + oxygen"]],
      ] as const);
      return choiceQ(prompt, answer, shuffle(options), "Acid + alkali → salt + water. Add a carbonate and you get CO₂ too.");
    },
  },
  {
    id: "rate-factors",
    tiers: ["builders", "masters"],
    emoji: "🏎️",
    title: "Speeding up reactions",
    rule: "The Cat Sat Comfortably: Temperature ↑, Concentration ↑, Surface area ↑ (smaller bits), add a Catalyst.",
    why: "Reactions happen when particles collide hard enough. Hotter = faster, harder collisions; more concentrated or smaller pieces = more frequent collisions; a catalyst offers an easier route and isn't used up.",
    example: { q: "Marble chips or marble powder in acid?", steps: ["Powder = tiny pieces", "More surface area → more collisions", "Powder reacts FASTER"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["🧱 Marble chips or powder in acid — which is faster?", "Powder", ["Chips", "Powder"]],
        ["🌡️ Warmer acid makes the reaction…", "Faster", ["Faster", "Slower"]],
        ["💧 More dilute (watery) acid makes it…", "Slower", ["Faster", "Slower"]],
        ["⚗️ At the end of the reaction, a catalyst is…", "Not used up", ["Used up", "Not used up"]],
        ["🎈 For gases, higher pressure makes it…", "Faster", ["Faster", "Slower"]],
        ["🔥 Heating speeds reactions up because particles…", "Collide harder and more often", ["Get bigger", "Collide harder and more often", "Stop moving"]],
      ] as const);
      return choiceQ(prompt, answer, options, "Temperature, Concentration, Surface area, Catalyst — all mean more successful collisions.");
    },
  },

  // ───────── Even more · Masters ─────────
  {
    id: "le-chatelier",
    tiers: ["masters"],
    emoji: "🙃",
    title: "Equilibrium does the opposite",
    rule: "Equilibrium fights back: add heat → shifts the endothermic way; raise pressure → side with FEWER gas molecules; add a substance → uses it up.",
    why: "Le Chatelier's principle: a system at equilibrium shifts to oppose any change you make. In the Haber process (N₂ + 3H₂ ⇌ 2NH₃, forward exothermic) the right side has fewer gas molecules (2 vs 4).",
    example: { q: "Increase pressure on N₂ + 3H₂ ⇌ 2NH₃", steps: ["Left: 4 gas molecules; right: 2", "Oppose the squeeze → fewer molecules", "Shifts RIGHT → more NH₃"] },
    make: () => {
      const [change, answer] = pick([
        ["⬆️ Increase the pressure", RIGHT],
        ["⬇️ Decrease the pressure", LEFT],
        ["🔥 Increase the temperature", LEFT],
        ["❄️ Decrease the temperature", RIGHT],
        ["➕ Add more N₂", RIGHT],
        ["➖ Remove NH₃ as it forms", RIGHT],
        ["🔩 Add an iron catalyst", NO_SHIFT],
      ] as const);
      return choiceQ(
        `⚗️ N₂ + 3H₂ ⇌ 2NH₃ (forward exothermic). ${change}: it shifts…`,
        answer,
        [LEFT, RIGHT, NO_SHIFT],
        answer === NO_SHIFT ? "A catalyst speeds up BOTH directions equally." : "Do the opposite of the change. Fewer gas molecules on the right; forward gives out heat.",
      );
    },
  },
  {
    id: "percent-mass",
    tiers: ["masters"],
    emoji: "📊",
    title: "Percentage by mass",
    rule: "% of an element = (total mass of that element ÷ Mr) × 100.",
    why: "Mr is the mass of one whole formula unit. The element's share of that mass, as a percentage, is the same however much of the compound you have.",
    example: { q: "% of carbon in CH₄", steps: ["C = 12, Mr = 12 + 4 = 16", "12 ÷ 16 = 0.75", "× 100 = 75%"] },
    make: () => {
      const [el, compound, part, mr] = pick([
        ["C", "CH₄", 12, 16],
        ["Ca", "CaCO₃", 40, 100],
        ["O", "MgO", 16, 40],
        ["S", "SO₂", 32, 64],
        ["Na", "NaOH", 23, 40],
        ["N", "NH₄NO₃", 28, 80],
        ["O", "CO₂", 32, 44],
        ["H", "H₂O", 2, 18],
      ] as const);
      const pct = (part / mr) * 100;
      return { prompt: `📊 % of ${el} in ${compound}? (${el} total = ${part}, Mr = ${mr})`, answer: Math.round(pct * 10) / 10, tolerance: 0.15, hint: `${part} ÷ ${mr} × 100` };
    },
  },
  {
    id: "bond-energy",
    tiers: ["masters"],
    emoji: "🔗",
    title: "MEXO BENDO",
    rule: "MEXO BENDO: Making bonds is EXOthermic, Breaking bonds is ENDOthermic. ΔH = bonds broken − bonds made.",
    why: "Breaking a bond always takes energy in; making one always gives energy out. If more is given out making the new bonds than was taken in breaking the old ones, ΔH is negative — exothermic.",
    example: { q: "Broken 1000 kJ, made 1200 kJ", steps: ["ΔH = broken − made", "1000 − 1200", "= −200 kJ (exothermic)"] },
    make: () => {
      const broken = rint(10, 60) * 50;
      const raw = rint(10, 60) * 50;
      const made = raw === broken ? raw + 50 : raw;
      const dh = broken - made;
      if (Math.random() < 0.6) return { prompt: `🔗 Bonds broken ${broken} kJ, bonds made ${made} kJ. ΔH (kJ)?`, answer: dh, hint: `ΔH = ${broken} − ${made} (a minus sign is fine!)` };
      return choiceQ(
        `🔗 Breaking bonds takes in ${broken} kJ; making bonds gives out ${made} kJ. Overall?`,
        made > broken ? "🔥 Exothermic" : "❄️ Endothermic",
        ["🔥 Exothermic", "❄️ Endothermic"],
        "More given out (making) than taken in (breaking) → exothermic.",
      );
    },
  },
  {
    id: "functional-groups",
    tiers: ["masters"],
    emoji: "🏷️",
    title: "Name endings tell the family",
    rule: "-ane = alkane (single bonds) · -ene = alkene (C=C) · -ol = alcohol (–OH) · -oic acid = carboxylic acid (–COOH) · -oate = ester.",
    why: "Organic names have two parts: the start counts the carbons (meth, eth, prop, but) and the ending names the functional group — the reactive bit that decides how the molecule behaves.",
    example: { q: "Propanol", steps: ["Prop = 3 carbons", "-ol ending", "An ALCOHOL (–OH group)"] },
    make: () => {
      if (Math.random() < 0.5) {
        const [name, answer] = pick([
          ["Propanol", "Alcohol"], ["Ethanol", "Alcohol"], ["Butene", "Alkene"], ["Ethene", "Alkene"], ["Methane", "Alkane"],
          ["Propane", "Alkane"], ["Ethanoic acid", "Carboxylic acid"], ["Methanoic acid", "Carboxylic acid"], ["Ethyl ethanoate", "Ester"],
        ] as const);
        return choiceQ(`🏷️ ${name} — which family?`, answer, ORGANIC, "Look at the ending: -ane, -ene, -ol, -oic acid, -oate.");
      }
      const [group, answer] = pick([
        ["an –OH group", "Alcohol"], ["a C=C double bond", "Alkene"], ["a –COOH group", "Carboxylic acid"], ["only C–C single bonds (just C and H)", "Alkane"], ["a –COO– link between two chains", "Ester"],
      ] as const);
      return choiceQ(`🏷️ A molecule with ${group} — which family?`, answer, ORGANIC, "–OH alcohol, C=C alkene, –COOH acid, –COO– ester.");
    },
  },
];
