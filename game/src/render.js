// Letterfall's painter: turns game state into DOM. It never changes the rules.
import { COLUMNS, ROWS, TARGET_SCORE, LETTER_VALUES, MIN_WORD } from './config.js';
import { topLetters, trayWord, previewWord } from './state.js';

const $ = (id) => document.getElementById(id);

/** Streak tier label: the combo payoff, shown not just counted. */
function streakLabel(streak) {
  if (streak >= 5) return '🔥🔥 FEVER!';
  if (streak >= 3) return '🔥 ON FIRE';
  if (streak >= 2) return 'Warming up…';
  return '—';
}

/** Build the well's column elements once; tiles are re-created on every paint. */
export function createRenderer() {
  const well = $('well');
  const columnEls = [];
  for (let c = 0; c < COLUMNS; c += 1) {
    const column = document.createElement('div');
    column.className = 'column';
    well.appendChild(column);
    columnEls.push(column);
  }
  let lastCelebrated = '';
  return {
    draw(game, screen, best) {
      // HUD
      $('score').textContent = String(game.score);
      const seconds = Math.ceil(game.timeLeftMs / 1000);
      $('time').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      $('streak').textContent = `×${game.streak}`;
      $('wordsSub').textContent = `${game.wordsFound} word${game.wordsFound === 1 ? '' : 's'}`;
      $('streakFill').style.width = `${Math.min(100, (game.streak / 5) * 100)}%`;
      $('streakLabel').textContent = streakLabel(game.streak);
      $('streakBox').classList.toggle('hot', game.streak >= 3);
      $('streakBox').classList.toggle('fever', game.streak >= 5);
      $('progressFill').style.width = `${Math.min(100, (game.score / TARGET_SCORE) * 100)}%`;
      $('progressSub').textContent = game.score >= TARGET_SCORE ? 'target reached!' : `${TARGET_SCORE - game.score} to go`;
      // Live word preview: validity + points before the player commits.
      const preview = previewWord(game);
      const previewEl = $('preview');
      if (preview.word === '') {
        previewEl.textContent = 'Pick glowing letters — your word and its points preview here.';
        previewEl.className = 'preview';
      } else if (preview.kind === 'valid') {
        previewEl.textContent = `✓ “${preview.word}” is a real word — ${preview.points} pts if you check it now.`;
        previewEl.className = 'preview valid';
      } else if (preview.kind === 'short') {
        previewEl.textContent = `“${preview.word}” — keep going, words need ${MIN_WORD}+ letters.`;
        previewEl.className = 'preview short';
      } else {
        previewEl.textContent = `✗ “${preview.word}” is not in the word list yet.`;
        previewEl.className = 'preview invalid';
      }
      // Hint button: 3 per round, greyed out when spent or not playing.
      const hintBtn = $('hintBtn');
      hintBtn.textContent = `💡 Hint (${game.hintsLeft})`;
      hintBtn.disabled = game.hintsLeft === 0 || screen !== 'play';
      // Celebration banner: pops once per word found, then stays as the last word.
      const celebrateEl = $('celebrate');
      const celebrateKey = game.wordsFound > 0 ? `${game.wordsFound}:${game.lastWord}` : '';
      if (celebrateKey !== '' && celebrateKey !== lastCelebrated) {
        lastCelebrated = celebrateKey;
        celebrateEl.textContent = `🎉 “${game.lastWord}” +${game.lastPoints} pts!`;
        celebrateEl.classList.remove('pop');
        void celebrateEl.offsetWidth; // restart the pop animation
        celebrateEl.classList.add('pop');
      } else if (celebrateKey === '' && lastCelebrated !== '') {
        lastCelebrated = '';
        celebrateEl.textContent = '';
        celebrateEl.classList.remove('pop');
      }
      // Tray
      const tray = $('tray');
      tray.innerHTML = '';
      const word = trayWord(game);
      if (word === '') {
        const hint = document.createElement('span');
        hint.className = 'tray-empty';
        hint.textContent = screen === 'play'
          ? 'Click glowing top letters to build a word…'
          : 'Your word will appear here.';
        tray.appendChild(hint);
      } else {
        for (const letter of word) {
          const tile = document.createElement('span');
          tile.className = 'tray-letter';
          tile.textContent = letter;
          tray.appendChild(tile);
        }
      }
      // Well tiles: bottom-up, top tile glows, picked tiles turn green, hinted tiles pulse.
      const pickedColumns = new Set(game.tray.map((pick) => pick.column));
      const hintColumns = new Set(game.hint ? game.hint.columns : []);
      for (let c = 0; c < COLUMNS; c += 1) {
        const columnEl = columnEls[c];
        columnEl.innerHTML = '';
        const pile = game.columns[c];
        for (let r = 0; r < pile.length; r += 1) {
          const tile = document.createElement('div');
          const isTop = r === pile.length - 1;
          tile.className = 'tile' + (isTop ? ' top' : ' buried') + (pickedColumns.has(c) && isTop ? ' picked' : '')
            + (hintColumns.has(c) && isTop ? ' hint' : '');
          tile.dataset.column = String(c);
          tile.textContent = pile[r];
          const value = document.createElement('span');
          value.className = 'val';
          value.textContent = String(LETTER_VALUES[pile[r]] ?? 1);
          tile.appendChild(value);
          columnEl.appendChild(tile);
        }
      }
      // Danger glow when any column is one tile from overflowing.
      const tallest = Math.max(0, ...game.columns.map((column) => column.length));
      well.classList.toggle('danger', tallest >= ROWS - 1 && screen === 'play');
      // Message + overlays
      const message = $('message');
      message.textContent = game.message;
      message.className = `message ${game.messageKind === 'good' ? 'good' : game.messageKind === 'bad' ? 'bad' : ''}`;
      $('startScreen').classList.toggle('hidden', screen !== 'start');
      $('endScreen').classList.toggle('hidden', screen !== 'end');
      if (screen === 'end') {
        $('endTitle').textContent = game.won ? 'You win! 🎉' : 'Game over';
        $('endReason').textContent = game.endReason;
        $('endScore').textContent = String(game.score);
        $('endWords').textContent = String(game.wordsFound);
        $('endStreak').textContent = `×${game.bestStreak}`;
        $('endBest').textContent = String(best);
        $('endWord').textContent = game.lastWord
          ? `Last word: “${game.lastWord}” for ${game.lastPoints} points.`
          : 'No words found this round — the well fills fast, so start with short words!';
      }
      $('bestStart').textContent = String(best);
    },
  };
}
