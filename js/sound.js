// Small synthesised sounds, so there are no audio files to load.
let ctx, muted = false;
try { muted = localStorage.getItem('first-day-uel-mute') === '1'; } catch { /* private browsing */ }
export const isMuted = () => muted;
export function setMuted(v) { muted = v; try { localStorage.setItem('first-day-uel-mute', v ? '1' : '0'); } catch { /* same */ } }
// Phones only allow sound after a tap, so this is called from the first one.
export function unlock() { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch { ctx = null; } }
function tone(f0, f1, dur, type = 'sine', vol = .18, at = 0) {
  if (!ctx || muted) return; const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur);
}
function noise(dur, freq, vol = .25, type = 'bandpass', to = freq) {
  if (!ctx || muted) return; const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = b; f.type = type; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(to, t + dur); g.gain.value = vol; s.connect(f).connect(g).connect(ctx.destination); s.start();
}
export const sfx = {
  slice: n => { noise(.16, 2600, .35, 'bandpass', 900); tone(420 + n * 70, 820 + n * 90, .12, 'triangle', .14); },
  good: () => { tone(660, 660, .08, 'sine', .12); tone(880, 880, .12, 'sine', .12, .07); },
  bad: () => { tone(190, 70, .35, 'sawtooth', .16); },
  place: () => { tone(170, 90, .1, 'square', .1); noise(.06, 900, .2); },
  shatter: () => { noise(.5, 5200, .4, 'highpass', 2200); for (let i = 0; i < 5; i++) tone(1700 + Math.random() * 2600, 900, .16, 'triangle', .05, i * .045); },
  tick: () => tone(1150, 1000, .025, 'square', .035),
  clank: () => { tone(310, 180, .12, 'square', .09); tone(930, 700, .09, 'triangle', .08); },
  squash: () => { tone(300, 90, .12, 'sine', .22); noise(.07, 700, .2); },
  drill: () => { tone(92 + Math.random() * 24, 84, .12, 'sawtooth', .075); noise(.1, 1800, .07); },
  boom: () => { noise(.9, 900, .6, 'lowpass', 80); tone(130, 30, .8, 'sine', .35); },
  hit: () => { tone(84, 32, .7, 'sine', .4); noise(.35, 500, .35, 'lowpass', 90); },
  alert: () => { tone(392, 392, .07, 'triangle', .13); tone(311, 311, .12, 'triangle', .13, .09); },
  crackle: k => { noise(.035 + k * .03, 4200 + Math.random() * 2500, .1 + k * .16, 'highpass'); },
  down: () => { tone(220, 36, 1.5, 'sawtooth', .09); tone(110, 28, 1.6, 'sine', .25); },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .2, 'triangle', .14, i * .1)),
};
