// Input: how the player turns the ring. Drag around the moon, or use the
// arrow keys. However the player moves, the turn stays slow: each pointer
// move may only nudge the ring a little, so a fast flick still turns gently.
// R starts a fresh session, M mutes the room tone.

import { CENTER_X, CENTER_Y, DRAG_STEP_MAX, KEY_STEP } from './config.js';

function pointerAngle(event, canvas) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
  return Math.atan2(y - CENTER_Y, x - CENTER_X);
}

function clampStep(delta) {
  return Math.max(-DRAG_STEP_MAX, Math.min(DRAG_STEP_MAX, delta));
}

export function attachInput(canvas, handlers) {
  let dragging = false;
  let lastAngle = 0;

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastAngle = pointerAngle(event, canvas);
    canvas.setPointerCapture(event.pointerId);
    handlers.onFirstGesture();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const angle = pointerAngle(event, canvas);
    let delta = angle - lastAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;
    lastAngle = angle;
    handlers.onRotate(clampStep(delta));
  });
  const endDrag = () => { dragging = false; };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      handlers.onFirstGesture();
      handlers.onRotate(event.key === 'ArrowLeft' ? -KEY_STEP : KEY_STEP);
    } else if (event.key === 'r' || event.key === 'R') {
      handlers.onRestart();
    } else if (event.key === 'm' || event.key === 'M') {
      handlers.onMute();
    }
  });
}
