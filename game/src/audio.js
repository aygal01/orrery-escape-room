// The Orrery Room — all sound is synthesised live with WebAudio: no audio
// files, no network. Clicks, chimes, a fireplace crackle, a music-box waltz,
// a cat purr and the great triple-lock finale are built from oscillators and
// filtered noise. Sound starts on the first user gesture (browser policy).

let ctx = null;
let master = null;
let enabled = true;
let ambientNodes = null;

export function setSoundEnabled(on) {
  enabled = on;
  if (master) master.gain.value = on ? 0.9 : 0;
  if (!on) stopAmbient();
  return enabled;
}
export function soundEnabled() { return enabled; }

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = enabled ? 0.9 : 0;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { type = 'sine', dur = 0.25, gain = 0.16, delay = 0, slide = null } = {}) {
  if (!enabled || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

function noise({ dur = 0.2, gain = 0.12, delay = 0, freq = 1200, q = 0.8, type = 'bandpass' } = {}) {
  if (!enabled || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type; filter.frequency.value = freq; filter.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  click()   { tone(880, { type: 'triangle', dur: 0.07, gain: 0.08 }); },
  pickup()  { tone(660, { type: 'triangle', dur: 0.12, gain: 0.12 }); tone(990, { type: 'triangle', dur: 0.16, gain: 0.12, delay: 0.07 }); },
  star()    { [1320, 1760, 2349].forEach((f, i) => tone(f, { dur: 0.3, gain: 0.09, delay: i * 0.07 })); },
  error()   { tone(196, { type: 'square', dur: 0.16, gain: 0.05 }); tone(185, { type: 'square', dur: 0.2, gain: 0.05, delay: 0.1 }); },
  key()     { noise({ dur: 0.06, gain: 0.1, freq: 3200 }); tone(1568, { dur: 0.1, gain: 0.06, delay: 0.03 }); },
  unlock()  {
    noise({ dur: 0.08, gain: 0.16, freq: 900 });
    tone(392, { type: 'triangle', dur: 0.22, gain: 0.14, delay: 0.06 });
    tone(587, { type: 'triangle', dur: 0.3, gain: 0.14, delay: 0.16 });
    tone(784, { type: 'triangle', dur: 0.42, gain: 0.13, delay: 0.27 });
  },
  solve()   { [523, 659, 784, 1047].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.34, gain: 0.12, delay: i * 0.1 })); },
  creak()   { tone(140, { type: 'sawtooth', dur: 0.5, gain: 0.035, slide: 90 }); noise({ dur: 0.4, gain: 0.05, freq: 500 }); },
  page()    { noise({ dur: 0.18, gain: 0.07, freq: 2400, q: 0.4 }); },
  match()   { noise({ dur: 0.22, gain: 0.14, freq: 3800, q: 0.5 }); tone(1200, { dur: 0.08, gain: 0.03, delay: 0.12 }); },
  fire()    { noise({ dur: 0.9, gain: 0.1, freq: 420, q: 0.35, type: 'lowpass' }); },
  chime()   { [1047, 784, 880, 659].forEach((f, i) => tone(f, { dur: 0.7, gain: 0.1, delay: i * 0.24 })); },
  bolt()    { noise({ dur: 0.5, gain: 0.16, freq: 300, type: 'lowpass' }); tone(98, { type: 'square', dur: 0.45, gain: 0.07, slide: 65 }); },
  owl()     { tone(392, { dur: 0.28, gain: 0.13, slide: 330 }); tone(392, { dur: 0.36, gain: 0.13, delay: 0.34, slide: 311 }); },
  purr()    { for (let i = 0; i < 9; i++) tone(58, { type: 'triangle', dur: 0.14, gain: 0.16, delay: i * 0.16 }); },
  coin()    { tone(2093, { dur: 0.24, gain: 0.09 }); tone(2637, { dur: 0.34, gain: 0.08, delay: 0.06 }); },
  musicBox() {
    // A little clockwork waltz in C: E G C' | B G E | A C' B | G E D | C.
    const notes = [659, 784, 1047, 988, 784, 659, 880, 1047, 988, 784, 659, 587, 523];
    notes.forEach((f, i) => {
      tone(f, { dur: 0.55, gain: 0.11, delay: i * 0.27 });
      tone(f * 2, { dur: 0.3, gain: 0.03, delay: i * 0.27 });
    });
  },
  fanfare() {
    [392, 523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.55, gain: 0.14, delay: i * 0.16 }));
    [131, 196, 262].forEach((f) => tone(f, { type: 'triangle', dur: 1.6, gain: 0.09, delay: 0.9 }));
  },
};

// Gentle room tone: a very quiet filtered-noise hush plus a slow, distant
// clock tick, started once the player steps in and stopped on mute.
export function startAmbient() {
  if (!enabled || !ensure() || ambientNodes) return;
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { // brownish noise, softened
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 320;
  const g = ctx.createGain(); g.gain.value = 0.035;
  src.connect(filter).connect(g).connect(master);
  src.start();
  const tick = setInterval(() => { if (enabled) tone(2100, { dur: 0.03, gain: 0.012 }); }, 2000);
  ambientNodes = { src, tick };
}
export function stopAmbient() {
  if (!ambientNodes) return;
  try { ambientNodes.src.stop(); } catch { /* already stopped */ }
  clearInterval(ambientNodes.tick);
  ambientNodes = null;
}
