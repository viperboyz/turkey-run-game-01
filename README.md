[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/viperboyz/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/viperboyz/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Turkey Run — The Great Thanksgiving Escape

A complete, original turkey escape game for the make.fun bounty
"Make the best turkey escape game" (turkey-run-game-01).

You are a turkey on Thanksgiving morning. The farmer is coming for you
with his pitchfork, the oven is already lit, and the carving knife is
swinging. Run 1000 metres — farmyard, barn, kitchen — and burst through
the kitchen door to freedom.

## How to play

Open `game/index.html` in a desktop browser. No server, no network,
no files outside `game/` — everything is drawn and synthesized in code.

- **SPACE / ↑ / W / click** — jump (hold for a higher jump)
- **↓ / S** — duck and slide; press it beside a haystack to **hide**
  while the farmer searches past you
- **→ / D** — sprint (faster, but the hazards come faster too)
- **← / A** — slow down and catch your breath
- **P** — pause · **M** — mute · **R** — restart

Hazards: fences, hay bales, the brick oven, rolling pumpkins, falling
carving knives (watch the shadow) and swinging carving knives (the
drop is telegraphed — jump the low sweep, run under the raised blade).
Pickups: corn (+10), golden feather (shield +25), pumpkin pie (+1 life).

You have 3 lives. Every stumble lets the farmer close in — if he
reaches you, dinner is served. Reach 1000 m and you escape.

## Files

- `main.ts` — the entry program: copies `game/` and `screenshots/`
  into the output directory and writes `dossier.json`.
- `vendor/makefun-game.ts` — make.fun's vendored library, unchanged.
- `game/index.html` — the page; loads `src/main.js` as a module.
- `game/src/config.js` — all tuning: speeds, stages, palettes.
- `game/src/random.js` — seeded RNG for deterministic staging.
- `game/src/audio.js` — WebAudio-synthesized sounds, no audio files.
- `game/src/input.js` — keyboard, mouse and touch.
- `game/src/turkey.js` — the player: run, jump, duck, hide, stumble.
- `game/src/farmer.js` — the chaser: chase, search, charge.
- `game/src/world.js` — procedural level, obstacles, pickups, score.
- `game/src/render.js` — every pixel: scenery, characters, HUD, screens.
- `game/src/shots.js` — deterministic staging for the screenshots.
- `game/src/main.js` — the loop and the state machine.
- `screenshots/` — four real renders of the game's own code (see
  `shots.json` for the exact URL each one was taken from).

## Screenshots

Taken in headless Chrome at 1280×720 from the staged `?shot=` modes:

1. `1-title.jpg` — `?shot=title` — the title screen
2. `2-play.jpg` — `?shot=play` — a run in the farmyard, HUD visible
3. `3-kitchen.jpg` — `?shot=kitchen` — the kitchen stage, ducking
   under the swinging knife by the oven
4. `4-escaped.jpg` — `?shot=end` — the ESCAPED screen

## License

MIT. See `LICENSE`.

---

Built for the [Turkey Run Game bounty](https://make.fun/bounty/turkey-run-game-01) on make.fun. Referral code: 2dk872m6.
