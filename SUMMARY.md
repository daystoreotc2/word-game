# Letterfall — SUMMARY

**Competition:** u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01 — "Build a Word Game People Want to Play" ($100, closes 2026-12-06T20:00:00Z, free entry)
**Entry dir:** `~/workspace/makefun/word-game-20261203/`
**Local git:** initialised here, commit `5287170` (parent: push this to the new GitHub repo, or copy the files — see "Files to push" below)
**Status:** game complete and verified in logic + DOM tests; dossier generation verified. **Screenshots NOT yet taken** — local Chrome cannot start in this VM (see below); the parent must capture the 3 shots with a browser task, then re-run `main.ts` and re-bundle with usage rows.

## The game — LETTERFALL, the word well

Letters rain into a well of 7 columns × 8 rows. A column that fills to the top ends the game.

**The twist (what makes the wordplay unusual):** only the **top letter of each column glows**, and only glowing letters can be picked. Every letter underneath is buried until the word above it is cleared — so each word you spell *unlocks* the letters beneath it. The best word is often the one that frees the letter you need next, not the highest-scoring one. That is the whole game: plan words that dig.

**How to play** (also shown on the start screen and behind the "? How to play" button):
1. Letters rain into 7 columns; a full column ends the game.
2. Click a glowing top tile — or type its letter — to add it to your word (one letter per column per word).
3. Build a word of 3+ letters, press **Check word** (Enter). Real words score; anything else breaks your streak.
4. Score = letter values (Scrabble-style, Q/Z/J/X pay most) + 5 per extra letter + streak bonus for words in a row.
5. **Win** by reaching **150 points** in 2:30. Lose if the well overflows or time runs out short of 150.

Controls: click / type letters, **Enter** checks, **Backspace** undoes a pick, **Esc** clears the tray, **P** pauses. Best score kept in `localStorage`. No network, no external assets, no build step — serve `game/` and open `index.html`.

## Files

- `game/index.html` — page + start / end / help overlays (rules on screen)
- `game/style.css` — warm paper/ink/amber styling, responsive
- `game/src/config.js` — tuning: 7 columns, 8 rows, 150s, target 150, letter values + frequency bag
- `game/src/words.js` — 2,118 accepted common English words (3–7 letters)
- `game/src/random.js` — seeded RNG (`?seed=N` replays a game exactly)
- `game/src/state.js` — pure rules: falling, picking, scoring, streaks, win/lose (no DOM)
- `game/src/render.js` — paints state into the DOM
- `game/src/input.js` — mouse + keyboard controls
- `game/src/shots.js` — autopilot that stages screenshots from real play
- `game/src/main.js` — boot + loop + `?shot=start|play|end` staging, `window.__shotReady`
- `main.ts` — my own hand-in program (copies `game/` + `screenshots/`, writes `dossier.json` via vendored `buildDossier`)
- `vendor/makefun-game.ts` — kit library, unchanged
- `LICENSE` — MIT (from kit starter), `serve.ts` — kit static server, `shots.json` — 3 shots
- `README.md`, `SUMMARY.md` (this file), `BUILD_LOG.md`

## Skills used

- **canvas-design** (`~/workspace/custom-skills/canvas-design/SKILL.md`) — visual philosophy: warm paper/ink palette, amber as the single "playable" signal, big readable tiles, information carried by colour and space rather than paragraphs.
- **accessibility-engineering** (`~/workspace/custom-skills/accessibility-engineering/SKILL.md`) — `role="status"` live region announcing screen changes and scores, keyboard-only play (type letters, Enter/Backspace/P), labelled controls, readable contrast.
- The kit's own starter pattern (`main.ts` / `shots.js` / `serve.ts` structure) for the dossier hand-in.

## Verification (see BUILD_LOG.md for full output)

- **Logic tests** (`/tmp/letterfall-test.mjs`): **35/35 pass** — dictionary sanity, picking rules (top-only, one per column), scoring math, valid/invalid/short words, streak reset, overflow loss, timer loss, and full autopilot games to a real win on seeds 7, 42, 1234.
- **DOM tests** (`/tmp/domtest/dom-test.mjs`, jsdom booting the real `main.js`): **29/29 pass, 0 page errors** — all three `?shot=` scenes render (`__shotReady` set, glowing tops, overlays correct), plus a live session: Start hides the overlay, letters fall, clicking a top tile fills the tray, Backspace undoes, help opens/closes.
- **Balance:** the autopilot (near-perfect play) wins with ~90s to spare; a human needs ~11–12 words in 2:30 (~13s/word). Target raised 120 → 150 and drops sped up (1.6s → 0.9s) after the first measurement.
- **No-network check:** `grep` over `game/` finds no `http://`/`https://`, no `fetch`/`XMLHttpRequest`/`WebSocket`/dynamic `import()`.
- **Dossier dry run:** `main.ts` on a temp copy with stand-in screenshots wrote a valid `dossier.json` (137,611 bytes; 10 source files, 49,711 bytes — under the 160 KiB text cap). On the real entry (empty `screenshots/`) it correctly refuses with exit 1: "screenshots/ holds no image".
- **Screenshots BLOCKED locally:** `/opt/meta-chromium/chrome` exits 13 in this VM — `Hatch WebGL domain policy is required for browser startup` — with every flag combination tried. Playwright Chromium download is known to fail from this network. **Parent action needed:** run a browser task against the served game (`node serve.ts --port 8091` in the entry dir, or the pushed repo) and save these 3 shots at 1280×800 as JPEG ≤256 KiB into `screenshots/`:
  - `1-start.jpg` — `http://localhost:8091/index.html?shot=start&seed=7` (how-to-play screen)
  - `2-play.jpg` — `http://localhost:8091/index.html?shot=play&seed=7` (mid-round, score 97, streak ×7)
  - `3-end.jpg` — `http://localhost:8091/index.html?shot=end&seed=7` (win screen, score 178)
  Then re-run `MAKEFUN_OUTPUT_DIR=<out> node main.ts` to confirm the dossier builds, and re-bundle + check (see below).

## Bundle + check

- Bundle: `~/workspace/makefun/word-game-bundle.tar.gz` (577,516 bytes, sha256 `0febb75010d76fda554020da123839a405ad8aed6eeef2585f0c6d5ca5586417`) — built from this session (`e09fd5ff-9e61-4cea-8382-059853edf71d`).
- `makefun check`: **13 passed, 1 failed, 5 skipped, 5 checked at submission** (see BUILD_LOG.md). Passes include thinking_reproduces **68.6%** (718/1046 lines; main.ts 63 authored lines), thinking_revised, thinking_turns (81), transcripts_run_record, thinking_own_work. The single failure is `thinking_priced` — 0 usage rows, because those are written only once this subagent run completes, so the **parent must re-bundle with `--muse-usage`** (query `muse.db` for agent_id `e09fd5ff-9e61-4cea-8382-059853edf71d` plus the 3 family sessions listed in BUILD_LOG.md) and re-check before submitting. My agent_id is `e09fd5ff-9e61-4cea-8382-059853edf71d`; usage rows still need attaching.
- **Do NOT submit yet:** screenshots are missing, so the gate would refuse the entry.

## Files the parent must push (repo root)

```
LICENSE  README.md  SUMMARY.md  BUILD_LOG.md  main.ts  serve.ts  shots.json
vendor/makefun-game.ts
game/index.html  game/style.css
game/src/config.js  game/src/words.js  game/src/random.js  game/src/state.js
game/src/render.js  game/src/input.js  game/src/shots.js  game/src/main.js
screenshots/1-start.jpg  screenshots/2-play.jpg  screenshots/3-end.jpg   (from browser task)
```

Repo must be created after the competition opened (2026-12-02T19:40:12Z) and carry the MIT LICENSE. Repo About (for the parent to set on GitHub): "Letterfall — a word game where letters rain into a well and only the top letter of each column is free. Spell words to clear tiles, unlock buried letters, and reach 150 points in 2:30."
