// A tiny seeded random source, so a ?seed=N game (and every screenshot) replays exactly.
export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return {
    next() {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    },
    pick(text) {
      return text[Math.floor(this.next() * text.length)];
    },
  };
}
