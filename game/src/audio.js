// audio.js — every sound is synthesized with WebAudio: no audio files, no network.
// Rain hiss under everything, wooden clicks, brass clunks, a wrong-code buzz, door creak.

let ctx = null;
let master = null;
let rainStarted = false;

function ensureContext() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.18, slideTo = null, delay = 0) {
  if (!ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.2, type = 'bandpass', delay = 0) {
  if (!ensureContext()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = type; filter.frequency.value = filterFreq; filter.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export function startRainAmbience() {
  if (rainStarted || !ensureContext()) return;
  rainStarted = true;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + 0.03 * w) / 1.03; data[i] = last * 3.2; }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  const g = ctx.createGain(); g.gain.value = 0.05;
  src.connect(filter).connect(g).connect(master);
  src.start();
  // Slow swell, like wind worrying at the shutters.
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain).connect(g.gain); lfo.start();
}

export const sfx = {
  click() { tone(1400, 0.05, 'square', 0.05, 900); noiseBurst(0.04, 2600, 0.06); },
  hoverTick() { tone(1900, 0.025, 'sine', 0.02); },
  pickup() { tone(660, 0.12, 'triangle', 0.16); tone(990, 0.18, 'triangle', 0.14, null, 0.07); },
  paper() { noiseBurst(0.22, 1800, 0.12, 'highpass'); },
  screwTurn() { for (let i = 0; i < 4; i++) { noiseBurst(0.06, 700 + i * 160, 0.14, 'bandpass', i * 0.11); tone(220 + i * 40, 0.07, 'sawtooth', 0.04, null, i * 0.11); } },
  drawerSlide() { noiseBurst(0.45, 420, 0.22, 'lowpass'); tone(90, 0.4, 'sine', 0.1, 60); },
  keypadBeep(digit = 5) { tone(880 + digit * 40, 0.09, 'square', 0.07); },
  codeWrong() { tone(160, 0.28, 'sawtooth', 0.14, 110); tone(160, 0.28, 'sawtooth', 0.1, 105, 0.3); },
  codeRight() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.16, null, i * 0.1)); },
  unlockClunk() { noiseBurst(0.12, 300, 0.3, 'lowpass'); tone(140, 0.3, 'sine', 0.28, 70); tone(1180, 0.1, 'triangle', 0.1, null, 0.05); },
  dialTick() { tone(2100, 0.03, 'square', 0.05, 1500); },
  dialSet() { tone(440, 0.14, 'triangle', 0.15); tone(660, 0.2, 'triangle', 0.12, null, 0.08); },
  uvHum() { tone(120, 0.5, 'sawtooth', 0.03, 118); tone(2400, 0.4, 'sine', 0.025, 2350); },
  thunder() { noiseBurst(1.6, 110, 0.32, 'lowpass'); noiseBurst(0.8, 260, 0.14, 'lowpass', 0.15); },
  doorCreak() { tone(85, 1.5, 'sawtooth', 0.07, 150); tone(57, 1.5, 'sawtooth', 0.06, 96, 0.1); noiseBurst(1.2, 500, 0.05, 'bandpass', 0.2); },
  winChord() { [392, 523, 659, 784].forEach((f, i) => tone(f, 1.1, 'triangle', 0.15, null, i * 0.14)); },
  hintChime() { tone(1318, 0.3, 'sine', 0.1); tone(1760, 0.45, 'sine', 0.08, null, 0.12); },
};
