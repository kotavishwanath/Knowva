/**
 * Child-safe nicknames: kids pick from generated combos instead of typing a name,
 * so no personal data or inappropriate text ever reaches the leaderboard.
 */
export const ADJECTIVES = [
  "Bouncy", "Brave", "Bubbly", "Clever", "Cosmic", "Curious", "Dazzling", "Fizzy", "Giggly",
  "Glowing", "Happy", "Jolly", "Lucky", "Mighty", "Nimble", "Quantum", "Rapid", "Sparkly",
  "Speedy", "Sunny", "Super", "Swift", "Twinkly", "Wobbly", "Zappy", "Zesty",
] as const;

export const ANIMALS = [
  "Axolotl", "Badger", "Capybara", "Dolphin", "Falcon", "Gecko", "Hedgehog", "Koala", "Lemur",
  "Llama", "Narwhal", "Octopus", "Otter", "Panda", "Penguin", "Puffin", "Quokka", "Rabbit",
  "Sloth", "Tiger", "Tortoise", "Wombat", "Yak", "Zebra",
] as const;

const ADJ = new Set<string>(ADJECTIVES);
const ANI = new Set<string>(ANIMALS);

export function isSafeNickname(nickname: string): boolean {
  const [adj, animal, ...rest] = nickname.split(" ");
  return rest.length === 0 && ADJ.has(adj) && ANI.has(animal ?? "");
}

/** Deterministic picks from a seed (used for SSR-safe initial suggestions). */
export function nicknameFromSeed(seed: number): string {
  const a = ADJECTIVES[Math.abs(seed) % ADJECTIVES.length];
  const b = ANIMALS[Math.abs(Math.floor(seed / ADJECTIVES.length)) % ANIMALS.length];
  return `${a} ${b}`;
}
