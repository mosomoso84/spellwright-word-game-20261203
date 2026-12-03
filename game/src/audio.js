// Sound, synthesised with WebAudio — no audio files. Each effect is a few oscillator envelopes or
// a filtered noise burst: casting arpeggios upward, criticals crash in a low chord plus noise,
// wards ring like a bell, blows thud, refusals buzz. The context is created lazily on the first
// user gesture so Chrome's autoplay policy never blocks it.

let ctx = null;
let master = null;

function ensure() {
  if (ctx === null) {
    const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioCtor) return false;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return true;
}

/** One enveloped tone: frequency sweep from f0 to f1 over `dur` seconds. */
function tone(f0, f1, dur, type, gain, delay = 0) {
  if (!ensure()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  env.gain.setValueAtTime(gain, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

/** A short noise burst through a lowpass — impacts and crashes. */
function thud(dur, cutoff, gain) {
  if (!ensure()) return;
  const t = ctx.currentTime;
  const frames = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = cutoff;
  const env = ctx.createGain();
  env.gain.setValueAtTime(gain, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(env).connect(master);
  src.start(t);
}

export const audio = {
  /** Called from any user gesture (key or click) to unlock playback. */
  unlock() {
    ensure();
  },
  click() {
    tone(620, 720, 0.05, 'triangle', 0.35);
  },
  type() {
    tone(880, 940, 0.03, 'square', 0.12);
  },
  cast(length) {
    const base = 220 + length * 30;
    for (let step = 0; step < Math.min(length, 6); step += 1) {
      tone(base * Math.pow(1.18, step), base * Math.pow(1.18, step + 1), 0.09, 'triangle', 0.4, step * 0.05);
    }
  },
  crit() {
    tone(140, 70, 0.5, 'sawtooth', 0.5);
    tone(560, 1120, 0.35, 'square', 0.25, 0.02);
    thud(0.35, 900, 0.7);
  },
  ward() {
    tone(784, 784, 0.5, 'sine', 0.4);
    tone(1176, 1176, 0.6, 'sine', 0.2, 0.03);
    tone(1568, 1568, 0.7, 'sine', 0.1, 0.06);
  },
  hurt() {
    tone(110, 55, 0.3, 'sawtooth', 0.5);
    thud(0.2, 400, 0.6);
  },
  refuse() {
    tone(180, 120, 0.12, 'square', 0.3);
    tone(150, 90, 0.14, 'square', 0.3, 0.09);
  },
  ford() {
    tone(300, 600, 0.2, 'triangle', 0.3);
    tone(600, 300, 0.2, 'triangle', 0.3, 0.12);
  },
  floorClear() {
    [523, 659, 784, 1046].forEach((f, i) => tone(f, f * 1.01, 0.22, 'triangle', 0.4, i * 0.1));
  },
  victory() {
    [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, f, 0.4, 'triangle', 0.4, i * 0.13));
  },
  defeat() {
    [330, 262, 196, 131].forEach((f, i) => tone(f, f * 0.98, 0.5, 'sawtooth', 0.35, i * 0.18));
    thud(0.6, 200, 0.7);
  },
};
