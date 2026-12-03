# Letterfall — BUILD LOG

## 2026-12-04 ~02:55–03:05 WIB — build

- Read `competition.yaml` in full + kit `RULES.txt`, starter `main.ts` / `game/src/*` / `shots.json` / `serve.ts`.
- Concept chosen: **Letterfall** — falling letters in a 7×8 well; only the top letter of each column is playable; spelling a word clears its tiles and unlocks the buried letters beneath. (Not a Wordle/Scrabble clone.)
- Wrote, in order: `game/src/config.js`, `random.js`, `words.js` (~2,400-word first draft), `state.js`, `game/index.html`, `game/style.css`, `game/src/render.js`, `input.js`, `shots.js`, `main.js`, `main.ts` (own hand-in program using vendored `buildDossier`), `README.md`, `shots.json`. Copied unchanged from the kit: `LICENSE` (MIT), `vendor/makefun-game.ts`, `serve.ts`.
- Skills consulted: `canvas-design`, `accessibility-engineering` (see SUMMARY.md).

## Fixes during build

- `input.js` closed over the first game object, so keyboard typing went stale after a restart → changed to a `getGame()` getter; `main.js` passes `() => game`.
- `style.css` typo (`.tray-empty` had an invalid `color: #8a94 8a;`) → fixed.
- `words.js` first draft contained 8+ letter words (unreachable: max 7 picks) and duplicates → filtered to ≤7 letters, deduped: **2,118 words**.
- Balance: autopilot won with 95s spare at target 120 → target **120 → 150**, drops **1.8s → 1.6s start, 1.05s → 0.9s end**; all "120" strings updated in `index.html`, `main.js`, `README.md`.
- Play screenshot staging: 55s autopilot left the well nearly empty (score 149) → `shots.js` now pre-drops 14 letters and simulates 25s with a slower (2s) autopilot: play shot = score 97, streak ×7, 2:05 left, 7 tiles.

## Logic tests — /tmp/letterfall-test.mjs — 35/35 PASS

Dictionary sanity, fresh-game state, drop/pick rules (top-only, one pick per column, empty-column rejection), `scoreWord('CAT',0)=5`, forced CAT submit clears tiles and drops buried letters, nonsense word rejected + streak reset, 2-letter word rejected as short, overflow loss, timer loss, shot staging on seeds 7/42/1234 (start = 14 tiles; play scores 97/65/58; end = real win, scores 178/162/175).

## DOM tests — /tmp/domtest/dom-test.mjs (jsdom, real main.js) — 29/29 PASS, 0 page errors

- `?shot=start&seed=7`: `__shotReady`, 14 tiles, 7 glowing tops, start overlay visible, 5 how-to rules.
- `?shot=play&seed=7`: score 97, "“VET” scores 18! Streak ×7", no overlay.
- `?shot=end&seed=7`: end overlay, "You win! 🎉", "You reached 150 points with 92s to spare.", score 178.
- Live session: Start hides overlay; letters fall; clicking a top tile fills the tray; Backspace undoes; help opens/closes; no page errors.
- (One harness bug fixed mid-test: overriding Node's global `performance` with jsdom's recurses — test-only, not a game bug.)

## No-network check

`grep -rn "https?://" game/` → none. `grep -rn "fetch|XMLHttpRequest|WebSocket|import(" game/` → none.

## Dossier dry run

- Temp copy `/tmp/lf-dry` + starter stand-in screenshots (NOT in the real entry): `MAKEFUN_OUTPUT_DIR=/tmp/lf-out node main.ts` → exit 0, `dossier.json` 137,611 bytes; text block: "Source files: 10 (49711 bytes)", under the 163,840-byte cap.
- Real entry (empty `screenshots/`): exit 1, correctly refuses — "screenshots/ holds no image".
- `main.ts` refusal reporter fixed to use the passed caps (max 4 shots / 262,144 bytes) instead of the library-wide constants.

## Screenshots — BLOCKED locally

`/opt/meta-chromium/chrome` exits 13 on every invocation: `ERROR:chrome/app/chrome_main_delegate.cc:1283] Hatch WebGL domain policy is required for browser startup` (tried `--headless=new`, `--no-sandbox`, `--disable-gpu`, `--user-data-dir`, `--virtual-time-budget`). No other browser binary on the VM; Playwright Chromium download is known to fail from this network. No screenshots were fabricated. The game was served on `http://localhost:8091` (`node serve.ts --port 8091`, index + main.js both HTTP 200). Parent must capture the 3 shots via a browser task (URLs in SUMMARY.md).

## Bundle + check

- Bundle: `~/workspace/makefun/word-game-bundle.tar.gz`, 577,516 bytes, **sha256 `0febb75010d76fda554020da123839a405ad8aed6eeef2585f0c6d5ca5586417`** — 4 Muse-app sessions (incl. this build session `e09fd5ff`, 50 turns / 208 lines). Built with `--provider meta --model muse-spark-1.3 --effort default --mcp none`. Run record prompt (typed, from the root session): "gas join bounty baru dan maskimalkkan skill terbaik mu lalu submit versi terbaik".
- `makefun check` (2026-12-03 20:01 UTC, repo @ `f4d8677`): **13 passed, 1 failed, 5 skipped, 5 checked at submission.**
  - Pass: competition_open, snapshot (18 files, 128,827 bytes), license_osi (MIT), entrypoint (node22), transcripts_present (4 sessions), transcripts_recorded, thinking_wellformed (249 messages, 138 tool results), thinking_in_window, **thinking_reproduces 68.6% (718/1046 lines; main.ts 63 authored lines)**, thinking_turns (81), thinking_revised (README.md 3 messages, main.ts 2), transcripts_run_record, thinking_own_work (0 lines from other entries/downloads).
  - **FAIL: thinking_priced** — 0 usage rows on the 4 Muse app sessions. Expected: usage rows are written only once this subagent run completes. Parent must run the `muse.db` SELECT for agent_ids `85e3abe3-4831-44f1-8746-612244f8f47d`, `8adde8d4-11db-454e-a26a-266a4ca6ba3d`, `d05eee72-58fc-4c33-8c5e-aa88c161ab40`, `e09fd5ff-9e61-4cea-8382-059853edf71d`, re-bundle with `--muse-usage <file>`, and re-check.
  - At submission (pending parent's GitHub repo): repo_public, repo_owner (needs `.makefun/owner.json` unless the repo owner is the linked GitHub login), repo_created_after_open, commit_in_repo, duplicate_snapshot.
- Note: the bundle also contains an unrelated session `d05eee72` (news-image task) pulled in by family discovery — harmless for the gate (run record passed), parent may leave it or trim at re-bundle.
