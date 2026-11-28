// Sound effects for character voices. Pure JavaScript on 16-bit mono PCM; no extra tools needed.

const toFloat = (pcm) => {
  const n = pcm.length >> 1;
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) out[i] = pcm.readInt16LE(i * 2) / 32768;
  return out;
};

const toPcm = (x) => {
  // Normalize to avoid clipping, then convert.
  let peak = 0;
  for (const v of x) peak = Math.max(peak, Math.abs(v));
  const g = peak > 0.98 ? 0.98 / peak : 1;
  const buf = Buffer.alloc(x.length * 2);
  for (let i = 0; i < x.length; i++) buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, x[i] * g)) * 32767), i * 2);
  return buf;
};

// Resample by factor f (>1 = higher and faster, <1 = lower and slower).
function repitch(x, f) {
  const n = Math.floor(x.length / f);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const p = i * f;
    const j = Math.floor(p);
    const t = p - j;
    out[i] = x[j] * (1 - t) + (x[j + 1] ?? 0) * t;
  }
  return out;
}

// Feedback echo. delay in seconds.
function echo(x, rate, delay, feedback, mix, tail = 1.5) {
  const d = Math.round(delay * rate);
  const out = new Float32Array(x.length + Math.round(tail * rate));
  out.set(x);
  const wet = new Float32Array(out.length);
  for (let i = d; i < out.length; i++) wet[i] = (out[i - d] + wet[i - d] * feedback) * 1;
  for (let i = 0; i < out.length; i++) out[i] = out[i] + wet[i] * mix;
  return out;
}

// One-pole filters.
function lowpass(x, rate, hz) {
  const a = 1 - Math.exp((-2 * Math.PI * hz) / rate);
  const out = new Float32Array(x.length);
  let y = 0;
  for (let i = 0; i < x.length; i++) out[i] = y += a * (x[i] - y);
  return out;
}
function highpass(x, rate, hz) {
  const low = lowpass(x, rate, hz);
  return x.map((v, i) => v - low[i]);
}

const EFFECTS = {
  // A bit lower and gravelly.
  pirate(x, rate) {
    x = repitch(x, 0.88);
    return x.map((v) => Math.tanh(v * 2.2) * 0.6);
  },
  // Ring modulation plus a short metallic comb.
  robot(x, rate) {
    const w = (2 * Math.PI * 55) / rate;
    x = x.map((v, i) => v * (0.35 + 0.65 * Math.sin(w * i)));
    return echo(x, rate, 0.012, 0.6, 0.6, 0.1);
  },
  chipmunk: (x) => repitch(x, 1.5),
  giant(x, rate) {
    x = repitch(x, 0.7);
    return echo(x, rate, 0.09, 0.25, 0.3, 0.5);
  },
  // Slightly lower with a wobble and a long echo.
  ghost(x, rate) {
    const n = Math.floor(x.length / 0.92);
    const out = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i * 0.92 + Math.sin((2 * Math.PI * 0.7 * i) / rate) * 0.004 * rate;
      const j = Math.max(0, Math.floor(p));
      out[i] = x[j] ?? 0;
    }
    return echo(out, rate, 0.28, 0.5, 0.55, 2.5);
  },
  // Telephone-band filter, mild distortion, crackle and hiss.
  radio(x, rate) {
    x = highpass(lowpass(x, rate, 3200), rate, 350);
    let seed = 1;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    return x.map((v) => Math.tanh(v * 3) * 0.7 + (rnd() - 0.5) * 0.02 + (rnd() < 0.0004 ? (rnd() - 0.5) * 0.6 : 0));
  },
};

export function applyEffect(name, pcm, rate) {
  const fx = EFFECTS[name];
  return fx ? toPcm(fx(toFloat(pcm), rate)) : pcm;
}
