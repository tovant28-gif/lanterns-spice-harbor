// Tiny WebAudio synth: card flips, lantern chimes, hits and harbour bells.
// No audio files, no network — every sound is oscillators shaped on the fly.

let context = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (context) return context;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  context = new AudioCtor();
  return context;
}

function tone(freq, start, length, type = 'sine', gain = 0.12, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

function noiseBurst(start, length, gain = 0.06, freq = 900) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + start;
  const frames = Math.max(1, Math.floor(ctx.sampleRate * length));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(t0);
}

export const sfx = {
  flip() { noiseBurst(0, 0.09, 0.05, 1600); tone(520, 0, 0.08, 'triangle', 0.04, 760); },
  play() { noiseBurst(0, 0.12, 0.07, 1100); tone(330, 0.02, 0.16, 'triangle', 0.08, 495); },
  hit(big = false) {
    tone(big ? 110 : 150, 0, 0.28, 'sawtooth', 0.1, 55);
    noiseBurst(0, 0.16, 0.08, 500);
  },
  shield() { tone(660, 0, 0.2, 'sine', 0.08); tone(990, 0.07, 0.24, 'sine', 0.06); },
  heal() { [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.3, 'sine', 0.07)); },
  draw() { noiseBurst(0, 0.07, 0.04, 2000); noiseBurst(0.08, 0.07, 0.04, 1800); },
  combo() { [440, 554, 659, 880].forEach((f, i) => tone(f, i * 0.08, 0.34, 'triangle', 0.09)); },
  turn() { tone(392, 0, 0.18, 'sine', 0.06); tone(587, 0.12, 0.22, 'sine', 0.06); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.14, 0.5, 'triangle', 0.1)); },
  lose() { [392, 370, 349, 262].forEach((f, i) => tone(f, i * 0.2, 0.55, 'sine', 0.09)); },
  denied() { tone(180, 0, 0.14, 'square', 0.05, 140); },
};
