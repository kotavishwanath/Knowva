import { elementKey, type ElementSymbol } from "./elements";

export type HeatLevel = "room" | "warm" | "hot" | "blazing";
export const HEAT_LEVELS: readonly HeatLevel[] = ["room", "warm", "hot", "blazing"];
export const HEAT_LABEL: Record<HeatLevel, string> = {
  room: "Room temp (≈20 °C)",
  warm: "Warm (≈100 °C)",
  hot: "Hot (≈500 °C)",
  blazing: "Blazing (≈1500 °C)",
};

export const HIGH_PRESSURE_ATM = 150;

export interface Modifiers {
  /** 0–100 slider */
  heat: number;
  /** 1–300 atm */
  pressure: number;
  water: boolean;
  catalyst: boolean;
}

export const DEFAULT_MODIFIERS: Modifiers = { heat: 0, pressure: 1, water: false, catalyst: false };

export function heatLevel(heat: number): HeatLevel {
  if (heat >= 85) return "blazing";
  if (heat >= 60) return "hot";
  if (heat >= 25) return "warm";
  return "room";
}

export type BondType = "ionic" | "covalent" | "metallic" | "network" | "biomolecule";

export interface Requirements {
  heat?: HeatLevel;
  highPressure?: boolean;
  water?: boolean;
  catalyst?: boolean;
}

export interface Recipe {
  id: string;
  elements: readonly ElementSymbol[];
  formula: string;
  name: string;
  /** “Where is this in your house?” */
  where: string;
  emoji: string;
  bond: BondType;
  requires?: Requirements;
  /** Balanced equation (or a described process when `process` is true). */
  equation: string;
  process?: boolean;
  /** kJ per mol of product for the equation shown. */
  deltaH?: number;
  /** Triggers “What If?” Hazard Mode. */
  hazard?: string;
  caution?: string;
  fact: string;
}

const R = (r: Recipe) => r;

export const RECIPES: readonly Recipe[] = [
  // ── 2 elements ──
  R({ id: "nacl", elements: ["Na", "Cl"], formula: "NaCl", name: "Table salt", emoji: "🧂", bond: "ionic", where: "The salt shaker on your dinner table.", equation: "2Na + Cl₂ → 2NaCl", deltaH: -411, fact: "Sodium hands its spare electron to chlorine. Two dangerous elements become something you sprinkle on chips!" }),
  R({ id: "h2o", elements: ["H", "O"], formula: "H₂O", name: "Water", emoji: "💧", bond: "covalent", requires: { heat: "warm" }, where: "Every tap, cloud and cup of tea.", equation: "2H₂ + O₂ → 2H₂O", deltaH: -286, fact: "Oxygen shares a pair of electrons with each of two hydrogens. A spark is enough to start it." }),
  R({ id: "rust", elements: ["Fe", "O"], formula: "Fe₂O₃", name: "Rust", emoji: "🚲", bond: "ionic", requires: { water: true }, where: "The orange crust on old bikes and garden gates.", equation: "4Fe + 3O₂ → 2Fe₂O₃", deltaH: -824, fact: "Iron only rusts quickly when water is around to help the electrons move." }),
  R({ id: "sio2", elements: ["Si", "O"], formula: "SiO₂", name: "Sand / quartz", emoji: "🏖️", bond: "network", requires: { heat: "hot" }, where: "Beach sand — and the main ingredient of window glass.", equation: "Si + O₂ → SiO₂", deltaH: -911, fact: "Each silicon holds four oxygens in a giant 3-D network, which is why sand is so hard." }),
  R({ id: "co2", elements: ["C", "O"], formula: "CO₂", name: "Carbon dioxide", emoji: "🥤", bond: "covalent", requires: { heat: "warm" }, where: "The bubbles in fizzy drinks and every breath you breathe out.", equation: "C + O₂ → CO₂", deltaH: -394, fact: "Burning carbon (like charcoal) joins it to oxygen with double bonds." }),
  R({ id: "cao", elements: ["Ca", "O"], formula: "CaO", name: "Quicklime", emoji: "🧱", bond: "ionic", where: "Cement and the mortar between bricks.", equation: "2Ca + O₂ → 2CaO", deltaH: -635, fact: "Calcium gives two electrons; oxygen takes two. A perfect 1:1 match." }),
  R({ id: "cuo", elements: ["Cu", "O"], formula: "CuO", name: "Copper oxide", emoji: "🍳", bond: "ionic", requires: { heat: "hot" }, where: "The black coating on an overheated copper pan.", equation: "2Cu + O₂ → 2CuO", deltaH: -157, fact: "Copper is lazy at room temperature — heat gives it the push it needs." }),
  R({ id: "nh3", elements: ["N", "H"], formula: "NH₃", name: "Ammonia", emoji: "🌾", bond: "covalent", requires: { heat: "hot", highPressure: true, catalyst: true }, where: "Glass-cleaning sprays — and the fertiliser that grows half the world's food.", equation: "N₂ + 3H₂ ⇌ 2NH₃", deltaH: -46, fact: "The Haber process: ~450 °C, ~200 atm and an iron catalyst. Without it, billions would go hungry." }),
  R({ id: "mgo", elements: ["Mg", "O"], formula: "MgO", name: "Magnesium oxide", emoji: "🎇", bond: "ionic", requires: { heat: "hot" }, where: "The dazzling white light of sparklers and old camera flashes.", equation: "2Mg + O₂ → 2MgO", deltaH: -602, fact: "So much energy is released that it glows brighter than you can look at." }),
  R({ id: "fes", elements: ["Fe", "S"], formula: "FeS", name: "Iron sulfide", emoji: "🪨", bond: "ionic", requires: { heat: "hot" }, where: "A cousin of ‘fool's gold’ (pyrite, FeS₂).", equation: "Fe + S → FeS", deltaH: -100, fact: "A classic school experiment: the magnetic iron disappears into a non-magnetic compound." }),
  R({ id: "hcl", elements: ["H", "Cl"], formula: "HCl", name: "Hydrochloric acid", emoji: "🫃", bond: "covalent", where: "Your stomach makes it to digest dinner!", equation: "H₂ + Cl₂ → 2HCl", deltaH: -92, caution: "Concentrated acid burns skin — your stomach lining protects you from it.", fact: "Hydrogen and chlorine share one pair of electrons." }),
  R({ id: "kcl", elements: ["K", "Cl"], formula: "KCl", name: "Potassium chloride", emoji: "🧂", bond: "ionic", where: "‘Lite’ low-sodium salt.", equation: "2K + Cl₂ → 2KCl", deltaH: -437, fact: "Potassium behaves just like sodium — one spare hand." }),
  R({ id: "ch4", elements: ["C", "H"], formula: "CH₄", name: "Methane", emoji: "🔥", bond: "covalent", requires: { heat: "hot", catalyst: true }, where: "The blue flame on a gas hob.", equation: "C + 2H₂ → CH₄", deltaH: -75, fact: "Carbon's four hands each grab a hydrogen — a perfect tetrahedron." }),
  R({ id: "so2", elements: ["S", "O"], formula: "SO₂", name: "Sulfur dioxide", emoji: "🍑", bond: "covalent", requires: { heat: "warm" }, where: "The preservative in dried apricots; the smell of a struck match.", equation: "S + O₂ → SO₂", deltaH: -297, fact: "Burning sulfur makes it — also the cause of acid rain from old power stations." }),
  R({ id: "no2", elements: ["N", "O"], formula: "NO₂", name: "Nitrogen dioxide", emoji: "🌆", bond: "covalent", requires: { heat: "blazing" }, where: "The brown haze of city smog from hot car engines.", equation: "N₂ + 2O₂ → 2NO₂", deltaH: 33, fact: "Endothermic! It only forms in the extreme heat inside engines and lightning." }),
  R({ id: "steel", elements: ["Fe", "C"], formula: "Fe + C", name: "Steel (alloy)", emoji: "🍴", bond: "metallic", requires: { heat: "blazing" }, where: "Cutlery, cars, bridges and skyscrapers.", equation: "Fe(l) + ≈0.2–2% C → steel", process: true, fact: "Tiny carbon atoms jam between iron atoms so layers can't slide — much stronger than pure iron." }),
  R({ id: "al2o3", elements: ["Al", "O"], formula: "Al₂O₃", name: "Aluminium oxide", emoji: "💎", bond: "ionic", where: "Invisible armour on foil and saucepans — and rubies & sapphires!", equation: "4Al + 3O₂ → 2Al₂O₃", deltaH: -1676, fact: "Aluminium gives 3 hands, oxygen takes 2, so you need 2 Al for every 3 O." }),
  R({ id: "cacl2", elements: ["Ca", "Cl"], formula: "CaCl₂", name: "Calcium chloride", emoji: "❄️", bond: "ionic", where: "Road salt that melts ice in winter.", equation: "Ca + Cl₂ → CaCl₂", deltaH: -796, fact: "Calcium's two spare hands need two chlorines to catch them." }),
  R({ id: "h2s", elements: ["H", "S"], formula: "H₂S", name: "Hydrogen sulfide", emoji: "🥚", bond: "covalent", requires: { heat: "warm" }, where: "The rotten-egg smell!", equation: "H₂ + S → H₂S", deltaH: -21, caution: "Toxic in large amounts — your nose is a great early-warning detector.", fact: "Same shape as water, but sulfur instead of oxygen." }),

  // ── 3 elements ──
  R({ id: "caco3", elements: ["Ca", "C", "O"], formula: "CaCO₃", name: "Calcium carbonate", emoji: "🥚", bond: "ionic", where: "Chalk, eggshells, seashells and the limescale in your kettle.", equation: "CaO + CO₂ → CaCO₃", deltaH: -178, fact: "Sea creatures build shells from it, pulling CO₂ out of the ocean." }),
  R({ id: "naoh", elements: ["Na", "O", "H"], formula: "NaOH", name: "Sodium hydroxide (lye)", emoji: "🧼", bond: "ionic", requires: { water: true }, where: "Used to make soap and unblock drains.", equation: "2Na + 2H₂O → 2NaOH + H₂", deltaH: -140, hazard: "Sodium metal fizzes, melts and can burst into flame on water, releasing explosive hydrogen.", caution: "Lye is very caustic — gloves and goggles only.", fact: "The hydrogen gas released is what makes the dramatic pop." }),
  R({ id: "koh", elements: ["K", "O", "H"], formula: "KOH", name: "Potassium hydroxide", emoji: "🔋", bond: "ionic", requires: { water: true }, where: "Alkaline batteries and soft liquid soaps.", equation: "2K + 2H₂O → 2KOH + H₂", deltaH: -139, hazard: "Potassium is even more violent than sodium: it skates across water and ignites the hydrogen with a lilac flame.", fact: "Further down group 1 = the spare electron is held more loosely = more violent." }),
  R({ id: "glucose", elements: ["C", "H", "O"], formula: "C₆H₁₂O₆", name: "Glucose (sugar)", emoji: "🍬", bond: "covalent", requires: { water: true, catalyst: true }, where: "Fruit, honey — and the energy in every leaf.", equation: "6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂", deltaH: 2803, fact: "Photosynthesis! Plants use chlorophyll (a natural catalyst) and sunlight to soak up energy." }),
  R({ id: "h2so4", elements: ["H", "S", "O"], formula: "H₂SO₄", name: "Sulfuric acid", emoji: "🚗", bond: "covalent", requires: { heat: "hot", catalyst: true }, where: "Car batteries — the world's most-made industrial chemical.", equation: "H₂ + S + 2O₂ → H₂SO₄", deltaH: -814, caution: "Highly corrosive. Always add acid to water, never water to acid.", fact: "Made by the Contact process with a vanadium oxide catalyst." }),
  R({ id: "na2co3", elements: ["Na", "C", "O"], formula: "Na₂CO₃", name: "Washing soda", emoji: "🧺", bond: "ionic", requires: { heat: "warm" }, where: "Laundry boosters and glass-making.", equation: "4Na + 2C + 3O₂ → 2Na₂CO₃", deltaH: -1131, fact: "It softens hard water by grabbing calcium ions." }),
  R({ id: "cuso4", elements: ["Cu", "S", "O"], formula: "CuSO₄", name: "Copper sulfate", emoji: "💙", bond: "ionic", requires: { heat: "warm" }, where: "Bright blue crystals that keep pools algae-free.", equation: "Cu + S + 2O₂ → CuSO₄", deltaH: -771, fact: "It's white when dry and turns blue when water joins the crystal." }),
  R({ id: "nh4no3", elements: ["N", "H", "O"], formula: "NH₄NO₃", name: "Ammonium nitrate", emoji: "🧊", bond: "ionic", requires: { highPressure: true, catalyst: true }, where: "Garden fertiliser and instant cold packs.", equation: "2N₂ + 4H₂ + 3O₂ → 2NH₄NO₃", deltaH: -366, caution: "Stored in bulk it can be explosive — handled by professionals.", fact: "Dissolving it in water is endothermic, so the pack gets icy cold." }),
  R({ id: "mgso4", elements: ["Mg", "S", "O"], formula: "MgSO₄", name: "Epsom salt", emoji: "🛁", bond: "ionic", requires: { heat: "warm" }, where: "Bath salts for sore muscles.", equation: "Mg + S + 2O₂ → MgSO₄", deltaH: -1285, fact: "Named after a spring in Epsom, England." }),
  R({ id: "caso4", elements: ["Ca", "S", "O"], formula: "CaSO₄", name: "Gypsum", emoji: "🏠", bond: "ionic", requires: { heat: "warm" }, where: "Plasterboard walls and plaster casts.", equation: "Ca + S + 2O₂ → CaSO₄", deltaH: -1434, fact: "Heat it and it becomes Plaster of Paris." }),
  R({ id: "kno3", elements: ["K", "N", "O"], formula: "KNO₃", name: "Saltpetre", emoji: "🎆", bond: "ionic", requires: { heat: "warm" }, where: "Fireworks — and toothpaste for sensitive teeth.", equation: "2K + N₂ + 3O₂ → 2KNO₃", deltaH: -495, fact: "It carries its own oxygen, which is why fireworks burn even in the rain." }),
  R({ id: "naclo", elements: ["Na", "Cl", "O"], formula: "NaClO", name: "Bleach", emoji: "🧴", bond: "ionic", requires: { water: true }, where: "Household bleach under the sink.", equation: "2Na + Cl₂ + O₂ → 2NaClO", caution: "Never mix bleach with other cleaners — it can release toxic chlorine gas.", fact: "It destroys germs by ripping electrons from their molecules." }),
  R({ id: "ca3po42", elements: ["Ca", "P", "O"], formula: "Ca₃(PO₄)₂", name: "Calcium phosphate", emoji: "🦴", bond: "ionic", where: "Your bones — and in some toothpastes.", equation: "6Ca + P₄ + 8O₂ → 2Ca₃(PO₄)₂", deltaH: -4120, fact: "About 70% of your bone mass is calcium phosphate minerals." }),
  R({ id: "nh4cl", elements: ["N", "H", "Cl"], formula: "NH₄Cl", name: "Ammonium chloride", emoji: "🍬", bond: "ionic", requires: { catalyst: true }, where: "Salty liquorice (salmiak) and old dry-cell batteries.", equation: "N₂ + 4H₂ + Cl₂ → 2NH₄Cl", deltaH: -314, fact: "Ammonia + hydrogen chloride gases meet to make a white smoke of tiny crystals." }),

  // ── 4 elements ──
  R({ id: "nahco3", elements: ["Na", "H", "C", "O"], formula: "NaHCO₃", name: "Baking soda", emoji: "🧁", bond: "ionic", where: "The baking soda tub in your cupboard — it makes cakes rise.", equation: "2Na + H₂ + 2C + 3O₂ → 2NaHCO₃", deltaH: -951, fact: "Mix with acid (lemon, vinegar) and it releases CO₂ bubbles — Kitchen Alchemy!" }),
  R({ id: "glass", elements: ["Na", "Ca", "Si", "O"], formula: "Na₂O·CaO·6SiO₂", name: "Soda-lime glass", emoji: "🪟", bond: "network", requires: { heat: "blazing" }, where: "Windows, jars and drinking glasses.", equation: "Na₂CO₃ + CaCO₃ + 6SiO₂ → glass + 2CO₂ (≈1500 °C)", process: true, fact: "Sand melts into a liquid that freezes without forming crystals — so light passes straight through." }),
  R({ id: "theobromine", elements: ["C", "H", "N", "O"], formula: "C₇H₈N₄O₂", name: "Theobromine", emoji: "🍫", bond: "biomolecule", requires: { catalyst: true }, where: "The ‘happy molecule’ in chocolate (and why chocolate is poisonous to dogs).", equation: "Built by enzymes inside cocoa beans", process: true, fact: "A close cousin of caffeine — living cells use enzymes as catalysts." }),
  R({ id: "hydroxyapatite", elements: ["Ca", "P", "O", "H"], formula: "Ca₅(PO₄)₃(OH)", name: "Hydroxyapatite", emoji: "🦷", bond: "ionic", requires: { water: true }, where: "Tooth enamel — the hardest stuff in your body.", equation: "Grown by cells from Ca²⁺, PO₄³⁻ and OH⁻ in water", process: true, fact: "Fluoride in toothpaste swaps in for OH⁻ and makes enamel even tougher." }),
  R({ id: "malachite", elements: ["Cu", "C", "O", "H"], formula: "Cu₂CO₃(OH)₂", name: "Copper patina", emoji: "🗽", bond: "ionic", requires: { water: true }, where: "The green coat on the Statue of Liberty and old copper roofs.", equation: "2Cu + H₂O + CO₂ + O₂ → Cu₂CO₃(OH)₂", fact: "The Statue of Liberty was shiny brown when it was built in 1886!" }),

  // ── 5 elements ──
  R({ id: "cysteine", elements: ["C", "H", "N", "O", "S"], formula: "C₃H₇NO₂S", name: "Cysteine (keratin)", emoji: "💇", bond: "biomolecule", requires: { catalyst: true }, where: "Keratin in your hair, nails — and a cat's whiskers.", equation: "Assembled by enzymes from amino-acid building blocks", process: true, fact: "Sulfur–sulfur bridges between cysteines are what make curly hair curly." }),
  R({ id: "dna", elements: ["C", "H", "N", "O", "P"], formula: "DNA", name: "DNA", emoji: "🧬", bond: "biomolecule", requires: { water: true, catalyst: true }, where: "The instruction book inside every one of your cells.", equation: "Polymerised by DNA polymerase from nucleotides", process: true, fact: "Phosphorus forms the backbone; C, H, N, O make the ‘letters’ A, T, C, G." }),
  R({ id: "alum", elements: ["K", "Al", "S", "O", "H"], formula: "KAl(SO₄)₂·12H₂O", name: "Potassium alum", emoji: "🥒", bond: "ionic", requires: { water: true }, where: "Pickle crunch, water purification and styptic pencils.", equation: "K₂SO₄ + Al₂(SO₄)₃ + 24H₂O → 2KAl(SO₄)₂·12H₂O", fact: "Grows beautiful octahedral crystals from solution." }),
  R({ id: "sls", elements: ["Na", "C", "H", "O", "S"], formula: "C₁₂H₂₅NaO₄S", name: "Sodium lauryl sulfate", emoji: "🫧", bond: "biomolecule", requires: { catalyst: true }, where: "The foam in shampoo and toothpaste.", equation: "Lauryl alcohol + SO₃, then neutralised with NaOH", process: true, fact: "One end loves water, the other loves grease — so it lifts dirt away." }),

  // ── Across the rest of the periodic table ──
  R({ id: "naf", elements: ["Na", "F"], formula: "NaF", name: "Sodium fluoride", emoji: "🦷", bond: "ionic", where: "The fluoride in toothpaste that protects your teeth.", equation: "2Na + F₂ → 2NaF", deltaH: -576, fact: "Fluorine is the grabbiest element of all — it snatches sodium's spare electron instantly." }),
  R({ id: "caf2", elements: ["Ca", "F"], formula: "CaF₂", name: "Fluorite", emoji: "🔮", bond: "ionic", where: "Fluorite crystals that glow under UV light — they gave ‘fluorescence’ its name.", equation: "Ca + F₂ → CaF₂", deltaH: -1228, fact: "Calcium's two spare hands are caught by two fluorines." }),
  R({ id: "ki", elements: ["K", "I"], formula: "KI", name: "Potassium iodide", emoji: "🧂", bond: "ionic", where: "Iodised table salt that keeps your thyroid healthy.", equation: "2K + I₂ → 2KI", deltaH: -328, fact: "A pinch of iodide in salt prevented goitre for millions of people." }),
  R({ id: "ag2s", elements: ["Ag", "S"], formula: "Ag₂S", name: "Silver tarnish", emoji: "🥄", bond: "ionic", where: "The black film on old silver spoons and jewellery.", equation: "2Ag + S → Ag₂S", deltaH: -33, fact: "Tiny traces of sulfur gas from eggs, onions and wool slowly turn silver black." }),
  R({ id: "agcl", elements: ["Ag", "Cl"], formula: "AgCl", name: "Silver chloride", emoji: "📷", bond: "ionic", where: "Light-sensitive crystals in old photographic film.", equation: "2Ag + Cl₂ → 2AgCl", deltaH: -127, fact: "Light knocks electrons loose and dark silver specks appear — that's how film photos were made." }),
  R({ id: "zno", elements: ["Zn", "O"], formula: "ZnO", name: "Zinc oxide", emoji: "😎", bond: "ionic", requires: { heat: "warm" }, where: "The white stuff in mineral sunscreen and nappy cream.", equation: "2Zn + O₂ → 2ZnO", deltaH: -350, fact: "It bounces and absorbs UV rays before they reach your skin." }),
  R({ id: "tio2", elements: ["Ti", "O"], formula: "TiO₂", name: "Titanium dioxide", emoji: "🎨", bond: "ionic", requires: { heat: "hot" }, where: "The bright white in paint, toothpaste and sunscreen.", equation: "Ti + O₂ → TiO₂", deltaH: -945, fact: "It scatters almost all visible light, making it the whitest pigment there is." }),
  R({ id: "tin_nitride", elements: ["Ti", "N"], formula: "TiN", name: "Titanium nitride", emoji: "🔩", bond: "network", requires: { heat: "blazing" }, where: "The gold-coloured coating on drill bits and scissors.", equation: "2Ti + N₂ → 2TiN", deltaH: -338, fact: "Hand-matching would guess Ti₃N₄ — but titanium is flexible and settles on 3 hands here. Real chemistry surprises!" }),
  R({ id: "mno2", elements: ["Mn", "O"], formula: "MnO₂", name: "Manganese dioxide", emoji: "🪫", bond: "ionic", requires: { heat: "hot" }, where: "The black powder inside alkaline batteries.", equation: "Mn + O₂ → MnO₂", deltaH: -520, fact: "Manganese can use 2, 3, 4 or even 7 hands — here it uses 4." }),
  R({ id: "wc", elements: ["W", "C"], formula: "WC", name: "Tungsten carbide", emoji: "🛠️", bond: "network", requires: { heat: "blazing" }, where: "Super-hard tips of drill bits — and the ball in ballpoint pens.", equation: "W + C → WC", deltaH: -40, fact: "Almost as hard as diamond, so it's used to cut steel." }),
  R({ id: "sic", elements: ["Si", "C"], formula: "SiC", name: "Silicon carbide", emoji: "🪚", bond: "network", requires: { heat: "blazing" }, where: "Sandpaper grit and the power chips in electric cars.", equation: "Si + C → SiC", deltaH: -73, fact: "Both atoms have four hands, so they lock into a diamond-like grid." }),
  R({ id: "hgs", elements: ["Hg", "S"], formula: "HgS", name: "Cinnabar (vermilion)", emoji: "🟥", bond: "ionic", where: "The ancient red pigment in old paintings and lacquerware.", equation: "Hg + S → HgS", deltaH: -58, caution: "Mercury compounds are toxic — museum pieces only!", fact: "Sprinkling sulfur on spilled mercury was once how labs cleaned it up." }),
  R({ id: "xef2", elements: ["Xe", "F"], formula: "XeF₂", name: "Xenon difluoride", emoji: "🤯", bond: "covalent", requires: { heat: "warm" }, where: "Used to etch computer chips — proof that ‘noble’ gases can react!", equation: "Xe + F₂ → XeF₂", caution: "Fluorine gas is ferociously reactive.", fact: "Until 1962 everyone thought noble gases never reacted. Fluorine proved them wrong." }),
  R({ id: "uo2", elements: ["U", "O"], formula: "UO₂", name: "Uranium dioxide", emoji: "⚛️", bond: "ionic", requires: { heat: "hot" }, where: "Fuel pellets inside nuclear power stations.", equation: "U + O₂ → UO₂", deltaH: -1085, hazard: "☢️ Radioactive! Uranium fuel is handled only by trained workers behind thick shielding.", fact: "One fingertip-sized fuel pellet holds about as much energy as a tonne of coal." }),
  R({ id: "amo2", elements: ["Am", "O"], formula: "AmO₂", name: "Americium dioxide", emoji: "🚨", bond: "ionic", where: "A tiny sealed speck inside many smoke detectors.", equation: "Am + O₂ → AmO₂", hazard: "☢️ Radioactive! A smoke detector holds only a tiny sealed speck — never open one.", fact: "Its radiation lets a tiny current flow through the air; smoke blocks it and the alarm sounds." }),
  R({ id: "brass", elements: ["Cu", "Zn"], formula: "Cu + Zn", name: "Brass (alloy)", emoji: "🎺", bond: "metallic", requires: { heat: "blazing" }, where: "Door handles, keys and trumpets.", equation: "Cu(l) + ≈30% Zn → brass", process: true, fact: "Two metals can't swap hands — but melted together they make a stronger, golden alloy." }),
  R({ id: "bronze", elements: ["Cu", "Sn"], formula: "Cu + Sn", name: "Bronze (alloy)", emoji: "🥉", bond: "metallic", requires: { heat: "blazing" }, where: "Medals, bells and statues — it gave the Bronze Age its name.", equation: "Cu(l) + ≈12% Sn → bronze", process: true, fact: "Bronze tools changed human history about 5,000 years ago." }),
  R({ id: "stainless", elements: ["Fe", "Cr", "Ni", "C"], formula: "Fe-Cr-Ni", name: "Stainless steel", emoji: "🚰", bond: "metallic", requires: { heat: "blazing" }, where: "Kitchen sinks, cutlery and saucepans.", equation: "Fe(l) + ≈18% Cr + ≈8% Ni + trace C → stainless steel", process: true, fact: "Chromium forms an invisible oxide skin that heals itself when scratched — so it never rusts." }),
  R({ id: "ti64", elements: ["Ti", "Al", "V"], formula: "Ti-6Al-4V", name: "Titanium alloy", emoji: "🦿", bond: "metallic", requires: { heat: "blazing" }, where: "Hip replacements, bike frames and aircraft.", equation: "Ti(l) + 6% Al + 4% V → Ti-6Al-4V", process: true, fact: "Your body doesn't reject it, which is why it's used for implants." }),
  R({ id: "licoo2", elements: ["Li", "Co", "O"], formula: "LiCoO₂", name: "Lithium cobalt oxide", emoji: "📱", bond: "ionic", requires: { heat: "hot" }, where: "The positive electrode in your phone's battery.", equation: "2Li + 2Co + 2O₂ → 2LiCoO₂", fact: "Lithium ions shuttle in and out of its layers every time you charge." }),
  R({ id: "lifepo4", elements: ["Li", "Fe", "P", "O"], formula: "LiFePO₄", name: "Lithium iron phosphate", emoji: "🛵", bond: "ionic", requires: { heat: "hot" }, where: "Batteries in many electric cars, buses and e-bikes.", equation: "Li + Fe + P + 2O₂ → LiFePO₄", fact: "No cobalt needed — cheaper, safer and longer-lasting." }),
  R({ id: "ito", elements: ["In", "Sn", "O"], formula: "In₂O₃:Sn", name: "Indium tin oxide", emoji: "📲", bond: "network", requires: { heat: "hot" }, where: "The invisible conductive layer that makes touchscreens work.", equation: "In₂O₃ + ≈10% SnO₂, sintered", process: true, fact: "It's one of very few materials that is both see-through and conducts electricity." }),
  R({ id: "ndfeb", elements: ["Nd", "Fe", "B"], formula: "Nd₂Fe₁₄B", name: "Neodymium magnet", emoji: "🧲", bond: "metallic", requires: { heat: "blazing" }, where: "Earbuds, electric motors and super-strong fridge magnets.", equation: "2Nd + 14Fe + B → Nd₂Fe₁₄B", fact: "The strongest permanent magnets ever made — a small one can lift over 1,000× its weight." }),
  R({ id: "coal2o4", elements: ["Co", "Al", "O"], formula: "CoAl₂O₄", name: "Cobalt blue", emoji: "🏺", bond: "ionic", requires: { heat: "blazing" }, where: "The deep blue on willow-pattern plates and in artists' paint.", equation: "2Co + 4Al + 4O₂ → 2CoAl₂O₄", fact: "It survives kiln temperatures, so the blue stays bright on fired pottery." }),
  R({ id: "baso4", elements: ["Ba", "S", "O"], formula: "BaSO₄", name: "Barium sulfate", emoji: "🩻", bond: "ionic", requires: { heat: "warm" }, where: "The ‘barium meal’ that makes your gut show up on X-rays.", equation: "Ba + S + 2O₂ → BaSO₄", deltaH: -1473, fact: "Heavy barium atoms block X-rays, but it's so insoluble it passes through you safely." }),
  R({ id: "srno3", elements: ["Sr", "N", "O"], formula: "Sr(NO₃)₂", name: "Strontium nitrate", emoji: "🧨", bond: "ionic", requires: { heat: "warm" }, where: "The brilliant red in fireworks and road flares.", equation: "Sr + N₂ + 3O₂ → Sr(NO₃)₂", deltaH: -978, caution: "Fireworks chemicals are for trained experts only.", fact: "Heated strontium atoms give out red light — every element has its own flame colour." }),
  R({ id: "talc", elements: ["Mg", "Si", "O", "H"], formula: "Mg₃Si₄O₁₀(OH)₂", name: "Talc", emoji: "👶", bond: "network", requires: { water: true }, where: "Talcum powder — the softest mineral on Earth.", equation: "Forms when magnesium-rich rocks react with hot water underground", process: true, fact: "Its sheets of atoms slide over each other, so it feels slippery." }),
  R({ id: "kaolin", elements: ["Al", "Si", "O", "H"], formula: "Al₂Si₂O₅(OH)₄", name: "Kaolin clay", emoji: "🍵", bond: "network", requires: { water: true }, where: "Porcelain cups, glossy paper and modelling clay.", equation: "Forms as granite weathers in rain over thousands of years", process: true, fact: "Fired in a kiln, the clay's water leaves and it turns rock-hard." }),
];

const BY_KEY = new Map<string, Recipe>();
for (const r of RECIPES) BY_KEY.set(elementKey(r.elements), r);

export function findRecipe(key: string): Recipe | undefined {
  return BY_KEY.get(key);
}

export function getRecipeById(id: string): Recipe | undefined {
  return RECIPES.find((r) => r.id === id);
}
