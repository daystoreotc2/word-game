// The screenshot scenes behind ?shot=start|play|end.
// Each one plays the real rules forward from a fresh game, steered by a simple
// autopilot that spells the best word the glowing top letters allow, so every
// frame is what a short game really looks like — and the same seed always
// gives the same frame.
import { WORDS } from './words.js';
import { createGame, dropLetter, pickLetter, submitWord, tick, topLetters } from './state.js';
import { createRandom } from './random.js';

const STEP_MS = 100;

/** The best word the glowing top letters can spell right now, longest first. */
function bestWordFromTops(game) {
  const tops = topLetters(game);
  const available = tops.filter((letter) => letter !== null);
  if (available.length < 3) return null;
  let best = null;
  for (const word of WORDS) {
    if (word.length < 3 || word.length > available.length) continue;
    const pool = [...available];
    let ok = true;
    for (const letter of word) {
      const at = pool.indexOf(letter);
      if (at === -1) { ok = false; break; }
      pool.splice(at, 1);
    }
    if (ok && (best === null || word.length > best.length)) best = word;
  }
  return best;
}

/** Play one autopilot move: pick the best word's tiles (in word order) and check it. */
function autopilotMove(game) {
  const word = bestWordFromTops(game);
  if (word === null) return;
  const tops = topLetters(game);
  const used = new Set();
  for (const letter of word) {
    for (let c = 0; c < tops.length; c += 1) {
      if (!used.has(c) && tops[c] === letter) {
        used.add(c);
        pickLetter(game, c);
        break;
      }
    }
  }
  submitWord(game);
}

/** Advance `game` by `seconds` of play, letting the autopilot spell a word
 * every `moveEveryMs` — a slower autopilot plays like a person and leaves
 * the well fuller, which is what the mid-round screenshot wants to show. */
function simulate(game, seconds, moveEveryMs = 500) {
  let sinceMoveMs = 0;
  for (let elapsed = 0; elapsed < seconds * 1000 && !game.over; elapsed += STEP_MS) {
    tick(game, STEP_MS);
    sinceMoveMs += STEP_MS;
    if (sinceMoveMs >= moveEveryMs && !game.over) {
      autopilotMove(game);
      sinceMoveMs = 0;
    }
  }
}

/**
 * Set the game to the named scene and return the screen to draw over it.
 * start: a fresh well with letters already falling. play: mid-round, words
 * being found. end: a finished round, win or lose, played to its real end.
 */
export function stageShot(name, seed) {
  const game = createGame(createRandom(seed));
  if (name === 'play') {
    for (let i = 0; i < 14; i += 1) dropLetter(game);
    simulate(game, 25, 2000);
    return { game, screen: game.over ? 'end' : 'play' };
  }
  if (name === 'end') {
    simulate(game, 150);
    return { game, screen: 'end' };
  }
  for (let i = 0; i < 14; i += 1) dropLetter(game);
  return { game, screen: 'start' };
}
