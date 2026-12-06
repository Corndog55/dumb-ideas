// Feed the Big Egg: drag little eggs into a hungry egg's mouth. He keeps his own (bad) count.
"use strict";

const ROUND_SECONDS = 45;
const STORE = "bigegg.v1";
const $ = (id) => document.getElementById(id);

// ---------- Saved stats ----------
function loadStats() {
  try { return { best: 0, prizes: {}, ...JSON.parse(localStorage.getItem(STORE) || "{}") }; }
  catch { return { best: 0, prizes: {} }; }
}
function saveStats(s) { try { localStorage.setItem(STORE, JSON.stringify(s)); } catch { /* private mode */ } }

// ---------- Egg drawings: copy the <defs> drawings inline so CSS can animate their parts ----------
function drawEggs() {
  for (const use of document.querySelectorAll("svg use")) {
    const src = document.querySelector(use.getAttribute("href"));
    const g = src.cloneNode(true);
    g.removeAttribute("id");
    use.replaceWith(g);
  }
}
function setEggView(view, svgId = "egg-svg") {
  const svg = $(svgId);
  const src = document.querySelector(`#egg-${view}`);
  const g = src.cloneNode(true);
  g.removeAttribute("id");
  svg.replaceChildren(g);
}

// ---------- Sound (tiny synth, no files) ----------
let audio = null;
let muted = false;
function ac() {
  if (!audio) { try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { audio = null; } }
  if (audio && audio.state === "suspended") audio.resume();
  return audio;
}
function tone(freq, endFreq, dur, type = "sine", vol = 0.25) {
  const a = !muted && ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime);
  o.frequency.exponentialRampToValueAtTime(endFreq, a.currentTime + dur);
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + dur);
}
function noise(dur, vol = 0.3) {
  const a = !muted && ac();
  if (!a) return;
  const buf = a.createBuffer(1, Math.floor(a.sampleRate * dur), a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const s = a.createBufferSource();
  const g = a.createGain();
  g.gain.value = vol;
  s.buffer = buf;
  s.connect(g).connect(a.destination);
  s.start();
}
const sfx = {
  gulp: () => { tone(420, 90, 0.18, "sine", 0.35); setTimeout(() => tone(260, 70, 0.12, "sine", 0.25), 90); },
  splat: () => noise(0.25, 0.35),
  bonk: () => tone(180, 120, 0.15, "square", 0.12),
  ding: () => { tone(880, 880, 0.12, "triangle", 0.2); setTimeout(() => tone(1320, 1320, 0.2, "triangle", 0.2), 110); },
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, f, 0.22, "square", 0.12), i * 130)),
  buzzer: () => tone(220, 110, 0.6, "sawtooth", 0.15),
};

// The flat robot voice that reads out the Egg's official count.
const NUMS = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(" ");
function announce(n) {
  if (muted || !("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    const words = n <= 20 ? NUMS[n] : String(n);
    const u = new SpeechSynthesisUtterance(`${words} ${n === 1 ? "egg" : "eggs"}.`);
    u.rate = 0.9;
    u.pitch = 0.6;
    speechSynthesis.speak(u);
  } catch { /* no voice, no problem */ }
}

// ---------- Screens ----------
function show(id) {
  for (const s of document.querySelectorAll(".screen")) s.classList.toggle("active", s.id === id);
}

// ---------- What the Egg says ----------
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const LINES = {
  normal: ["Fine.", "Another.", "More.", "Mm. Okay.", "That's one.", "Keep going.", "I've had better.", "Faster.", "Is that all?", "Chewy.", "Yes. Good. Again."],
  zero: ["That one doesn't count.", "Too small. Doesn't count.", "That was a grape.", "I didn't see it go in.", "That one was cold. Zero."],
  some: ["Oh, that one was dense.", "That counts as a few.", "Bonus egg. Don't ask."],
  huge: ["THAT one was a big one!", "Now THAT is an egg!", "WOW. That's like forty eggs.", "Mega egg! Mega points!"],
  minus: ["You took one back. I saw you.", "Minus. That one was rude.", "Hey! That was MY egg.", "I'm giving that one back."],
  recount: ["Hold on. Recounting. I get seven.", "I lost count. Let's say seven.", "Wait. Starting over at seven."],
  shut: ["My mouth was CLOSED.", "Ow. My face.", "Wait for the mouth!", "Not on my chin!"],
  miss: ["You dropped it.", "That's on the floor now.", "Wasteful.", "Floor egg. Gross."],
  idle: ["Feed me.", "I'm STARVING.", "Hello? Eggs?", "I'm waiting.", "Tick tock."],
};
let bubbleTimer = 0;
function say(text, ms = 1400) {
  const b = $("bubble");
  b.textContent = text;
  b.classList.remove("pop");
  void b.offsetWidth;
  b.classList.add("pop");
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => { if (game.running) b.textContent = pick(LINES.idle); }, ms);
}

// The whole joke: the Egg's count is not your count.
function eggMath(count, gold) {
  const r = Math.random();
  let delta;
  let line;
  if (r < 0.55) { delta = 1; line = pick(LINES.normal); }
  else if (r < 0.69) { delta = 0; line = pick(LINES.zero); }
  else if (r < 0.80) { delta = 2 + Math.floor(Math.random() * 4); line = pick(LINES.some); }
  else if (r < 0.88) { delta = 10 + Math.floor(Math.random() * 31); line = pick(LINES.huge); }
  else if (r < 0.96 || count <= 12) { delta = -(1 + Math.floor(Math.random() * 3)); line = pick(LINES.minus); }
  else { delta = 7 - count; line = pick(LINES.recount); }
  if (gold && delta > 0) { delta *= 3; line = "Golden! " + line; }
  if (gold && delta <= 0 && r < 0.96) { delta = 3; line = "Golden egg. Fine. Three."; }
  return { delta, line };
}

// ---------- Prizes ----------
const NUDE_AT = 20;
const PRIZES = [
  { min: NUDE_AT, name: "Nude Egg", icon: "🍑" },
  { min: 10, name: "Speckled Egg", icon: "🥚" },
  { min: -Infinity, name: "Plain Egg", icon: "⚪" },
];
const prizeFor = (count) => PRIZES.find((p) => count >= p.min);

// ---------- Game state ----------
const game = {
  running: false, start: 0, last: 0, count: 0, fed: 0,
  open: true, nextToggle: 0, phase: Math.random() * 6, x: 0,
  surprises: new Set(), busy: false, player: null,
  paused: false, pausedAt: 0, shopAt: [],
};
const party = { players: [], turn: 0, scores: [] };
let mode = "solo";

function startRound(playerName) {
  game.running = true;
  game.count = 0;
  game.fed = 0;
  game.open = true;
  game.busy = false;
  game.surprises = new Set();
  game.paused = false;
  // One or two random "buy more eggs?" interruptions per round, in seconds since the start.
  game.shopAt = [5 + Math.random() * 8];
  if (Math.random() < 0.5) game.shopAt.push(24 + Math.random() * 12);
  $("shop").classList.add("hidden-shop");
  game.player = playerName;
  game.start = performance.now();
  game.last = game.start;
  game.nextToggle = game.start + 2200;
  setEggView("front");
  $("big-egg").className = "";
  $("count").textContent = "0";
  $("time").textContent = ROUND_SECONDS;
  $("who").textContent = playerName || "";
  document.querySelector(".hud").classList.remove("hurry");
  $("bubble").textContent = "Feed me.";
  buildTray();
  show("game");
  requestAnimationFrame(tick);
}

function tick(now) {
  if (!game.running) return;
  if (game.paused) { game.last = now; return requestAnimationFrame(tick); }
  const dt = Math.min(0.05, (now - game.last) / 1000);
  game.last = now;
  const elapsed = (now - game.start) / 1000;
  const left = Math.max(0, ROUND_SECONDS - elapsed);
  $("time").textContent = Math.ceil(left);
  document.querySelector(".hud").classList.toggle("hurry", left <= 10);

  // He drifts side to side, faster as the round goes on. He holds still during a surprise.
  const stage = $("stage");
  const egg = $("big-egg");
  if (!game.busy) {
    game.phase += dt * (0.7 + elapsed * 0.03);
    const range = Math.max(0, (stage.clientWidth - egg.clientWidth) / 2 - 6);
    game.x = Math.sin(game.phase) * range * Math.min(1, 0.35 + elapsed / 30);
    egg.style.left = `calc(50% + ${game.x}px)`;
  }

  // Mouth opens and shuts. Open windows get shorter over time.
  if (!game.busy && now >= game.nextToggle) {
    game.open = !game.open;
    const openFor = Math.max(800, 2400 - elapsed * 35) + Math.random() * 600;
    const shutFor = 500 + Math.random() * 700;
    game.nextToggle = now + (game.open ? openFor : shutFor);
    egg.classList.toggle("shut", !game.open);
    egg.classList.toggle("mad", !game.open);
  }

  if (left <= 0) return endRound();
  if (game.shopAt.length && elapsed >= game.shopAt[0] && !game.busy) {
    game.shopAt.shift();
    openShop();
  }
  requestAnimationFrame(tick);
}

// ---------- Tray and dragging ----------
function buildTray() {
  const tray = $("tray");
  tray.replaceChildren();
  for (let i = 0; i < 3; i++) {
    const slot = document.createElement("div");
    slot.className = "slot";
    tray.append(slot);
    refill(slot, 0);
  }
}
function refill(slot, delay = 300) {
  setTimeout(() => {
    if (!game.running || slot.firstChild) return;
    const e = document.createElement("div");
    e.className = "little" + (Math.random() < 0.1 ? " gold" : "");
    e.addEventListener("pointerdown", grab);
    slot.append(e);
  }, delay);
}

let drag = null;
function grab(ev) {
  if (!game.running || game.paused || drag) return;
  ev.preventDefault();
  ac();
  const el = ev.currentTarget;
  const slot = el.parentElement;
  document.body.append(el);
  el.classList.add("dragging");
  drag = { el, slot, id: ev.pointerId };
  moveTo(ev.clientX, ev.clientY);
  refill(slot);
}
function moveTo(x, y) {
  drag.el.style.left = x + "px";
  drag.el.style.top = y + "px";
}
window.addEventListener("pointermove", (ev) => {
  if (drag && ev.pointerId === drag.id) { ev.preventDefault(); moveTo(ev.clientX, ev.clientY); }
}, { passive: false });
window.addEventListener("pointerup", (ev) => { if (drag && ev.pointerId === drag.id) drop(ev.clientX, ev.clientY); });
window.addEventListener("pointercancel", (ev) => { if (drag && ev.pointerId === drag.id) drop(-999, -999); });

function inside(rect, x, y, pad = 0) {
  return x >= rect.left - pad && x <= rect.right + pad && y >= rect.top - pad && y <= rect.bottom + pad;
}

function drop(x, y) {
  const { el } = drag;
  const gold = el.classList.contains("gold");
  drag = null;
  el.remove();
  if (!game.running) return;
  const mouth = $("mouth-zone").getBoundingClientRect();
  const body = $("egg-svg").getBoundingClientRect();

  if (game.open && !game.busy && inside(mouth, x, y, 18)) {
    feed(x, y, gold);
  } else if (inside(body, x, y)) {
    sfx.bonk();
    splat(x, y);
    say(game.busy ? "I'm BUSY." : pick(LINES.shut));
  } else {
    sfx.splat();
    splat(x, y);
    say(pick(LINES.miss));
  }
}

function feed(x, y, gold) {
  game.fed++;
  const { delta, line } = eggMath(game.count, gold);
  game.count = Math.max(0, game.count + delta);
  $("count").textContent = game.count;
  sfx.gulp();
  setTimeout(() => announce(game.count), 250);
  if (delta >= 10) setTimeout(sfx.ding, 150);
  float(x, y, delta > 0 ? `+${delta}` : delta === 0 ? "+0" : `${delta}`, delta <= 0);
  say(line);
  const egg = $("big-egg");
  egg.classList.remove("chomp");
  void egg.offsetWidth;
  egg.classList.add("chomp");
  checkSurprises();
}

function float(x, y, text, bad) {
  const f = document.createElement("div");
  f.className = "float" + (bad ? " bad" : "");
  f.textContent = text;
  f.style.left = x + "px";
  f.style.top = y + "px";
  document.body.append(f);
  setTimeout(() => f.remove(), 1000);
}
function splat(x, y) {
  const s = document.createElement("div");
  s.className = "splat";
  s.style.left = x + "px";
  s.style.top = y + "px";
  document.body.append(s);
  setTimeout(() => s.remove(), 1200);
}

// ---------- Surprises ----------
function checkSurprises() {
  const egg = $("big-egg");
  const c = game.count;
  if (c >= 12 && !game.surprises.has(12)) {
    game.surprises.add(12);
    setTimeout(() => { say("Okay. You earned a little dance.", 1800); egg.classList.add("wiggle"); }, 300);
    setTimeout(() => egg.classList.remove("wiggle"), 1900);
  }
  if (c >= 35 && !game.surprises.has(35)) {
    game.surprises.add(35);
    setTimeout(() => { sfx.ding(); say("Sunglasses mode. Don't talk to me.", 1800); egg.classList.add("cool"); }, 400);
  }
}

// ---------- The fake egg shop ----------
// Pauses the round and asks if you'd like to buy eggs. Nothing is for sale; every path just resumes.
const SHOP_OFFERS = [
  "You are running low on eggs. Buy 12 more eggs?",
  "Eggs are low. Would you like to purchase additional eggs?",
  "EGG SHORTAGE. Buy a carton of eggs?",
  "The Egg is still hungry. Buy more eggs?",
];
function shopStep(text, buttons) {
  $("shop-text").textContent = text;
  const box = $("shop-buttons");
  box.replaceChildren();
  for (const [label, fn] of buttons) {
    const b = document.createElement("button");
    b.textContent = label;
    b.addEventListener("click", fn);
    box.append(b);
  }
}
function openShop() {
  if (drag) { drag.el.remove(); drag = null; }
  game.paused = true;
  game.pausedAt = performance.now();
  sfx.bonk();
  $("shop").classList.remove("hidden-shop");
  shopStep(pick(SHOP_OFFERS), [
    ["Yes", () => {
      shopStep("Processing your egg order...", []);
      setTimeout(() => shopStep(pick([
        "Thank you for your purchase. Your eggs will arrive in 6 to 8 weeks.",
        "Purchase complete. You now own 12 eggs. They are not here.",
        "Order received. Eggs are on back order.",
      ]), [["OK", closeShop]]), 1400);
    }],
    ["No", () => shopStep("Are you sure? The Egg will remember this.", [
      ["I'm sure", closeShop],
      ["Okay, buy eggs", () => shopStep("Too late. The egg sale has ended.", [["OK", closeShop]])],
    ])],
  ]);
}
function closeShop() {
  $("shop").classList.add("hidden-shop");
  game.start += performance.now() - game.pausedAt;
  game.nextToggle += performance.now() - game.pausedAt;
  game.paused = false;
}

// ---------- End of a round ----------
const OVER_QUOTES = [
  ["I'm still hungry.", "Pathetic. I counted every one. Mostly.", "Was that a snack? Was that a joke?"],
  ["Not bad. Not great. Egg-ceptable.", "I'll allow it.", "My belly says: okay."],
  ["Now we're talking.", "That's a lot of eggs. I'm a little scared.", "I feel round."],
  ["I'm FULL. I'm ENORMOUS. I love you.", "Nobody has ever fed me like this.", "Enjoy your prize. Tell no one."],
];
function endRound() {
  game.running = false;
  if (drag) { drag.el.remove(); drag = null; }
  sfx.buzzer();
  const prize = prizeFor(game.count);
  const tier = game.count >= 60 ? 3 : game.count >= NUDE_AT ? 2 : game.count >= 10 ? 1 : 0;
  const stats = loadStats();
  $("over-fed").textContent = game.fed;
  $("over-count").textContent = game.count;
  $("over-quote").textContent = `"${pick(OVER_QUOTES[tier])}"`;

  if (mode === "solo") {
    const best = game.count > stats.best;
    if (best) stats.best = game.count;
    stats.prizes[prize.name] = (stats.prizes[prize.name] || 0) + 1;
    saveStats(stats);
    $("over-title").textContent = best && game.count > 0 ? "New best!" : "Time's up";
    $("over-prize").textContent = `You won a ${prize.icon} ${prize.name}.`;
    setShare(`I fed the Big Egg ${game.fed} eggs. He says it was ${game.count}. I won a ${prize.name} ${prize.icon}. Your turn.`);
    $("next-btn").textContent = "Again";
  } else {
    party.scores[party.turn] = { fed: game.fed, count: game.count };
    $("over-title").textContent = `${game.player}: done`;
    $("over-prize").textContent = "";
    setShare(`I fed the Big Egg ${game.fed} eggs. He says it was ${game.count}. Your turn.`);
    const last = party.turn === party.players.length - 1;
    $("next-btn").textContent = last ? "See who won" : `Next: ${party.players[party.turn + 1]}`;
  }
  if (game.count >= NUDE_AT) setTimeout(playEnding, 500);
  else setTimeout(() => show("over"), 500);
}

// He turns around, his shell drops, and you win a nude egg.
function speak(text) {
  if (muted || !("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.85;
    u.pitch = 0.5;
    speechSynthesis.speak(u);
  } catch { /* no voice */ }
}
function playEnding() {
  const screen = $("ending");
  screen.classList.remove("dropped", "turned", "spread");
  setEggView("plain", "end-svg");
  for (const id of ["end-box", "end-btn"]) $(id).classList.add("hidden");
  show("ending");
  setTimeout(() => { screen.classList.add("dropped"); tone(500, 140, 0.5, "sine", 0.2); }, 1400);
  setTimeout(() => { setEggView("nude", "end-svg"); screen.classList.add("turned"); sfx.bonk(); }, 3000);
  setTimeout(() => { screen.classList.add("spread"); tone(300, 600, 0.3, "triangle", 0.15); }, 4400);
  setTimeout(() => { $("end-box").classList.remove("hidden"); speak("Please enjoy your nude egg."); }, 5200);
  setTimeout(() => $("end-btn").classList.remove("hidden"), 6400);
}
$("end-btn").addEventListener("click", () => {
  $("ending").classList.remove("dropped", "turned", "spread");
  show("over");
});

$("next-btn").addEventListener("click", () => {
  if (mode === "solo") return startRound("");
  if (party.turn < party.players.length - 1) {
    party.turn++;
    return passTo(party.players[party.turn]);
  }
  showResults();
});

function passTo(name) {
  $("pass-name").textContent = name;
  show("pass");
}

function showResults() {
  const rows = party.players.map((name, i) => ({ name, ...party.scores[i] }))
    .sort((a, b) => b.count - a.count || b.fed - a.fed);
  const list = $("ranking");
  list.replaceChildren();
  rows.forEach((r, i) => {
    const li = document.createElement("li");
    const left = document.createElement("span");
    left.textContent = `${i + 1}. ${r.name}`;
    const right = document.createElement("span");
    right.textContent = `${r.count} `;
    const sm = document.createElement("small");
    sm.textContent = `(fed ${r.fed})`;
    right.append(sm);
    li.append(left, right);
    list.append(li);
  });
  const prize = prizeFor(rows[0].count);
  $("winner-prize").textContent = `${rows[0].name} wins a ${prize.icon} ${prize.name}. The Egg's decision is final.`;
  setShare(`Feed the Big Egg party results: ${rows.map((r, i) => `${i + 1}. ${r.name} ${r.count}`).join(", ")}. ${rows[0].name} won a ${prize.name} ${prize.icon}.`);
  sfx.fanfare();
  show("results");
}

// ---------- Sharing ----------
const SITE = "https://eggs.almostcertian.com/";
let shareText = "";
function setShare(text) {
  shareText = text;
  const msg = encodeURIComponent(text);
  const url = encodeURIComponent(SITE);
  for (const box of document.querySelectorAll(".share")) {
    box.querySelector(".share-more").classList.add("hidden-shop");
    box.querySelector(".share-x").href = `https://twitter.com/intent/tweet?text=${msg}&url=${url}`;
    box.querySelector(".share-fb").href = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    box.querySelector(".share-sms").href = `sms:?&body=${encodeURIComponent(text + " " + SITE)}`;
    box.querySelector(".share-copy").textContent = "Copy";
  }
}
for (const box of document.querySelectorAll(".share")) {
  box.querySelector(".share-btn").addEventListener("click", async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "Feed the Big Egg", text: shareText, url: SITE }); return; }
      catch (e) { if (e && e.name === "AbortError") return; }
    }
    box.querySelector(".share-more").classList.toggle("hidden-shop");
  });
  box.querySelector(".share-copy").addEventListener("click", async (ev) => {
    try { await navigator.clipboard.writeText(`${shareText} ${SITE}`); ev.target.textContent = "Copied!"; }
    catch { ev.target.textContent = "Couldn't copy"; }
  });
}

// ---------- Home, rules, party setup ----------
function refreshHome() {
  const s = loadStats();
  const prizes = PRIZES.filter((p) => s.prizes[p.name]).map((p) => `${p.icon}×${s.prizes[p.name]}`).join("  ");
  $("home-stats").textContent = s.best ? `Best solo: ${s.best}${prizes ? "   Prize eggs: " + prizes : ""}` : "";
}
function goHome() { game.running = false; refreshHome(); show("home"); }

$("solo-btn").addEventListener("click", () => { mode = "solo"; ac(); startRound(""); });
$("party-btn").addEventListener("click", () => { renderPlayers(); show("setup"); });
$("rules-btn").addEventListener("click", () => show("rules"));
for (const b of document.querySelectorAll(".back")) b.addEventListener("click", goHome);
for (const b of document.querySelectorAll(".go-home")) b.addEventListener("click", goHome);
$("home-btn").addEventListener("click", goHome);

function renderPlayers() {
  const ul = $("players");
  ul.replaceChildren();
  party.players.forEach((name, i) => {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = name;
    const x = document.createElement("button");
    x.textContent = "✕";
    x.setAttribute("aria-label", `Remove ${name}`);
    x.addEventListener("click", () => { party.players.splice(i, 1); renderPlayers(); });
    li.append(span, x);
    ul.append(li);
  });
  $("start-party").disabled = party.players.length < 2;
}
$("add-form").addEventListener("submit", (ev) => {
  ev.preventDefault();
  const input = $("name-input");
  const name = input.value.trim();
  if (name && party.players.length < 12) {
    party.players.push(name);
    renderPlayers();
  }
  input.value = "";
  input.focus();
});
$("start-party").addEventListener("click", () => {
  mode = "party";
  party.turn = 0;
  party.scores = [];
  passTo(party.players[0]);
});
$("go-btn").addEventListener("click", () => { ac(); startRound(party.players[party.turn]); });
$("rematch").addEventListener("click", () => {
  party.turn = 0;
  party.scores = [];
  passTo(party.players[0]);
});
$("mute").addEventListener("click", () => {
  muted = !muted;
  if (muted && "speechSynthesis" in window) speechSynthesis.cancel();
  $("mute").textContent = muted ? "🔇" : "🔊";
});

// Stop the page from scrolling or zooming while dragging eggs.
document.addEventListener("touchmove", (e) => { if (drag) e.preventDefault(); }, { passive: false });

drawEggs();
refreshHome();
