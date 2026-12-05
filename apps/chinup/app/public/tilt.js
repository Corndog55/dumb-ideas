// Tilt detection: turns phone motion into "correct" (tilt down) or "skip" (tilt up).
// Kept apart from the game so the tuning numbers live in one place.

const TRIGGER = 50;        // degrees past neutral that count as an intentional tilt
const RESET = 22;          // dead zone: this close to neutral counts as "settled" (gives play for an imperfect hold)
const HOLD_MS = 200;       // must stay past TRIGGER this long before it fires; filters a quick overshoot or wobble
const MIN_SETTLE_MS = 130; // must rest in the dead zone this long before a DIFFERENT direction can register
const COOLDOWN_MS = 700;   // ignore everything for this long after a tilt fires
const CALIBRATE_MS = 300;  // neutral is the average of the first readings over this long...
const CALIBRATE_MIN = 5;   // ...and at least this many readings
const SMOOTHING = 0.25;    // weight of each new reading; lower is smoother but slower

// Asks for motion access (iOS needs a tap first). Resolves true when tilt can be used.
export async function requestMotionPermission(){
  try {
    let granted = true;
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      const r = await DeviceOrientationEvent.requestPermission();
      granted = granted && r === "granted";
    }
    const hasMotion = typeof DeviceMotionEvent !== "undefined";
    const motionNeedsPermission = hasMotion && typeof DeviceMotionEvent.requestPermission === "function";
    if (motionNeedsPermission) {
      const r = await DeviceMotionEvent.requestPermission();
      granted = granted && r === "granted";
    }
    if (!(hasMotion && window.isSecureContext) && !motionNeedsPermission) granted = false;
    return granted;
  } catch(e) {
    return false;
  }
}

// Returns a single tilt angle regardless of whether the phone is held in
// portrait or landscape, since the axes swap roles depending on orientation.
function currentScreenAngle(){
  if (window.screen && window.screen.orientation && typeof window.screen.orientation.angle === "number") {
    return window.screen.orientation.angle;
  } else if (typeof window.orientation === "number") {
    return window.orientation;
  }
  return 0;
}

// Gravity-vector based tilt reading (from devicemotion), not the deviceorientation
// beta/gamma Euler angles. Those become unstable/non-monotonic exactly when the
// phone is held near-vertical (right where this game holds it), which is why
// "up" and "down" could both read as the same sign. This is stable at any angle.
function getTiltAngle(e){
  const g = e.accelerationIncludingGravity;
  if (!g || g.y === null || g.z === null || typeof g.y === "undefined" || typeof g.z === "undefined") return null;
  const deg = 180 / Math.PI;
  switch (currentScreenAngle()) {
    case 90: return Math.atan2(g.x, g.z) * deg;
    case -90:
    case 270: return -Math.atan2(g.x, g.z) * deg;
    case 180: return -Math.atan2(g.y, g.z) * deg;
    default: return Math.atan2(g.y, g.z) * deg;
  }
}

// Listens to devicemotion between start() and stop(), and calls onTilt("correct" | "skip").
// sawSignal() says whether any usable reading has arrived since start().
export function createTiltDetector(onTilt){
  let s;

  function reset(){
    s = {
      baseline: null,
      armed: true,
      lastTrigger: 0,
      smoothed: null,
      pendingDir: null,
      pendingSince: 0,
      lastAttemptDir: null,
      inDeadZoneSince: null,
      calibSamples: [],
      calibStart: 0,
      signal: false,
    };
  }
  reset();

  function handle(e){
    const angle = getTiltAngle(e);
    if (angle === null || typeof angle === "undefined" || Number.isNaN(angle)) return;
    s.signal = true;
    if (s.baseline === null) {
      // Calibrate "neutral" from the average of the first readings, not a single noisy one.
      if (!s.calibStart) s.calibStart = Date.now();
      s.calibSamples.push(angle);
      if (Date.now() - s.calibStart < CALIBRATE_MS || s.calibSamples.length < CALIBRATE_MIN) return;
      const avg = s.calibSamples.reduce((a, b) => a + b, 0) / s.calibSamples.length;
      s.baseline = avg;
      s.smoothed = avg;
      s.inDeadZoneSince = Date.now();
      return;
    }

    // Smooth the raw signal so small hand-shake/jitter doesn't register as intent.
    s.smoothed = s.smoothed * (1 - SMOOTHING) + angle * SMOOTHING;
    const delta = s.smoothed - s.baseline;

    const now = Date.now();
    if (now - s.lastTrigger < COOLDOWN_MS) {
      s.pendingDir = null;
      s.inDeadZoneSince = null;
      return;
    }

    if (Math.abs(delta) < RESET) {
      s.armed = true; // being back near neutral is always enough to allow the next tilt
      if (s.inDeadZoneSince === null) s.inDeadZoneSince = now;
      if (now - s.inDeadZoneSince >= MIN_SETTLE_MS) {
        // Only after a genuine pause do we clear the anti-rebound guard.
        // (The baseline is calibrated once per round, not continuously: continuous
        // re-anchoring occasionally locked onto a bad mid-motion reading.)
        s.lastAttemptDir = null;
      }
    } else {
      s.inDeadZoneSince = null;
    }

    if (!s.armed) {
      s.pendingDir = null;
      return;
    }

    const dir = delta > TRIGGER ? "correct" : delta < -TRIGGER ? "skip" : null;
    if (!dir) {
      s.pendingDir = null;
      return;
    }

    // If this reading points the opposite way from the last real attempt, and the phone
    // never rested at neutral in between, it's very likely rebound/momentum from that
    // same motion, not a second deliberate tilt. Ignore it.
    if (s.lastAttemptDir && s.lastAttemptDir !== dir) return;
    s.lastAttemptDir = dir;

    if (s.pendingDir === dir) {
      if (now - s.pendingSince >= HOLD_MS) {
        s.armed = false;
        s.lastTrigger = now;
        s.pendingDir = null;
        s.lastAttemptDir = null;
        s.inDeadZoneSince = null;
        onTilt(dir);
      }
    } else {
      s.pendingDir = dir;
      s.pendingSince = now;
    }
  }

  return {
    start(){ reset(); window.addEventListener("devicemotion", handle); },
    stop(){ window.removeEventListener("devicemotion", handle); },
    sawSignal(){ return s.signal; },
  };
}
