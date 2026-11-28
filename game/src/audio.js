// AmbientSound: the room tone of Lullock. A soft two-tone pad hums underneath
// the whole session, and a single chime rings when a crescent settles. The pad
// is synthesized with WebAudio, so the game needs no sound files and no network.
// Volume only ever falls: as the scene dims, the pad quiets with it.

import { QUIET_MIN_GAIN } from './config.js';

export class AmbientSound {
  constructor() {
    this.context = null;
    this.padGain = null;
    this.muted = false;
    this.quiet = 0; // 0 = full room tone, 1 = as quiet as the game ever gets
  }

  // Browsers only allow audio after a gesture, so the pad starts on the
  // player's first pointer or key press, never on page load.
  ensure() {
    if (this.context) {
      if (this.context.state === 'suspended') void this.context.resume();
      return;
    }
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.context = new AudioContext();
    const pad = this.context.createGain();
    pad.gain.value = this.muted ? 0 : 0.045 * (1 - this.quiet * (1 - QUIET_MIN_GAIN));
    const filter = this.context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    pad.connect(filter).connect(this.context.destination);
    this.padGain = pad;
    for (const [frequency, level] of [[110.0, 0.6], [164.81, 0.35], [220.0, 0.18]]) {
      const osc = this.context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = frequency;
      const voice = this.context.createGain();
      voice.gain.value = level;
      osc.connect(voice).connect(pad);
      osc.start();
    }
    // A slow swell keeps the pad breathing instead of sitting flat.
    const lfo = this.context.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = this.context.createGain();
    lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain).connect(pad.gain);
    lfo.start();
  }

  // quiet goes 0 -> 1 as the crescents settle; the pad fades with the light.
  setQuiet(quiet) {
    this.quiet = Math.max(0, Math.min(1, quiet));
    if (!this.padGain || !this.context) return;
    const target = this.muted ? 0 : 0.045 * (1 - this.quiet * (1 - QUIET_MIN_GAIN));
    this.padGain.gain.setTargetAtTime(target, this.context.currentTime, 1.2);
  }

  chime(frequency) {
    if (!this.context || this.muted) return;
    const now = this.context.currentTime;
    const osc = this.context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = frequency;
    const gain = this.context.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.16, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
    osc.connect(gain).connect(this.context.destination);
    osc.start(now);
    osc.stop(now + 3);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.padGain && this.context) {
      const target = this.muted ? 0 : 0.045 * (1 - this.quiet * (1 - QUIET_MIN_GAIN));
      this.padGain.gain.setTargetAtTime(target, this.context.currentTime, 0.2);
    }
    return this.muted;
  }
}
