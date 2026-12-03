// Letterfall's rules, with no DOM in sight: the well, the falling letters,
// the word tray, scoring, streaks, and the win/lose conditions.
// render.js paints this state; input.js drives it; shots.js plays it by autopilot.
import {
  COLUMNS, ROWS, MIN_WORD, ROUND_SECONDS, TARGET_SCORE,
  DROP_START_MS, DROP_END_MS, LETTER_BAG, LETTER_VALUES, HINTS_PER_ROUND,
} from './config.js';
import { WORDS, WORD_SET } from './words.js';

/** A fresh game: an empty well, a full clock, and a target to chase. */
export function createGame(rng) {
  return {
    rng,
    columns: Array.from({ length: COLUMNS }, () => []),
    tray: [], // { column, letter } in the order the player picked them
    score: 0,
    streak: 0,
    bestStreak: 0,
    wordsFound: 0,
    timeLeftMs: ROUND_SECONDS * 1000,
    dropMs: DROP_START_MS,
    dropTimerMs: DROP_START_MS,
    over: false,
    won: false,
    endReason: '',
    message: 'Pick the glowing top letters to build a word.',
    messageKind: 'info',
    lastWord: '',
    lastPoints: 0,
    dropped: 0,
    hintsLeft: HINTS_PER_ROUND,
    hint: null, // { word, columns } while a hint is on screen, else null
  };
}

/** The letters a player may pick right now: the top tile of each column. */
export function topLetters(game) {
  return game.columns.map((column) => (column.length === 0 ? null : column[column.length - 1]));
}

/** How fast letters fall now: quicker as the clock runs down. */
export function dropIntervalMs(game) {
  const elapsed = 1 - game.timeLeftMs / (ROUND_SECONDS * 1000);
  return DROP_START_MS + (DROP_END_MS - DROP_START_MS) * elapsed;
}

/** Drop one letter into a random column. A full column ends the game. */
export function dropLetter(game) {
  const column = Math.floor(game.rng.next() * COLUMNS);
  const letter = game.rng.pick(LETTER_BAG);
  game.columns[column].push(letter);
  game.dropped += 1;
  if (game.columns[column].length >= ROWS) {
    game.over = true;
    game.won = false;
    game.endReason = `The well overflowed in column ${column + 1}.`;
    game.message = 'The well overflowed! Clear words faster to keep the letters down.';
    game.messageKind = 'bad';
  }
  return { column, letter };
}

/** Pick the top letter of a column into the tray. Returns false when it is not playable. */
export function pickLetter(game, column) {
  if (game.over) return false;
  const pile = game.columns[column];
  if (pile.length === 0) return false;
  if (game.tray.some((pick) => pick.column === column)) return false;
  game.tray.push({ column, letter: pile[pile.length - 1] });
  game.hint = null; // a pick means the player is following (or ignoring) the hint
  return true;
}

/** Take the most recent pick back out of the tray. */
export function unpickLast(game) {
  game.tray.pop();
  game.hint = null;
}

/** Empty the tray without scoring, keeping the letters where they are. */
export function clearTray(game) {
  game.tray = [];
  game.hint = null;
}

/** The word the tray spells right now. */
export function trayWord(game) {
  return game.tray.map((pick) => pick.letter).join('');
}

/**
 * Live preview of the tray: is it a real word yet, and what would it score
 * if checked right now? Pure read — it never changes the game.
 */
export function previewWord(game) {
  const word = trayWord(game);
  if (word.length < MIN_WORD) return { word, kind: 'short', points: null };
  if (!WORD_SET.has(word)) return { word, kind: 'invalid', points: null };
  return { word, kind: 'valid', points: scoreWord(word, game.streak) };
}

/**
 * The best word the glowing top letters can spell right now, longest first,
 * with the columns to pick (in word order). Null when no word is possible.
 * Shared by the hint button and the screenshot autopilot, so both agree.
 */
export function bestWordFromTops(game) {
  const tops = topLetters(game);
  const available = tops.filter((letter) => letter !== null);
  if (available.length < MIN_WORD) return null;
  let best = null;
  for (const word of WORDS) {
    if (word.length < MIN_WORD || word.length > available.length) continue;
    const pool = [...available];
    let ok = true;
    for (const letter of word) {
      const at = pool.indexOf(letter);
      if (at === -1) { ok = false; break; }
      pool.splice(at, 1);
    }
    if (ok && (best === null || word.length > best.length)) best = word;
  }
  if (best === null) return null;
  const columns = [];
  const used = new Set();
  for (const letter of best) {
    for (let c = 0; c < tops.length; c += 1) {
      if (!used.has(c) && tops[c] === letter) { used.add(c); columns.push(c); break; }
    }
  }
  return { word: best, columns };
}

/**
 * Spend one hint: outline a word the glowing tops can spell. Costs nothing
 * when no word is possible or no hints are left — the player is never charged
 * for a hint that does not help.
 */
export function useHint(game) {
  if (game.over) return { ok: false, reason: 'over' };
  if (game.hintsLeft <= 0) {
    game.message = 'No hints left this round — the glowing tops are all you have.';
    game.messageKind = 'bad';
    return { ok: false, reason: 'none' };
  }
  const found = bestWordFromTops(game);
  if (found === null) {
    game.message = 'No word in the glowing tops right now — wait for more letters to fall.';
    game.messageKind = 'info';
    return { ok: false, reason: 'noword' };
  }
  game.hintsLeft -= 1;
  game.hint = found;
  game.message = `Hint: try “${found.word}” — its glowing tiles are outlined. ${game.hintsLeft} hint${game.hintsLeft === 1 ? '' : 's'} left.`;
  game.messageKind = 'info';
  return { ok: true, ...found, hintsLeft: game.hintsLeft };
}

/** Score a word: letter values, a length bonus, and a streak bonus. */
export function scoreWord(word, streak) {
  const letters = [...word].reduce((sum, letter) => sum + (LETTER_VALUES[letter] ?? 1), 0);
  const lengthBonus = Math.max(0, word.length - MIN_WORD) * 5;
  const streakBonus = streak * 2;
  return letters + lengthBonus + streakBonus;
}

/**
 * Submit the tray as a word. A real word clears its tiles, the tiles above drop,
 * and the streak grows; a dud shakes the tray and breaks the streak.
 */
export function submitWord(game) {
  if (game.over) return { ok: false, reason: 'over' };
  game.hint = null;
  const word = trayWord(game);
  if (word.length < MIN_WORD) {
    game.message = `“${word || '—'}” is too short — words need at least ${MIN_WORD} letters.`;
    game.messageKind = 'bad';
    return { ok: false, reason: 'short' };
  }
  if (!WORD_SET.has(word)) {
    game.streak = 0;
    game.message = `“${word}” is not in the word list. Streak lost.`;
    game.messageKind = 'bad';
    game.tray = [];
    return { ok: false, reason: 'unknown' };
  }
  const points = scoreWord(word, game.streak);
  // Clear the picked tiles: remove each column's top tile, in tray order.
  for (const pick of game.tray) game.columns[pick.column].pop();
  game.score += points;
  game.streak += 1;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  game.wordsFound += 1;
  game.lastWord = word;
  game.lastPoints = points;
  game.message = `“${word}” scores ${points}! ${game.streak > 1 ? `Streak ×${game.streak} — keep going!` : 'Nice word.'}`;
  game.messageKind = 'good';
  game.tray = [];
  if (game.score >= TARGET_SCORE) {
    game.over = true;
    game.won = true;
    game.endReason = `You reached ${TARGET_SCORE} points with ${Math.ceil(game.timeLeftMs / 1000)}s to spare.`;
    game.message = `You win! “${word}” took you past ${TARGET_SCORE} points.`;
  }
  return { ok: true, word, points };
}

/** Advance the clock and the falling letters by `dtMs`. Call only while playing. */
export function tick(game, dtMs) {
  if (game.over) return;
  game.timeLeftMs = Math.max(0, game.timeLeftMs - dtMs);
  game.dropMs = dropIntervalMs(game);
  game.dropTimerMs -= dtMs;
  while (game.dropTimerMs <= 0 && !game.over) {
    dropLetter(game);
    game.dropTimerMs += game.dropMs;
  }
  if (!game.over && game.timeLeftMs <= 0) {
    game.over = true;
    game.won = game.score >= TARGET_SCORE;
    game.endReason = game.won
      ? `You reached ${TARGET_SCORE} points as time ran out.`
      : `Time ran out at ${game.score} of ${TARGET_SCORE} points.`;
    game.message = game.won ? 'You win — right on the buzzer!' : 'Time up! So close — play again and chase the target.';
    game.messageKind = game.won ? 'good' : 'bad';
  }
}
