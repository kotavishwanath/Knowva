import type { SnapBreakdown } from "@/db/schema";
import type { AgeTier } from "./tiers";

type Level = "young" | "older";

export function snapLevel(tier: AgeTier): Level {
  return tier === "sprouts" || tier === "explorers" ? "young" : "older";
}

export const SNAP_PRESETS: Record<string, Record<Level, SnapBreakdown>> = {
  toaster: {
    young: {
      object: "Toaster",
      emoji: "🍞",
      maths: "Turn the dial from 1 to 5 — bigger numbers mean more minutes of toasting.",
      physics: "Electricity rushes through thin wires that glow orange-hot, like tiny suns.",
      chemistry: "Heat turns the bread brown and crunchy — a brand-new tasty substance! You can't un-toast toast.",
      tryThis: "Ask a grown-up to show you the glowing wires (from a safe distance!). What colour are they?",
    },
    older: {
      object: "Toaster",
      emoji: "🍞",
      maths: "Power = V × I: a 230 V, 4 A toaster uses ≈ 920 W. Two minutes uses about 0.03 kWh.",
      physics: "Nichrome wire has high resistance, so current converts electrical energy into heat (P = I²R) and infrared radiation.",
      chemistry: "The Maillard reaction: sugars and amino acids react above ~140 °C to form hundreds of new brown, flavourful molecules.",
      tryThis: "Estimate the cost of toast for a year at your local electricity price.",
    },
  },
  leaf: {
    young: {
      object: "Leaf",
      emoji: "🍃",
      maths: "Count the veins on each side. Are both halves the same? That's symmetry!",
      physics: "Leaves turn to face the sunlight to catch as much as they can.",
      chemistry: "The green stuff (chlorophyll) helps the leaf turn sunlight, water and air into sugar food.",
      tryThis: "Put a leaf in the sun and one in a dark cupboard for a week. What changes?",
    },
    older: {
      object: "Leaf",
      emoji: "🍃",
      maths: "Many leaves grow in Fibonacci spirals (137.5° apart) to minimise shading.",
      physics: "Light energy is absorbed mostly in red and blue wavelengths; green is reflected — that's why leaves look green.",
      chemistry: "Photosynthesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂ (endothermic, ΔH ≈ +2803 kJ/mol).",
      tryThis: "Use red-cabbage-style chromatography with leaf juice to separate the pigments.",
    },
  },
  "bicycle-gear": {
    young: {
      object: "Bicycle gears",
      emoji: "🚲",
      maths: "Count the teeth on the big and small wheels. How many small turns make one big turn?",
      physics: "Small gear at the front = easy pedalling uphill. Big gear = super fast on the flat!",
      chemistry: "Oil on the chain stops the metal rubbing and stops rust from forming.",
      tryThis: "Flip a bike over (with a grown-up) and count how many times the back wheel turns for one pedal turn.",
    },
    older: {
      object: "Bicycle gears",
      emoji: "🚲",
      maths: "Gear ratio = front teeth ÷ rear teeth. 48 ÷ 16 = 3 → the wheel turns 3 times per pedal stroke.",
      physics: "Torque = force × radius. A low gear multiplies torque for hills at the cost of speed — the same power, traded differently.",
      chemistry: "Steel chains rust (4Fe + 3O₂ → 2Fe₂O₃) when water is present; lubricant keeps water and oxygen out.",
      tryThis: "Calculate your speed in km/h for a cadence of 80 rpm in your highest gear (wheel circumference ≈ 2.1 m).",
    },
  },
  "frosty-window": {
    young: {
      object: "Ice on a window",
      emoji: "❄️",
      maths: "Look for six-sided patterns — every snowflake has 6 arms!",
      physics: "The cold glass makes the wet air touching it freeze into ice feathers.",
      chemistry: "It's still water — just frozen. Warm it with your breath and watch it melt back.",
      tryThis: "Breathe on a cold window and draw in the fog. Why does it disappear?",
    },
    older: {
      object: "Ice on a window",
      emoji: "❄️",
      maths: "Ice crystals have hexagonal symmetry (6-fold rotational, 6 lines of reflection).",
      physics: "Deposition: water vapour turns straight to ice when the glass is below the dew/frost point, releasing latent heat.",
      chemistry: "Hydrogen bonds lock H₂O into an open hexagonal lattice — why ice is less dense than water and floats.",
      tryThis: "Compare frost patterns on single vs double glazing. What does that say about heat conduction?",
    },
  },
  kettle: {
    young: {
      object: "Kettle",
      emoji: "🫖",
      maths: "Fill it with 1 cup or 4 cups — which boils first? Time them!",
      physics: "The steam pushes up and out — that's the whistle!",
      chemistry: "The white crust inside is chalk from the tap water left behind when water boils away.",
      tryThis: "Watch the steam: where does it disappear to?",
    },
    older: {
      object: "Kettle",
      emoji: "🫖",
      maths: "Energy = mcΔT: 1 kg water from 20→100 °C needs 1 × 4200 × 80 = 336 kJ. At 3 kW that's ≈ 112 s.",
      physics: "Convection currents carry hot water up; the bimetallic strip/thermostat switches off at boiling.",
      chemistry: "Limescale: Ca(HCO₃)₂ → CaCO₃ + H₂O + CO₂ when hard water is heated. Vinegar (acid) dissolves it.",
      tryThis: "Measure your kettle's real efficiency: time it, read the wattage, compare with 336 kJ.",
    },
  },
  "fridge-magnet": {
    young: {
      object: "Fridge magnet",
      emoji: "🧲",
      maths: "How many sheets of paper can it hold before it slips? Count them!",
      physics: "Magnets pull on iron and steel — the fridge door is steel. It won't stick to wood!",
      chemistry: "Inside are tiny bits of iron-y stuff all lined up the same way.",
      tryThis: "Go on a magnet hunt: sort things into 'sticks' and 'doesn't stick'.",
    },
    older: {
      object: "Fridge magnet",
      emoji: "🧲",
      maths: "Magnetic force falls off rapidly with distance — roughly with the inverse cube for a dipole.",
      physics: "Flexible fridge magnets use alternating stripes of N/S poles (a Halbach-like array) so one side is much stronger.",
      chemistry: "Ferrite magnets are iron oxides combined with strontium or barium — ceramics, not metals.",
      tryThis: "Stack paper sheets and plot sheets-held vs number of magnets. Is it linear?",
    },
  },
};

export const SNAP_PRESET_IDS = Object.keys(SNAP_PRESETS);
