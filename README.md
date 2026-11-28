# Lullock — a bedtime puzzle

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/agitdut/lullock/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/agitdut/lullock/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Lullock is a slow bedtime puzzle for desktop Chrome: one session, one ring
of eight crescent moons around a sleeping moon. Drag the ring gently — or
use the arrow keys — and settle each crescent into its waiting star. With
every crescent that comes home, the room dims a little and the soft pad
underneath quiets a little. When all eight are home, the puzzle gives way
to three slow breaths, in for four seconds and out for six, and then:
goodnight.

There is no score, no timer, no fail state and no fast action. The whole
point is winding down.

## How to play

- Drag the ring around the moon, or press ← / →. The ring only ever turns
  slowly, however fast you drag.
- A crescent settles when it drifts onto its star, with a soft chime.
- When the eighth crescent settles, follow the breathing halo: breathe in
  as it swells, breathe out as it shrinks, three times.
- M mutes the room tone. R starts a fresh session.

## Run it

With Node 22.18+ installed, run `node serve.ts` and open
http://localhost:8080. No install, no network: every file the game loads
lives under `game/`, and the sound is synthesized in the browser.

Build the submission with `MAKEFUN_OUTPUT_DIR=out node main.ts` (default
output: `/output`). This copies `game/` and `screenshots/` and writes
`dossier.json`.

## Structure

- `game/src/config.js` — tuning: pace, dimming, breathing, palette
- `game/src/puzzle.js` — the ring, its crescents and their home slots
- `game/src/render.js` — sky, moon, ring and breathing halo on canvas
- `game/src/audio.js` — the soft pad and the settling chime (WebAudio)
- `game/src/breath.js` — the closing breathing cue
- `game/src/input.js` — drag and keyboard, kept gentle by design
- `game/src/shots.js` — deterministic scenes for the screenshots
- `game/src/main.js` — boot and the unhurried game loop
