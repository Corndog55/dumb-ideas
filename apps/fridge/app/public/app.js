// Fridge Worthy front end. Hash routes: #/ (home), #/g/CODE (a game), #/tv (enter a code on the TV), #/tv/CODE.
import { h, fill, api, toast, act, sureBtn, av, plural, magnets, sheetOfPaper, clock, setClock, timeBar, ranked, winnerText, revealText, keepAwake, showSheet, closeSheet } from "./ui.js";
import { profile, loadProfile, nameCards } from "./profile.js";
import { Board, COLORS, picture } from "./board.js";
import { Live } from "./live.js";
import { openTv, logLine } from "./tv.js";
import { drawingPicture, resultsPicture, shareImage, saveImage } from "./share.js";

const main = document.getElementById("main");
const offline = document.getElementById("offline");
const board = new Board();

let options = { packs: [], turnsEach: [], seconds: [] };
let leavePage = null; // shuts down the current page's connection
let live = null;
let game = null;
let boardTurn = -1; // the turn the board's drawing belongs to
let screenKey = ""; // which game screen is up; it's only rebuilt when this changes
let update = null; // refreshes the screen that's up
let pen = { c: 1, w: 1 };

const codeIn = (go) => {
  const input = h("input", { type: "text", class: "code", maxlength: 4, placeholder: "ABCD", autocomplete: "off", autocapitalize: "characters", "aria-label": "Game code" });
  const submit = () => {
    const c = input.value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) return toast("Game codes are 4 letters");
    location.hash = `${go}${c}`;
  };
  input.addEventListener("keydown", (e) => e.key === "Enter" && submit());
  return { input, submit };
};

// ---------- routing ----------

function route() {
  leavePage?.();
  leavePage = live = game = update = null;
  screenKey = "";
  boardTurn = -1;
  offline.hidden = true;
  closeSheet();
  const [, kind, code] = location.hash.toUpperCase().match(/^#\/(G|TV)(?:\/([A-Z]{4}))?$/) ?? [];
  document.body.className = kind === "TV" ? "tv" : "";
  if (kind === "TV" && code) leavePage = openTv(code, main, offline);
  else if (kind === "TV") renderTvCode();
  else if (kind === "G" && code) openGame(code);
  else renderHome();
}
window.addEventListener("hashchange", route);

function renderTvCode() {
  const { input, submit } = codeIn("#/tv/");
  fill(main, h("div", { class: "tv-entry" }, h("h1", { class: "logo" }, "Fridge Worthy"), h("p", {}, "Type the game code to show the drawings here."), input, h("button", { class: "btn primary wide", onclick: submit }, "Show the game")));
  input.focus();
}

function openGame(code) {
  if (!profile.me) {
    // Following an invite: once they have a name, they're in.
    return fill(main, h("h1", { class: "logo" }, "Fridge Worthy"), nameCards("You're invited! What's your name?", "Join the game", async () => {
      await api(`/api/games/${code}/join`, {});
      route();
    }));
  }
  fill(main, h("p", { class: "muted center" }, "Loading…"));
  live = new Live(code, false, {
    up: () => (offline.hidden = true),
    down: () => (offline.hidden = false),
    gone: (msg) => fill(main, h("div", { class: "card center stack" }, h("p", {}, msg), h("a", { href: "#/", class: "btn" }, "Back home"))),
    ink: (turn, ink) => {
      // The artist's own page is the real one: after a dropped connection, send it instead of taking the server's.
      if (turn === boardTurn && game?.drawing && game.phase === "draw" && board.ink.length) return live.send({ t: "d", o: "all", ink: board.ink, turn });
      boardTurn = turn;
      board.load(ink);
    },
    draw: (m) => board.apply(m),
    game: setGame,
  });
  leavePage = () => live.close();
}

const send = (action, body = {}) => api(`/api/games/${game.code}/${action}`, body);

function setGame(g) {
  game = g;
  keepAwake();
  if (g.phase === "lobby") boardTurn = -1;
  else if (g.turn && g.turn !== boardTurn) { boardTurn = g.turn; board.load([]); }
  board.pen = g.drawing && g.phase === "draw" ? pen : null;
  board.send = (m) => live?.send({ t: "d", turn: g.turn, ...m });
  document.body.classList.toggle("playing", g.joined && g.phase === "draw");
  document.body.classList.toggle("one-page", g.joined && g.phase === "lobby" && g.isHost);
  const key = g.joined ? `${g.phase} ${g.turn ?? 0} ${g.drawing} ${g.phase === "lobby" ? g.isHost : g.answerBy}` : "join";
  if (key !== screenKey) {
    // "Play again" leaves a pop-up open, so nobody loses the picture they're sharing.
    if (screenKey && !(screenKey.startsWith("done") && g.phase === "lobby")) closeSheet();
    screenKey = key;
    window.scrollTo(0, 0);
    update = (g.joined ? { lobby: lobbyScreen, pick: pickScreen, draw: g.drawing ? artistScreen : guesserScreen, reveal: revealScreen, done: doneScreen }[g.phase] : joinScreen)(g);
  }
  update(g);
  awayNote(g);
}

// If the host has been gone a while, anyone can take over.
function awayNote(g) {
  document.getElementById("away")?.remove();
  if (g.hostAway && g.phase !== "draw") {
    main.prepend(h("div", { class: "card row", id: "away" }, h("div", { class: "grow" }, `${g.host.name} is hosting but seems to be away.`),
      h("button", { class: "btn primary", onclick: act(() => send("host")) }, "Take over")));
  }
}

// ---------- home ----------

async function renderHome() {
  const { input, submit } = codeIn("#/g/");
  const list = h("div");
  const tvLink = h("p", { class: "center" }, h("a", { href: "#/tv" }, "Is this the TV? Show a game here"));
  const intro = [h("h1", { class: "logo" }, "Fridge Worthy"), h("p", { class: "lead" }, "One person draws on their phone. The TV shows it live. Everyone else guesses on their phones, and the first right answer wins.")];
  if (!profile.me) return fill(main, intro, nameCards("What's your name?", "Get started", route), tvLink);
  fill(main, intro,
    h("div", { class: "card stack" }, h("h2", {}, "Join a game"), h("div", { class: "row" }, h("div", { class: "grow" }, input), h("button", { class: "btn primary", onclick: submit }, "Join"))),
    h("div", { class: "card stack" }, h("h2", {}, "Start a game"),
      h("p", { class: "muted" }, "You'll get a code to share and a link for the TV."),
      h("button", { class: "btn primary wide", onclick: act(async () => { location.hash = `#/g/${(await api("/api/games", {})).code}`; }) }, "Start a new game")),
    list, tvLink);
  const { games } = await api("/api/games").catch(() => ({ games: [] }));
  if (!games.length) return;
  fill(list, h("h2", {}, "Your games"), h("div", { class: "card" }, games.map((g) =>
    h("a", { class: "item", href: `#/g/${g.code}` }, h("div", { class: "grow" }, g.people.length ? `With ${g.people.slice(0, 3).join(", ")}${g.people.length > 3 ? ` and ${g.people.length - 3} more` : ""}` : "Just you so far"),
      h("span", { class: "muted" }, g.phase === "done" ? "Finished" : g.phase === "lobby" ? "Waiting" : "Playing")))));
}

// ---------- before the game ----------

function joinScreen(g) {
  const count = h("p", { class: "lead" });
  fill(main, h("h1", {}, `${g.host.name}'s game`), count, h("button", { class: "btn primary wide", onclick: act(() => send("join")) }, `Join as ${profile.me.name}`));
  return (g) => (count.textContent = g.phase === "lobby" ? `${plural(g.count, "person", "people")} here so far` : "It's already going. Jump in; you'll get a turn to draw too.");
}

const share = act(async () => {
  const url = `${location.origin}/#/g/${game.code}`;
  if (navigator.share) return navigator.share({ title: "Fridge Worthy", text: "Come draw badly with us:", url }).catch(() => {});
  await navigator.clipboard.writeText(url);
  toast("Link copied");
});

const segment = (label, key, values, show) => (g) => h("div", { class: "setting" }, h("b", {}, label), h("div", { class: "seg", role: "group", "aria-label": label }, values.map((v) =>
  h("button", { class: g[key] === v ? "on" : "", "aria-pressed": String(g[key] === v), onclick: act(() => send("settings", { [key]: v })) }, show(v)))));

const tvLink = (g, label) => h("a", { class: "btn", href: `#/tv/${g.code}`, target: "_blank", rel: "noopener", "aria-label": "Open TV screen" }, label);
const qr = (g) => h("img", { src: `/api/qr?code=${g.code}`, alt: `QR code to join game ${g.code}` });

function lobbyScreen(g) {
  if (g.isHost) return setupScreen(g);
  const people = h("div", { class: "faces" });
  const count = h("h2");
  const how = h("p", { class: "center muted" });
  fill(main,
    h("div", { class: "card invite" }, qr(g),
      h("div", {}, h("div", { class: "muted" }, "Scan to join, or type"), magnets(g.code), h("div", { class: "row" },
        h("button", { class: "btn", onclick: share }, "Share"), tvLink(g, "Open TV screen")))),
    count, h("div", { class: "card" }, people),
    h("p", { class: "center" }, `Waiting for ${g.host.name} to start.`), how, h("div", { class: "center" }, menuBtn()));
  return (g) => {
    count.textContent = plural(g.people.length, "person is in", "people are in");
    fill(people, g.people.map((p) => h("div", { class: `face${p.here ? "" : " gone"}` }, av(p, 52), h("span", {}, p.id === profile.me.id ? "You" : p.name))));
    how.textContent = howToAnswer(g);
  };
}

// The host's lobby. It fills the screen exactly; only the list of decks scrolls.
function setupScreen(g) {
  const faces = h("div", { class: "strip" });
  const count = h("b");
  const rules = h("div", { class: "sub" });
  const total = h("b", { class: "grow" });
  const start = h("button", { class: "btn primary grow", onclick: act(() => send("start")) });
  const all = options.packs.map((p) => p.id);
  // Changes show right away; the server's copy follows, or puts things back if it said no.
  const set = async (ids, on) => {
    const packs = new Set(game.packs);
    for (const id of ids) on ? packs.add(id) : packs.delete(id);
    drawDecks([...packs]);
    try { await send("settings", { [on ? "on" : "off"]: ids }); } catch (e) { toast(e.message); update?.(game); }
  };
  const rows = options.packs.map((p) => h("button", { class: "deck", onclick: () => set([p.id], !row(p.id).classList.contains("on")) },
    h("span", { class: "deck-emoji" }, p.emoji), h("span", { class: "grow" }, p.name), h("span", { class: "check", "aria-hidden": "true" })));
  const row = (id) => rows[all.indexOf(id)];
  const drawDecks = (packs) => {
    all.forEach((id) => {
      const on = packs.includes(id);
      row(id).classList.toggle("on", on);
      row(id).setAttribute("aria-pressed", String(on));
      row(id).lastChild.textContent = on ? "✓" : "";
    });
    total.textContent = `Decks (${packs.length} of ${all.length})`;
  };

  // The rules live in a pop-up, which stays current while it's open.
  const settings = [
    segment("Drawings each", "turnsEach", options.turnsEach, (n) => n),
    segment("Seconds to pick a word", "pickSeconds", options.pickSeconds, (n) => n),
    segment("Seconds to draw", "seconds", options.seconds, (n) => n),
    segment("Answers", "answerBy", ["type", "voice"], (v) => (v === "voice" ? "Out loud" : "Typed")),
  ];
  const rulesBox = h("div");
  const drawRules = (g) => fill(rulesBox, settings.map((s) => s(g)), h("p", { class: "muted" }, howToAnswer(g)));

  fill(main, h("div", { class: "setup" },
    h("div", { class: "setup-invite" },
      h("button", { class: "qr", "aria-label": "Show a big QR code", onclick: () => showSheet(
        h("h2", { class: "center" }, "Scan to join"), h("div", { class: "qr-big" }, qr(g), magnets(g.code)), h("button", { class: "btn wide pad", onclick: closeSheet }, "Done")) }, qr(g)),
      h("div", { class: "grow" }, magnets(g.code)),
      h("button", { class: "btn", onclick: share }, "Share"), tvLink(g, "📺 TV")),
    h("div", { class: "setup-box" }, h("div", { class: "grow" }, count, faces), h("button", { class: "btn", onclick: menu }, "Players")),
    h("div", { class: "setup-box" }, h("div", { class: "grow" }, h("b", {}, "Rules"), rules),
      h("button", { class: "btn", onclick: () => { drawRules(game); showSheet(h("h2", {}, "Rules"), rulesBox, h("button", { class: "btn primary wide pad", onclick: closeSheet }, "Done")); } }, "Change")),
    h("div", { class: "decks-box" },
      h("div", { class: "decks-head" }, total,
        h("button", { class: "btn", onclick: () => set(all, true) }, "Check all"),
        h("button", { class: "btn", onclick: () => set(all, false) }, "Clear all")),
      h("div", { class: "decks" }, rows)),
    h("div", { class: "row" }, start)));

  return (g) => {
    count.textContent = plural(g.people.length, "person is in", "people are in");
    fill(faces, g.people.map((p) => h("span", { class: p.here ? "" : "gone", title: p.name }, av(p, 30))));
    rules.textContent = `${plural(g.turnsEach, "drawing")} each, ${g.pickSeconds}s to pick, ${g.seconds}s to draw, ${g.answerBy === "voice" ? "out loud" : "typed"}`;
    drawDecks(g.packs);
    if (rulesBox.isConnected) drawRules(g);
    const enough = g.people.length > 1;
    start.disabled = !enough || !g.packs.length;
    start.textContent = !enough ? "Needs at least two people" : g.packs.length ? "Start the game" : "Pick at least one deck";
  };
}

const howToAnswer = (g) => g.answerBy === "voice"
  ? "Buzz in, say your answer when you're first in line, and the artist taps right or wrong."
  : "Everyone types guesses at the same time. The first right one wins.";

// ---------- a turn ----------

function pickScreen(g) {
  const time = clock();
  if (!g.drawing) {
    fill(main, h("div", { class: "pick" }, av(g.drawer, 120), h("h1", {}, `${g.drawer.name} is up`), h("p", { class: "lead" }, "They're picking something to draw. Get ready to guess."), menuBtn()));
    return () => {};
  }
  navigator.vibrate?.(200);
  fill(main, h("div", { class: "pick" },
    h("h1", {}, "You're drawing!"),
    h("p", { class: "lead" }, "Pick one. No letters or numbers allowed."),
    h("div", { class: "stack choices" }, g.choices.map((w, index) => h("button", { class: "poem", onclick: act(() => send("word", { turn: g.turn, index })) }, w))),
    h("p", { class: "muted" }, "Hide your screen. ", time, " seconds left."),
    menuBtn()));
  return (g) => setClock(time, g.ms);
}

function menuBtn() {
  return h("button", { class: "btn menu", "aria-label": "Game menu", onclick: menu }, "⋯");
}

function menu() {
  const g = game;
  const mid = g.phase === "pick" || g.phase === "draw";
  const go = (action) => async () => { await send(action, { turn: g.turn }); closeSheet(); };
  showSheet(
    h("h2", {}, "Game ", g.code),
    h("div", { class: "stack" },
      h("a", { class: "btn wide", href: `#/tv/${g.code}`, target: "_blank", rel: "noopener" }, "Open TV screen"),
      mid && (g.drawing || g.isHost) ? sureBtn(g.drawing ? "Give up on this one" : `Skip ${g.drawer.name}'s turn`, "Tap again to skip it", go("skip")) : null,
      g.isHost && (mid || g.phase === "reveal") ? sureBtn("End the game now", "Tap again to go to the final scores", go("end")) : null,
      sureBtn("Leave the game", "Tap again to leave", async () => { await send("leave"); location.hash = "#/"; })),
    g.isHost && g.phase !== "done" && g.people.length > 1 ? [h("h2", {}, "Remove someone"), g.people.filter((p) => p.id !== profile.me.id).map((p) =>
      h("div", { class: "row pad" }, av(p, 36), h("div", { class: "grow" }, p.name, p.here ? null : h("span", { class: "muted" }, " (away)")),
        h("button", { class: "btn danger", "aria-label": `Remove ${p.name}`, onclick: act(async () => { await send("remove", { id: p.id }); closeSheet(); }) }, "Remove")))] : null,
    h("button", { class: "btn wide pad", onclick: closeSheet }, "Close"));
}

const names = (people) => people.map((p) => (p.id === profile.me.id ? "you" : p.name)).join(", ");

function artistScreen(g) {
  const time = clock();
  const head = h("div", { class: "arthead" });
  const status = h("p", { class: "status" });
  const swatches = h("div", { class: "swatches", role: "group", "aria-label": "Colors" });
  const sizes = h("div", { class: "sizes", role: "group", "aria-label": "Pen size" });
  const setPen = (p) => {
    pen = { ...pen, ...p };
    if (board.pen) board.pen = pen;
    [...swatches.children].forEach((b, i) => { b.classList.toggle("on", i === pen.c); b.setAttribute("aria-pressed", String(i === pen.c)); });
    [...sizes.children].forEach((b, i) => { b.classList.toggle("on", i === pen.w); b.setAttribute("aria-pressed", String(i === pen.w)); });
  };
  const NAMES = ["Eraser", "Black", "Gray", "Red", "Orange", "Yellow", "Green", "Blue", "Light blue", "Purple", "Pink", "Brown"];
  fill(swatches, COLORS.map((c, i) => h("button", { style: `--c:${c}`, class: i ? "" : "eraser", "aria-label": NAMES[i], onclick: () => setPen({ c: i }) })));
  fill(sizes, ["Thin", "Medium", "Thick"].map((n, i) => h("button", { "aria-label": n, onclick: () => setPen({ w: i }) }, h("span", { class: `dot d${i}` }))));
  fill(main, h("div", { class: "play artist" }, head, h("div", { class: "page" }, board.canvas), swatches,
    h("div", { class: "tools" }, sizes, h("button", { class: "btn", onclick: () => board.do("u") }, "Undo"), h("button", { class: "btn", onclick: () => board.do("x") }, "Clear"), menuBtn()), status));
  setPen(g.turn === boardTurn && board.ink.length ? {} : { c: 1, w: 1 });
  board.full = () => toast("The page is full. Undo something to keep drawing.");

  let front = null;
  let since = 0;
  return (g) => {
    const [up, ...rest] = g.queue;
    if (up?.id !== front) {
      front = up?.id;
      since = performance.now();
      if (up) navigator.vibrate?.(80);
    }
    // A tap meant for the last person must not land on the next one, so a fresh pair of buttons waits a moment.
    const judge = (right) => () => performance.now() - since > 400 && act(() => send("judge", { turn: g.turn, id: up.id, right }))();
    head.classList.toggle("judging", Boolean(up));
    if (up && g.answerBy === "voice") {
      fill(head, h("div", { class: "grow who" }, h("b", {}, up.name), h("small", {}, `is it “${g.word}”?`)),
        h("button", { class: "btn nope", onclick: judge(false) }, "Nope"), h("button", { class: "btn yes", onclick: judge(true) }, "Yes!"));
    } else {
      setClock(time, g.ms);
      fill(head, h("div", { class: "grow who" }, h("small", {}, up ? `${up.name} is answering` : "Draw"), h("b", {}, g.word)), time);
    }
    const last = g.log[g.log.length - 1];
    status.textContent = rest.length ? `Next in line: ${names(rest)}` : up ? "Keep drawing!" : last ? logLine(last) : "It's live on the TV as you draw.";
  };
}

const ORD = ["", "1st", "2nd", "3rd"];
const ordinal = (n) => ORD[n] ?? `${n}th`;

function guesserScreen(g) {
  const time = clock();
  const word = h("div", { class: "blanks" });
  const zone = h("div", { class: "zone" });
  const line = h("ol", { class: "line" });
  const log = h("p", { class: "status" });
  const typed = g.answerBy === "type";
  const input = h("input", { type: "text", maxlength: 40, placeholder: "Type your guess", autocomplete: "off", autocapitalize: "off", enterkeyhint: "send", "aria-label": "Your answer" });
  const submitBtn = h("button", { class: "btn primary", type: "submit" }, "Send");
  const form = h("form", { class: "row answer", onsubmit: async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || sending) return;
    input.focus(); // tapping Send shouldn't put the keyboard away
    input.value = "";
    sending = true;
    try {
      const { verdict } = await send("guess", { turn: g.turn, text });
      input.placeholder = verdict === "close" ? "So close! Try again" : "Nope. Try again";
    } catch (e) {
      if (!input.value) input.value = text;
      toast(e.message);
    }
    sending = false;
  } }, h("div", { class: "grow" }, input), submitBtn);
  const buzz = h("button", { class: "buzzer", onclick: () => {
    navigator.vibrate?.(40);
    send("buzz", { turn: g.turn }).catch((e) => { toast(e.message); if (update) update(game); });
  } }, "I know it!");
  const nevermind = h("button", { class: "btn", onclick: act(() => send("unbuzz", { turn: g.turn })) }, "Never mind");
  let unlock = null;
  let wasUp = false;
  let sending = false;

  fill(main, h("div", { class: "play" },
    h("div", { class: "row head" }, av(g.drawer, 36), h("div", { class: "grow" }, h("b", {}, g.drawer.name), " is drawing"), time, menuBtn()),
    word, typed ? form : null, h("div", { class: "page" }, board.canvas), typed ? null : [zone, line], log));

  return (g) => {
    setClock(time, g.ms);
    if (word.dataset.shown !== g.mask) {
      word.dataset.shown = g.mask;
      fill(word, magnets(g.mask, g.mask.length > 14 ? "small" : ""));
    }
    if (typed) return fill(log, g.log.slice(-3).reverse().map((l) => h("div", {}, logLine(l))));
    const spot = g.queue.findIndex((p) => p.id === profile.me.id) + 1;
    const up = spot === 1;
    if (up && !wasUp) navigator.vibrate?.([120, 60, 120]);
    wasUp = up;
    clearTimeout(unlock);
    if (up) {
      fill(zone, h("div", { class: "yourturn" }, h("b", {}, "You're up! Say it out loud"), timeBar(g.frontMs, g.frontOf)));
    } else if (spot) {
      fill(zone, h("div", { class: "inline" }, h("b", {}, `You're ${ordinal(spot)} in line`), nevermind));
    } else {
      const over = g.ms <= 0;
      buzz.disabled = over || g.lockMs > 0;
      buzz.textContent = over ? "Time's up" : g.lockMs > 0 ? "Hang on…" : g.queue.length ? "I know it too!" : "I know it!";
      if (!over && g.lockMs > 0) unlock = setTimeout(() => game?.phase === "draw" && update({ ...game, lockMs: 0, ms: 1 + Number(time.dataset.ends) - performance.now() }), g.lockMs);
      if (!buzz.isConnected) fill(zone, buzz);
    }
    fill(line, g.queue.map((p, i) => h("li", { class: i ? "" : "first" }, h("i", {}, i + 1), av(p, 30), h("span", {}, p.id === profile.me.id ? "You" : p.name))));
    log.textContent = g.log.length ? logLine(g.log[g.log.length - 1]) : "";
  };
}

const scoreList = (people) => h("div", { class: "card" }, ranked(people).map((p) =>
  h("div", { class: "item" }, h("span", { class: "place" }, p.place), av(p, 34), h("div", { class: "grow" }, p.id === profile.me.id ? "You" : p.name), h("b", { class: "num" }, p.score))));

function revealScreen(g) {
  const foot = h("div");
  const scores = h("div");
  fill(main, h("p", { class: "center lead" }, g.winner?.id === profile.me.id ? `You got it! +${g.points}` : revealText(g)), magnets(g.word, g.word.length > 14 ? "small" : ""),
    h("div", { class: "page small" }, board.canvas), foot, h("h2", {}, "Scores"), scores);
  return (g) => {
    const last = g.turn >= g.turns;
    fill(foot, h("div", { class: "row startbar" }, g.isHost
      ? h("button", { class: "btn primary grow", onclick: act(() => send("next", { turn: g.turn })) }, last ? "Final scores" : "Next drawing")
      : h("p", { class: "grow center muted" }, last ? "Final scores are next" : "Next drawing in a moment"), menuBtn()));
    fill(scores, scoreList(g.people));
  };
}

// ---------- after the game ----------

function doneScreen(g) {
  const foot = h("div");
  const wall = h("div", { class: "wall" });
  const id = screenKey;
  const load = api(`/api/gallery/${g.code}`);
  const share = h("button", { class: `btn wide${g.isHost ? "" : " primary"}`, onclick: act(async () => {
    // The scores are worth sharing even if the drawings didn't load.
    const { drawings } = await load.catch(() => ({ drawings: [] }));
    const title = winnerText(game.people);
    const blob = await resultsPicture(ranked(game.people), title, drawings);
    if (screenKey === id) showPicture(blob, "fridge-worthy-results.png", `${title} Fridge Worthy: ${location.origin}`, "The final scores and drawings");
  }) }, "Share the results");
  fill(main, h("h1", { class: "center" }, winnerText(g.people)), scoreList(g.people), share, foot, h("h2", {}, "The fridge"), wall);
  fill(wall, h("p", { class: "muted" }, "Hanging up the drawings…"));
  load.then(({ drawings }) => {
    if (screenKey !== id) return;
    fill(wall, drawings.length ? drawings.map((d) => h("button", { class: "hang", "aria-label": `${d.word} by ${d.by}`, onclick: act(() => showDrawing(d)) },
      sheetOfPaper([picture(d.ink), h("div", { class: "caption" }, h("b", {}, d.word), ` by ${d.by}`)]))) : h("p", { class: "muted" }, "Nobody drew anything."));
  }).catch(() => fill(wall, h("p", { class: "muted" }, "Couldn't load the drawings. Reload the page to try again.")));
  return (g) => fill(foot, h("div", { class: "row startbar" }, g.isHost
    ? h("button", { class: "btn primary grow", onclick: act(() => send("again")) }, "Play again")
    : h("p", { class: "grow center muted" }, `${g.host.name} can start another game.`), menuBtn()));
}

const showDrawing = async (d) => showPicture(await drawingPicture(d), "fridge-worthy.png", `${d.word} by ${d.by}. ${location.origin}`, `${d.word} by ${d.by}`);

// Shows a finished picture with Save and Share. It's made beforehand because the phone's share sheet
// has to open straight from a tap.
function showPicture(blob, filename, words, alt) {
  const src = URL.createObjectURL(blob);
  showSheet(
    h("img", { class: "share-preview", src, alt, onload: () => URL.revokeObjectURL(src) }),
    h("div", { class: "row pad" },
      h("button", { class: "btn grow", onclick: () => { saveImage(blob, filename); toast("Picture saved"); } }, "Save"),
      h("button", { class: "btn primary grow", onclick: act(async () => {
        if (await shareImage(blob, filename, words) === "saved") toast("Picture saved");
      }) }, "Share")),
    h("button", { class: "btn wide pad", onclick: closeSheet }, "Close"));
}

// ---------- start ----------

try {
  [options] = await Promise.all([api("/api/options"), loadProfile()]);
  route();
} catch {
  fill(main, h("div", { class: "card center stack" }, h("p", {}, "Couldn't reach the game."), h("button", { class: "btn", onclick: () => location.reload() }, "Try again")));
}
