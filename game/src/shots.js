// Shots: deterministic scenes for the screenshots the entry is judged by.
// The judge sees the game mostly through its pictures, so each shot stages
// one beat of the session: the bright opening, the ring half-settled and
// dimmed, and the closing breathing cue. Real play never calls this file.

import { createBreath, startBreath } from './breath.js';
import { PIECE_COUNT } from './config.js';

// Stage `name` on a live game and mark the scene ready for capture.
// start: nothing settled, full light. play: four crescents home, half dim.
// end: every crescent home, mid-breath on the first slow inhale.
export function stageShot(name, game) {
  const { puzzle } = game;
  puzzle.ringAngle = 0;
  puzzle.settledCount = 0;
  for (const piece of puzzle.pieces) piece.settled = false;
  game.phase = 'play';
  game.dim = 0;
  game.breath = createBreath();
  game.breathView = { swell: 0, line: '', done: false };

  if (name === 'play') {
    for (let i = 0; i < 4; i++) {
      puzzle.pieces[i].settled = true;
      puzzle.settledCount += 1;
    }
    game.dim = 0.29;
  } else if (name === 'end') {
    for (const piece of puzzle.pieces) piece.settled = true;
    puzzle.settledCount = PIECE_COUNT;
    game.dim = 0.58;
    game.phase = 'breath';
    game.breath = createBreath();
    // Halfway through the first inhale: the halo is wide and the words read.
    startBreath(game.breath, 0);
    game.breathView = { swell: 0.5, line: 'Breathe in…', done: false };
  }
  game.shotReady = true;
}
