// Lullock tuning: one slow rotating puzzle that dims and quiets, then breathes.
// Everything here is gentle on purpose: no fast motion, no bright flash, no fail.

export const WIDTH = 1280;
export const HEIGHT = 720;
export const CENTER_X = 640;
export const CENTER_Y = 372;

// The ring the player turns, and the sleeping moon resting inside it.
export const RING_RADIUS = 235;
export const MOON_RADIUS = 132;
export const PIECE_COUNT = 8;

// A crescent may only turn this fast, however hard the player drags.
export const MAX_ANGULAR_SPEED = 0.45; // radians per second
export const DRAG_STEP_MAX = 0.06; // radians per pointer move
export const KEY_STEP = 0.05; // radians per arrow-key press
export const SNAP_TOLERANCE = 0.10; // radians: close enough counts as settled

// How dark and quiet the room gets once every crescent has settled.
export const DIM_MAX = 0.58; // overlay alpha at full dim
export const QUIET_MIN_GAIN = 0.18; // pad volume left at full quiet

// The closing breathing cue: slow breaths in and out, three times.
export const BREATH_IN_MS = 4000;
export const BREATH_OUT_MS = 6000;
export const BREATH_CYCLES = 3;

// Each crescent's home slot, as a ring position. The mapping is shuffled on
// purpose: turning the ring settles one crescent at a time, never all at once.
// The small jitter per slot keeps every settle angle distinct: with eight
// evenly spaced slots, two crescents would otherwise always arrive together.
export const SLOT_FOR_PIECE = [3, 0, 5, 1, 6, 2, 7, 4];
export const SLOT_JITTER_DEG = [0, 6, -5, 9, -8, 4, -3, 7];

// Soft night palette: low contrast, readable even as the scene darkens.
export const PALETTE = {
  skyTop: '#1c2148',
  skyBottom: '#0b0e24',
  star: '#e8e4ff',
  ringTrack: 'rgba(190, 196, 240, 0.28)',
  slot: 'rgba(190, 196, 240, 0.45)',
  crescent: '#f2d492',
  crescentSettled: '#ffe9b8',
  glow: 'rgba(255, 214, 140, 0.55)',
  moon: '#f6ead0',
  moonShade: '#e3d3ae',
  text: '#e9e6ff',
  textDim: '#a9aed6',
  breathHalo: 'rgba(180, 196, 255, 0.35)',
  dim: 'rgba(4, 6, 20, 1)',
};

// Pentatonic lullaby notes (Hz) for the soft chime when a crescent settles.
export const CHIME_NOTES = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
