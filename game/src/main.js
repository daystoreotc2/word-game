// Boot and the one loop: input is read every frame, the well advances in real
// time while playing, and the renderer paints what is there. The game moves
// between four screens: start, play, paused and end.
//
// ?seed=N fixes the falling pattern. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it, and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createGame, clearTray, pickLetter, submitWord, tick, unpickLast, useHint } from './state.js';
import { createRenderer } from './render.js';
import {
  ACTION_CHECK, ACTION_CLEAR, ACTION_HELP, ACTION_HINT, ACTION_PAUSE, ACTION_START, ACTION_UNPICK, createInput,
} from './input.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const status = document.getElementById('status');
const renderer = createRenderer();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, seed);
  const best = Math.max(readBest(), scene.game.score);
  renderer.draw(scene.game, scene.screen, best);
  window.__shotReady = true;
}

function runGame() {
  let game = createGame(createRandom(seed));
  let screen = 'start';
  let helpOpen = false;
  let best = readBest();
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game = createGame(createRandom(Math.floor(Math.random() * 4294967296)));
    screen = 'play';
    helpOpen = false;
    announce('Playing. Reach 150 points before the timer ends.');
  }

  function endGame() {
    screen = 'end';
    if (game.score > best) {
      best = game.score;
      saveBest(best);
    }
    announce(game.won ? `You win! Score ${game.score}.` : `Game over. Score ${game.score}. Best ${best}.`);
  }

  const input = createInput(() => game, (column) => {
    if (screen === 'play' && !helpOpen) pickLetter(game, column);
  });

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_START && (screen === 'start' || screen === 'end')) startGame();
    else if (actions & ACTION_CHECK && screen === 'play' && !helpOpen) {
      const result = submitWord(game);
      if (result.ok) announce(`“${result.word}” scores ${result.points}. Score ${game.score}.`);
      else announce(game.message);
    } else if (actions & ACTION_CLEAR && screen === 'play') clearTray(game);
    else if (actions & ACTION_HINT && screen === 'play' && !helpOpen) {
      const result = useHint(game);
      announce(result.ok ? `Hint: try ${result.word}.` : game.message);
    } else if (actions & ACTION_UNPICK && screen === 'play') unpickLast(game);
    else if (actions & ACTION_HELP) {
      helpOpen = !helpOpen;
      document.getElementById('helpScreen').classList.toggle('hidden', !helpOpen);
    } else if (actions & ACTION_PAUSE && screen === 'play') {
      screen = 'paused';
      announce('Paused. Press P to resume.');
    } else if (actions & ACTION_PAUSE && screen === 'paused') {
      screen = 'play';
      announce('Playing.');
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dtMs = Math.min(now - last, 250);
    last = now;
    handleActions();
    if (screen === 'play' && !helpOpen) {
      tick(game, dtMs);
      if (game.over) endGame();
    }
    renderer.draw(game, screen === 'paused' ? 'play' : screen, best);
    if (screen === 'paused') {
      const message = document.getElementById('message');
      message.textContent = 'Paused — press P or click to resume.';
      message.className = 'message';
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === 'play') {
      screen = 'paused';
      announce('Paused.');
    }
  });

  announce('Letterfall. Press Start to play.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
