// Sound effects, made with the Web Audio API (no sound files).

let ctx = null;
let enabled = true;

export function setSoundEnabled(on){ enabled = on; }

// Browsers only allow audio after a tap, so call this from a click handler.
export function ensureAudio(){
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === "suspended") ctx.resume();
  } catch(e) { ctx = null; }
}

function tone(freq, start, dur, type, vol){
  const t0 = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// Each effect is a list of tones: [frequency Hz, start s, length s, wave, volume].
const EFFECTS = {
  correct: [[660, 0, 0.12, "sine", 0.25], [990, 0.1, 0.18, "sine", 0.25]],
  skip:    [[300, 0, 0.16, "triangle", 0.25], [220, 0.12, 0.2, "triangle", 0.22]],
  tick:    [[1200, 0, 0.05, "square", 0.07]],
  count:   [[520, 0, 0.12, "sine", 0.2]],
  go:      [[880, 0, 0.25, "sine", 0.25]],
  end:     [[440, 0, 0.25, "sawtooth", 0.13], [330, 0.22, 0.35, "sawtooth", 0.13]],
};

export function sound(kind){
  if (!enabled || !ctx || !EFFECTS[kind]) return;
  try { EFFECTS[kind].forEach(t => tone(...t)); } catch(e) { /* ignore */ }
}

/* ---------------- CARD SOUNDS ----------------
   Loaded with fetch + decodeAudioData and played through the same AudioContext, so
   they work on iPhone once audio is unlocked by a tap. Card sounds play even when
   the sound effects are turned off, since the card makes no sense without them. */
const clips = new Map();   // url -> Promise<AudioBuffer | null>
let playing = null;        // the clip that is playing now
let wanted = null;         // the clip asked for last; a slow download for an older card won't play

function decode(data){
  return new Promise((resolve, reject) => {
    const p = ctx.decodeAudioData(data, resolve, reject); // callback form for older Safari
    if (p && p.catch) p.catch(reject);
  });
}

// Starts downloading a clip so it's ready when its card comes up.
export function loadClip(url){
  if (!clips.has(url)) {
    clips.set(url, fetch(url)
      .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then(data => { if (!ctx) throw new Error("audio not unlocked yet"); return decode(data); })
      .catch(() => { clips.delete(url); return null; }));
  }
  return clips.get(url);
}

// Plays a clip, stopping any clip already playing. Resolves false if it couldn't play.
export async function playClip(url){
  stopClip();
  wanted = url;
  const buffer = await loadClip(url);
  if (!buffer || !ctx || wanted !== url) return false;
  if (playing) { try { playing.stop(); } catch(e) { /* already stopped */ } }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.connect(ctx.destination);
  src.start();
  playing = src;
  return true;
}

export function stopClip(){
  if (playing) { try { playing.stop(); } catch(e) { /* already stopped */ } }
  playing = null;
  wanted = null;
}
