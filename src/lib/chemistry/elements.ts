export type Category =
  | "alkali"
  | "alkaline"
  | "transition"
  | "post"
  | "metalloid"
  | "nonmetal"
  | "halogen"
  | "noble"
  | "lanthanide"
  | "actinide"
  | "superheavy";

/**
 * All 118 elements.
 * [Z, symbol, name, period, group (0 = f-block row), category, typical bonding “hands”, fun fact]
 */
const DATA = [
  [1, "H", "Hydrogen", 1, 1, "nonmetal", 1, "The tiniest atom — loves sharing its one hand. Fuel of the Sun."],
  [2, "He", "Helium", 1, 18, "noble", 0, "Makes party balloons float and voices squeaky."],
  [3, "Li", "Lithium", 2, 1, "alkali", 1, "The lightest metal — powers your phone's battery."],
  [4, "Be", "Beryllium", 2, 2, "alkaline", 2, "Light and stiff — the James Webb telescope's mirrors are made of it."],
  [5, "B", "Boron", 2, 13, "metalloid", 3, "Makes oven-proof glass that doesn't crack when hot."],
  [6, "C", "Carbon", 2, 14, "nonmetal", 4, "Four hands, builds everything alive — and diamonds."],
  [7, "N", "Nitrogen", 2, 15, "nonmetal", 3, "Most of the air — needs three more hands."],
  [8, "O", "Oxygen", 2, 16, "nonmetal", 2, "Grabby! Missing two hands and rusts things."],
  [9, "F", "Fluorine", 2, 17, "halogen", 1, "The grabbiest element of all — and it protects your teeth."],
  [10, "Ne", "Neon", 2, 18, "noble", 0, "Glows red-orange in shop signs. Never reacts with anything."],
  [11, "Na", "Sodium", 3, 1, "alkali", 1, "Has one extra hand it desperately wants to give away."],
  [12, "Mg", "Magnesium", 3, 2, "alkaline", 2, "Burns with a dazzling white light."],
  [13, "Al", "Aluminium", 3, 13, "post", 3, "Light, shiny, and wears invisible armour."],
  [14, "Si", "Silicon", 3, 14, "metalloid", 4, "Sand and computer chips — carbon's rocky cousin."],
  [15, "P", "Phosphorus", 3, 15, "nonmetal", 3, "Glows in the dark; lives in your bones."],
  [16, "S", "Sulfur", 3, 16, "nonmetal", 2, "Yellow and smelly — rotten eggs!"],
  [17, "Cl", "Chlorine", 3, 17, "halogen", 1, "Missing just one hand — and wants it NOW."],
  [18, "Ar", "Argon", 3, 18, "noble", 0, "Fills light bulbs so the hot filament doesn't burn away."],
  [19, "K", "Potassium", 4, 1, "alkali", 1, "Bananas have it. In water? KABOOM."],
  [20, "Ca", "Calcium", 4, 2, "alkaline", 2, "Builds bones, teeth and seashells."],
  [21, "Sc", "Scandium", 4, 3, "transition", 3, "A pinch makes aluminium bike frames and baseball bats stronger."],
  [22, "Ti", "Titanium", 4, 4, "transition", 4, "Strong as steel, half the weight — used in hip replacements."],
  [23, "V", "Vanadium", 4, 5, "transition", 5, "Toughens the steel in spanners and tools."],
  [24, "Cr", "Chromium", 4, 6, "transition", 3, "The mirror-shiny chrome on taps and bikes."],
  [25, "Mn", "Manganese", 4, 7, "transition", 2, "Hides inside every alkaline battery."],
  [26, "Fe", "Iron", 4, 8, "transition", 2, "Strong, magnetic — and rusts when wet."],
  [27, "Co", "Cobalt", 4, 9, "transition", 2, "Paints pottery deep blue and powers phone batteries."],
  [28, "Ni", "Nickel", 4, 10, "transition", 2, "Found in coins and stainless steel."],
  [29, "Cu", "Copper", 4, 11, "transition", 2, "Carries electricity through your walls."],
  [30, "Zn", "Zinc", 4, 12, "transition", 2, "Stops nails rusting and protects skin in sunscreen."],
  [31, "Ga", "Gallium", 4, 13, "post", 3, "A metal that melts in your hand!"],
  [32, "Ge", "Germanium", 4, 14, "metalloid", 4, "Made the very first transistors."],
  [33, "As", "Arsenic", 4, 15, "metalloid", 3, "A famous poison — scientists handle it very carefully."],
  [34, "Se", "Selenium", 4, 16, "nonmetal", 2, "Your body needs a tiny bit — Brazil nuts are full of it."],
  [35, "Br", "Bromine", 4, 17, "halogen", 1, "One of only two elements that are liquid at room temperature."],
  [36, "Kr", "Krypton", 4, 18, "noble", 0, "Not Superman's kryptonite — it shines in powerful camera flashes."],
  [37, "Rb", "Rubidium", 5, 1, "alkali", 1, "Ticks inside the atomic clocks of GPS satellites."],
  [38, "Sr", "Strontium", 5, 2, "alkaline", 2, "Makes fireworks glow bright red."],
  [39, "Y", "Yttrium", 5, 3, "transition", 3, "Helps make the colours in LEDs and screens."],
  [40, "Zr", "Zirconium", 5, 4, "transition", 4, "Its oxide makes sparkly cubic zirconia ‘diamonds’."],
  [41, "Nb", "Niobium", 5, 5, "transition", 5, "Super-cold niobium magnets power MRI scanners."],
  [42, "Mo", "Molybdenum", 5, 6, "transition", 4, "Keeps steel strong even when it's red-hot."],
  [43, "Tc", "Technetium", 5, 7, "transition", 7, "The first human-made element — used in hospital scans."],
  [44, "Ru", "Ruthenium", 5, 8, "transition", 4, "Hardens the tips of fancy fountain pens."],
  [45, "Rh", "Rhodium", 5, 9, "transition", 3, "Cleans car exhaust inside catalytic converters."],
  [46, "Pd", "Palladium", 5, 10, "transition", 2, "Soaks up hydrogen gas like a sponge."],
  [47, "Ag", "Silver", 5, 11, "transition", 1, "The best electrical conductor of all — but it tarnishes black."],
  [48, "Cd", "Cadmium", 5, 12, "transition", 2, "Once made bright yellow paint — but it's toxic."],
  [49, "In", "Indium", 5, 13, "post", 3, "The invisible layer that makes touchscreens work."],
  [50, "Sn", "Tin", 5, 14, "post", 4, "Coats food cans so they don't rust."],
  [51, "Sb", "Antimony", 5, 15, "metalloid", 3, "Ancient Egyptians used it as eyeliner."],
  [52, "Te", "Tellurium", 5, 16, "metalloid", 2, "Found in some solar panels and rewritable discs."],
  [53, "I", "Iodine", 5, 17, "halogen", 1, "Added to salt to keep your thyroid healthy."],
  [54, "Xe", "Xenon", 5, 18, "noble", 0, "Bright car headlights — and ion engines on spacecraft."],
  [55, "Cs", "Caesium", 6, 1, "alkali", 1, "Defines the length of a second — and explodes in water."],
  [56, "Ba", "Barium", 6, 2, "alkaline", 2, "Makes your insides show up on X-rays, and fireworks green."],
  [57, "La", "Lanthanum", 6, 0, "lanthanide", 3, "Inside camera lenses and hybrid-car batteries."],
  [58, "Ce", "Cerium", 6, 0, "lanthanide", 4, "Makes the sparks in lighter flints."],
  [59, "Pr", "Praseodymium", 6, 0, "lanthanide", 3, "Tints glass-blowers' goggles to protect their eyes."],
  [60, "Nd", "Neodymium", 6, 0, "lanthanide", 3, "The world's strongest magnets — inside your earbuds."],
  [61, "Pm", "Promethium", 6, 0, "lanthanide", 3, "Rare and radioactive — once made watch dials glow."],
  [62, "Sm", "Samarium", 6, 0, "lanthanide", 3, "Makes heat-proof magnets for motors and guitar pickups."],
  [63, "Eu", "Europium", 6, 0, "lanthanide", 3, "Glows red on euro banknotes under UV light."],
  [64, "Gd", "Gadolinium", 6, 0, "lanthanide", 3, "Helps MRI scans see inside your body."],
  [65, "Tb", "Terbium", 6, 0, "lanthanide", 3, "Makes the green glow in screens and lamps."],
  [66, "Dy", "Dysprosium", 6, 0, "lanthanide", 3, "Keeps electric-car magnets strong when they get hot."],
  [67, "Ho", "Holmium", 6, 0, "lanthanide", 3, "The most magnetic atom — used in surgical lasers."],
  [68, "Er", "Erbium", 6, 0, "lanthanide", 3, "Boosts light signals racing through internet fibre cables."],
  [69, "Tm", "Thulium", 6, 0, "lanthanide", 3, "Powers small portable X-ray machines."],
  [70, "Yb", "Ytterbium", 6, 0, "lanthanide", 3, "Ticks in some of the most precise clocks ever built."],
  [71, "Lu", "Lutetium", 6, 0, "lanthanide", 3, "Used in PET scanners and cancer treatments."],
  [72, "Hf", "Hafnium", 6, 4, "transition", 4, "Tiny layers of it make computer chips faster."],
  [73, "Ta", "Tantalum", 6, 5, "transition", 5, "Tiny capacitors inside every phone."],
  [74, "W", "Tungsten", 6, 6, "transition", 6, "The highest melting point of any metal."],
  [75, "Re", "Rhenium", 6, 7, "transition", 7, "Survives the scorching heat inside jet engines."],
  [76, "Os", "Osmium", 6, 8, "transition", 4, "The densest element on Earth."],
  [77, "Ir", "Iridium", 6, 9, "transition", 4, "Arrived with the asteroid that ended the dinosaurs."],
  [78, "Pt", "Platinum", 6, 10, "transition", 2, "Jewellery — and the catalyst in car exhausts."],
  [79, "Au", "Gold", 6, 11, "transition", 3, "So unreactive it never rusts or tarnishes."],
  [80, "Hg", "Mercury", 6, 12, "transition", 2, "A liquid metal — old thermometers. Very toxic."],
  [81, "Tl", "Thallium", 6, 13, "post", 1, "A notorious poison — handled with great care."],
  [82, "Pb", "Lead", 6, 14, "post", 2, "Blocks X-rays — that's why dentists use lead aprons."],
  [83, "Bi", "Bismuth", 6, 15, "post", 3, "Grows rainbow staircase crystals and soothes upset tummies."],
  [84, "Po", "Polonium", 6, 16, "post", 2, "Intensely radioactive — discovered by Marie Curie."],
  [85, "At", "Astatine", 6, 17, "halogen", 1, "The rarest natural element — less than a gram on Earth at once."],
  [86, "Rn", "Radon", 6, 18, "noble", 0, "A radioactive gas that can seep into basements."],
  [87, "Fr", "Francium", 7, 1, "alkali", 1, "So radioactive no-one has ever seen a visible lump of it."],
  [88, "Ra", "Radium", 7, 2, "alkaline", 2, "Made old watch dials glow — discovered by the Curies."],
  [89, "Ac", "Actinium", 7, 0, "actinide", 3, "Glows blue in the dark from its own radiation."],
  [90, "Th", "Thorium", 7, 0, "actinide", 4, "Could fuel future nuclear reactors."],
  [91, "Pa", "Protactinium", 7, 0, "actinide", 5, "One of the rarest natural elements."],
  [92, "U", "Uranium", 7, 0, "actinide", 4, "Fuel for nuclear power stations."],
  [93, "Np", "Neptunium", 7, 0, "actinide", 4, "The first element heavier than uranium ever made."],
  [94, "Pu", "Plutonium", 7, 0, "actinide", 4, "Powers deep-space probes like Voyager."],
  [95, "Am", "Americium", 7, 0, "actinide", 3, "A tiny speck sits inside many smoke detectors."],
  [96, "Cm", "Curium", 7, 0, "actinide", 3, "Named after Marie & Pierre Curie; helps Mars rovers study rocks."],
  [97, "Bk", "Berkelium", 7, 0, "actinide", 3, "First made in Berkeley, California."],
  [98, "Cf", "Californium", 7, 0, "actinide", 3, "Its neutrons kick-start nuclear reactors and find oil."],
  [99, "Es", "Einsteinium", 7, 0, "actinide", 3, "Discovered in the debris of the first hydrogen-bomb test."],
  [100, "Fm", "Fermium", 7, 0, "actinide", 0, "Named after Enrico Fermi — only tiny traces have ever been made."],
  [101, "Md", "Mendelevium", 7, 0, "actinide", 0, "Honours Dmitri Mendeleev, who invented the periodic table."],
  [102, "No", "Nobelium", 7, 0, "actinide", 0, "Named after Alfred Nobel of the Nobel Prize."],
  [103, "Lr", "Lawrencium", 7, 0, "actinide", 0, "Named after Ernest Lawrence, inventor of the cyclotron."],
  [104, "Rf", "Rutherfordium", 7, 4, "superheavy", 0, "Honours Ernest Rutherford, who discovered the atom's nucleus."],
  [105, "Db", "Dubnium", 7, 5, "superheavy", 0, "Named after the Russian science city of Dubna."],
  [106, "Sg", "Seaborgium", 7, 6, "superheavy", 0, "Named while its discoverer, Glenn Seaborg, was still alive."],
  [107, "Bh", "Bohrium", 7, 7, "superheavy", 0, "Honours Niels Bohr and his model of the atom."],
  [108, "Hs", "Hassium", 7, 8, "superheavy", 0, "Named after the German state of Hesse."],
  [109, "Mt", "Meitnerium", 7, 9, "superheavy", 0, "Honours Lise Meitner, who explained nuclear fission."],
  [110, "Ds", "Darmstadtium", 7, 10, "superheavy", 0, "Named after the city of Darmstadt in Germany."],
  [111, "Rg", "Roentgenium", 7, 11, "superheavy", 0, "Honours Wilhelm Röntgen, who discovered X-rays."],
  [112, "Cn", "Copernicium", 7, 12, "superheavy", 0, "Honours Copernicus, who put the Sun at the centre."],
  [113, "Nh", "Nihonium", 7, 13, "superheavy", 0, "The first element discovered in Asia (Japan)."],
  [114, "Fl", "Flerovium", 7, 14, "superheavy", 0, "Named after the Flerov lab in Dubna, Russia."],
  [115, "Mc", "Moscovium", 7, 15, "superheavy", 0, "Named after the Moscow region."],
  [116, "Lv", "Livermorium", 7, 16, "superheavy", 0, "Named after the Lawrence Livermore lab in California."],
  [117, "Ts", "Tennessine", 7, 17, "superheavy", 0, "Named after the US state of Tennessee."],
  [118, "Og", "Oganesson", 7, 18, "superheavy", 0, "The heaviest element ever made — only a few atoms, ever."],
] as const;

type Row = (typeof DATA)[number];
export type ElementSymbol = Row[1];
export const ELEMENT_SYMBOLS = DATA.map((d) => d[1]) as unknown as readonly [ElementSymbol, ...ElementSymbol[]];

/**
 * giver   – metals with spare valence electrons (“extra hands”)
 * taker   – non-metals missing electrons (“empty hands”)
 * sharer  – atoms that prefer to share electron pairs
 * noble   – full hands already: they (almost) never react
 * mystery – lab-made superheavy atoms that vanish in seconds
 */
export type HandKind = "giver" | "taker" | "sharer" | "noble" | "mystery";

export interface ElementInfo {
  symbol: ElementSymbol;
  name: string;
  number: number;
  period: number;
  /** 1–18, or 0 for the lanthanide/actinide (f-block) rows. */
  group: number;
  category: Category;
  kind: HandKind;
  hands: number;
  color: string;
  personality: string;
  radioactive: boolean;
  /** Only atoms-at-a-time ever made: no everyday chemistry possible. */
  superheavy: boolean;
  /** Pauling electronegativity (non-metals & metalloids only). */
  en?: number;
}

export const CATEGORY_INFO: Record<Category, { label: string; color: string }> = {
  alkali: { label: "Alkali metals", color: "#fb923c" },
  alkaline: { label: "Alkaline earth metals", color: "#facc15" },
  transition: { label: "Transition metals", color: "#60a5fa" },
  post: { label: "Post-transition metals", color: "#34d399" },
  metalloid: { label: "Metalloids", color: "#2dd4bf" },
  nonmetal: { label: "Non-metals", color: "#f472b6" },
  halogen: { label: "Halogens", color: "#a3e635" },
  noble: { label: "Noble gases", color: "#c084fc" },
  lanthanide: { label: "Lanthanides", color: "#f87171" },
  actinide: { label: "Actinides", color: "#fb7185" },
  superheavy: { label: "Superheavy (lab-made)", color: "#cbd5e1" },
};

/** Recognisable atom colours for familiar elements; others use their category colour. */
const ATOM_COLOR: Partial<Record<ElementSymbol, string>> = {
  H: "#60a5fa", He: "#fde68a", C: "#374151", N: "#6366f1", O: "#ef4444", F: "#bef264", Ne: "#fb7185",
  Na: "#f59e0b", Mg: "#a3e635", Al: "#94a3b8", Si: "#a16207", P: "#f97316", S: "#facc15", Cl: "#22c55e",
  K: "#c084fc", Ca: "#e5e7eb", Ti: "#a8a29e", Fe: "#9ca3af", Cu: "#ea580c", Zn: "#a1a1aa", Br: "#b91c1c",
  Ag: "#cbd5e1", I: "#7c3aed", Pt: "#e2e8f0", Au: "#eab308", Hg: "#94a3b8", Pb: "#64748b", U: "#84cc16",
};

const ELECTRONEGATIVITY: Partial<Record<ElementSymbol, number>> = {
  H: 2.2, B: 2.04, C: 2.55, N: 3.04, O: 3.44, F: 3.98, Si: 1.9, P: 2.19, S: 2.58, Cl: 3.16,
  Ge: 2.01, As: 2.18, Se: 2.55, Br: 2.96, Sb: 2.05, Te: 2.1, I: 2.66, At: 2.2,
};

const SHARERS = new Set<string>(["H", "B", "C", "Si", "Ge"]);

function kindFor(symbol: string, category: Category): HandKind {
  if (category === "superheavy") return "mystery";
  if (category === "noble") return "noble";
  if (SHARERS.has(symbol)) return "sharer";
  if (category === "nonmetal" || category === "halogen" || category === "metalloid") return "taker";
  return "giver";
}

function build(row: Row): ElementInfo {
  const [number, symbol, name, period, group, category, hands, personality] = row;
  const superheavy = number >= 100;
  return {
    symbol,
    name,
    number,
    period,
    group,
    category,
    kind: superheavy ? "mystery" : kindFor(symbol, category),
    hands,
    color: ATOM_COLOR[symbol] ?? CATEGORY_INFO[category].color,
    personality,
    radioactive: number === 43 || number === 61 || number >= 84,
    superheavy,
    en: ELECTRONEGATIVITY[symbol],
  };
}

export const ELEMENTS = Object.fromEntries(DATA.map((row) => [row[1], build(row)])) as Record<ElementSymbol, ElementInfo>;
export const ELEMENT_LIST: readonly ElementInfo[] = DATA.map((row) => ELEMENTS[row[1]]);

/** Grid placement in a classic 18-column table with the f-block rows underneath. */
export function tablePosition(el: ElementInfo): { column: number; row: number } {
  if (el.category === "lanthanide") return { column: 3 + (el.number - 57), row: 9 };
  if (el.category === "actinide") return { column: 3 + (el.number - 89), row: 10 };
  return { column: el.group, row: el.period };
}

export const MIN_ELEMENTS = 2;
export const MAX_ELEMENTS = 5;

const ORDER = new Map<string, number>(ELEMENT_SYMBOLS.map((s, i) => [s, i]));

export function isElementSymbol(s: string): s is ElementSymbol {
  return ORDER.has(s);
}

/** Canonical, order-independent key for a set of elements. */
export function elementKey(symbols: readonly ElementSymbol[]): string {
  return [...new Set(symbols)].sort((a, b) => ORDER.get(a)! - ORDER.get(b)!).join("+");
}
