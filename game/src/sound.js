// Synthesised WebAudio sounds — no audio files. A soft plucked-string feel for cards,
// a low bell for damage, a little arpeggio for combos and wins. M toggles mute.

let context = null;
let muted = false;

export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }

function audio() {
  if (!context) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) context = new AC();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, dur, type = 'triangle', gain = 0.14, delay = 0, slideTo = null) {
  if (muted) return;
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  amp.gain.setValueAtTime(0, start);
  amp.gain.linearRampToValueAtTime(gain, start + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function noiseBurst(dur, gain = 0.1, delay = 0) {
  if (muted) return;
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1900;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(start);
}

export const sfx = {
  deal: () => noiseBurst(0.09, 0.07),
  select: () => tone(660, 0.08, 'sine', 0.08),
  play: () => { noiseBurst(0.12, 0.12); tone(392, 0.16, 'triangle', 0.13); tone(587, 0.2, 'triangle', 0.1, 0.05); },
  rivalPlay: () => { noiseBurst(0.12, 0.1); tone(311, 0.2, 'triangle', 0.12); },
  hit: () => { tone(147, 0.34, 'sine', 0.24, 0, 82); noiseBurst(0.16, 0.14); },
  hurt: () => { tone(196, 0.3, 'sawtooth', 0.1, 0, 110); },
  combo: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.13, i * 0.07)),
  coin: () => { tone(988, 0.1, 'square', 0.05); tone(1319, 0.18, 'square', 0.05, 0.07); },
  shield: () => tone(440, 0.22, 'sine', 0.12, 0, 660),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.42, 'triangle', 0.15, i * 0.13)),
  lose: () => [392, 370, 330, 262].forEach((f, i) => tone(f, 0.5, 'triangle', 0.13, i * 0.2)),
  click: () => tone(520, 0.06, 'sine', 0.07),
};
