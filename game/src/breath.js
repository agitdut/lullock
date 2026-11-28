// BreathCue: the closing of a Lullock session. Once the last crescent settles,
// the puzzle gives way to three slow breaths: in for four seconds, out for
// six. A halo swells and shrinks with the breath, and the words say only what
// to do. When the third breath ends, the session is over: goodnight.

import { BREATH_CYCLES, BREATH_IN_MS, BREATH_OUT_MS } from './config.js';

export function createBreath() {
  return { startedAt: 0, phase: 'in', cycle: 0, done: false };
}

export function startBreath(breath, now) {
  breath.startedAt = now;
  breath.phase = 'in';
  breath.cycle = 0;
  breath.done = false;
}

// Advance the cue to `now` (milliseconds). Returns the halo's swell from
// 0 (small, breath out) to 1 (full, breath in), the line to show, and
// whether the cue has finished.
export function updateBreath(breath, now) {
  if (breath.done) return { swell: 0, line: 'Goodnight.', done: true };
  const elapsed = now - breath.startedAt;
  const inMs = BREATH_IN_MS;
  const outMs = BREATH_OUT_MS;
  const cycleMs = inMs + outMs;
  const cycle = Math.floor(elapsed / cycleMs);
  if (cycle >= BREATH_CYCLES) {
    breath.done = true;
    return { swell: 0, line: 'Goodnight.', done: true };
  }
  breath.cycle = cycle;
  const inCycle = elapsed % cycleMs;
  if (inCycle < inMs) {
    breath.phase = 'in';
    const t = inCycle / inMs;
    const swell = 0.5 - 0.5 * Math.cos(Math.PI * t); // eased 0 -> 1
    return { swell, line: 'Breathe in…', done: false };
  }
  breath.phase = 'out';
  const t = (inCycle - inMs) / outMs;
  const swell = 0.5 + 0.5 * Math.cos(Math.PI * t); // eased 1 -> 0
  return { swell, line: '…and breathe out, slowly.', done: false };
}
