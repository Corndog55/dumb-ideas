// Short game sounds for the TV. Browsers keep sound off until someone taps the page once.
let ctx = null;

export const soundOn = () => ctx?.state === "running";

export async function startSound() {
  ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
  await ctx.resume();
}

function note(freq, at, len, type = "triangle", vol = 0.25) {
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + len);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + len);
}

const SOUNDS = {
  buzz: () => [660, 880].forEach((f, i) => note(f, i * 0.09, 0.25, "square", 0.12)),
  guess: () => note(440, 0, 0.12, "triangle", 0.15), // soft, since typed guesses come in quickly
  wrong: () => [220, 165].forEach((f, i) => note(f, i * 0.16, 0.3, "sawtooth", 0.12)),
  right: () => [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.1, 0.45)),
  over: () => [392, 330, 262].forEach((f, i) => note(f, i * 0.2, 0.4)),
  tick: () => note(1200, 0, 0.06, "square", 0.08),
};

export function play(name) {
  if (soundOn()) SOUNDS[name]();
}
