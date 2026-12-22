// audio.js — every sound synthesized with WebAudio; no audio files.
// Rain is filtered noise, locks are low clunks, the music box plays 3 notes.
let ctx = null, muted = false, rainGain = null;

export function setMuted(m) { muted = m; if (rainGain) rainGain.gain.value = m ? 0 : 0.035; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', vol = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const a = ac(), t = a.currentTime + when;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}

export function startRain() {
  if (rainGain) return;
  const a = ac(), len = a.sampleRate * 2;
  const buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource(); src.buffer = buf; src.loop = true;
  const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  rainGain = a.createGain(); rainGain.gain.value = muted ? 0 : 0.035;
  src.connect(f).connect(rainGain).connect(a.destination); src.start();
}

export function playCue(cue) {
  if (cue === 'pickup') { tone(660, 0.09, 'triangle', 0.1); tone(880, 0.12, 'triangle', 0.1, 0.07); }
  else if (cue === 'unlock') { tone(120, 0.22, 'square', 0.14, 0, 60); tone(523, 0.16, 'triangle', 0.12, 0.12); tone(784, 0.24, 'triangle', 0.12, 0.24); }
  else if (cue === 'progress') { tone(440, 0.1, 'triangle', 0.09); tone(587, 0.14, 'triangle', 0.09, 0.08); }
  else if (cue === 'denied') { tone(160, 0.18, 'sawtooth', 0.06); tone(150, 0.2, 'sawtooth', 0.06, 0.14); }
  else if (cue === 'music') { [659, 523, 784].forEach((f, i) => tone(f, 0.5, 'sine', 0.14, i * 0.34)); }
  else if (cue === 'click') tone(300, 0.05, 'triangle', 0.05);
  else if (cue === 'win') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.6, 'triangle', 0.13, i * 0.18));
}
