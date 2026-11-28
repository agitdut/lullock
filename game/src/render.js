// Render: everything the player sees, drawn on one canvas. A night sky with
// slow-twinkling stars, a sleeping moon in the middle, the ring of crescents
// around it, and — as the crescents settle — a darkness that deepens one
// gentle step at a time. The drawing is deterministic: the stars are placed
// by a fixed-seed shuffle, so the same moment always looks the same.

import {
  CENTER_X, CENTER_Y, HEIGHT, MOON_RADIUS, PALETTE, PIECE_COUNT,
  RING_RADIUS, WIDTH,
} from './config.js';
import { pieceAngle, slotAngle } from './puzzle.js';

// Mulberry32 with a fixed seed: the same stars, every run, every machine.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const random = mulberry32(20261129);
const STARS = [];
for (let i = 0; i < 110; i++) {
  STARS.push({
    x: random() * WIDTH,
    y: random() * HEIGHT,
    radius: 0.6 + random() * 1.5,
    phase: random() * Math.PI * 2,
    speed: 0.3 + random() * 0.7,
  });
}

function drawSky(ctx, now) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  for (const star of STARS) {
    // Keep stars out of the moon's face so it stays readable.
    if (Math.hypot(star.x - CENTER_X, star.y - CENTER_Y) < MOON_RADIUS + 24) continue;
    const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now / 1000 * star.speed + star.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx) {
  const glow = ctx.createRadialGradient(CENTER_X, CENTER_Y, MOON_RADIUS * 0.4, CENTER_X, CENTER_Y, MOON_RADIUS * 1.9);
  glow.addColorStop(0, 'rgba(246, 234, 208, 0.20)');
  glow.addColorStop(1, 'rgba(246, 234, 208, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, MOON_RADIUS * 1.9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, MOON_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  // Soft shading on the moon's dark side.
  ctx.fillStyle = PALETTE.moonShade;
  ctx.globalAlpha = 0.35;
  ctx.beginPath();
  ctx.arc(CENTER_X + 34, CENTER_Y - 18, MOON_RADIUS * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Closed eyes and a small calm mouth: the moon is asleep.
  ctx.strokeStyle = '#8a7a52';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const eyeX of [CENTER_X - 46, CENTER_X + 46]) {
    ctx.beginPath();
    ctx.arc(eyeX, CENTER_Y - 12, 16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y + 34, 18, Math.PI * 0.2, Math.PI * 0.8);
  ctx.stroke();
}

// A crescent moon: a disc with a bite taken out of it, drawn as one path
// with the even-odd rule so nothing underneath is erased.
function drawCrescent(ctx, x, y, radius, rotation, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.arc(radius * 0.55, -radius * 0.2, radius * 0.98, 0, Math.PI * 2, true);
  ctx.fill('evenodd');
  ctx.restore();
}

function drawRing(ctx, puzzle, now) {
  ctx.strokeStyle = PALETTE.ringTrack;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, RING_RADIUS, 0, Math.PI * 2);
  ctx.stroke();

  // Home slots: faint four-point stars waiting for their crescent.
  for (let s = 0; s < PIECE_COUNT; s++) {
    const angle = slotAngle(s);
    const x = CENTER_X + Math.cos(angle) * RING_RADIUS;
    const y = CENTER_Y + Math.sin(angle) * RING_RADIUS;
    ctx.strokeStyle = PALETTE.slot;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x - 9, y);
    ctx.lineTo(x + 9, y);
    ctx.moveTo(x, y - 9);
    ctx.lineTo(x, y + 9);
    ctx.stroke();
  }

  for (const piece of puzzle.pieces) {
    const angle = pieceAngle(puzzle, piece);
    const x = CENTER_X + Math.cos(angle) * RING_RADIUS;
    const y = CENTER_Y + Math.sin(angle) * RING_RADIUS;
    if (piece.settled) {
      const pulse = 1 + 0.06 * Math.sin(now / 900 + piece.index);
      const glow = ctx.createRadialGradient(x, y, 4, x, y, 64);
      glow.addColorStop(0, PALETTE.glow);
      glow.addColorStop(1, 'rgba(255, 214, 140, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 64, 0, Math.PI * 2);
      ctx.fill();
      drawCrescent(ctx, x, y, 26 * pulse, angle + Math.PI / 2, PALETTE.crescentSettled);
    } else {
      drawCrescent(ctx, x, y, 24, angle + Math.PI / 2, PALETTE.crescent);
    }
  }
}

function drawHud(ctx, puzzle, phase, breathView) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.text;
  ctx.font = '600 34px Georgia, "Times New Roman", serif';
  ctx.fillText('Lullock', CENTER_X, 62);
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = 'italic 17px Georgia, "Times New Roman", serif';
  if (phase === 'play') {
    ctx.fillText('Turn the ring slowly. Settle each crescent into its star.', CENTER_X, 92);
  } else if (phase === 'breath') {
    // The breathing instruction lives up here, under the title, so it stays
    // clear of the ring and stays bright: the HUD is drawn after the dimming.
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'italic 24px Georgia, "Times New Roman", serif';
    ctx.fillText(breathView.line, CENTER_X, 96);
  } else {
    ctx.fillText('All eight crescents are home. Press R to dream again.', CENTER_X, 92);
  }

  // Progress as eight small stars along the bottom: lit ones are settled.
  for (let i = 0; i < PIECE_COUNT; i++) {
    const x = CENTER_X + (i - (PIECE_COUNT - 1) / 2) * 30;
    const y = HEIGHT - 34;
    ctx.fillStyle = i < puzzle.settledCount ? PALETTE.crescentSettled : 'rgba(190, 196, 240, 0.30)';
    ctx.beginPath();
    ctx.arc(x, y, i < puzzle.settledCount ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBreath(ctx, swell) {
  const radius = MOON_RADIUS + 26 + swell * 74;
  const halo = ctx.createRadialGradient(CENTER_X, CENTER_Y, radius * 0.4, CENTER_X, CENTER_Y, radius * 1.6);
  halo.addColorStop(0, PALETTE.breathHalo);
  halo.addColorStop(1, 'rgba(180, 196, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, radius * 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(233, 230, 255, 0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, radius, 0, Math.PI * 2);
  ctx.stroke();
  // The words for the breath are drawn by the HUD, after the dimming, so
  // they stay readable at the darkest moment of the session.
}

export function render(ctx, game, now) {
  const { puzzle, dim, phase, breathView } = game;
  drawSky(ctx, now);
  drawMoon(ctx);
  drawRing(ctx, puzzle, now);
  if (phase === 'breath' || phase === 'done') {
    drawBreath(ctx, breathView.swell);
  }
  // The dimming: a night veil that deepens one step per settled crescent,
  // laid over everything so the whole room darkens together.
  if (dim > 0) {
    ctx.fillStyle = PALETTE.dim;
    ctx.globalAlpha = dim;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.globalAlpha = 1;
  }
  drawHud(ctx, puzzle, phase, breathView);
}
