// Lullock: one slow rotating puzzle that dims and quiets, then ends on a
// short breathing cue. No score, no timer, no fail state, no fast action.
// The loop is deliberately unhurried: the ring turns only as fast as the
// player turns it, the darkness deepens one settled crescent at a time, and
// the room tone fades with the light.

import { AmbientSound } from './audio.js';
import { createBreath, startBreath, updateBreath } from './breath.js';
import { CHIME_NOTES, DIM_MAX, HEIGHT, PIECE_COUNT, WIDTH } from './config.js';
import { attachInput } from './input.js';
import { createPuzzle, isComplete, resetPuzzle, rotatePuzzle } from './puzzle.js';
import { render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = new AmbientSound();

const game = {
  puzzle: createPuzzle(),
  phase: 'play', // play -> breath -> done
  dim: 0, // current darkness, easing toward dimTarget
  dimTarget: 0,
  breath: createBreath(),
  breathView: { swell: 0, line: '', done: false },
  shotReady: false,
};

function settleCrescents(newlySettled) {
  for (const piece of newlySettled) {
    sound.chime(CHIME_NOTES[piece.index]);
  }
  game.dimTarget = (game.puzzle.settledCount / PIECE_COUNT) * DIM_MAX;
  sound.setQuiet(game.puzzle.settledCount / PIECE_COUNT);
  if (isComplete(game.puzzle) && game.phase === 'play') {
    game.phase = 'breath';
    startBreath(game.breath, performance.now());
  }
}

function restart() {
  resetPuzzle(game.puzzle);
  game.phase = 'play';
  game.dim = 0;
  game.dimTarget = 0;
  game.breath = createBreath();
  game.breathView = { swell: 0, line: '', done: false };
  sound.setQuiet(0);
}

attachInput(canvas, {
  onFirstGesture: () => sound.ensure(),
  onRotate: (delta) => {
    if (game.phase !== 'play') return;
    settleCrescents(rotatePuzzle(game.puzzle, delta));
  },
  onRestart: () => restart(),
  onMute: () => sound.toggleMute(),
});

// A screenshot scene (?shot=start|play|end) stages one beat of the session
// and holds it still for capture, instead of running live play.
const shot = new URLSearchParams(location.search).get('shot');
let lastNow = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastNow) / 1000);
  lastNow = now;
  if (game.phase === 'breath') {
    game.breathView = updateBreath(game.breath, now);
    if (game.breathView.done) game.phase = 'done';
  }
  // The darkness deepens gradually, never in a jump.
  game.dim += (game.dimTarget - game.dim) * Math.min(1, dt * 0.8);
  render(ctx, game, now);
  requestAnimationFrame(frame);
}

if (shot) {
  stageShot(shot, game);
  render(ctx, game, performance.now());
  // Two frames settle the canvas, then the shot is ready to capture.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    render(ctx, game, performance.now());
    window.__shotReady = true;
  }));
} else {
  requestAnimationFrame(frame);
}
