# Harborlight Festival — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akuraposo/bot-spotdiff-v1a/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/akuraposo/bot-spotdiff-v1a/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A spot-the-difference campaign set in a harbour night market. Two
near-identical festival paintings sit side by side — lanterns, market
stalls, sailboats, a lighthouse, fireworks and one harbour cat — and
hidden inside each pair are 5 to 9 designed differences: a lantern that
changed colour, a missing fish, a patched sail, a crab that was not
there before…

## How to play

- **Click either picture** where they differ. The spot rings with a
  green marker in **both** pictures and the big counter ticks down:
  `5 LEFT · 4 FOUND`.
- **Beat the clock.** Each scene is timed; wrong clicks cost
  **5 seconds** and 50 points and shake the pictures.
- **Combos:** finds within 12 seconds of each other build a score
  multiplier. A time bonus and up to 3 stars reward a clean scene.
- **Hints** (limited per scene, 9-second cooldown) glow a dashed ring
  around one hiding place — you still have to spot the exact change.
- **Keyboard:** arrow keys / WASD move a reticle mirrored on both
  pictures, **Enter/Space** marks, **H** hint, **P** pause, **R** restart.

## The campaign

Six scenes of rising difficulty, 42 differences in total:

1. **Dawn Harbour** (5) — first light over the stalls
2. **Lantern Market** (6) — every stall lit for the festival
3. **Rainy Pier** (7) — puddles, umbrellas and wet rope
4. **Firework Festival** (7) — the whole harbour looks up
5. **Fish Market Morning** (8) — crates, cats and the day catch
6. **Lighthouse Night Finale** (9) — the grand Harborlight closing show

## Run it

Static files, no build step, fully offline (synthesised WebAudio sound,
canvas 2D art, no external assets):

```sh
node serve.ts          # then open http://localhost:8080
```

## Source layout

- `game/src/1-scenes.js` — scene definitions and the difference catalogue
- `game/src/2-draw-harbor.js` — the vector painter for one harbour picture
- `game/src/3-differences.js` — hit-testing, scoring, markers, hint ring
- `game/src/4-input.js` — mouse / touch / keyboard and the aiming reticle
- `game/src/5-audio.js` — synthesised chimes, buzzes and harbour ambience
- `game/src/6-main.js` — game state, HUD, overlays and the main loop
- `main.ts` — hands the entry in (copies `game/` + `screenshots/`, writes the dossier)

MIT licensed. Built for the make.fun bounty
`best-spot-the-difference-game-20261215-0400`.
