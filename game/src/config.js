// Letterfall: tuning constants for the word well.
// One file, one job: every number the game balances on lives here.
export const COLUMNS = 7;
export const ROWS = 8;
export const MIN_WORD = 3;
export const ROUND_SECONDS = 150;
export const TARGET_SCORE = 150;
export const DROP_START_MS = 1600;
export const DROP_END_MS = 900;
export const BEST_KEY = 'letterfall-best';
export const HINTS_PER_ROUND = 3;

// Scrabble-style letter values: rare letters pay more.
export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// English-frequency bag: common letters fall more often, so real words stay formable.
export const LETTER_BAG =
  'AAAAAAAAABBCCDDDDEEEEEEEEEEEEFFGGGHHIIIIIIIIIJKLLLLMMNNNNNNOOOOOOOOPPQRRRRRRSSSSTTTTTTUUUUVVWWXYYZ';
