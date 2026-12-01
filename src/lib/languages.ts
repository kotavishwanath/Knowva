/**
 * Language Quest: topic-linked vocabulary for German, Spanish, Italian and English.
 * Every pack is tied to concepts, so children meet words about whatever they are playing with.
 */

export const LANGS = ["de", "es", "it", "en"] as const;
export type Lang = (typeof LANGS)[number];
/** Languages shown as “Did you know?” side notes (English is the base language of the app). */
export const FOREIGN: readonly Lang[] = ["de", "es", "it"];

export const LANG_INFO: Record<Lang, { name: string; native: string; flag: string; voice: string; cheer: string; almost: string; hello: string }> = {
  de: { name: "German", native: "Deutsch", flag: "🇩🇪", voice: "de-DE", cheer: "Super!", almost: "Fast!", hello: "Hallo!" },
  es: { name: "Spanish", native: "Español", flag: "🇪🇸", voice: "es-ES", cheer: "¡Genial!", almost: "¡Casi!", hello: "¡Hola!" },
  it: { name: "Italian", native: "Italiano", flag: "🇮🇹", voice: "it-IT", cheer: "Bravo!", almost: "Quasi!", hello: "Ciao!" },
  en: { name: "English", native: "English", flag: "🇬🇧", voice: "en-GB", cheer: "Great!", almost: "Almost!", hello: "Hello!" },
};

export interface Word {
  id: string;
  e: string;
  en: string;
  de: string;
  es: string;
  it: string;
  /** No clear picture (e.g. “please”, “Monday”) — skip picture questions. */
  abstract?: boolean;
}

export type Phrase = Record<Lang, string>;

export interface Pack {
  id: string;
  title: string;
  emoji: string;
  /** Concepts whose activities show these words. */
  concepts: readonly string[];
  fact: string;
  words: readonly Word[];
  phrases: readonly Phrase[];
}

const w = (pack: string, e: string, en: string, de: string, es: string, it: string, abstract = false): Word => ({
  id: `${pack}.${en.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
  e,
  en,
  de,
  es,
  it,
  ...(abstract ? { abstract } : {}),
});

export const PACKS: readonly Pack[] = [
  {
    id: "hello",
    title: "Hello & Please",
    emoji: "👋",
    concepts: [],
    fact: "In Italian, “Ciao” means both hello AND goodbye!",
    words: [
      w("hello", "👋", "hello", "Hallo", "Hola", "Ciao", true),
      w("hello", "🚪", "goodbye", "Tschüss", "Adiós", "Arrivederci", true),
      w("hello", "🙏", "please", "Bitte", "Por favor", "Per favore", true),
      w("hello", "💐", "thank you", "Danke", "Gracias", "Grazie", true),
      w("hello", "✅", "yes", "Ja", "Sí", "Sì", true),
      w("hello", "❌", "no", "Nein", "No", "No", true),
      w("hello", "🧑‍🤝‍🧑", "friend", "der Freund", "el amigo", "l'amico"),
      w("hello", "😅", "sorry", "Entschuldigung", "Perdón", "Scusa", true),
    ],
    phrases: [
      { en: "My name is Bloop", de: "Ich heiße Bloop", es: "Me llamo Bloop", it: "Mi chiamo Bloop" },
      { en: "How are you?", de: "Wie geht es dir?", es: "¿Cómo estás?", it: "Come stai?" },
      { en: "I am fine, thank you", de: "Mir geht es gut, danke", es: "Estoy bien, gracias", it: "Sto bene, grazie" },
      { en: "Good morning", de: "Guten Morgen", es: "Buenos días", it: "Buongiorno" },
    ],
  },
  {
    id: "numbers",
    title: "Numbers 1–10",
    emoji: "🔢",
    concepts: ["counting-to-ten", "counting-composing", "mental-maths-tricks", "algebra-balance", "indices-surds", "probability", "data-handling"],
    fact: "German “drei”, Spanish “tres” and Italian “tre” all come from the same ancient word as English “three”.",
    words: [
      w("numbers", "1️⃣", "one", "eins", "uno", "uno"),
      w("numbers", "2️⃣", "two", "zwei", "dos", "due"),
      w("numbers", "3️⃣", "three", "drei", "tres", "tre"),
      w("numbers", "4️⃣", "four", "vier", "cuatro", "quattro"),
      w("numbers", "5️⃣", "five", "fünf", "cinco", "cinque"),
      w("numbers", "6️⃣", "six", "sechs", "seis", "sei"),
      w("numbers", "7️⃣", "seven", "sieben", "siete", "sette"),
      w("numbers", "8️⃣", "eight", "acht", "ocho", "otto"),
      w("numbers", "9️⃣", "nine", "neun", "nueve", "nove"),
      w("numbers", "🔟", "ten", "zehn", "diez", "dieci"),
    ],
    phrases: [
      { en: "I have three apples", de: "Ich habe drei Äpfel", es: "Tengo tres manzanas", it: "Ho tre mele" },
      { en: "Two plus two is four", de: "Zwei plus zwei ist vier", es: "Dos más dos son cuatro", it: "Due più due fa quattro" },
    ],
  },
  {
    id: "days",
    title: "Days & Time",
    emoji: "📅",
    concepts: ["telling-time", "patterns-sequences", "pendulum"],
    fact: "Spanish and Italian write the days with small letters (lunes, lunedì) — German uses a capital: Montag.",
    words: [
      w("days", "📅", "Monday", "Montag", "lunes", "lunedì", true),
      w("days", "📅", "Tuesday", "Dienstag", "martes", "martedì", true),
      w("days", "📅", "Wednesday", "Mittwoch", "miércoles", "mercoledì", true),
      w("days", "📅", "Thursday", "Donnerstag", "jueves", "giovedì", true),
      w("days", "📅", "Friday", "Freitag", "viernes", "venerdì", true),
      w("days", "📅", "Saturday", "Samstag", "sábado", "sabato", true),
      w("days", "📅", "Sunday", "Sonntag", "domingo", "domenica", true),
      w("days", "🕰️", "clock", "die Uhr", "el reloj", "l'orologio"),
    ],
    phrases: [
      { en: "Today is Monday", de: "Heute ist Montag", es: "Hoy es lunes", it: "Oggi è lunedì" },
      { en: "What time is it?", de: "Wie spät ist es?", es: "¿Qué hora es?", it: "Che ore sono?" },
      { en: "See you on Friday", de: "Bis Freitag", es: "Hasta el viernes", it: "A venerdì" },
    ],
  },
  {
    id: "colours",
    title: "Colours",
    emoji: "🎨",
    concepts: ["colour-mixing", "refraction-spectrum", "flame-tests", "acids-bases-ph", "sorting-matching"],
    fact: "In German, every noun starts with a capital letter — der Himmel (the sky), die Sonne (the sun).",
    words: [
      w("colours", "🔴", "red", "rot", "rojo", "rosso"),
      w("colours", "🟡", "yellow", "gelb", "amarillo", "giallo"),
      w("colours", "🔵", "blue", "blau", "azul", "blu"),
      w("colours", "🟢", "green", "grün", "verde", "verde"),
      w("colours", "🟠", "orange", "orange", "naranja", "arancione"),
      w("colours", "🟣", "purple", "lila", "morado", "viola"),
      w("colours", "⚪", "white", "weiß", "blanco", "bianco"),
      w("colours", "⚫", "black", "schwarz", "negro", "nero"),
    ],
    phrases: [
      { en: "The sky is blue", de: "Der Himmel ist blau", es: "El cielo es azul", it: "Il cielo è azzurro" },
      { en: "Red and yellow make orange", de: "Rot und Gelb ergeben Orange", es: "Rojo y amarillo hacen naranja", it: "Rosso e giallo fanno arancione" },
      { en: "I like green", de: "Ich mag Grün", es: "Me gusta el verde", it: "Mi piace il verde" },
    ],
  },
  {
    id: "shapes",
    title: "Shapes & Space",
    emoji: "🔷",
    concepts: ["shapes-everyday", "symmetry", "angles-reflection", "area-perimeter", "coordinates", "vectors", "trigonometry", "graphs-functions", "molecular-shapes"],
    fact: "German “Dreieck” (triangle) literally means “three-corner”: drei + Eck!",
    words: [
      w("shapes", "⭕", "circle", "der Kreis", "el círculo", "il cerchio"),
      w("shapes", "🟥", "square", "das Quadrat", "el cuadrado", "il quadrato"),
      w("shapes", "🔺", "triangle", "das Dreieck", "el triángulo", "il triangolo"),
      w("shapes", "⭐", "star", "der Stern", "la estrella", "la stella"),
      w("shapes", "❤️", "heart", "das Herz", "el corazón", "il cuore"),
      w("shapes", "▬", "rectangle", "das Rechteck", "el rectángulo", "il rettangolo"),
      w("shapes", "➖", "line", "die Linie", "la línea", "la linea"),
      w("shapes", "📐", "side", "die Seite", "el lado", "il lato", true),
    ],
    phrases: [
      { en: "The pizza is a circle", de: "Die Pizza ist ein Kreis", es: "La pizza es un círculo", it: "La pizza è un cerchio" },
      { en: "A triangle has three sides", de: "Ein Dreieck hat drei Seiten", es: "Un triángulo tiene tres lados", it: "Un triangolo ha tre lati" },
    ],
  },
  {
    id: "weather",
    title: "Water & Weather",
    emoji: "🌦️",
    concepts: ["water-cycle", "states-of-matter", "earth-atmosphere", "particle-model", "thermal-physics", "floating-density"],
    fact: "German glues words together: Regen (rain) + Bogen (bow) = Regenbogen (rainbow)!",
    words: [
      w("weather", "☀️", "sun", "die Sonne", "el sol", "il sole"),
      w("weather", "🌧️", "rain", "der Regen", "la lluvia", "la pioggia"),
      w("weather", "☁️", "cloud", "die Wolke", "la nube", "la nuvola"),
      w("weather", "❄️", "snow", "der Schnee", "la nieve", "la neve"),
      w("weather", "🧊", "ice", "das Eis", "el hielo", "il ghiaccio"),
      w("weather", "💧", "water", "das Wasser", "el agua", "l'acqua"),
      w("weather", "🌬️", "wind", "der Wind", "el viento", "il vento"),
      w("weather", "🌈", "rainbow", "der Regenbogen", "el arcoíris", "l'arcobaleno"),
    ],
    phrases: [
      { en: "It is raining", de: "Es regnet", es: "Está lloviendo", it: "Piove" },
      { en: "The ice is melting", de: "Das Eis schmilzt", es: "El hielo se derrite", it: "Il ghiaccio si scioglie" },
      { en: "It is sunny", de: "Es ist sonnig", es: "Hace sol", it: "C'è il sole" },
    ],
  },
  {
    id: "kitchen",
    title: "Kitchen Lab",
    emoji: "🍳",
    concepts: ["kitchen-reactions", "dissolving", "separating-mixtures", "fractions-sharing", "ratio-proportion", "everyday-compounds", "reaction-rates"],
    fact: "“Pizza” is the same word in all four languages — it came from Italy!",
    words: [
      w("kitchen", "🍎", "apple", "der Apfel", "la manzana", "la mela"),
      w("kitchen", "🍞", "bread", "das Brot", "el pan", "il pane"),
      w("kitchen", "🥛", "milk", "die Milch", "la leche", "il latte"),
      w("kitchen", "🍋", "lemon", "die Zitrone", "el limón", "il limone"),
      w("kitchen", "🥚", "egg", "das Ei", "el huevo", "l'uovo"),
      w("kitchen", "🧀", "cheese", "der Käse", "el queso", "il formaggio"),
      w("kitchen", "🧂", "salt", "das Salz", "la sal", "il sale"),
      w("kitchen", "🍕", "pizza", "die Pizza", "la pizza", "la pizza"),
    ],
    phrases: [
      { en: "I like pizza", de: "Ich mag Pizza", es: "Me gusta la pizza", it: "Mi piace la pizza" },
      { en: "Half of the pizza", de: "Die Hälfte der Pizza", es: "La mitad de la pizza", it: "La metà della pizza" },
      { en: "The lemon is sour", de: "Die Zitrone ist sauer", es: "El limón es ácido", it: "Il limone è aspro" },
    ],
  },
  {
    id: "shop",
    title: "Shopping & Money",
    emoji: "🛍️",
    concepts: ["measures-money", "percentages", "compound-interest", "quadratic-optimisation", "simultaneous-equations"],
    fact: "Spanish and Italian both say “caro” for expensive — and it also means “dear”!",
    words: [
      w("shop", "🏪", "shop", "der Laden", "la tienda", "il negozio"),
      w("shop", "💶", "money", "das Geld", "el dinero", "i soldi"),
      w("shop", "🪙", "coin", "die Münze", "la moneda", "la moneta"),
      w("shop", "🛍️", "bag", "die Tasche", "la bolsa", "la borsa"),
      w("shop", "🏷️", "price", "der Preis", "el precio", "il prezzo"),
      w("shop", "🎁", "present", "das Geschenk", "el regalo", "il regalo"),
      w("shop", "👍", "cheap", "billig", "barato", "economico", true),
      w("shop", "💎", "expensive", "teuer", "caro", "caro", true),
    ],
    phrases: [
      { en: "How much is it?", de: "Wie viel kostet das?", es: "¿Cuánto cuesta?", it: "Quanto costa?" },
      { en: "I would like an apple, please", de: "Ich möchte einen Apfel, bitte", es: "Quiero una manzana, por favor", it: "Vorrei una mela, per favore" },
      { en: "That is cheap", de: "Das ist billig", es: "Es barato", it: "È economico" },
    ],
  },
  {
    id: "motion",
    title: "Push, Pull & Go",
    emoji: "🚲",
    concepts: ["gravity-falling", "forces-braking", "balance-moments", "energy-conversion", "pressure", "physics-tricks"],
    fact: "Italian “veloce” (fast) is a cousin of English “velocity” — both come from Latin!",
    words: [
      w("motion", "⚽", "ball", "der Ball", "la pelota", "la palla"),
      w("motion", "🚗", "car", "das Auto", "el coche", "la macchina"),
      w("motion", "🚲", "bike", "das Fahrrad", "la bicicleta", "la bicicletta"),
      w("motion", "🪶", "feather", "die Feder", "la pluma", "la piuma"),
      w("motion", "⚡", "fast", "schnell", "rápido", "veloce", true),
      w("motion", "🐢", "slow", "langsam", "lento", "lento", true),
      w("motion", "🏋️", "heavy", "schwer", "pesado", "pesante", true),
      w("motion", "🫸", "push", "schieben", "empujar", "spingere", true),
    ],
    phrases: [
      { en: "The ball falls down", de: "Der Ball fällt herunter", es: "La pelota cae", it: "La palla cade" },
      { en: "The car is fast", de: "Das Auto ist schnell", es: "El coche es rápido", it: "La macchina è veloce" },
      { en: "The feather is light", de: "Die Feder ist leicht", es: "La pluma es ligera", it: "La piuma è leggera" },
    ],
  },
  {
    id: "space",
    title: "Space & Light",
    emoji: "🚀",
    concepts: ["escape-velocity", "light-shadows", "waves-sound"],
    fact: "Spanish and Italian both say “luna” for moon — from Latin, just like English “lunar”.",
    words: [
      w("space", "🌙", "moon", "der Mond", "la luna", "la luna"),
      w("space", "🪐", "planet", "der Planet", "el planeta", "il pianeta"),
      w("space", "🌍", "Earth", "die Erde", "la Tierra", "la Terra"),
      w("space", "🚀", "rocket", "die Rakete", "el cohete", "il razzo"),
      w("space", "💡", "light", "das Licht", "la luz", "la luce"),
      w("space", "👤", "shadow", "der Schatten", "la sombra", "l'ombra"),
      w("space", "🔦", "torch", "die Taschenlampe", "la linterna", "la torcia"),
      w("space", "🌌", "sky", "der Himmel", "el cielo", "il cielo"),
    ],
    phrases: [
      { en: "We fly to the moon", de: "Wir fliegen zum Mond", es: "Volamos a la luna", it: "Voliamo sulla luna" },
      { en: "The moon shines", de: "Der Mond scheint", es: "La luna brilla", it: "La luna splende" },
    ],
  },
  {
    id: "lab",
    title: "Science Lab",
    emoji: "🧪",
    concepts: ["magnets", "circuits", "electromagnetism", "chemical-bonding", "atomic-structure", "reaction-conditions", "energy-changes", "balancing-equations", "chemistry-tricks", "electrolysis", "organic-chemistry", "equilibrium", "metals-extraction", "radioactivity"],
    fact: "“Atom” comes from the Greek “atomos”, meaning “cannot be cut” — and it's almost the same word everywhere.",
    words: [
      w("lab", "🧲", "magnet", "der Magnet", "el imán", "la calamita"),
      w("lab", "🔋", "battery", "die Batterie", "la pila", "la batteria"),
      w("lab", "💡", "light bulb", "die Glühbirne", "la bombilla", "la lampadina"),
      w("lab", "⚛️", "atom", "das Atom", "el átomo", "l'atomo"),
      w("lab", "🔥", "fire", "das Feuer", "el fuego", "il fuoco"),
      w("lab", "🔩", "metal", "das Metall", "el metal", "il metallo"),
      w("lab", "🥵", "hot", "heiß", "caliente", "caldo", true),
      w("lab", "🥶", "cold", "kalt", "frío", "freddo", true),
    ],
    phrases: [
      { en: "The magnet pulls iron", de: "Der Magnet zieht Eisen an", es: "El imán atrae el hierro", it: "La calamita attira il ferro" },
      { en: "Switch on the light", de: "Mach das Licht an", es: "Enciende la luz", it: "Accendi la luce" },
      { en: "Fire burns", de: "Feuer brennt", es: "El fuego quema", it: "Il fuoco brucia" },
    ],
  },
  {
    id: "animals",
    title: "Animals",
    emoji: "🐾",
    concepts: ["sorting-matching", "counting-to-ten", "data-handling", "probability"],
    fact: "Italian “cane” (dog) is a cousin of English “canine” — both come from Latin “canis”.",
    words: [
      w("animals", "🐶", "dog", "der Hund", "el perro", "il cane"),
      w("animals", "🐱", "cat", "die Katze", "el gato", "il gatto"),
      w("animals", "🐰", "rabbit", "das Kaninchen", "el conejo", "il coniglio"),
      w("animals", "🐟", "fish", "der Fisch", "el pez", "il pesce"),
      w("animals", "🐦", "bird", "der Vogel", "el pájaro", "l'uccello"),
      w("animals", "🐘", "elephant", "der Elefant", "el elefante", "l'elefante"),
      w("animals", "🐭", "mouse", "die Maus", "el ratón", "il topo"),
      w("animals", "🐻", "bear", "der Bär", "el oso", "l'orso"),
    ],
    phrases: [
      { en: "The cat is small", de: "Die Katze ist klein", es: "El gato es pequeño", it: "Il gatto è piccolo" },
      { en: "I have a dog", de: "Ich habe einen Hund", es: "Tengo un perro", it: "Ho un cane" },
      { en: "The elephant is big", de: "Der Elefant ist groß", es: "El elefante es grande", it: "L'elefante è grande" },
    ],
  },
];

const PACK_MAP = new Map(PACKS.map((p) => [p.id, p]));
const WORD_MAP = new Map(PACKS.flatMap((p) => p.words.map((x) => [x.id, x] as const)));

export const getPack = (id: string) => PACK_MAP.get(id);
export const getWord = (id: string) => WORD_MAP.get(id);
export const isWordId = (id: string) => WORD_MAP.has(id);
export const isLang = (x: string): x is Lang => (LANGS as readonly string[]).includes(x);

const WORLD_DEFAULT: Record<string, string> = { maths: "numbers", physics: "motion", chemistry: "lab" };

/** Word packs that belong to a concept (falls back to a sensible pack for its world). */
export function packsForConcept(conceptId: string, world?: string): Pack[] {
  const found = PACKS.filter((p) => p.concepts.includes(conceptId));
  if (found.length) return found;
  const fallback = world ? getPack(WORLD_DEFAULT[world] ?? "hello") : undefined;
  return [fallback ?? PACKS[0]];
}

/** Lower-case, accent-free, punctuation-free text for lenient comparisons. */
export function normalize(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿¡?!.,;:"“”]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Drops a leading article so “der Kreis” and “Kreis” match when speaking. */
export function stripArticle(s: string): string {
  return s.replace(/^(der|die|das|ein|eine|el|la|los|las|un|una|il|lo|gli|le|i|the|a|an)\s+/i, "").replace(/^l['’]/i, "");
}

/** Phrase → word tiles for “build the sentence” exercises. */
export function tiles(sentence: string): string[] {
  return sentence.replace(/[¿¡?!.,]/g, "").split(/\s+/).filter(Boolean);
}

/* ───────── Saved progress (server-side, per learner) ───────── */

export interface WordProgress {
  /** strength 0–5 → next review after 0, 1, 3, 7, 14, 30 days */
  s: number;
  due: string;
  seen: number;
  ok: number;
}

export interface LangProgress {
  words: Record<string, WordProgress>;
  /** packId → crowns 0–3 */
  crowns: Record<string, number>;
  xp: number;
  lessons: number;
}

export interface LanguageState {
  target: Lang | null;
  streak: { count: number; last: string | null };
  langs: Partial<Record<Lang, LangProgress>>;
}

export const REVIEW_DAYS = [0, 1, 3, 7, 14, 30] as const;

export const emptyLanguageState = (): LanguageState => ({ target: null, streak: { count: 0, last: null }, langs: {} });

/** Words with strength ≥ 1 count as “learned”. */
export const learnedCount = (p?: LangProgress) => Object.values(p?.words ?? {}).filter((x) => x.s >= 1).length;
