import { resultsPicture, shareImage, saveImage } from "./share.js";
// How Well Do You Know Me front end. Hash routes: #/ (home), #/g/CODE (a game), #/tv/CODE (TV screen).
import { makeAvatar, takeAvatar } from "./avatar-link.js";
const main = document.getElementById("main");
const meBtn = document.getElementById("me");
const toastEl = document.getElementById("toast");

let me = null; // { id, name, avatar }
let avatarChoices = { emojis: [], colors: [] }; // from the server, for the avatar maker
let packs = []; // question packs, from the server
let counts = [];
let game = null; // current game view from the server
let gameJson = ""; // last response, to skip redraws when nothing changed
let picks = { key: "", self: null, guess: null }; // answers tapped but not locked in yet
let packTaps = {}; // packs just tapped on or off, shown right away while the server catches up
let pollTimer = null;
let sheetOpen = false;
let sheetUpdate = null; // redraws the open sheet when the game changes, if it wants that
let routeId = 0; // goes up on every page change, so a late reply can't draw over a newer page

// ---------- tiny helpers ----------

function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (v === true) el.setAttribute(k, "");
    else el.setAttribute(k, v);
  }
  for (const k of kids.flat()) if (k != null && k !== false) el.append(k instanceof Node ? k : String(k));
  return el;
}

// After a deploy, a page that was already open reloads itself (once per version, so it can't loop).
function reloadIfOld(build) {
  if (!build || build === document.documentElement.dataset.build || sessionStorage.getItem("reloadedFor") === build) return;
  sessionStorage.setItem("reloadedFor", build);
  location.reload();
}

async function api(path, opts = {}) {
  const res = await fetch(path, {
    method: opts.method || "GET",
    headers: opts.body ? { "content-type": "application/json" } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  reloadIfOld(res.headers.get("x-build"));
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(body.error || "Something went wrong"), { status: res.status });
  return body;
}

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (toastEl.hidden = true), 2600);
}

// Runs an action from a button, showing errors in place instead of losing them.
function act(fn) {
  return async (e) => {
    const btn = e?.currentTarget;
    if (btn) btn.disabled = true;
    try {
      await fn(e);
    } catch (err) {
      toast(err.message);
    } finally {
      if (btn && btn.isConnected) btn.disabled = false;
    }
  };
}

// An avatar image; url comes from the server (it changes whenever the avatar does).
function av(url, size = 28) {
  return h("img", { class: "avatar", src: url, alt: "", width: size, height: size, loading: "lazy" });
}

function drawMeBtn() {
  meBtn.replaceChildren(av(me.avatar, 26), h("span", {}, me.name));
}

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const MEDALS = ["🥇", "🥈", "🥉"];

// A button that needs a second tap, for things that can't be undone.
function sureBtn(label, sure, fn) {
  const btn = h("button", { class: "btn ghost small danger" }, label);
  btn.addEventListener("click", act(async () => {
    if (btn.dataset.sure !== "1") {
      btn.dataset.sure = "1";
      btn.textContent = sure;
      return;
    }
    await fn();
  }));
  return btn;
}

// ---------- routing ----------

function route() {
  routeId++;
  clearInterval(pollTimer);
  pollTimer = null;
  wakeLock?.release().catch(() => {});
  game = null;
  gameJson = "";
  closeSheet();
  document.body.classList.remove("one-page");
  const tv = location.hash.match(/^#\/tv\/([A-Za-z]{4})$/);
  document.body.classList.toggle("tv", Boolean(tv));
  if (tv) return openTv(tv[1].toUpperCase()); // the TV screen needs no profile
  meBtn.hidden = !me;
  if (!me) return renderWelcome();
  drawMeBtn();
  const m = location.hash.match(/^#\/g\/([A-Za-z]{4})$/);
  if (m) return openGame(m[1].toUpperCase());
  return renderHome();
}

window.addEventListener("hashchange", route);
meBtn.addEventListener("click", () => openProfileSheet());

// ---------- profile ----------

function renderWelcome() {
  const joining = /^#\/g\/[A-Za-z]{4}$/.test(location.hash);
  const nameIn = h("input", { type: "text", maxlength: 30, placeholder: "Your name", autocomplete: "nickname", "aria-label": "Your name" });
  const err = h("p", { class: "err" });
  const start = act(async () => {
    err.textContent = "";
    try {
      me = (await api("/api/profile", { method: "POST", body: { name: nameIn.value } })).profile;
      route();
      openProfileSheet(true);
    } catch (e) {
      err.textContent = e.message;
    }
  });
  nameIn.addEventListener("keydown", (e) => e.key === "Enter" && start());

  const codeIn = h("input", { type: "text", class: "code", maxlength: 11, placeholder: "XXXXX-XXXXX", autocomplete: "off", "aria-label": "Sign-in code" });
  const codeErr = h("p", { class: "err" });
  const signin = act(async () => {
    codeErr.textContent = "";
    try {
      me = (await api("/api/profile/login", { method: "POST", body: { code: codeIn.value } })).profile;
      route();
    } catch (e) {
      codeErr.textContent = e.message;
    }
  });

  main.replaceChildren(
    h("div", { class: "hero" },
      h("h1", { class: "logo" }, "How well do you ", h("em", {}, "know me?")),
      h("p", { class: "muted" }, "The party game for couples. Answer for yourself, guess for your partner, and see which couple is really paying attention."),
    ),
    h("div", { class: "card stack" },
      h("h2", {}, joining ? "You're invited! What's your name?" : "What's your name?"),
      nameIn,
      h("button", { class: "btn primary wide", onclick: start }, joining ? "Continue to the game" : "Get started"),
      err,
      h("p", { class: "muted small" }, "No password. This phone remembers you, and you get a code to sign in on another one."),
    ),
    h("details", { class: "card" },
      h("summary", {}, "I already have a sign-in code"),
      h("div", { class: "stack", style: "margin-top:10px" }, codeIn, h("button", { class: "btn wide", onclick: signin }, "Sign in"), codeErr),
    ),
  );
}

async function saveAvatar(body) {
  me = (await api("/api/profile/avatar", { method: "PUT", body })).profile;
  drawMeBtn();
  refreshCurrent();
}

// Square-crops and shrinks a picked photo in the browser, so only a small JPEG is uploaded.
async function photoToJpeg(file) {
  const img = await createImageBitmap(file).catch(() => null);
  if (!img) throw new Error("Couldn't read that picture. Try a JPEG or PNG.");
  const side = Math.min(img.width, img.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  canvas.getContext("2d").drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 192, 192);
  for (const q of [0.85, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL("image/jpeg", q);
    if (url.length < 60_000) return url;
  }
  throw new Error("That picture is too detailed. Try another.");
}

// Back from the avatar maker? Save the picture they made. The page still opens if that fails.
async function bringAvatar() {
  const id = me?.id;
  try {
    const photo = await takeAvatar(id);
    if (!photo) return;
    me = (await api("/api/profile/avatar", { method: "PUT", body: { photo } })).profile;
    toast("New avatar saved");
  } catch {
    toast("Couldn't bring your new avatar over. It's saved in the avatar maker, so try again.");
  }
}

function avatarEditor() {
  const preview = h("div", { class: "av-preview" }, av(me.avatar, 88));
  const show = () => preview.replaceChildren(av(me.avatar, 88));
  let color = avatarChoices.colors[0];
  const colorRow = h("div", { class: "av-colors" }, avatarChoices.colors.map((c) =>
    h("button", { class: "av-color", style: `background:${c}`, "aria-label": `Color ${c}`, onclick: (e) => {
      color = c;
      colorRow.querySelectorAll(".av-color").forEach((x) => x.classList.toggle("on", x === e.currentTarget));
      emojiGrid.querySelectorAll(".av-emoji").forEach((x) => (x.style.background = c));
    } })));
  colorRow.firstChild?.classList.add("on");
  const emojiGrid = h("div", { class: "av-emojis" }, avatarChoices.emojis.map((e) =>
    h("button", { class: "av-emoji", style: `background:${color}`, onclick: act(async () => {
      await saveAvatar({ emoji: e, color });
      show();
    }) }, e)));
  const file = h("input", { type: "file", accept: "image/*", hidden: true });
  file.addEventListener("change", act(async () => {
    if (!file.files[0]) return;
    await saveAvatar({ photo: await photoToJpeg(file.files[0]) });
    file.value = "";
    show();
    toast("Photo saved");
  }));
  return h("div", {},
    h("div", { class: "row" }, preview, h("div", { class: "grow stack" },
      h("button", { class: "btn primary wide", onclick: () => makeAvatar(me.id) }, "🎨 Make a cartoon"),
      h("button", { class: "btn wide", onclick: () => file.click() }, "📷 Use a photo"),
      h("div", { class: "muted small" }, "Or pick a color, then tap an emoji."),
    ), file),
    colorRow,
    emojiGrid,
  );
}

async function openProfileSheet(isNew = false) {
  const nameIn = h("input", { type: "text", maxlength: 30, value: me.name });
  const codeBox = h("p", { class: "codechip", style: "display:inline-block;font-size:1.3rem" }, "…");
  showSheet(
    h("h2", {}, isNew ? `Welcome, ${me.name}! Pick an avatar` : "Your profile"),
    avatarEditor(),
    h("label", { class: "lbl" }, "Name"),
    h("div", { class: "row" }, h("div", { class: "grow" }, nameIn),
      h("button", { class: "btn", onclick: act(async () => {
        me = (await api("/api/profile", { method: "PUT", body: { name: nameIn.value } })).profile;
        drawMeBtn();
        toast("Name saved");
        closeSheet();
        refreshCurrent();
      }) }, "Save")),
    h("label", { class: "lbl" }, isNew ? "Your sign-in code (you can find it later under your name)" : "Sign-in code"),
    codeBox,
    h("p", { class: "muted small" }, "Use this code to sign in as you on another phone or computer. Keep it to yourself; anyone with it can sign in as you here."),
    h("div", { class: "row" },
      h("button", { class: "btn ghost danger", onclick: act(async () => {
        await api("/api/profile/logout", { method: "POST" });
        me = null;
        closeSheet();
        location.hash = "#/";
        route();
      }) }, "Sign out on this device"),
      h("div", { class: "grow" }),
      h("button", { class: "btn", onclick: closeSheet }, "Done"),
    ),
  );
  try {
    codeBox.textContent = (await api("/api/profile/code")).code;
  } catch {
    codeBox.textContent = "unavailable";
  }
}

// ---------- sheet ----------

function showSheet(...kids) {
  closeSheet();
  sheetOpen = true;
  const panel = h("div", { class: "panel", role: "dialog", "aria-modal": "true" }, ...kids);
  const sheet = h("div", { class: "sheet", id: "sheet", onclick: (e) => e.target === sheet && closeSheet() }, panel);
  document.body.append(sheet);
}

function closeSheet() {
  document.getElementById("sheet")?.remove();
  sheetUpdate = null;
  if (sheetOpen) {
    sheetOpen = false;
    if (game) draw(); // apply anything that arrived while the sheet was open
  }
}

document.addEventListener("keydown", (e) => e.key === "Escape" && closeSheet());

// ---------- home ----------

async function renderHome() {
  const id = routeId;
  const joinIn = h("input", { type: "text", class: "code", maxlength: 4, placeholder: "ABCD", autocomplete: "off", "aria-label": "Game code" });
  const joinErr = h("p", { class: "err" });
  const list = h("div", {});
  const join = () => {
    const c = joinIn.value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) return (joinErr.textContent = "Game codes are 4 letters");
    location.hash = `#/g/${c}`;
  };
  joinIn.addEventListener("keydown", (e) => e.key === "Enter" && join());

  main.replaceChildren(
    h("h1", { class: "logo" }, "How well do you ", h("em", {}, "know me?")),
    h("div", { class: "card stack" },
      h("h2", {}, "Join a game"),
      h("div", { class: "row" }, h("div", { class: "grow" }, joinIn), h("button", { class: "btn primary", onclick: join }, "Join")),
      joinErr,
    ),
    h("div", { class: "card stack" },
      h("h2", {}, "Start a game"),
      h("p", { class: "muted small" }, "One person starts it. Everyone else joins on their own phone, partners included."),
      h("button", { class: "btn primary wide", onclick: act(async () => {
        const g = await api("/api/games", { method: "POST", body: {} });
        location.hash = `#/g/${g.code}`;
      }) }, "Start a new game"),
    ),
    list,
  );

  try {
    const { games } = await api("/api/games");
    if (id !== routeId || !games.length) return;
    const label = { lobby: "Waiting", play: "Playing", show: "Playing", reveal: "Playing", done: "Finished" };
    list.replaceChildren(
      h("h2", {}, "Your games"),
      h("div", { class: "card" }, games.map((g) =>
        h("a", { class: "list-item", href: `#/g/${g.code}` },
          h("div", { class: "grow" },
            h("div", {}, g.people.length ? `With ${g.people.slice(0, 3).join(", ")}${g.people.length > 3 ? ` and ${g.people.length - 3} more` : ""}` : "Just you so far"),
            h("div", { class: "sub" }, `${g.code} · ${new Date(g.created).toLocaleDateString()}`)),
          h("span", { class: g.phase === "done" ? "tag" : "tag on" }, label[g.phase]),
        ))),
    );
  } catch { /* the list is a shortcut; joining and starting still work */ }
}

// ---------- game ----------

async function openGame(code) {
  const id = routeId;
  main.replaceChildren(h("p", { class: "muted center" }, "Loading…"));
  try {
    const g = await api(`/api/games/${code}`);
    if (id !== routeId) return;
    setGame(g);
  } catch (e) {
    if (id !== routeId) return;
    main.replaceChildren(h("div", { class: "card center stack" }, h("p", {}, e.message), h("a", { href: "#/", class: "btn link" }, "Back home")));
    return;
  }
  pollTimer = setInterval(poll, 1500);
}

let changes = 0; // counts our own actions, so a poll sent before one can't undo it on screen

async function poll() {
  keepAwake();
  if (document.hidden || !game) return;
  const id = routeId;
  const before = changes;
  try {
    const g = await api(`/api/games/${game.code}`);
    if (id === routeId && before === changes) setGame(g);
  } catch (e) {
    if (id === routeId && e.status === 404) {
      toast("This game is over");
      location.hash = "#/";
    }
  }
}

document.addEventListener("visibilitychange", poll);

function refreshCurrent() {
  if (game) poll();
}

// Sends a game action and shows the result.
async function send(action, body = {}) {
  const id = routeId;
  changes++;
  try {
    const g = await api(`/api/games/${game.code}/${action}`, { method: "POST", body });
    changes++;
    if (id === routeId) setGame(g);
    return g;
  } catch (e) {
    if (e.status === 409 && id === routeId) poll(); // someone else got there first
    throw e;
  }
}

const roundKey = (g) => `${g.code} ${g.phase} ${g.round} ${g.question}`;
const choosing = (g) => g.joined && g.phase === "play" && g.mine && !g.mine.answered;

function setGame(g) {
  const j = JSON.stringify(g);
  if (j === gameJson) return;
  const old = game;
  game = g;
  gameJson = j;
  if (picks.key !== roundKey(g)) picks = { key: roundKey(g), self: null, guess: null };
  const moved = !old || roundKey(old) !== roundKey(g);
  // A new round closes any open sheet. "Play again" doesn't, so nobody loses the picture they're sharing.
  const again = old?.phase === "done" && g.phase === "lobby";
  if (moved && old && sheetOpen && !again) closeSheet(); // draws the new round too
  if (sheetOpen) return void sheetUpdate?.(); // the page catches up when the sheet closes
  // While someone is picking, only the waiting line changes, so a tap never lands on a redrawn button.
  const waiting = document.getElementById("waiting");
  if (!moved && choosing(old) && choosing(g) && waiting && old.isHost === g.isHost && old.hostAway === g.hostAway
      && JSON.stringify(old.mine) === JSON.stringify(g.mine)) {
    waiting.replaceWith(waitingLine(g));
    return;
  }
  draw();
  if (moved && old) window.scrollTo(0, 0);
}

function draw() {
  const g = game;
  if (!g.joined) return drawJoin(g);
  const body = { lobby: drawLobby, play: drawPlay, show: drawShow, reveal: drawReveal, done: drawDone }[g.phase](g);
  const setup = g.isHost && g.phase === "lobby";
  document.body.classList.toggle("one-page", setup);
  const scrolled = main.querySelector(".packs")?.scrollTop ?? 0;
  main.replaceChildren(...[hostAwayNote(g), body, setup ? null : drawTools(g)].flat().filter(Boolean)); // setup has its own
  if (setup) main.querySelector(".packs").scrollTop = scrolled;
  fitCard();
}

// If the host's page has been closed for a while, anyone in the game can take over.
function hostAwayNote(g) {
  if (!g.hostAway) return null;
  return h("div", { class: "card away" },
    h("div", { class: "grow" }, `${g.host.name} is hosting but seems to be away.`),
    h("button", { class: "btn primary small", onclick: act(async () => { await send("host"); toast("You're the host now"); }) }, "Take over"));
}

function drawJoin(g) {
  main.replaceChildren(
    h("div", { class: "hero" },
      h("h1", {}, `${g.host.name}'s game`),
      h("p", { class: "muted" }, g.phase === "lobby" ? `${plural(g.people, "person", "people")} here so far` : "This game has already started. You can watch, then play the next one."),
    ),
    h("button", { class: "btn primary wide", onclick: act(() => send("join")) }, g.phase === "lobby" ? `Join as ${me.name}` : `Watch as ${me.name}`),
  );
}

function coupleFaces(c, size = 36) {
  return h("span", { class: "faces" }, av(c.a.avatar, size), av(c.b.avatar, size));
}
const coupleName = (c) => `${c.a.name} & ${c.b.name}`;

function shareLink(g) {
  const link = `${location.origin}/#/g/${g.code}`;
  return act(async () => {
    if (navigator.share) {
      try { await navigator.share({ title: "How well do you know me?", text: "Join our couples game:", url: link }); } catch { /* closed */ }
    } else {
      await navigator.clipboard.writeText(link);
      toast("Link copied");
    }
  });
}

const qr = (g) => h("img", { src: `/api/qr?code=${g.code}`, alt: `QR code to join game ${g.code}` });

function drawInvite(g) {
  return h("div", { class: "card" },
    h("div", { class: "invite" },
      qr(g),
      h("div", {},
        h("div", { class: "muted small" }, "Scan, or enter this code"),
        h("div", { class: "bigcode" }, g.code),
        h("button", { class: "btn small", onclick: shareLink(g) }, "Share link"),
      ),
    ),
  );
}

// Everyone in the lobby: couples first, then people without a partner.
function playerList(g, extra = () => null) {
  return [
    g.couples.map((c) => h("div", { class: "list-item" }, coupleFaces(c), h("div", { class: "grow" }, coupleName(c)),
      c.id === g.mine?.coupleId ? h("span", { class: "tag on" }, "you") : null)),
    g.unpaired.map((p) => h("div", { class: "list-item" }, av(p.avatar, 36), h("div", { class: "grow" }, p.id === me.id ? `${p.name} (you)` : p.name), h("span", { class: "tag" }, "no partner yet"), extra(p))),
  ].flat();
}

const personBtn = (p, size) => h("button", { class: "person", onclick: act(() => send("pair", { id: p.id })) }, av(p.avatar, size), h("span", {}, p.name));

function drawLobby(g) {
  if (g.isHost) return drawSetup(g);
  const mine = g.couples.find((c) => c.id === g.mine?.coupleId);
  const free = g.unpaired.filter((p) => p.id !== me.id);
  return [
    h("h1", {}, `${g.host.name}'s game`),
    mine
      ? h("div", { class: "card pair-done" },
          coupleFaces(mine, 64),
          h("div", { class: "pair-text" }, `You and ${g.mine.partner.name} are a team`),
          h("button", { class: "btn ghost small", onclick: act(() => send("unpair")) }, "Not your partner? Undo"))
      : h("div", { class: "card" },
          h("h2", {}, "Tap your partner"),
          free.length
            ? h("div", { class: "people" }, free.map((p) => personBtn(p, 56)))
            : h("p", { class: "muted" }, "They'll show up here once they join on their own phone.")),
    drawInvite(g),
    h("h2", {}, g.couples.length ? `${plural(g.couples.length, "couple")} ready` : "No couples yet"),
    h("div", { class: "card" }, playerList(g)),
    h("p", { class: "muted center" }, `${plural(g.count, "question")}. Waiting for ${g.host.name} to start.`),
  ];
}

// The host's lobby. It fills the screen exactly; only the list of packs scrolls.
function drawSetup(g) {
  const mine = g.couples.find((c) => c.id === g.mine?.coupleId);
  const free = g.unpaired.filter((p) => p.id !== me.id);
  const isOn = (p) => packTaps[p.id] ?? g.packs.includes(p.id);
  const chosen = packs.filter(isOn).length;
  const status = [
    g.couples.length ? `${plural(g.couples.length, "couple")}${mine && free.length ? "" : " ready"}` : null,
    mine && free.length ? `${free.length} unpaired` : null,
  ].filter(Boolean).join(" · ");
  return h("div", { class: "setup" },
    h("div", { class: "setup-invite" },
      h("button", { class: "qr", "aria-label": "Show a big QR code", onclick: () => showSheet(
        h("h2", { class: "center" }, "Scan to join"), h("div", { class: "qr-big" }, qr(g), h("div", { class: "bigcode" }, g.code)),
        h("button", { class: "btn wide", onclick: closeSheet }, "Done")) }, qr(g)),
      h("div", { class: "grow" }, h("div", { class: "sub" }, "Game code"), h("div", { class: "bigcode" }, g.code)),
      h("button", { class: "btn small", onclick: shareLink(g) }, "Share"),
      h("a", { class: "btn small link", href: `#/tv/${g.code}`, target: "_blank", rel: "noopener", "aria-label": "Open the TV screen" }, "📺 TV")),
    h("div", { class: "setup-people" },
      mine
        ? h("div", { class: "row pair-done" }, coupleFaces(mine, 34),
            h("div", { class: "grow" }, h("b", {}, `You & ${g.mine.partner.name}`), h("div", { class: "sub" }, status)),
            h("button", { class: "btn small", onclick: () => playersSheet() }, "Players"))
        : [
            h("div", { class: "row" },
              h("div", { class: "grow" }, h("b", {}, free.length ? "Tap your partner" : "Waiting for your partner to join"), status ? h("div", { class: "sub" }, status) : null),
              h("button", { class: "btn small", onclick: () => playersSheet() }, "Players")),
            free.length ? h("div", { class: "strip" }, free.map((p) => personBtn(p, 30))) : null,
          ]),
    h("div", { class: "setup-count" }, h("b", { id: "count-label" }, "Questions"),
      h("div", { class: "seg grow", role: "group", "aria-labelledby": "count-label" }, counts.map((n) =>
        h("button", { class: n === g.count ? "on" : "", "aria-pressed": String(n === g.count), onclick: act(() => send("settings", { count: n })) }, n)))),
    h("div", { class: "packs-box" },
      h("div", { class: "packs-head" }, h("b", { class: "grow" }, `Packs (${chosen} of ${packs.length})`),
        h("button", { class: "btn ghost small", onclick: act(() => send("settings", { on: packs.filter((p) => !p.optIn).map((p) => p.id) })) }, "Pick all"),
        h("button", { class: "btn ghost small", onclick: act(() => send("settings", { off: packs.map((p) => p.id) })) }, "Clear")),
      h("div", { class: "packs" }, packs.map((p) => packRow(p, isOn(p))))),
    h("label", { class: "switch" },
      h("input", { type: "checkbox", checked: g.showCards, onchange: act((e) => send("settings", { showCards: e.currentTarget.checked })) }),
      h("span", {}, h("b", {}, "Hold up your guesses"), h("span", { class: "sub" }, "In big letters, before the results"))),
    h("button", { class: "btn primary wide", disabled: !g.couples.length || !g.packs.length, onclick: act(() => send("start")) },
      !g.couples.length ? "Needs at least one couple" : !g.packs.length ? "Pick at least one pack" : "Start the game"),
  );
}

function packRow(p, on) {
  return h("button", { class: `pack${on ? " on" : ""}`, "aria-pressed": String(on), onclick: act(async () => {
    packTaps[p.id] = !on;
    draw();
    try {
      await send("settings", { [on ? "off" : "on"]: [p.id] });
    } finally {
      delete packTaps[p.id];
      if (game?.phase === "lobby" && !sheetOpen) draw();
    }
  }) },
    h("span", { class: "pack-emoji" }, p.emoji),
    h("span", { class: "grow" }, p.name, p.optIn && !on ? h("span", { class: "sub" }, " · off until you tap it") : null),
    h("span", { class: "check", "aria-hidden": "true" }, on ? "✓" : ""));
}

// Who's in the game, for the host. Stays current while it's open.
function playersSheet() {
  const removeBtn = (p) => p.id === me.id ? null : h("button", { class: "btn ghost small", "aria-label": `Remove ${p.name}`, onclick: () => showSheet(
    h("h2", {}, `Remove ${p.name}?`),
    h("p", {}, "They can join again with the code."),
    h("div", { class: "row" },
      h("button", { class: "btn grow", onclick: () => playersSheet() }, "Cancel"),
      h("button", { class: "btn primary grow", onclick: act(async () => { await send("remove", { id: p.id }); playersSheet(); }) }, "Remove"))) }, "✕");
  const list = h("div", {});
  const fill = () => list.replaceChildren(...playerList(game, removeBtn),
    ...[game.mine ? h("button", { class: "btn ghost small wide", onclick: act(async () => { await send("unpair"); closeSheet(); }) }, `${game.mine.partner.name} isn't your partner? Undo`) : null,
      game.unpaired.length ? h("p", { class: "muted small" }, "Anyone without a partner only watches.") : null].filter(Boolean));
  showSheet(h("h2", {}, "Players"), list,
    h("div", { class: "row sheet-end" }, leaveBtn(game), h("div", { class: "grow" }), h("button", { class: "btn", onclick: closeSheet }, "Done")));
  fill();
  sheetUpdate = fill;
}

function roundHead(g) {
  return h("div", { class: "round" },
    h("span", {}, `Question ${g.round} of ${g.rounds}`),
    h("span", { class: "dots", "aria-hidden": "true" }, h("span", { style: `width:${(100 * g.round) / g.rounds}%` })));
}

function waitingLine(g) {
  const w = g.waiting.filter((p) => p.id !== me?.id);
  const youLeft = g.waiting.length !== w.length;
  return h("p", { class: "muted center", id: "waiting" },
    w.length ? `${youLeft ? "Also answering" : "Waiting for"}: ${w.map((p) => p.name).join(", ")}` : youLeft ? "Everyone's waiting for you!" : "Here we go…");
}

function drawPlay(g) {
  if (!g.mine) {
    return [roundHead(g), h("h1", { class: "ask" }, g.question), h("p", { class: "center" }, "You're watching this game. You can play in the next one."), waitingLine(g)];
  }
  const { partner, ask, guess, options, answered } = g.mine;
  if (answered) {
    return [
      roundHead(g),
      h("h1", { class: "ask" }, ask),
      h("div", { class: "card locked" },
        h("div", {}, h("span", { class: "who you" }, "You said"), h("b", {}, options[answered.self])),
        h("div", {}, h("span", { class: "who them" }, `Your guess for ${partner.name}`), h("b", {}, options[answered.guess]))),
      waitingLine(g),
    ];
  }
  const lock = h("button", { class: "btn primary wide lock", disabled: true }, "");
  const sync = () => {
    lock.disabled = picks.self == null || picks.guess == null;
    lock.textContent = picks.self == null ? "Pick your answer" : picks.guess == null ? `Now guess for ${partner.name}` : "Lock it in";
  };
  const group = (kind, title, sub) => {
    const btns = options.map((o, i) => h("button", { class: `opt${picks[kind] === i ? " on" : ""}`, "aria-pressed": String(picks[kind] === i), onclick: () => {
      picks[kind] = i;
      btns.forEach((x, j) => { x.classList.toggle("on", j === i); x.setAttribute("aria-pressed", String(j === i)); });
      sync();
    } }, o));
    return h("section", { class: `side ${kind === "self" ? "you" : "them"}` },
      h("div", { class: "side-head" }, av(kind === "self" ? me.avatar : partner.avatar, 40), h("div", {}, h("div", { class: "who" }, title), h("div", { class: "q" }, sub))),
      h("div", { class: "opts" }, btns));
  };
  const round = g.round;
  lock.addEventListener("click", act(() => send("answer", { round, self: picks.self, guess: picks.guess })));
  sync();
  return [
    roundHead(g),
    group("self", "Your answer", ask),
    group("guess", `What would ${partner.name} say?`, guess),
    lock,
    waitingLine(g),
  ];
}

// Everyone has locked in. The phone fills with your guess so you can hold it up to your partner.
function drawShow(g) {
  const round = g.round;
  const next = g.isHost
    ? h("button", { class: "btn primary wide", onclick: act(() => send("results", { round })) }, "Show the results")
    : h("p", { class: "muted center" }, `${g.host.name} shows the results next.`);
  if (!g.mine) return [roundHead(g), h("h1", { class: "ask" }, g.question), h("p", { class: "center" }, "Everyone is holding up their guess. Watch their faces."), next];
  return [
    h("div", { class: "holdup" },
      h("div", { class: "holdup-to" }, g.mine.card == null ? `Sorry, ${g.mine.partner.name}` : `${g.mine.partner.name}, I guessed you'd say`),
      h("div", { class: "holdup-text" }, h("span", {}, g.mine.card ?? "I ran out of time")),
      h("div", { class: "holdup-q" }, g.question)),
    h("p", { class: "center" }, `Turn your phone around and show ${g.mine.partner.name}!`),
    next,
  ];
}

// Makes the guess as big as the card allows, without splitting a word.
function fitCard() {
  const box = document.querySelector(".holdup-text");
  if (!box) return;
  const text = box.firstChild;
  let size = 160;
  do text.style.fontSize = `${size}px`; while ((text.offsetHeight > box.clientHeight || text.scrollWidth > box.clientWidth) && (size -= 4) > 24);
}
window.addEventListener("resize", fitCard);

const CHEERS = [["😬", "No points. Awkward."], ["🙂", "One of you gets it."], ["🎯", "Both right!"]];

function resultCard(c, isMine) {
  const r = c.result;
  return h("div", { class: `card result${isMine ? " mine" : ""}` },
    h("div", { class: "result-head" }, coupleFaces(c), h("div", { class: "grow" }, h("b", {}, coupleName(c)), h("div", { class: "sub" }, `${CHEERS[r.points][0]} ${CHEERS[r.points][1]}`)),
      h("div", { class: "pts" }, `+${r.points}`)),
    r.sides.map(sideLine));
}

function sideLine(s) {
  return h("div", { class: `line ${s.right ? "right" : "wrong"}` },
    h("span", { class: "mark", "aria-label": s.right ? "Right" : "Wrong" }, s.right ? "✓" : "✗"),
    h("div", {},
      h("div", {}, `${s.answerer} said `, h("b", {}, s.answer ?? "nothing in time")),
      h("div", { class: "sub" }, s.guess == null ? `${s.guesser} didn't guess` : s.right ? `${s.guesser} knew it` : `${s.guesser} guessed ${s.guess}`)));
}

const mineFirst = (g) => [...g.couples].sort((a, b) => (b.id === g.mine?.coupleId) - (a.id === g.mine?.coupleId));

// Highest score first; ties share a place.
function ranked(couples) {
  const s = [...couples].sort((a, b) => b.score - a.score);
  return s.map((c) => ({ ...c, place: s.findIndex((x) => x.score === c.score) + 1 }));
}

function standings(g) {
  return h("div", { class: "card" }, ranked(g.couples).map((c) =>
    h("div", { class: "list-item" }, h("span", { class: "place" }, c.place), coupleFaces(c, 30), h("div", { class: "grow" }, coupleName(c)), h("b", { class: "num" }, c.score))));
}

function drawReveal(g) {
  const last = g.round >= g.rounds;
  const round = g.round;
  return [
    roundHead(g),
    h("h1", { class: "ask" }, g.question),
    mineFirst(g).map((c) => resultCard(c, c.id === g.mine?.coupleId)),
    g.isHost
      ? h("button", { class: "btn primary wide", onclick: act(() => send("next", { round })) }, last ? "See the final scores" : "Next question")
      : h("p", { class: "muted center" }, `${g.host.name} has the next button.`),
    g.couples.length > 1 ? [h("h2", {}, "Scores so far"), standings(g)] : null,
  ].flat(2);
}

function verdict(c) {
  const pct = c.outOf ? c.score / c.outOf : 0;
  if (pct >= 0.9) return "One brain, two bodies.";
  if (pct >= 0.7) return "You really do listen.";
  if (pct >= 0.5) return "Solid. Some surprises left.";
  if (pct >= 0.3) return "Plenty to talk about on the way home.";
  return "Nice to meet you both.";
}

function finalCard(c, solo) {
  const rounds = c.outOf / 2;
  return h("div", { class: `card final${c.place === 1 && !solo ? " first" : ""}` },
    h("div", { class: "result-head" },
      solo ? null : h("span", { class: "medal" }, MEDALS[c.place - 1] ?? c.place),
      coupleFaces(c, 44),
      h("div", { class: "grow" }, h("b", {}, coupleName(c)), h("div", { class: "sub" }, verdict(c))),
      h("div", { class: "pts" }, c.score, h("small", {}, `of ${c.outOf}`))),
    [[c.a, c.b, c.aRight], [c.b, c.a, c.bRight]].map(([x, y, n]) =>
      h("div", { class: "know" }, h("span", {}, `${x.name} knew ${y.name}`), h("span", { class: "bar" }, h("span", { style: `width:${rounds ? (100 * n) / rounds : 0}%` })), h("b", { class: "num" }, `${n}/${rounds}`))));
}

function winnerText(couples) {
  if (couples.length === 1) return "The final score";
  const top = ranked(couples).filter((c) => c.place === 1);
  return top.length === 1 ? `${coupleName(top[0])} win!` : "It's a tie!";
}

function drawDone(g) {
  const misses = g.mine?.recap.filter((r) => r.points < 2) ?? [];
  return [
    h("h1", { class: "ask" }, winnerText(g.couples)),
    ranked(g.couples).map((c) => finalCard(c, g.couples.length === 1)),
    h("button", { class: `btn wide share${g.isHost ? "" : " primary"}`, onclick: act(() => shareSheet(g)) }, "Share the results"),
    g.isHost
      ? h("button", { class: "btn primary wide", onclick: act(() => send("again")) }, "Play again with new questions")
      : h("p", { class: "muted center" }, `${g.host.name} can start another game with new questions.`),
    g.mine
      ? [h("h2", {}, misses.length ? "What you two missed" : "You two missed nothing"),
         misses.map((r) => h("div", { class: "card miss" }, h("div", { class: "miss-q" }, r.question), r.sides.filter((s) => !s.right).map(sideLine)))]
      : null,
  ].flat(3);
}

// Makes the picture first, then shows it with Share and Save buttons. The phone's share sheet has
// to open straight from a tap, so the picture must already exist when Share is pressed.
async function shareSheet(g) {
  const id = routeId;
  const couples = ranked(g.couples);
  const title = winnerText(g.couples);
  const blob = await resultsPicture(couples, title, verdict(couples[0]));
  if (id !== routeId || (game?.phase !== "done" && game?.phase !== "lobby")) return; // moved on meanwhile
  const top = couples[0];
  const words = couples.length === 1
    ? `${coupleName(top)} scored ${top.score} out of ${top.outOf} on How Well Do You Know Me. ${location.origin}`
    : `${title} How Well Do You Know Me: ${location.origin}`;
  const filename = "know-me-results.png";
  showSheet(
    h("h2", {}, "Share the results"),
    h("img", { class: "share-preview", src: URL.createObjectURL(blob), alt: "Preview of the results picture", onload: (e) => URL.revokeObjectURL(e.currentTarget.src) }),
    h("p", { class: "muted small center" }, "Scores only. Nobody's answers are in the picture."),
    h("div", { class: "row" },
      h("button", { class: "btn grow", onclick: () => { saveImage(blob, filename); toast("Picture saved"); } }, "Save picture"),
      h("button", { class: "btn primary grow", onclick: act(async () => {
        const r = await shareImage(blob, filename, words);
        if (r === "saved") toast("Picture saved. Post it from your photos.");
        if (r === "shared") closeSheet();
      }) }, "Share")),
    h("button", { class: "btn ghost wide", onclick: closeSheet }, "Close"),
  );
}

const isLive = (g) => ["play", "show", "reveal"].includes(g.phase);

function leaveBtn(g) {
  return sureBtn("Leave game", isLive(g) && g.mine ? "Tap again: this takes your couple out" : "Tap again to leave", async () => {
    await api(`/api/games/${g.code}/leave`, { method: "POST", body: {} });
    location.hash = "#/";
  });
}

function drawTools(g) {
  const live = isLive(g);
  const round = g.round;
  return h("div", { class: "tools" },
    h("a", { class: "btn small link", href: `#/tv/${g.code}`, target: "_blank", rel: "noopener" }, "📺 TV screen"),
    g.isHost && g.phase === "play" ? [
      h("button", { class: "btn small", onclick: act(() => send("skip", { round })) }, "Swap this question"),
      sureBtn("Stop waiting", "Tap again: missing answers get no points", () => send("reveal", { round })),
    ] : null,
    g.isHost && live ? sureBtn("End early", "Tap again to end the game", () => send("end")) : null,
    leaveBtn(g),
  );
}

// ---------- TV screen ----------
// Public, read-only screen meant to be cast to a TV.

let wakeLock = null;
async function keepAwake() {
  try {
    if (wakeLock || !navigator.wakeLock || document.hidden) return;
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release", () => (wakeLock = null));
  } catch { /* not allowed; the screen may dim */ }
}

function openTv(code) {
  const id = routeId;
  let last = "";
  const tick = async () => {
    keepAwake();
    let s;
    try {
      s = await api(`/api/screen/${code}`);
    } catch (e) {
      if (id === routeId && (e.status === 404 || !last)) main.replaceChildren(h("p", { class: "tv-wait" }, e.status === 404 ? "No game with that code" : "Can't reach the game. Trying again…"));
      if (e.status === 404) last = "";
      return;
    }
    const j = JSON.stringify(s);
    if (id !== routeId || j === last) return;
    last = j;
    drawTv(s);
  };
  main.replaceChildren(h("p", { class: "tv-wait" }, "Loading…"));
  tick();
  pollTimer = setInterval(tick, 1500);
}

function drawTv(s) {
  const head = h("div", { class: "tv-head" }, h("div", { class: "logo" }, "How well do you ", h("em", {}, "know me?")),
    h("div", { class: "tv-code" }, s.phase === "lobby" ? null : `${s.round} / ${s.rounds}`));
  let body;
  if (s.phase === "lobby") {
    body = h("div", { class: "tv-lobby" },
      h("div", { class: "tv-join" }, h("img", { src: `/api/qr?code=${s.code}`, alt: "QR code to join" }), h("div", { class: "bigcode" }, s.code), h("div", { class: "muted" }, `Scan it, or enter the code at ${location.host}`)),
      h("div", {},
        h("h2", {}, s.couples.length ? `${plural(s.couples.length, "couple")} ready` : "Join, then tap your partner"),
        s.couples.map((c) => h("div", { class: "tv-couple" }, coupleFaces(c, 64), coupleName(c))),
        s.unpaired.map((p) => h("div", { class: "tv-couple muted" }, av(p.avatar, 64), `${p.name} needs a partner`))));
  } else if (s.phase === "play") {
    body = [
      h("h1", { class: "ask" }, s.question),
      h("div", { class: "tv-opts" }, s.options.map((o) => h("div", {}, o))),
      h("div", { class: "tv-people" }, s.couples.map((c) => h("div", { class: "tv-pair" }, [c.a, c.b].map((p) => h("div", { class: p.done ? "done" : "" }, av(p.avatar, 72), h("span", {}, p.done ? `${p.name} ✓` : p.name)))))),
    ];
  } else if (s.phase === "show") {
    body = [
      h("h1", { class: "ask" }, s.question),
      h("div", { class: "tv-hold" }, "Hold up your phones!"),
      h("div", { class: "tv-people" }, s.couples.map((c) => h("div", { class: "tv-pair" }, [c.a, c.b].map((p) => h("div", { class: "done" }, av(p.avatar, 72), h("span", {}, p.name)))))),
    ];
  } else if (s.phase === "reveal") {
    body = [h("h1", { class: "ask" }, s.question), h("div", { class: `tv-grid${s.couples.length > 2 ? " many" : ""}` }, ranked(s.couples).map((c) => {
      const card = resultCard(c, false);
      card.append(h("div", { class: "total" }, `Total ${c.score}`));
      return card;
    }))];
  } else {
    body = [h("h1", { class: "ask" }, winnerText(s.couples)), h("div", { class: `tv-grid${s.couples.length > 2 ? " many" : ""}` }, ranked(s.couples).map((c) => finalCard(c, s.couples.length === 1)))];
  }
  main.replaceChildren(...[head, body].flat());
}

// ---------- start ----------

try {
  const [r, p] = await Promise.all([api("/api/profile"), api("/api/packs")]);
  me = r.profile;
  avatarChoices = { emojis: r.emojis, colors: r.colors };
  ({ packs, counts } = p);
  await bringAvatar();
  route();
} catch {
  main.replaceChildren(h("div", { class: "card center stack" }, h("p", {}, "Couldn't reach the game."), h("button", { class: "btn", onclick: () => location.reload() }, "Try again")));
}
