// Harborlight Festival — all sound is synthesised with WebAudio:
// a soft harbour ambience (filtered noise swells + distant gull cries),
// chimes for finds, a low buzz for wrong clicks and a little fanfare.
// No audio files, no network. Starts on the first user gesture.

let ctx = null, master = null, ambienceOn = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
  startAmbience();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.2, when = 0, slideTo = null) {
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

export function playFind(combo = 0) {
  const base = 660 * Math.pow(1.059, Math.min(combo, 8)); // rises with the streak
  tone(base, 0.35, 'sine', 0.22);
  tone(base * 1.5, 0.45, 'sine', 0.16, 0.07);
  tone(base * 2, 0.5, 'triangle', 0.10, 0.14);
}
export function playWrong() { tone(160, 0.28, 'sawtooth', 0.10, 0, 110); }
export function playHint() { tone(880, 0.3, 'triangle', 0.12); tone(1174, 0.4, 'triangle', 0.10, 0.12); }
export function playClick() { tone(520, 0.08, 'triangle', 0.08); }
export function playSceneWin() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.55, 'triangle', 0.18, i * 0.13));
  tone(1318, 0.9, 'sine', 0.14, 0.55);
}
export function playCampaignWin() {
  [523, 659, 784, 1046, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.6, 'triangle', 0.18, i * 0.15));
}
export function playTimeUp() { tone(392, 0.4, 'triangle', 0.16); tone(311, 0.6, 'triangle', 0.16, 0.32); }

// Gentle waves: looping filtered noise with a slow swell, plus an
// occasional two-note gull cry scheduled a few seconds apart.
function startAmbience() {
  if (!ctx || ambienceOn) return;
  ambienceOn = true;
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) { // pinkish noise
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 520;
  const g = ctx.createGain(); g.gain.value = 0.05;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain); lfoGain.connect(g.gain);
  src.connect(filter); filter.connect(g); g.connect(master);
  src.start(); lfo.start();
  const gull = () => {
    if (!ctx) return;
    tone(1450, 0.22, 'sine', 0.028, 0, 1050);
    tone(1380, 0.26, 'sine', 0.022, 0.3, 980);
    setTimeout(gull, 7000 + Math.random() * 9000);
  };
  setTimeout(gull, 3500);
}
