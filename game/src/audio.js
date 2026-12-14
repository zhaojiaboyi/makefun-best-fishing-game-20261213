// Tiny synthesized soundscape: no audio files, everything is oscillators
// and filtered noise, started on the first user gesture.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startLakeBed();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

function tone(freq, dur, type = "sine", gain = 0.16, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst(dur, filterFreq, gain = 0.2, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// A slow wash of filtered noise under everything: the lake breathing.
function startLakeBed() {
  const len = ctx.sampleRate * 3;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = last * 0.97 + (Math.random() * 2 - 1) * 0.03;
    data[i] = last * 2.4;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const g = ctx.createGain();
  g.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.07;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
}

export const sfx = {
  cast() { noiseBurst(0.28, 1600, 0.1); tone(520, 0.22, "sine", 0.05, 240); },
  plop() { tone(300, 0.16, "sine", 0.2, 90); noiseBurst(0.12, 700, 0.12); },
  nibble() { tone(880, 0.07, "triangle", 0.07); },
  bite() { tone(1180, 0.12, "triangle", 0.16); tone(1560, 0.16, "triangle", 0.14, null, 0.09); noiseBurst(0.2, 900, 0.16); },
  splash(big = false) { noiseBurst(big ? 0.5 : 0.3, big ? 600 : 850, big ? 0.3 : 0.18); },
  reelTick() { tone(2100, 0.03, "square", 0.025); },
  snap() { tone(1400, 0.2, "sawtooth", 0.12, 180); noiseBurst(0.15, 2400, 0.14); },
  caught(rare = false) {
    const notes = rare ? [523, 659, 784, 1046, 1318] : [523, 659, 784];
    notes.forEach((n, i) => tone(n, 0.34, "triangle", 0.16, null, i * 0.11));
  },
  coin() { tone(1568, 0.1, "square", 0.06); tone(2093, 0.22, "square", 0.06, null, 0.07); },
  buy() { sfx.coin(); tone(784, 0.25, "triangle", 0.12, null, 0.16); },
  denied() { tone(220, 0.2, "triangle", 0.12, 180); },
};
