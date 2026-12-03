// Letterfall's controls: mouse clicks on tiles and buttons, plus keyboard.
// It only reports what the player did; main.js decides what it means.
import { pickLetter, topLetters } from './state.js';

export const ACTION_START = 1;
export const ACTION_CHECK = 2;
export const ACTION_CLEAR = 4;
export const ACTION_UNPICK = 8;
export const ACTION_PAUSE = 16;
export const ACTION_HELP = 32;
export const ACTION_HINT = 64;

/** Wire the page's buttons and keys. `onTile(column)` fires for a tile click.
 * `getGame` returns the current game, since a restart replaces the game object. */
export function createInput(getGame, onTile) {
  let actions = 0;
  const queue = (flag) => { actions |= flag; };
  document.getElementById('well').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile.top');
    if (tile) onTile(Number(tile.dataset.column));
  });
  document.getElementById('checkBtn').addEventListener('click', () => queue(ACTION_CHECK));
  document.getElementById('hintBtn').addEventListener('click', () => queue(ACTION_HINT));
  document.getElementById('clearBtn').addEventListener('click', () => queue(ACTION_CLEAR));
  document.getElementById('startBtn').addEventListener('click', () => queue(ACTION_START));
  document.getElementById('againBtn').addEventListener('click', () => queue(ACTION_START));
  document.getElementById('helpBtn').addEventListener('click', () => queue(ACTION_HELP));
  document.getElementById('closeHelpBtn').addEventListener('click', () => queue(ACTION_HELP));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') queue(ACTION_CHECK);
    else if (event.key === 'Backspace') { queue(ACTION_UNPICK); event.preventDefault(); }
    else if (event.key === 'Escape') queue(ACTION_CLEAR);
    else if (event.key.toLowerCase() === 'p') queue(ACTION_PAUSE);
    else if (/^[a-zA-Z]$/.test(event.key)) {
      // Typing a letter picks the first glowing top tile showing it.
      const game = getGame();
      const letter = event.key.toUpperCase();
      const tops = topLetters(game);
      for (let c = 0; c < tops.length; c += 1) {
        if (tops[c] === letter && !game.tray.some((pick) => pick.column === c)) {
          onTile(c);
          break;
        }
      }
    }
  });
  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    pick(column) {
      return pickLetter(getGame(), column);
    },
  };
}
