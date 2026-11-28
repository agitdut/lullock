// RingPuzzle: the one puzzle of Lullock. Eight crescents ride a ring around a
// sleeping moon. Each crescent has a home slot on the ring, shuffled so the
// ring must turn a good way before each one arrives. The player turns the ring
// slowly; when a crescent drifts within reach of its slot it settles there
// with a glow and stays, while the ring keeps turning for the rest.
// There is no wrong move and no way to lose: every turn only ever settles more.

import { PIECE_COUNT, SLOT_FOR_PIECE, SLOT_JITTER_DEG, SNAP_TOLERANCE } from './config.js';

function wrapAngle(angle) {
  const twoPi = Math.PI * 2;
  return ((angle + Math.PI) % twoPi + twoPi) % twoPi - Math.PI;
}

// The angle of home slot `s` on the ring: evenly spaced, with a small
// per-slot jitter so no two crescents ever settle on the same turn.
export function slotAngle(s) {
  return (s / PIECE_COUNT) * Math.PI * 2 - Math.PI / 2 + (SLOT_JITTER_DEG[s] * Math.PI) / 180;
}

export function createPuzzle() {
  const pieces = [];
  for (let i = 0; i < PIECE_COUNT; i++) {
    pieces.push({
      index: i,
      // Where the crescent starts on the ring.
      baseAngle: (i / PIECE_COUNT) * Math.PI * 2 - Math.PI / 2,
      // Where it belongs: the shuffled slot for this piece.
      targetAngle: slotAngle(SLOT_FOR_PIECE[i]),
      settled: false,
    });
  }
  return { ringAngle: 0, pieces, settledCount: 0 };
}

export function resetPuzzle(puzzle) {
  puzzle.ringAngle = 0;
  puzzle.settledCount = 0;
  for (const piece of puzzle.pieces) piece.settled = false;
}

// Turn the ring by delta radians and settle any crescent that has arrived.
// Returns the pieces that settled on this turn, in ring order.
export function rotatePuzzle(puzzle, delta) {
  if (delta === 0) return [];
  puzzle.ringAngle = wrapAngle(puzzle.ringAngle + delta);
  const newlySettled = [];
  for (const piece of puzzle.pieces) {
    if (piece.settled) continue;
    const current = wrapAngle(puzzle.ringAngle + piece.baseAngle);
    if (Math.abs(wrapAngle(current - piece.targetAngle)) <= SNAP_TOLERANCE) {
      piece.settled = true;
      puzzle.settledCount += 1;
      newlySettled.push(piece);
    }
  }
  return newlySettled;
}

// Where a crescent is drawn right now: settled ones rest at their slot,
// the rest ride the ring.
export function pieceAngle(puzzle, piece) {
  return piece.settled ? piece.targetAngle : wrapAngle(puzzle.ringAngle + piece.baseAngle);
}

export function isComplete(puzzle) {
  return puzzle.settledCount >= PIECE_COUNT;
}
