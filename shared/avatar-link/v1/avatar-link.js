// avatar-link v1: send someone to the avatar maker (avatar.<this domain>) and get their picture back.
//
// Opt-in. Copy this file to apps/<name>/app/public/avatar-link.js unchanged; scripts/check.mjs fails
// on an edited copy. To change behavior, add a new version folder. See shared/avatar-link/README.md.
//
//   makeAvatar(id)        leaves for the avatar maker, starting from the last one made for this id
//   await takeAvatar(id)  on page load: a JPEG data URL if they just came back with one, else null
//
// Only the picture crosses over: no name, id, or sign-in code is sent.

const KEY = "avatarLink";
const DAY = 86_400_000;

function maker() {
  return `https://avatar.${location.hostname.split(".").slice(1).join(".")}`;
}
// Storage can be blocked (private windows); then there's nothing to match on return, so nothing is saved.
function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
function store(v) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* blocked */ }
}

export function makeAvatar(id) {
  const saved = load();
  const state = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, "0")).join("");
  store({ ...saved, trip: { state, id, at: Date.now() } });
  const q = new URLSearchParams({ return: location.href, state });
  const last = saved.codes?.[id];
  if (last) q.set("a", last);
  location.assign(`${maker()}/?${q}`);
}

export async function takeAvatar(id) {
  const url = new URL(location.href);
  const code = url.searchParams.get("avatar");
  if (!code) return null;
  const state = url.searchParams.get("avatar_state");
  url.searchParams.delete("avatar");
  url.searchParams.delete("avatar_state");
  history.replaceState(null, "", url);

  // Only accept a trip this browser started for this profile, so a link from someone else can't change a picture.
  const { trip, codes = {} } = load();
  if (!trip || !id || trip.id !== id || trip.state !== state || Date.now() - trip.at > DAY || !/^a[\w-]{1,60}$/.test(code)) return null;

  const res = await fetch(`${maker()}/a/${code}.svg`);
  if (!res.ok) throw new Error("The avatar maker didn't answer");
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([await res.text()], { type: "image/svg+xml" }));
  let photo = null;
  try {
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    canvas.getContext("2d").drawImage(img, 0, 0, 256, 256);
    for (const q of [0.9, 0.8, 0.65, 0.5]) {
      photo = canvas.toDataURL("image/jpeg", q);
      if (photo.length < 60_000) break; // profiles take at most 48 KB
    }
  } finally {
    URL.revokeObjectURL(img.src);
  }
  store({ codes: { ...codes, [id]: code } });
  return photo;
}
