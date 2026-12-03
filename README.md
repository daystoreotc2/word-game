# Letterfall — the word well

A small, original word game for desktop Chrome. No install, no network: serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) and play.

## The game

Letters rain into a well of 7 columns. A column that fills to the top ends the game — so you race the falling letters.

**The twist:** only the *top* letter of each column glows, and only glowing letters can be picked. The letters underneath are buried until the word above them is cleared. Every word you spell *unlocks* the letters beneath it, so the best word is often the one that frees the letter you need next.

## How to play

1. Letters rain into 7 columns. A column that fills to the top ends the game.
2. Click a glowing top tile — or type its letter — to add it to your word. Each column gives at most one letter per word.
3. Build a word of 3+ letters, then press **Check word** (or Enter). Real words score; anything else breaks your streak.
4. Score = letter values + 5 per extra letter + a streak bonus for words in a row. Rare letters (Q, Z, J, X) pay most.
5. **Win** by reaching **150 points** before the 2:30 timer ends. Lose if the well overflows or time runs out short of 150.

Controls: click / type letters, **Enter** checks the word, **Backspace** undoes a pick, **Esc** clears the tray, **P** pauses. Best score is kept in the browser.

## Files

- `game/index.html` — the page; `game/style.css` — all styling
- `game/src/config.js` — tuning (columns, timer, target, letter values)
- `game/src/words.js` — the accepted word list
- `game/src/random.js` — seeded random source (replayable games)
- `game/src/state.js` — the rules: falling, picking, scoring, win/lose
- `game/src/render.js` — paints state into the DOM
- `game/src/input.js` — mouse + keyboard controls
- `game/src/shots.js` — autopilot that stages the screenshots from real play
- `game/src/main.js` — boot + game loop + `?shot=` staging
- `main.ts` — hands `game/` + `screenshots/` in as the entry dossier
- `screenshots/` — 3 real renders: start (how to play), mid-round, end of round

## License

MIT — see `LICENSE`.
