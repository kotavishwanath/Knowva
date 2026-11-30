import { choiceQ, pick, rint, shuffle, type Trick } from "./tricks";

const RAINBOW = ["Red", "Orange", "Yellow", "Green", "Blue", "Indigo", "Violet"] as const;
const RAINBOW_WORDS = ["Richard", "Of", "York", "Gave", "Battle", "In", "Vain"] as const;
const PLANETS = ["Mercury", "Venus", "Earth", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune"] as const;
const PLANET_WORDS = ["My", "Very", "Easy", "Method", "Just", "Speeds", "Up", "Naming"] as const;
const ORDINAL = ["1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th"] as const;
const EM = ["Radio", "Microwave", "Infrared", "Visible light", "Ultraviolet", "X-ray", "Gamma"] as const;
const EM_WORDS = ["Raging", "Martians", "Invaded", "Venus", "Using", "X-ray", "Guns"] as const;

const PUSH = "👉 Push";
const PULL = "👈 Pull";
const FLOAT = "⬆️ Floats";
const SINK = "⬇️ Sinks";
const STICKS = "🧲 Sticks";
const NO_STICK = "❌ Doesn't";
const LIGHTS = "💡 Lights up";
const OFF = "⚫ Stays off";

const SUVAT = {
  s: "v = u + at",
  v: "s = ut + ½at²",
  a: "s = ½(u + v)t",
  t: "v² = u² + 2as",
  u: "s = vt − ½at²",
} as const;
const SUVAT_EQS = Object.values(SUVAT);

const LOUD = "📢 Loud";
const QUIET = "🤫 Quiet";
const ROLLS = "🔄 Rolls";
const SLIDES = "➡️ Slides";
const SERIES = "🔗 Series";
const PARALLEL = "🔀 Parallel";
const STORES = ["Kinetic", "Gravitational", "Elastic", "Thermal", "Chemical", "Nuclear", "Magnetic", "Electrostatic"] as const;
const PERIODS = ["1 day", "1 month", "1 year"] as const;
const MAKES = "✨ Makes light";
const BOUNCES = "🪞 Just bounces it";
const TOGETHER = "🤝 Pull together";
const APART = "↔️ Push apart";
const SEASONS = ["🌸 Spring", "☀️ Summer", "🍂 Autumn", "❄️ Winter"] as const;
const GROWING = "📈 Growing";
const FULL = "🌕 Full";
const SHRINKING = "📉 Shrinking";
const STATES3 = ["Solids", "Liquids", "Gases"] as const;
const HIGH = "⬆️ High note";
const LOW = "⬇️ Low note";
const COND = "🤝 Conduction";
const CONV = "🌀 Convection";
const RAD = "☀️ Radiation";
const TOWARDS = "Towards the normal";
const AWAY = "Away from the normal";

export const PHYSICS_TRICKS: readonly Trick[] = [
  // ───────── Sprouts (2–5) ─────────
  {
    id: "push-pull",
    tiers: ["sprouts"],
    emoji: "👐",
    title: "Push or pull?",
    rule: "Push = it goes AWAY from you. Pull = it comes TO you.",
    why: "Every force is a push or a pull. Watch which way the thing moves compared with you.",
    example: { q: "🚪 Opening a door towards you", steps: ["Which way does the door move?", "It comes towards me!", "Coming to me = a PULL 👈"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🛒 Trolley forwards", "Making a shopping trolley go forwards", PUSH],
        ["🪁 Reel in a kite", "Bringing your kite back in with the string", PULL],
        ["⚽ Kick a ball", "Kicking a ball", PUSH],
        ["🔔 Ring a doorbell", "Pressing a doorbell", PUSH],
        ["🥕 Carrot from the ground", "Getting a carrot out of the ground", PULL],
        ["🧦 Sock off", "Taking off your sock", PULL],
        ["🛝 Friend on a swing", "Making your friend's swing go away from you", PUSH],
        ["🗄️ Open a drawer", "Opening a drawer", PULL],
      ] as const);
      return choiceQ(prompt, answer, [PUSH, PULL], answer === PUSH ? "Does it move away from you?" : "Does it come towards you?", `${say}. Is it a push, or a pull?`);
    },
  },
  {
    id: "float-sink",
    tiers: ["sprouts"],
    emoji: "🦆",
    title: "Float or sink?",
    rule: "Light and full of air? It floats. Small and heavy? It sinks.",
    why: "Water pushes up on everything. Light, airy things get pushed up to the top; heavy, solid things are too heavy for the push.",
    example: { q: "🦆 Rubber duck", steps: ["Is it light? Yes!", "Is it full of air? Yes!", "So it FLOATS ⬆️"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🦆 Rubber duck", "a rubber duck", FLOAT],
        ["🪨 Stone", "a stone", SINK],
        ["🔑 Key", "a metal key", SINK],
        ["🍃 Leaf", "a leaf", FLOAT],
        ["🪙 Coin", "a coin", SINK],
        ["🏐 Beach ball", "a beach ball", FLOAT],
        ["🥄 Metal spoon", "a metal spoon", SINK],
        ["🪵 Wood", "a piece of wood", FLOAT],
      ] as const);
      return choiceQ(prompt, answer, [FLOAT, SINK], answer === FLOAT ? "Is it light, or full of air?" : "Is it small and heavy?", `Does ${say} float or sink?`);
    },
  },
  {
    id: "magnets",
    tiers: ["sprouts", "explorers"],
    emoji: "🧲",
    title: "What do magnets grab?",
    rule: "Magnets grab iron and steel — not plastic, wood or cloth.",
    why: "Only a few metals are magnetic — mainly iron, steel, nickel and cobalt. Tricky one: aluminium foil is a metal but a magnet won't pick it up!",
    example: { q: "📎 Paper clip", steps: ["What's it made of?", "Steel — a magnetic metal", "It STICKS 🧲"] },
    make: () => {
      const [prompt, say, answer, hint] = pick([
        ["📎 Paper clip", "a paper clip", STICKS, "Paper clips are made of steel."],
        ["🔩 Steel screw", "a steel screw", STICKS, "Steel contains iron."],
        ["🧸 Teddy bear", "a teddy bear", NO_STICK, "Is it made of iron or steel?"],
        ["🍌 Banana", "a banana", NO_STICK, "Is it made of iron or steel?"],
        ["🥄 Steel spoon", "a steel spoon", STICKS, "Steel contains iron."],
        ["🧦 Sock", "a sock", NO_STICK, "Is cloth made of iron or steel?"],
        ["🥤 Plastic cup", "a plastic cup", NO_STICK, "Plastic isn't a metal at all."],
        ["🪵 Wooden block", "a wooden block", NO_STICK, "Is wood made of iron or steel?"],
        ["🌯 Kitchen foil", "kitchen foil", NO_STICK, "Tricky! Foil is aluminium — a metal, but not a magnetic one."],
      ] as const);
      return choiceQ(prompt, answer, [STICKS, NO_STICK], hint, `Will a magnet pick up ${say}?`);
    },
  },

  // ───────── Explorers (6–9) ─────────
  {
    id: "roygbiv",
    tiers: ["explorers"],
    emoji: "🌈",
    title: "Rainbow order",
    rule: "Richard Of York Gave Battle In Vain → Red Orange Yellow Green Blue Indigo Violet.",
    why: "White light is all the colours mixed. A raindrop bends each colour by a different amount — red the least, violet the most — so they always spread out in the same order.",
    example: { q: "What comes after green?", steps: ["Say it: Richard Of York Gave…", "Gave = Green. Next word: Battle", "Battle = Blue!"] },
    make: () => {
      const i = rint(0, RAINBOW.length - 2);
      return choiceQ(`🌈 What comes after ${RAINBOW[i]}?`, RAINBOW[i + 1], RAINBOW, `${RAINBOW[i]} is “${RAINBOW_WORDS[i]}”. What's the next word in the sentence?`);
    },
  },
  {
    id: "planets",
    tiers: ["explorers"],
    emoji: "🪐",
    title: "Planet order",
    rule: "My Very Easy Method Just Speeds Up Naming → Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune.",
    why: "Each word starts with the same letter as a planet, in order going out from the Sun. Two words start with M: ‘My’ (Mercury, closest) and ‘Method’ (Mars, 4th).",
    example: { q: "Which planet is 5th from the Sun?", steps: ["Count the words: My, Very, Easy, Method, Just", "5th word = Just", "J = Jupiter!"] },
    make: () => {
      if (Math.random() < 0.5) {
        const i = rint(0, PLANETS.length - 1);
        return choiceQ(`🪐 Which planet is ${ORDINAL[i]} from the Sun?`, PLANETS[i], PLANETS, `Count ${i + 1} words: the ${ORDINAL[i]} word is “${PLANET_WORDS[i]}”.`);
      }
      const i = rint(0, PLANETS.length - 2);
      return choiceQ(`🪐 Which planet comes after ${PLANETS[i]}?`, PLANETS[i + 1], PLANETS, `${PLANETS[i]} is “${PLANET_WORDS[i]}”. What's the next word?`);
    },
  },
  {
    id: "conductors",
    tiers: ["explorers"],
    emoji: "💡",
    title: "Will the bulb light?",
    rule: "Metals let electricity flow. Plastic, wood, rubber and glass block it.",
    why: "Metals have electrons that can roam freely, so a current can flow through them. Plastic, wood, rubber and glass hold on to their electrons tightly — that's why wires are coated in plastic.",
    example: { q: "Copper wire in the gap", steps: ["Is copper a metal? Yes", "Metals let electricity flow", "The bulb LIGHTS 💡"] },
    make: () => {
      const [thing, answer, hint] = pick([
        ["copper wire", LIGHTS, "Copper is a metal."],
        ["plastic ruler", OFF, "Plastic is an insulator."],
        ["steel spoon", LIGHTS, "Steel is a metal."],
        ["rubber band", OFF, "Rubber is an insulator."],
        ["wooden lolly stick", OFF, "Wood is an insulator."],
        ["strip of foil", LIGHTS, "Foil is aluminium — a metal."],
        ["glass marble", OFF, "Glass is an insulator."],
        ["gold ring", LIGHTS, "Gold is a metal."],
        ["pencil lead", LIGHTS, "Tricky! Pencil ‘lead’ is graphite — a non-metal that DOES conduct."],
      ] as const);
      return choiceQ(`🔋 Put a ${thing} in the gap. Bulb?`, answer, [LIGHTS, OFF], hint);
    },
  },
  {
    id: "lightning",
    tiers: ["explorers", "builders"],
    emoji: "⛈️",
    title: "How far is the storm?",
    rule: "Count the seconds from FLASH to BOOM, then ÷ 3 = kilometres away.",
    why: "Light reaches you almost instantly, but sound only travels about 340 m every second — roughly 1 km every 3 seconds. (For miles, divide by 5.)",
    example: { q: "Flash… 1, 2, 3 … 9 … BOOM!", steps: ["You counted 9 seconds", "9 ÷ 3 = 3", "The storm is about 3 km away"] },
    make: () => {
      const km = rint(1, 8);
      return { prompt: `⚡ Flash! ${3 * km} seconds to the boom. How many km away?`, answer: km, hint: `${3 * km} ÷ 3 = ?` };
    },
  },

  // ───────── Builders (10–13) ─────────
  {
    id: "dst-triangle",
    tiers: ["builders"],
    emoji: "🔺",
    title: "The speed triangle",
    rule: "D on top, S × T underneath — cover the one you want.",
    why: "Speed is how much distance you cover in each hour (or second): S = D ÷ T. Rearranging gives D = S × T and T = D ÷ S. The triangle just remembers all three for you.",
    example: { q: "120 km in 2 hours — how fast?", steps: ["Want speed → cover S", "What's left: D over T", "120 ÷ 2 = 60 km/h"] },
    make: () => {
      const s = rint(2, 12) * 5;
      const t = rint(2, 6);
      const d = s * t;
      const kind = pick(["s", "d", "t"] as const);
      if (kind === "s") return { prompt: `🚴 ${d} km in ${t} h. Speed (km/h)?`, answer: s, hint: `Cover S → D ÷ T = ${d} ÷ ${t}` };
      if (kind === "d") return { prompt: `🚗 ${s} km/h for ${t} h. Distance (km)?`, answer: d, hint: `Cover D → S × T = ${s} × ${t}` };
      return { prompt: `🚂 ${d} km at ${s} km/h. Time (h)?`, answer: t, hint: `Cover T → D ÷ S = ${d} ÷ ${s}` };
    },
  },
  {
    id: "weight-ten",
    tiers: ["builders"],
    emoji: "🏋️",
    title: "Mass → weight",
    rule: "Weight in newtons ≈ mass in kg × 10.",
    why: "Earth pulls on every kilogram with about 9.8 N (g ≈ 10 N/kg). Mass is how much stuff you're made of; weight is the pull of gravity on it — so on the Moon (g ≈ 1.6) your mass is the same but you weigh far less.",
    example: { q: "A 45 kg student", steps: ["Mass = 45 kg", "× 10 N/kg", "Weight ≈ 450 N"] },
    make: () => {
      const m = rint(3, 16) * 5;
      if (Math.random() < 0.6) return { prompt: `🎒 ${m} kg on Earth. Weight (N)?`, answer: m * 10, tolerance: m * 0.25, hint: `${m} × 10` };
      return { prompt: `⚖️ Weighs ${m * 10} N on Earth. Mass (kg)?`, answer: m, tolerance: m * 0.03, hint: `${m * 10} ÷ 10` };
    },
  },
  {
    id: "moments",
    tiers: ["builders"],
    emoji: "⚖️",
    title: "Seesaw shortcut",
    rule: "Heavy sits near, light sits far: weight × distance must match.",
    why: "The turning effect (moment) is force × distance from the pivot. Double the distance and you double the turning effect — so half the weight at twice the distance balances perfectly.",
    example: { q: "60 kg at 1 m vs 20 kg at ? m", steps: ["Left side: 60 × 1 = 60", "Right side: 20 × ? = 60", "? = 3 m"] },
    make: () => {
      const b = pick([20, 30, 40] as const);
      const db = rint(2, 4);
      const da = db === 2 ? 1 : pick([1, 2] as const);
      const a = (b * db) / da;
      return { prompt: `⚖️ ${a} kg sits ${da} m out. Where must ${b} kg sit (m)?`, answer: db, hint: `${a} × ${da} = ${a * da}. So ${b} × ? = ${a * da}` };
    },
  },
  {
    id: "ohms-law",
    tiers: ["builders", "masters"],
    emoji: "🐰",
    title: "Very Intelligent Rabbit",
    rule: "V = I × R — Very Intelligent Rabbit. Cover the one you want.",
    why: "Voltage (V) is the push, current (I) is the flow, resistance (R) fights the flow. More push or less resistance gives more current: I = V ÷ R.",
    example: { q: "12 V across 4 Ω — current?", steps: ["Want I → cover I", "What's left: V over R", "12 ÷ 4 = 3 A"] },
    make: () => {
      const i = rint(1, 6);
      const r = pick([2, 3, 4, 5, 6, 10, 12] as const);
      const v = i * r;
      const kind = pick(["v", "i", "r"] as const);
      if (kind === "v") return { prompt: `🔋 ${i} A through ${r} Ω. Voltage (V)?`, answer: v, hint: `V = I × R = ${i} × ${r}` };
      if (kind === "i") return { prompt: `🔋 ${v} V across ${r} Ω. Current (A)?`, answer: i, hint: `I = V ÷ R = ${v} ÷ ${r}` };
      return { prompt: `🔋 ${v} V pushes ${i} A. Resistance (Ω)?`, answer: r, hint: `R = V ÷ I = ${v} ÷ ${i}` };
    },
  },
  {
    id: "density-float",
    tiers: ["builders"],
    emoji: "🧊",
    title: "Float test in your head",
    rule: "Density = mass ÷ volume. Less than 1 g/cm³? It floats on water.",
    why: "Water's density is 1 g/cm³. Anything that packs less mass into each cm³ than water gets pushed up and floats; anything denser sinks. (Ice is 0.92 — that's why icebergs float!)",
    example: { q: "40 g block, 50 cm³", steps: ["Density = 40 ÷ 50", "= 0.8 g/cm³", "0.8 < 1 → it FLOATS"] },
    make: () => {
      const v = pick([10, 20, 40, 50, 100] as const);
      const d = pick([0.2, 0.5, 0.8, 1.5, 2, 4, 8] as const);
      const m = Math.round(d * v);
      return choiceQ(`🧱 ${m} g, ${v} cm³. Float or sink?`, d < 1 ? FLOAT : SINK, [FLOAT, SINK], `${m} ÷ ${v} = ? Compare it with water's 1 g/cm³.`);
    },
  },
  {
    id: "em-spectrum",
    tiers: ["builders", "masters"],
    emoji: "📡",
    title: "Electromagnetic spectrum",
    rule: "Raging Martians Invaded Venus Using X-ray Guns → Radio, Micro, IR, Visible, UV, X-ray, Gamma.",
    why: "That's the order from longest wavelength (radio — metres to kilometres) to shortest (gamma — smaller than an atom). Shorter wavelength means higher frequency and more energy, which is why UV, X-rays and gamma can damage cells.",
    example: { q: "Which is more energetic: infrared or X-ray?", steps: ["Infrared = Invaded (3rd)", "X-ray = X-ray (6th)", "Further along = more energy → X-ray"] },
    make: () => {
      if (Math.random() < 0.5) {
        const i = rint(0, EM.length - 2);
        return choiceQ(`📡 What comes after ${EM[i]}?`, EM[i + 1], EM, `${EM[i]} is “${EM_WORDS[i]}”. What's the next word?`);
      }
      const i = rint(0, EM.length - 2);
      const j = rint(i + 1, EM.length - 1);
      const pair = Math.random() < 0.5 ? [EM[i], EM[j]] : [EM[j], EM[i]];
      return choiceQ(`⚡ More energy: ${pair[0]} or ${pair[1]}?`, EM[j], pair, `Further along “Raging Martians Invaded Venus Using X-ray Guns” = more energy.`);
    },
  },
  {
    id: "kmh-ms",
    tiers: ["builders", "masters"],
    emoji: "🏎️",
    title: "km/h ↔ m/s",
    rule: "km/h → m/s: ÷ 3.6 (or ÷ 18 then × 5). m/s → km/h: × 3.6.",
    why: "1 km/h = 1000 m every 3600 s = 1000⁄3600 m/s = 5⁄18 m/s. Numbers in the 18 times table make it super quick.",
    example: { q: "90 km/h in m/s", steps: ["90 ÷ 18 = 5", "5 × 5 = 25", "90 km/h = 25 m/s"] },
    make: () => {
      const n = rint(1, 8);
      if (Math.random() < 0.6) return { prompt: `🏎️ ${18 * n} km/h = ? m/s`, answer: 5 * n, hint: `${18 * n} ÷ 18 = ${n}, then × 5` };
      return { prompt: `🏃 ${5 * n} m/s = ? km/h`, answer: 18 * n, hint: `${5 * n} × 3.6 (or ÷ 5 × 18)` };
    },
  },

  // ───────── Masters (14–16) ─────────
  {
    id: "suvat",
    tiers: ["masters"],
    emoji: "🧾",
    title: "Pick the SUVAT equation",
    rule: "Write S U V A T, tick what you know, cross out the one you DON'T need — use the equation without it.",
    why: "Each of the five SUVAT equations leaves out exactly one variable. If a quantity isn't given and isn't asked for, the equation missing that letter is the one that solves it in a single step.",
    example: { q: "From rest, a = 2 m/s² over 100 m. Find v.", steps: ["Know: u = 0, a = 2, s = 100. Want: v", "Not needed: t", "No t → v² = u² + 2as"] },
    make: () => {
      if (Math.random() < 0.5) {
        const [letter, eq] = pick(Object.entries(SUVAT));
        return choiceQ(`🧾 Which equation has no “${letter}”?`, eq, SUVAT_EQS, `Check each equation for the letter ${letter}.`);
      }
      const [prompt, eq, missing] = pick([
        ["🚗 From rest, 2 m/s² over 100 m. Find v.", SUVAT.t, "t"],
        ["🍎 Dropped from rest for 3 s. How far?", SUVAT.v, "v"],
        ["🚲 4 → 10 m/s in 3 s. Find a.", SUVAT.s, "s"],
        ["🛬 80 → 0 m/s over 1600 m. Find t.", SUVAT.a, "a"],
        ["🛑 Brakes at −5 m/s² for 4 s to stop. Distance?", SUVAT.u, "u"],
      ] as const);
      return choiceQ(prompt, eq, SUVAT_EQS, `The letter you don't know and don't need is ${missing}.`);
    },
  },
  {
    id: "ke-square",
    tiers: ["masters"],
    emoji: "💥",
    title: "Speed is squared",
    rule: "KE = ½mv² — double the speed = FOUR times the energy (and braking distance).",
    why: "Speed is squared in ½mv², so ×2 speed → ×2² = ×4 energy. Brakes must remove all that energy with a constant force, so braking distance also goes ×4.",
    example: { q: "Braking distance 14 m at 30 mph. At 60 mph?", steps: ["Speed ×2", "Energy ×2² = ×4", "14 × 4 = 56 m"] },
    make: () => {
      const k = pick([2, 3, 4] as const);
      if (Math.random() < 0.5) return { prompt: `🚗 Speed × ${k}. Kinetic energy × ?`, answer: k * k, hint: `Square it: ${k}²` };
      const d = pick([5, 6, 8, 10, 14] as const);
      const v = pick([20, 30] as const);
      return { prompt: `🛑 Brakes in ${d} m at ${v} km/h. At ${v * k} km/h?`, answer: d * k * k, hint: `Speed × ${k} → distance × ${k * k}` };
    },
  },
  {
    id: "power-i2r",
    tiers: ["masters"],
    emoji: "⭐",
    title: "Twinkle twinkle little star",
    rule: "Twinkle twinkle little star, power equals I squared R.",
    why: "P = I × V and V = I × R, so P = I × (I × R) = I²R. Double the current and the heating goes ×4 — that's why power lines use high voltage and low current.",
    example: { q: "3 A through 5 Ω", steps: ["I² = 3² = 9", "× R = 9 × 5", "P = 45 W"] },
    make: () => {
      const i = rint(2, 6);
      const r = pick([2, 3, 5, 10] as const);
      return { prompt: `🔥 ${i} A through ${r} Ω. Power (W)?`, answer: i * i * r, hint: `${i}² = ${i * i}, then × ${r}` };
    },
  },
  {
    id: "free-fall",
    tiers: ["masters"],
    emoji: "🪂",
    title: "Free-fall in your head",
    rule: "Dropped from rest: speed = 10t, distance = 5t².",
    why: "Gravity adds about 10 m/s of speed every second (g ≈ 9.8). The average speed over t seconds is half the final speed, 5t, so distance = 5t × t = 5t².",
    example: { q: "Dropped for 3 s", steps: ["Speed = 10 × 3 = 30 m/s", "Distance = 5 × 3² = 5 × 9", "= 45 m"] },
    make: () => {
      const t = rint(1, 6);
      if (Math.random() < 0.5) return { prompt: `🪂 Falling for ${t} s. Speed (m/s)?`, answer: 10 * t, tolerance: t * 0.25, hint: `10 × ${t}` };
      return { prompt: `🪨 Dropped for ${t} s. Distance (m)?`, answer: 5 * t * t, tolerance: t * t * 0.15, hint: `5 × ${t}² = 5 × ${t * t}` };
    },
  },
  {
    id: "fleming",
    tiers: ["masters"],
    emoji: "✋",
    title: "Fleming's left-hand rule",
    rule: "Left hand for motors: thuMb = Motion, First finger = Field, seCond finger = Current.",
    why: "The force on a current-carrying wire is at right angles to both the field and the current. Holding three fingers at right angles makes that 3-D rule easy. Generators use the RIGHT hand (‘gene-RIGHT-or’).",
    example: { q: "Which finger shows the magnetic field?", steps: ["Field starts with F…", "…so does First finger", "First finger = Field"] },
    make: () => {
      const [prompt, answer, options, hint] = pick([
        ["✋ First finger points along the…", "Field", ["Field", "Current", "Motion (force)"], "First = Field."],
        ["✋ Your thumb shows the…", "Motion (force)", ["Field", "Current", "Motion (force)"], "thuMb = Motion."],
        ["✋ Your second finger shows the…", "Current", ["Field", "Current", "Motion (force)"], "seCond = Current."],
        ["⚙️ An electric motor uses your…", "Left hand", ["Left hand", "Right hand"], "Motors: left. Generators: right."],
        ["🔌 A generator uses your…", "Right hand", ["Left hand", "Right hand"], "‘gene-RIGHT-or’."],
      ] as const);
      return choiceQ(prompt, answer, options, hint);
    },
  },
  {
    id: "half-life",
    tiers: ["masters"],
    emoji: "☢️",
    title: "Half-life halving",
    rule: "Every half-life, halve it: 1 → ½ → ¼ → ⅛.",
    why: "Radioactive decay is random, but in each half-life exactly half of whatever is left decays on average. So after n half-lives, (½)ⁿ of the original remains.",
    example: { q: "800 counts/min, 3 half-lives later", steps: ["800 → 400", "400 → 200", "200 → 100 counts/min"] },
    make: () => {
      const start = pick([320, 640, 800, 960, 1600] as const);
      const n = rint(1, 4);
      if (Math.random() < 0.5) return { prompt: `☢️ ${start} counts/min. After ${n} half-lives?`, answer: start / 2 ** n, hint: `Halve ${start}, ${n} time${n > 1 ? "s" : ""}` };
      const h = pick([2, 5, 8] as const);
      return { prompt: `☢️ Half-life ${h} days. ${start} g → after ${n * h} days?`, answer: start / 2 ** n, hint: `${n * h} ÷ ${h} = ${n} half-lives. Halve ${start} that many times.` };
    },
  },

  // ───────── More tricks · Sprouts ─────────
  {
    id: "shadow-side",
    tiers: ["sprouts"],
    emoji: "🌤️",
    title: "Where's my shadow?",
    rule: "Your shadow is always on the OTHER side from the light.",
    why: "Your body blocks the light, so a dark patch appears behind you — on the side away from the light.",
    example: { q: "☀️ Sun in front of you", steps: ["The Sun is in front", "Your body blocks the light", "Your shadow is BEHIND you"] },
    make: () => {
      const [prompt, say, answer, options] = pick([
        ["☀️ Sun on your left", "The Sun is on your left. Which side is your shadow?", "➡️ Right", ["⬅️ Left", "➡️ Right"]],
        ["☀️ Sun on your right", "The Sun is on your right. Which side is your shadow?", "⬅️ Left", ["⬅️ Left", "➡️ Right"]],
        ["🔦 Torch in front", "A torch shines from in front of you. Where is your shadow?", "🔙 Behind", ["👀 In front", "🔙 Behind"]],
        ["💡 Lamp behind you", "A lamp is behind you. Where is your shadow?", "👀 In front", ["👀 In front", "🔙 Behind"]],
      ] as const);
      return choiceQ(prompt, answer, options, "Where is the light? The shadow goes the other way.", say);
    },
  },
  {
    id: "loud-quiet",
    tiers: ["sprouts"],
    emoji: "🥁",
    title: "Loud or quiet?",
    rule: "Big, hard bangs = LOUD. Small, gentle taps = quiet.",
    why: "Sound is a wobble (vibration) in the air. Hitting harder makes bigger wobbles, and bigger wobbles sound louder.",
    example: { q: "🥁 Banging a drum hard", steps: ["Hard or gentle? Hard!", "Hard makes big wobbles", "It's LOUD 📢"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["🥁 Bang a drum hard", "Banging a drum really hard", LOUD],
        ["🥁 Tap a drum gently", "Tapping a drum gently", QUIET],
        ["🤫 Whisper", "Whispering a secret", QUIET],
        ["🗣️ Shout", "Shouting across the park", LOUD],
        ["👏 Clap hard", "Clapping really hard", LOUD],
        ["🦶 Tiptoe", "Tiptoeing across the floor", QUIET],
        ["🦁 Lion's roar", "A lion roaring", LOUD],
        ["🐭 Mouse squeak", "A tiny mouse squeaking", QUIET],
      ] as const);
      return choiceQ(prompt, answer, [LOUD, QUIET], answer === LOUD ? "Is it big and hard?" : "Is it small and gentle?", `${say}. Is it loud or quiet?`);
    },
  },
  {
    id: "roll-slide",
    tiers: ["sprouts"],
    emoji: "🛞",
    title: "Roll or slide?",
    rule: "Round things ROLL. Flat things SLIDE.",
    why: "A round shape can turn over and over on its curved edge. A flat side can't turn, so it scrapes along instead.",
    example: { q: "⚽ A ball on a slope", steps: ["Is it round? Yes!", "Round things roll", "The ball ROLLS 🔄"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["⚽ Ball", "a ball", ROLLS],
        ["📕 Book", "a book", SLIDES],
        ["🍊 Orange", "an orange", ROLLS],
        ["🧱 Block", "a block", SLIDES],
        ["🛞 Wheel", "a wheel", ROLLS],
        ["📦 Box", "a box", SLIDES],
        ["🥫 Tin on its side", "a tin lying on its side", ROLLS],
        ["🧽 Sponge", "a sponge", SLIDES],
      ] as const);
      return choiceQ(prompt, answer, [ROLLS, SLIDES], answer === ROLLS ? "Is it round?" : "Does it have a flat side?", `Put ${say} on a slope. Does it roll or slide?`);
    },
  },

  // ───────── More tricks · Explorers ─────────
  {
    id: "spin-orbit",
    tiers: ["explorers"],
    emoji: "🌍",
    title: "Day, month, year",
    rule: "Earth SPINS once a DAY. The Moon circles us about once a MONTH. Earth orbits the Sun once a YEAR. Sun rises East, sets West.",
    why: "Day and night happen because Earth spins — your side faces the Sun, then faces away. One trip round the Sun takes 365¼ days, which is why we add a leap day every 4 years.",
    example: { q: "Why is it dark at night?", steps: ["Earth keeps spinning", "Your side has turned away from the Sun", "It's night until you spin back round"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["🌍 Earth spins once in…", "1 day", PERIODS],
        ["☀️ Earth goes round the Sun once in…", "1 year", PERIODS],
        ["🌙 The Moon goes round Earth in about…", "1 month", PERIODS],
        ["🌅 The Sun rises in the…", "East", ["East", "West", "North"]],
        ["🌇 The Sun sets in the…", "West", ["East", "West", "North"]],
        ["🌑 Night happens because Earth…", "Spins away from the Sun", ["Goes behind the Moon", "Spins away from the Sun", "Moves further from the Sun"]],
      ] as const);
      return choiceQ(prompt, answer, options, "Spin = day, Moon = month, Sun = year. East = Early (sunrise).");
    },
  },
  {
    id: "shadow-size",
    tiers: ["explorers"],
    emoji: "🔦",
    title: "Big or small shadow?",
    rule: "Closer to the light = BIGGER shadow. Low Sun = LONG shadow; high Sun = short shadow.",
    why: "Light travels in straight lines. Near the torch, your hand blocks a wider cone of light. A low Sun hits you at a shallow angle, so your shadow stretches out.",
    example: { q: "🖐️ Hand moves towards the torch", steps: ["Closer to the light…", "…blocks more of the beam", "Shadow gets BIGGER"] },
    make: () => {
      const size = ["⬆️ Bigger", "⬇️ Smaller"] as const;
      const length = ["📏 Long", "🤏 Short"] as const;
      const [prompt, answer, options] = pick([
        ["🖐️ Hand moves closer to the torch. Shadow?", size[0], size],
        ["🖐️ Hand moves away from the torch. Shadow?", size[1], size],
        ["🧸 Teddy moves from the torch towards the wall. Shadow?", size[1], size],
        ["🌅 Early-morning Sun (low). Your shadow?", length[0], length],
        ["☀️ Midday Sun (high). Your shadow?", length[1], length],
        ["🌇 Evening Sun (low). Your shadow?", length[0], length],
      ] as const);
      return choiceQ(prompt, answer, options, "Near the light = big. Low Sun = long.");
    },
  },
  {
    id: "friction",
    tiers: ["explorers"],
    emoji: "🛷",
    title: "Rough grips, smooth slides",
    rule: "Rough = more friction = slows you down. Smooth = less friction = slides further.",
    why: "Friction is a force between surfaces rubbing together. Bumpy surfaces catch on each other more, so they grip harder and slow things down.",
    example: { q: "🚗 Toy car on carpet vs tiles", steps: ["Carpet is rough; tiles are smooth", "Rough = more friction", "It stops sooner on the CARPET"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["🚗 A toy car stops sooner on…", "Carpet", ["Carpet", "Smooth tiles"]],
        ["⛸️ You slide furthest on…", "Ice", ["Ice", "Grass"]],
        ["👟 Trainers have bumpy soles for…", "More grip", ["More grip", "Less grip"]],
        ["🚲 Bike brakes stop the wheel using…", "Friction", ["Friction", "Magnetism", "Gravity"]],
        ["🎿 Skis are waxed to make them…", "Smoother — less friction", ["Smoother — less friction", "Rougher — more friction"]],
        ["🛝 Fastest down the slide on…", "A smooth mat", ["A smooth mat", "Rubber boots"]],
      ] as const);
      return choiceQ(prompt, answer, shuffle(options), "Rough = grip (slows). Smooth = slides.");
    },
  },
  {
    id: "mirror-angle",
    tiers: ["explorers", "builders"],
    emoji: "🪞",
    title: "Angle in = angle out",
    rule: "Light bounces off a mirror at the SAME angle it hits it.",
    why: "That's the law of reflection: angle of incidence = angle of reflection, both measured from the normal (the line at 90° to the mirror). It's how periscopes and laser mazes work.",
    example: { q: "Light hits at 40° to the normal", steps: ["Angle in = 40°", "Angle in = angle out", "It bounces off at 40°"] },
    make: () => {
      const a = rint(1, 8) * 10;
      if (Math.random() < 0.6) return { prompt: `🔦 Hits a mirror at ${a}° to the normal. Bounces off at?`, answer: a, hint: "Angle in = angle out." };
      return { prompt: `🔦 ${a}° in to the normal. Angle between the two rays?`, answer: 2 * a, hint: `In + out = ${a} + ${a}` };
    },
  },

  // ───────── More tricks · Builders ─────────
  {
    id: "series-parallel",
    tiers: ["builders", "masters"],
    emoji: "🎄",
    title: "Series or parallel?",
    rule: "SERIES = one loop: one breaks, ALL go off, bulbs share the push. PARALLEL = own loops: each works alone at full brightness.",
    why: "In series the same current flows through everything, so a gap anywhere stops it all, and the battery's voltage is shared out. In parallel each branch connects straight across the battery and gets the full voltage.",
    example: { q: "🏠 Switch one light off — the others stay on", steps: ["Each light works on its own", "So each has its own loop", "PARALLEL"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🎄 One bulb blows and the whole string goes out", SERIES],
        ["🏠 Switch off one light; the others stay on", PARALLEL],
        ["🔦 Add a 2nd bulb in the same loop — both get dimmer", SERIES],
        ["🔌 Every socket gets the full mains voltage", PARALLEL],
        ["🚗 One headlight fails; the other still works", PARALLEL],
        ["🔋 Cells end-to-end so their voltages add up", SERIES],
      ] as const);
      return choiceQ(prompt, answer, [SERIES, PARALLEL], "One loop for everything (series) or a loop each (parallel)?");
    },
  },
  {
    id: "energy-stores",
    tiers: ["builders"],
    emoji: "🦒",
    title: "The 8 energy stores",
    rule: "Kind Giraffes Eat Tasty Carrots, Not Mouldy Eggs → Kinetic, Gravitational, Elastic, Thermal, Chemical, Nuclear, Magnetic, Electrostatic.",
    why: "Energy is never made or destroyed — only moved between these stores. Spotting the store before and after is the first step in any energy question.",
    example: { q: "🏹 A stretched bow", steps: ["Something is stretched or squashed", "That's the ‘Eat’ word → Elastic", "Elastic potential store"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🏹 A stretched bow", "Elastic"],
        ["🍞 Food or a battery", "Chemical"],
        ["📚 A book on a high shelf", "Gravitational"],
        ["🚗 A moving car", "Kinetic"],
        ["☕ A hot cup of tea", "Thermal"],
        ["☢️ Uranium fuel", "Nuclear"],
        ["🧲 Two magnets held close together", "Magnetic"],
        ["🎈 A balloon rubbed on your hair", "Electrostatic"],
      ] as const);
      return choiceQ(`${prompt} — which store?`, answer, STORES, "Kind Giraffes Eat Tasty Carrots, Not Mouldy Eggs.");
    },
  },
  {
    id: "pressure",
    tiers: ["builders"],
    emoji: "📌",
    title: "Pointy = high pressure",
    rule: "Pressure = Force ÷ Area. Same push on a smaller area = MORE pressure.",
    why: "Pressure is how concentrated a force is. A drawing pin puts all your push onto a tiny point; snowshoes spread your weight so you don't sink.",
    example: { q: "600 N on 2 m²", steps: ["P = F ÷ A", "600 ÷ 2", "= 300 Pa"] },
    make: () => {
      if (Math.random() < 0.6) {
        const a = pick([2, 4, 5, 10] as const);
        const p = rint(2, 20) * 10;
        return { prompt: `🧱 ${p * a} N on ${a} m². Pressure (Pa)?`, answer: p, hint: `P = F ÷ A = ${p * a} ÷ ${a}` };
      }
      const [prompt, answer, options] = pick([
        ["📌 Same push — more pressure from…", "The pin's point", ["The pin's point", "Your thumb"]],
        ["🔪 Cuts more easily…", "A sharp knife", ["A sharp knife", "A blunt knife"]],
        ["❄️ Sinks further into snow…", "Trainers", ["Trainers", "Snowshoes"]],
        ["🚜 Tractors have wide tyres to…", "Lower the pressure", ["Lower the pressure", "Raise the pressure"]],
      ] as const);
      return choiceQ(prompt, answer, shuffle(options), "Smaller area = more pressure.");
    },
  },
  {
    id: "wave-equation",
    tiers: ["builders", "masters"],
    emoji: "🌊",
    title: "v = fλ",
    rule: "Wave speed = frequency × wavelength (v = fλ). Cover the one you want.",
    why: "Frequency is how many waves pass each second; wavelength is how long each one is. Multiply them and you get how many metres of wave pass each second — the speed.",
    example: { q: "f = 50 Hz, λ = 4 m", steps: ["v = f × λ", "50 × 4", "= 200 m/s"] },
    make: () => {
      const f = pick([2, 5, 10, 20, 50, 100] as const);
      const l = rint(2, 9);
      const v = f * l;
      const kind = pick(["v", "f", "l"] as const);
      if (kind === "v") return { prompt: `🌊 ${f} Hz, wavelength ${l} m. Speed (m/s)?`, answer: v, hint: `v = f × λ = ${f} × ${l}` };
      if (kind === "f") return { prompt: `🌊 ${v} m/s, wavelength ${l} m. Frequency (Hz)?`, answer: f, hint: `f = v ÷ λ = ${v} ÷ ${l}` };
      return { prompt: `🌊 ${v} m/s at ${f} Hz. Wavelength (m)?`, answer: l, hint: `λ = v ÷ f = ${v} ÷ ${f}` };
    },
  },

  // ───────── More tricks · Masters ─────────
  {
    id: "momentum",
    tiers: ["masters"],
    emoji: "🎱",
    title: "Momentum before = after",
    rule: "p = m × v. In a crash or explosion, total momentum before = total momentum after.",
    why: "When two objects push on each other, the forces are equal and opposite for the same time (Newton's 3rd law) — so whatever momentum one gains, the other loses.",
    example: { q: "2 kg at 3 m/s hits 1 kg at rest; they stick", steps: ["Before: 2 × 3 = 6 kg m/s", "After: (2 + 1) × v = 6", "v = 2 m/s"] },
    make: () => {
      if (Math.random() < 0.4) {
        const m = rint(2, 20);
        const v = rint(2, 15);
        return { prompt: `🎱 ${m} kg at ${v} m/s. Momentum (kg m/s)?`, answer: m * v, hint: `p = m × v = ${m} × ${v}` };
      }
      const m1 = rint(1, 4);
      const m2 = m1 * rint(1, 3);
      const v = rint(1, 4);
      const v1 = ((m1 + m2) * v) / m1;
      return { prompt: `🚂 ${m1} kg at ${v1} m/s hits ${m2} kg at rest; they stick. Speed after?`, answer: v, hint: `Before: ${m1} × ${v1} = ${m1 * v1}. After: ${m1 + m2} × v = ${m1 * v1}` };
    },
  },
  {
    id: "transformer",
    tiers: ["masters"],
    emoji: "🔌",
    title: "Transformer turns ratio",
    rule: "Voltage ratio = turns ratio: Vs ÷ Vp = Ns ÷ Np. More turns on the secondary = step UP.",
    why: "Each turn of wire picks up the same voltage from the changing magnetic field, so the voltage is shared out in proportion to the number of turns.",
    example: { q: "240 V on 1000 turns → 50 turns", steps: ["Turns ratio: 50 ÷ 1000 = 1⁄20", "Voltage ratio is the same", "240 ÷ 20 = 12 V"] },
    make: () => {
      const vp = pick([12, 24, 120, 240] as const);
      const np = pick([100, 200, 500, 1000] as const);
      const k = pick([2, 4, 5, 10] as const);
      const up = Math.random() < 0.5;
      const ns = up ? np * k : np / k;
      const vs = up ? vp * k : vp / k;
      return { prompt: `🔌 ${vp} V on ${np} turns → ${ns} turns. Output (V)?`, answer: vs, tolerance: 1e-6, hint: `Turns ${up ? "×" : "÷"} ${k}, so voltage ${up ? "×" : "÷"} ${k}` };
    },
  },

  // ───────── Even more · Sprouts ─────────
  {
    id: "light-sources",
    tiers: ["sprouts"],
    emoji: "✨",
    title: "Makes light or bounces it?",
    rule: "The Sun, fire, torches and lamps MAKE light. The Moon and mirrors only BOUNCE it.",
    why: "Some things give out their own light. Others only look bright because light from something else bounces off them — the Moon is lit up by the Sun!",
    example: { q: "🌙 The Moon", steps: ["Does the Moon glow by itself?", "No — sunlight bounces off it", "It BOUNCES light 🪞"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["☀️ The Sun", "the Sun", MAKES],
        ["🌙 The Moon", "the Moon", BOUNCES],
        ["🔥 A campfire", "a campfire", MAKES],
        ["🔦 A torch", "a torch", MAKES],
        ["🪞 A mirror", "a mirror", BOUNCES],
        ["🕯️ A candle", "a candle", MAKES],
        ["🚲 A bike reflector", "a bike reflector", BOUNCES],
        ["💡 A lamp", "a lamp", MAKES],
      ] as const);
      return choiceQ(prompt, answer, [MAKES, BOUNCES], answer === MAKES ? "Does it glow all by itself?" : "Would it be dark without another light?", `Does ${say} make its own light, or just bounce it?`);
    },
  },
  {
    id: "magnet-poles",
    tiers: ["sprouts", "explorers"],
    emoji: "↔️",
    title: "Magnet friends",
    rule: "Different ends (N + S) PULL together. Same ends (N + N, S + S) PUSH apart.",
    why: "Every magnet has a north and a south pole. Opposite poles attract and like poles repel — you can feel the push when you try to force two norths together.",
    example: { q: "🔴 N meets 🔵 S", steps: ["Same or different?", "Different!", "They PULL together 🤝"] },
    make: () => {
      const [a, b, sayA, sayB] = pick([
        ["🔴 N", "🔵 S", "north", "south"],
        ["🔵 S", "🔴 N", "south", "north"],
        ["🔴 N", "🔴 N", "north", "north"],
        ["🔵 S", "🔵 S", "south", "south"],
      ] as const);
      return choiceQ(`🧲 ${a} meets ${b}`, a === b ? APART : TOGETHER, [TOGETHER, APART], "Same = push apart. Different = pull together.", `A ${sayA} pole meets a ${sayB} pole. Do they pull together or push apart?`);
    },
  },
  {
    id: "seasons",
    tiers: ["sprouts"],
    emoji: "🍂",
    title: "Four seasons",
    rule: "Spring = new flowers. Summer = hot, long days. Autumn = falling leaves. Winter = cold, short days.",
    why: "Earth is tilted. When your half of the world leans towards the Sun it's summer; when it leans away it's winter. (In Australia, Christmas is in summer!)",
    example: { q: "⛄ Building a snowman", steps: ["Is it hot or cold? Cold!", "Snow comes when it's very cold", "That's WINTER ❄️"] },
    make: () => {
      const [prompt, say, answer] = pick([
        ["⛄ Building a snowman", "Building a snowman", SEASONS[3]],
        ["🏖️ A hot beach day", "A hot day at the beach", SEASONS[1]],
        ["🍂 Leaves falling off trees", "Leaves falling off the trees", SEASONS[2]],
        ["🌸 Blossom and baby lambs", "Blossom on the trees and baby lambs", SEASONS[0]],
        ["🧤 Frosty mornings", "Frosty mornings and wearing gloves", SEASONS[3]],
        ["🍦 Long sunny evenings", "Long sunny evenings and ice creams", SEASONS[1]],
        ["🎃 Conkers and pumpkins", "Collecting conkers and pumpkins", SEASONS[2]],
        ["🐣 Daffodils and chicks", "Daffodils and fluffy chicks", SEASONS[0]],
      ] as const);
      return choiceQ(prompt, answer, SEASONS, "Hot or cold? New flowers or falling leaves?", `${say}. Which season is it?`);
    },
  },
  {
    id: "push-harder",
    tiers: ["sprouts"],
    emoji: "💪",
    title: "Bigger push, bigger move",
    rule: "A BIGGER push makes things go faster and further. Heavy things need a bigger push.",
    why: "Forces change how things move. More force means more speeding up — and heavier things need more force to get going.",
    example: { q: "⚽ Gentle tap or big kick?", steps: ["Which is the bigger push?", "The big kick!", "So the ball goes further 💥"] },
    make: () => {
      const [prompt, say, answer, options] = pick([
        ["⚽ Which ball goes further?", "A gentle tap or a big kick. Which ball goes further?", "💥 Big kick", ["🪶 Gentle tap", "💥 Big kick"]],
        ["🛝 Which swing goes higher?", "A little push or a big push. Which swing goes higher?", "💥 Big push", ["🪶 Little push", "💥 Big push"]],
        ["📦 Which needs a bigger push?", "An empty box or a full box. Which needs a bigger push?", "📦 Full box", ["📦 Full box", "⬜ Empty box"]],
        ["🚗 Which toy car goes faster?", "A soft push or a hard push. Which car goes faster?", "💥 Hard push", ["💥 Hard push", "🪶 Soft push"]],
        ["🛒 Which is easier to push?", "An empty trolley or a full trolley. Which is easier to push?", "🛒 Empty trolley", ["🧺 Full trolley", "🛒 Empty trolley"]],
      ] as const);
      return choiceQ(prompt, answer, options, "Bigger push = bigger move. Heavier = harder to push.", say);
    },
  },

  // ───────── Even more · Explorers ─────────
  {
    id: "circuit-loop",
    tiers: ["explorers"],
    emoji: "🔁",
    title: "No gap, no go!",
    rule: "Electricity needs a complete LOOP — out of the battery, through the bulb, and back again.",
    why: "Electricity flows round and round like a race track. Any gap — a cut wire, an open switch, a wire on the wrong end — breaks the track and everything stops.",
    example: { q: "✂️ One wire is cut", steps: ["Follow the loop round…", "There's a gap at the cut", "No loop → bulb stays OFF ⚫"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🔋 Battery → bulb → back to battery, no gaps", LIGHTS],
        ["✂️ One wire is cut", OFF],
        ["🔓 The switch is open", OFF],
        ["🔒 The switch is closed", LIGHTS],
        ["🔋 Both wires on the SAME end of the battery", OFF],
        ["📎 A metal paper clip fills the gap", LIGHTS],
        ["🧵 A piece of string fills the gap", OFF],
      ] as const);
      return choiceQ(`${prompt}. Bulb?`, answer, [LIGHTS, OFF], "Can you trace a full loop with no gaps (through metal)?");
    },
  },
  {
    id: "moon-phases",
    tiers: ["explorers"],
    emoji: "🌓",
    title: "Is the Moon growing?",
    rule: "DOC: a D-shape is growing, O is full, a C-shape is shrinking. (South of the equator it's flipped!)",
    why: "The Moon doesn't really change shape — we see different amounts of its sunlit half as it orbits Earth over about a month. From the northern half of the world the light grows on the right (D) and shrinks to the left (C).",
    example: { q: "Moon lit on the right, like a D", steps: ["D, O, C — D comes first", "D = growing", "It's WAXING (growing) 📈"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🌒 Thin, lit on the RIGHT (thin D)", GROWING],
        ["🌓 Half lit on the RIGHT (D)", GROWING],
        ["🌕 Fully lit (O)", FULL],
        ["🌗 Half lit on the LEFT (C)", SHRINKING],
        ["🌘 Thin, lit on the LEFT (thin C)", SHRINKING],
      ] as const);
      return choiceQ(`${prompt} — seen from the UK/US`, answer, [GROWING, FULL, SHRINKING], "D-O-C: D grows, O is full, C shrinks.");
    },
  },
  {
    id: "sound-travel",
    tiers: ["explorers", "builders"],
    emoji: "🔊",
    title: "Sound needs stuff",
    rule: "Sound needs something to travel through: fastest in SOLIDS, slower in liquids, slowest in gases — and silent in space.",
    why: "Sound is a vibration passed from particle to particle. Particles in solids are packed tight, so they pass it on fastest. Space has no particles, so there's no sound at all.",
    example: { q: "🚀 Astronauts shouting in space (no radio)", steps: ["Space is empty — no air", "Sound needs particles to travel", "They can't hear each other! 🤐"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["🚀 Two astronauts shout in space (no radio). Can they hear?", "No — there's no air", ["Yes, easily", "No — there's no air"]],
        ["🏎️ Sound travels FASTEST through…", "Solids", STATES3],
        ["🐌 Sound travels SLOWEST through…", "Gases", STATES3],
        ["🪑 Ear on a table, tap the far end. It sounds…", "Louder", ["Quieter", "Louder"]],
        ["🔔 A bell rings in a jar with the air pumped out. You hear…", "Nothing", ["Louder ringing", "Nothing"]],
        ["🐋 Whale songs travel for miles through…", "Water", ["Empty space", "Water"]],
      ] as const);
      return choiceQ(prompt, answer, options, "Packed-together particles pass sound on best. No particles = no sound.");
    },
  },
  {
    id: "pitch",
    tiers: ["explorers"],
    emoji: "🎸",
    title: "High or low note?",
    rule: "Short, tight or thin = HIGH note. Long, loose or thick = LOW note.",
    why: "Pitch depends on how fast something vibrates. Short, tight, thin things wobble quickly (high pitch); long, loose, thick things wobble slowly (low pitch).",
    example: { q: "🎸 A short guitar string", steps: ["Short things vibrate fast", "Fast vibrations = high pitch", "A HIGH note ⬆️"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🎸 A short guitar string", HIGH],
        ["🎸 A long guitar string", LOW],
        ["🥁 A huge bass drum", LOW],
        ["🥁 A small, tight drum", HIGH],
        ["🐭 A mouse's squeak", HIGH],
        ["🐘 An elephant's rumble", LOW],
        ["🎻 A thick, heavy string", LOW],
        ["🎻 A thin string pulled tight", HIGH],
      ] as const);
      return choiceQ(prompt, answer, [HIGH, LOW], "Short / tight / thin = fast wobble = high.");
    },
  },

  // ───────── Even more · Builders ─────────
  {
    id: "moon-weight",
    tiers: ["builders"],
    emoji: "🌙",
    title: "Weight on the Moon",
    rule: "On the Moon you weigh about ⅙ as much — but your MASS stays exactly the same.",
    why: "The Moon's gravity is about ⅙ of Earth's (1.6 N/kg vs 9.8 N/kg). Weight is the pull of gravity, so it drops — but you're still made of the same amount of stuff.",
    example: { q: "600 N on Earth", steps: ["Moon gravity ≈ ⅙ of Earth's", "600 ÷ 6", "≈ 100 N on the Moon"] },
    make: () => {
      if (Math.random() < 0.7) {
        const w = rint(2, 12) * 60;
        return { prompt: `🌙 Weighs ${w} N on Earth. On the Moon (N)?`, answer: w / 6, tolerance: w * 0.01, hint: `${w} ÷ 6` };
      }
      const m = rint(3, 16) * 5;
      return { prompt: `🧑‍🚀 A ${m} kg astronaut lands on the Moon. Mass there (kg)?`, answer: m, hint: "Mass doesn't change — only weight does!" };
    },
  },
  {
    id: "efficiency",
    tiers: ["builders", "masters"],
    emoji: "♻️",
    title: "Efficiency",
    rule: "Efficiency = useful energy out ÷ total energy in × 100%. It can never be more than 100%.",
    why: "Energy is never lost, but some always ends up somewhere unhelpful (usually heat). Efficiency tells you what fraction does the job you wanted.",
    example: { q: "200 J in, 50 J useful", steps: ["50 ÷ 200 = 0.25", "× 100", "= 25% efficient"] },
    make: () => {
      const total = pick([100, 200, 400, 500, 1000] as const);
      const pct = pick([10, 20, 25, 40, 50, 75, 80, 90] as const);
      const useful = (total * pct) / 100;
      if (Math.random() < 0.6) return { prompt: `♻️ ${total} J in, ${useful} J useful. Efficiency (%)?`, answer: pct, hint: `${useful} ÷ ${total} × 100` };
      return { prompt: `♻️ ${total} J in, ${pct}% efficient. Wasted energy (J)?`, answer: total - useful, hint: `Useful = ${pct}% of ${total} = ${useful}; wasted = ${total} − ${useful}` };
    },
  },
  {
    id: "heat-transfer",
    tiers: ["builders"],
    emoji: "♨️",
    title: "Conduction, convection, radiation",
    rule: "Conduction = TOUCHING (solids). Convection = FLOWING (liquids & gases — hot rises). Radiation = RAYS (works even through space).",
    why: "In solids, vibrating particles pass heat to their neighbours. In liquids and gases, warm stuff becomes less dense and rises, carrying heat with it. Radiation is infrared waves — no particles needed, which is how the Sun warms us.",
    example: { q: "🥄 A spoon handle gets hot in soup", steps: ["The spoon is a solid, touching the hot soup", "Heat passes along the metal", "CONDUCTION"] },
    make: () => {
      const [prompt, answer] = pick([
        ["🥄 A metal spoon handle gets hot in soup", COND],
        ["🍳 Burning your hand on a hot pan handle", COND],
        ["🧊 An ice cube melting in your palm", COND],
        ["🔥 Warm air rising above a radiator", CONV],
        ["🫖 Hot water swirling up in a kettle", CONV],
        ["🎈 A hot-air balloon rising", CONV],
        ["☀️ Feeling the Sun's warmth on your face", RAD],
        ["🏕️ Warming your hands near (not touching) a campfire", RAD],
      ] as const);
      return choiceQ(prompt, answer, [COND, CONV, RAD], "Touching (solid), flowing (liquid/gas), or rays (even through empty space)?");
    },
  },
  {
    id: "electromagnet",
    tiers: ["builders"],
    emoji: "🏗️",
    title: "Stronger electromagnets",
    rule: "More COILS, more CURRENT and an IRON CORE = a stronger electromagnet. Switch off = no magnet.",
    why: "Current in a wire makes a magnetic field. Coiling the wire stacks the fields together, more current makes each one stronger, and soft iron concentrates the field. No current means no field.",
    example: { q: "10 coils or 50 coils — which is stronger?", steps: ["Each coil adds to the field", "More coils = more field", "50 coils is stronger"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["🧲 The stronger electromagnet has…", "50 coils", ["10 coils", "50 coils"]],
        ["🧲 The stronger electromagnet has…", "More current", ["More current", "Less current"]],
        ["🧲 The best core for an electromagnet is…", "An iron nail", ["A plastic straw", "An iron nail", "A wooden stick"]],
        ["🔌 Switch the current off. The electromagnet…", "Stops being magnetic", ["Stays magnetic forever", "Stops being magnetic"]],
        ["🏗️ Scrapyard cranes use electromagnets because…", "You can switch them off to drop the metal", ["They're made of plastic", "You can switch them off to drop the metal"]],
      ] as const);
      return choiceQ(prompt, answer, options, "Coils, current and an iron core all make it stronger.");
    },
  },
  {
    id: "refraction",
    tiers: ["builders", "masters"],
    emoji: "🥤",
    title: "Bending light (refraction)",
    rule: "FST: going Fast → Slow (air → water or glass), light bends Towards the normal. Slow → fast, it bends away.",
    why: "Light slows down in denser materials like water and glass. If it hits at an angle, one side of the beam slows first and the beam swings round — like a shopping trolley rolling from smooth floor onto carpet.",
    example: { q: "Light from air into water", steps: ["Air → water: fast → slow", "FST: Fast to Slow → Towards", "It bends TOWARDS the normal"] },
    make: () => {
      const [prompt, answer, options] = pick([
        ["🌊 Light goes from air into water. It bends…", TOWARDS, [TOWARDS, AWAY]],
        ["💧 Light goes from water into air. It bends…", AWAY, [TOWARDS, AWAY]],
        ["🔷 Light goes from air into glass. It bends…", TOWARDS, [TOWARDS, AWAY]],
        ["🥤 A straw standing in water looks…", "Bent at the surface", ["Perfectly straight", "Bent at the surface"]],
        ["🐟 A fish in a pond looks…", "Shallower than it really is", ["Deeper than it really is", "Shallower than it really is"]],
        ["🔦 Light hits glass straight on (along the normal). It…", "Goes straight through", ["Goes straight through", "Bends sharply"]],
      ] as const);
      return choiceQ(prompt, answer, options, "FST — Fast to Slow bends Towards the normal.");
    },
  },

  // ───────── Even more · Masters ─────────
  {
    id: "gpe",
    tiers: ["masters"],
    emoji: "⛰️",
    title: "GPE = mgh",
    rule: "Gravitational potential energy = m × g × h — ‘Mighty Giants Hop’ (g ≈ 10 N/kg).",
    why: "Lifting something means pushing against its weight (mg) through a height (h). Work = force × distance, so the energy stored is mg × h.",
    example: { q: "2 kg lifted 5 m", steps: ["m × g × h = 2 × 10 × 5", "= 100", "100 J stored"] },
    make: () => {
      const m = rint(1, 20);
      const h = rint(1, 20);
      if (Math.random() < 0.7) return { prompt: `⛰️ ${m} kg lifted ${h} m (g = 10). GPE (J)?`, answer: m * h * 10, tolerance: m * h * 0.25, hint: `${m} × 10 × ${h}` };
      return { prompt: `⛰️ ${m * h * 10} J stored lifting ${m} kg (g = 10). Height (m)?`, answer: h, tolerance: h * 0.03, hint: `h = E ÷ (m × g) = ${m * h * 10} ÷ ${m * 10}` };
    },
  },
  {
    id: "charge-flow",
    tiers: ["masters"],
    emoji: "⚡",
    title: "Charge = current × time",
    rule: "Q = I × t: charge (C) = current (A) × time (s). One amp = one coulomb every second.",
    why: "Current measures how much charge flows past each second, so the total charge is just rate × time. Always convert minutes to seconds first!",
    example: { q: "2 A for 1 minute", steps: ["1 minute = 60 s", "Q = 2 × 60", "= 120 C"] },
    make: () => {
      const i = rint(1, 10);
      const [t, label] = pick([[10, "10 s"], [30, "30 s"], [60, "1 minute"], [120, "2 minutes"], [300, "5 minutes"]] as const);
      if (Math.random() < 0.6) return { prompt: `⚡ ${i} A for ${label}. Charge (C)?`, answer: i * t, hint: `Q = I × t = ${i} × ${t} s` };
      return { prompt: `⚡ ${i * t} C flows in ${label}. Current (A)?`, answer: i, hint: `I = Q ÷ t = ${i * t} ÷ ${t} s` };
    },
  },
  {
    id: "specific-heat",
    tiers: ["masters"],
    emoji: "🫖",
    title: "Heating things up",
    rule: "ΔE = m × c × Δθ — mass × specific heat capacity × temperature rise.",
    why: "c is the energy needed to warm 1 kg by 1 °C. Double the mass or the temperature rise and you need double the energy. Water's huge c (4200) is why the sea warms up so slowly.",
    example: { q: "2 kg of water warmed by 5 °C", steps: ["m × c × Δθ = 2 × 4200 × 5", "= 42 000", "42 000 J"] },
    make: () => {
      const m = pick([0.5, 1, 2, 4] as const);
      const [mat, c] = pick([["water", 4200], ["aluminium", 900], ["iron", 450]] as const);
      const dt = pick([2, 5, 10, 20] as const);
      return { prompt: `🫖 ${m} kg of ${mat} (c = ${c}) warmed by ${dt} °C. Energy (J)?`, answer: m * c * dt, hint: `${m} × ${c} × ${dt}` };
    },
  },
  {
    id: "resistors",
    tiers: ["masters"],
    emoji: "〰️",
    title: "Combining resistors",
    rule: "Series: just ADD. Parallel pair: product ÷ sum (two equal ones → half of one). Parallel is always LESS than the smallest.",
    why: "In series, current has to push through each resistor in turn, so resistances add. In parallel, current gets extra paths, so the total resistance drops below any single branch.",
    example: { q: "6 Ω and 3 Ω in parallel", steps: ["Product ÷ sum", "18 ÷ 9", "= 2 Ω (less than 3 ✔)"] },
    make: () => {
      if (Math.random() < 0.4) {
        const a = rint(2, 20);
        const b = rint(2, 20);
        return { prompt: `〰️ ${a} Ω and ${b} Ω in series. Total (Ω)?`, answer: a + b, hint: "Series → add them." };
      }
      const [a, b] = pick([[6, 3], [12, 6], [4, 4], [10, 10], [20, 5], [12, 4], [6, 12], [8, 8], [30, 15]] as const);
      return { prompt: `〰️ ${a} Ω and ${b} Ω in parallel. Total (Ω)?`, answer: (a * b) / (a + b), tolerance: 1e-6, hint: `${a} × ${b} ÷ (${a} + ${b}) = ${a * b} ÷ ${a + b}` };
    },
  },
];
