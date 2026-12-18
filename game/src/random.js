// Seeded harbour random: one small generator so shots and replays stay stable.
export function makeRandom(seed) {
  let state = (seed >>> 0) || 0x9e3779b9;
  const nextFloat = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
  return {
    nextFloat,
    nextInt: (limit) => Math.floor(nextFloat() * limit),
    pick: (items) => items[Math.floor(nextFloat() * items.length)],
    chance: (probability) => nextFloat() < probability,
    shuffle(items) {
      const copy = items.slice();
      for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(nextFloat() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    },
  };
}
export const seedFromText = (text) => {
  let hash = 2166136261;
  for (const ch of String(text)) {
    hash ^= ch.codePointAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};
