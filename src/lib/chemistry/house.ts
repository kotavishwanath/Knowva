import { ELEMENTS } from "./elements";
import { HEAT_LABEL, RECIPES, type Recipe } from "./recipes";

export type Room = "kitchen" | "bathroom" | "living" | "garage" | "garden" | "body" | "beyond";

export const ROOMS: Record<Room, { label: string; emoji: string; tint: string; phrase: string }> = {
  kitchen: { label: "Kitchen", emoji: "🍳", tint: "#ffedd5", phrase: "in the kitchen" },
  bathroom: { label: "Bathroom", emoji: "🛁", tint: "#e0f2fe", phrase: "in the bathroom" },
  living: { label: "Living room", emoji: "🛋️", tint: "#ede9fe", phrase: "in the living room" },
  garage: { label: "Garage", emoji: "🧰", tint: "#e5e7eb", phrase: "in the garage" },
  garden: { label: "Garden", emoji: "🌳", tint: "#dcfce7", phrase: "in the garden" },
  body: { label: "Inside you", emoji: "🧍", tint: "#fce7f3", phrase: "inside your body" },
  beyond: { label: "Out in the world", emoji: "🌍", tint: "#fef9c3", phrase: "out in the wider world" },
};

export const ROOM_ORDER: Room[] = ["kitchen", "bathroom", "living", "garage", "garden", "body", "beyond"];

const ROOM_OF: Record<string, Room> = {
  nacl: "kitchen", h2o: "kitchen", co2: "kitchen", ch4: "kitchen", nahco3: "kitchen", glucose: "kitchen", kcl: "kitchen",
  ki: "kitchen", so2: "kitchen", theobromine: "kitchen", cuo: "kitchen", nh4cl: "kitchen", alum: "kitchen", al2o3: "kitchen",
  caco3: "kitchen", stainless: "kitchen", kaolin: "kitchen", coal2o4: "kitchen",
  naf: "bathroom", mgso4: "bathroom", sls: "bathroom", naclo: "bathroom", naoh: "bathroom", zno: "bathroom", talc: "bathroom", h2s: "bathroom",
  glass: "living", caso4: "living", licoo2: "living", ito: "living", ndfeb: "living", amo2: "living", agcl: "living", tio2: "living",
  brass: "living", ag2s: "living", hgs: "living", bronze: "living",
  steel: "garage", lifepo4: "garage", h2so4: "garage", wc: "garage", tin_nitride: "garage", sic: "garage", mno2: "garage", koh: "garage",
  ti64: "garage", cao: "garage", na2co3: "garage",
  rust: "garden", cuso4: "garden", nh4no3: "garden", kno3: "garden", srno3: "garden", nh3: "garden", cacl2: "garden", mgo: "garden",
  hcl: "body", ca3po42: "body", hydroxyapatite: "body", cysteine: "body", dna: "body", baso4: "body",
};

export function roomOf(recipeId: string): Room {
  return ROOM_OF[recipeId] ?? "beyond";
}

export function recipesInRoom(room: Room): Recipe[] {
  return RECIPES.filter((r) => roomOf(r.id) === room);
}

/** Progressive clues for a mystery compound — each one gives a bit more away, never the formula. */
export function mysteryClues(recipe: Recipe): string[] {
  const room = ROOMS[roomOf(recipe.id)];
  const req = recipe.requires;
  const conditions: string[] = [];
  if (req?.heat) conditions.push(`${HEAT_LABEL[req.heat].toLowerCase()} heat`);
  if (req?.highPressure) conditions.push("high pressure");
  if (req?.water) conditions.push("water");
  if (req?.catalyst) conditions.push("a catalyst");
  const [first, ...rest] = recipe.elements.map((s) => ELEMENTS[s]);
  return [
    `${room.emoji} You'll find me ${room.phrase}. ${recipe.where}`,
    `🧩 I'm made from ${recipe.elements.length} different elements.`,
    conditions.length ? `🔥 I only form with ${conditions.join(" + ")}.` : "🌡️ I form at room temperature — no extra help needed.",
    `🔤 One of my elements is ${first.name}.`,
    `🗝️ The rest: ${rest.map((e) => e.name).join(", ")}.`,
  ];
}

/** Picks a stable “next mystery” from the compounds not yet discovered. */
export function pickMystery(discovered: ReadonlySet<string>, seed: number): Recipe | null {
  const left = RECIPES.filter((r) => !discovered.has(r.id));
  if (left.length === 0) return null;
  return left[(seed * 7 + 3) % left.length];
}
