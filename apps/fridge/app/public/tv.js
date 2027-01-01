// The TV screen (#/tv/CODE): public, read-only, made to be cast. The drawing never leaves the screen
// during a turn; everything else happens in the column beside it.
import { h, fill, api, av, magnets, sheetOfPaper, clock, setClock, timeBar, ranked, winnerText, revealText, keepAwake } from "./ui.js";
import { Board, picture } from "./board.js";
import { Live } from "./live.js";
import { startSound, soundOn, play } from "./sound.js";

export function openTv(code, main, offline) {
  const board = new Board();
  let turn = -1; // the turn the board belongs to
  let old = null;
  let shown = ""; // which layout is on screen
  let parts = {};
  let slides = null;

  const soundBtn = h("button", { class: "btn sound", onclick: async () => { await startSound().catch(() => {}); soundBtn.hidden = soundOn(); play("buzz"); } }, "🔊 Turn on sound");
  const stage = h("div", { class: "stage" }, h("p", { class: "tv-wait" }, "Loading…"));
  main.replaceChildren(stage, soundBtn);

  // Last seconds of a turn, unless someone is already answering.
  const ticker = setInterval(() => {
    keepAwake();
    if (old?.phase !== "draw" || old.queue.length || !parts.time) return;
    const s = Number(parts.time.textContent);
    if (s !== parts.lastTick && s > 0 && s <= 5) play("tick");
    parts.lastTick = s;
  }, 250);

  const live = new Live(code, true, {
    up: () => (offline.hidden = true),
    down: () => (offline.hidden = false),
    gone: (msg) => fill(stage, h("div", { class: "tv-wait" }, h("p", {}, msg), h("a", { class: "btn primary", href: "#/tv" }, "Enter another code"))),
    ink: (t, ink) => { turn = t; board.load(ink); },
    draw: (m) => board.apply(m),
    game: (g) => {
      if (g.phase === "lobby") turn = -1;
      else if (g.turn !== turn && g.phase !== "done") { turn = g.turn; board.load([]); }
      sounds(old, g);
      soundBtn.hidden = soundOn() || (g.phase !== "lobby" && g.phase !== "pick"); // never over a drawing
      const layout = g.phase === "draw" || g.phase === "reveal" ? "easel" : g.phase;
      if (layout !== shown) {
        shown = layout;
        clearInterval(slides);
        parts = {};
        if (layout === "easel") mountEasel();
        if (layout === "done") showDone(g);
      }
      ({ lobby: drawLobby, pick: drawPick, easel: drawEasel, done: () => {} })[layout](g);
      old = g;
    },
  });

  function sounds(a, b) {
    if (!a) return;
    if (b.phase === "reveal" && a.phase === "draw") return play(b.winner ? "right" : "over");
    if (b.phase !== "draw" || a.phase !== "draw") return;
    if (b.log.length && JSON.stringify(b.log) !== JSON.stringify(a.log)) play(b.answerBy === "type" ? "guess" : "wrong");
    else if (b.queue.length > a.queue.length) play("buzz");
  }

  function drawLobby(g) {
    fill(stage, h("div", { class: "tv-lobby" },
      h("div", { class: "tv-join" },
        sheetOfPaper(h("img", { src: `/api/qr?code=${g.code}`, alt: "QR code to join" }), "qr-sheet"),
        magnets(g.code, "big"),
        h("p", {}, "Scan it, or type the letters at ", h("b", {}, location.host))),
      h("div", {},
        h("h1", { class: "logo" }, "Fridge Worthy"),
        h("p", { class: "tv-sub" }, g.people.length < 2 ? "Grab your phone and join in" : `${g.host.name} starts the game when everyone's in`),
        h("div", { class: "tv-people" }, g.people.map((p) => h("div", { class: p.here ? "" : "gone" }, av(p, 80), h("span", {}, p.name)))))));
  }

  function drawPick(g) {
    fill(stage, h("div", { class: "tv-pick" },
      av(g.drawer, 200),
      h("h1", {}, `${g.drawer.name} is up`),
      h("p", { class: "tv-sub" }, "Picking something to draw. Phones ready."),
      h("p", { class: "tv-count" }, `Drawing ${g.turn} of ${g.turns}`)));
  }

  function mountEasel() {
    parts = { by: h("div", { class: "tv-by" }), time: clock("tv-clock"), word: h("div", { class: "tv-word" }), line: h("div", { class: "tv-line", "aria-live": "polite" }), log: h("div", { class: "tv-log" }), scores: h("div", { class: "tv-scores" }) };
    fill(stage, h("div", { class: "easel" }, sheetOfPaper(board.canvas), h("aside", {}, h("div", { class: "tv-top" }, parts.by, parts.time), parts.word, parts.line, parts.log, parts.scores)));
  }

  function drawEasel(g) {
    const drawing = g.phase === "draw";
    fill(parts.by, av(g.drawer, 56), h("div", {}, h("b", {}, g.drawer.name), h("div", {}, `Drawing ${g.turn} of ${g.turns}`)));
    parts.time.hidden = !drawing;
    if (drawing) setClock(parts.time, g.ms);
    const word = drawing ? g.mask : g.word;
    if (word !== parts.shownWord) {
      parts.shownWord = word;
      fill(parts.word, magnets(word, word.length > 16 ? "small" : ""));
    }
    if (!drawing) {
      fill(parts.line, h("div", { class: `tv-result${g.winner ? " won" : ""}` }, g.winner ? av(g.winner, 120) : null, h("div", {}, revealText(g))));
      fill(parts.log);
    } else {
      const [front, ...rest] = g.queue;
      const key = JSON.stringify([g.queue, g.ms > 0]);
      if (key !== parts.lineKey) fill(parts.line, front
        ? [
            h("div", { class: "tv-front" }, av(front, 110), h("div", { class: "grow" }, h("b", {}, front.name), h("span", {}, "is guessing"), timeBar(g.frontMs, g.frontOf))),
            rest.length ? h("ol", { class: "tv-next", start: 2 }, rest.slice(0, 4).map((p, i) => h("li", {}, h("i", {}, i + 2), av(p, 44), h("span", {}, p.name)))) : null,
            rest.length > 4 ? h("p", { class: "tv-more" }, `and ${rest.length - 4} more in line`) : null,
          ]
        : h("div", { class: "tv-open" }, g.ms > 0 ? g.answerBy === "type" ? "Know it? Type it on your phone! First right answer wins." : "Know it? Buzz in on your phone!" : "Time's up!"));
      parts.lineKey = key;
      const typed = g.answerBy === "type";
      parts.log.classList.toggle("feed", typed);
      fill(parts.log, g.log.slice(typed ? -5 : g.queue.length > 2 ? -1 : -3).reverse().map((l) => h("div", {}, typed ? av(l, 44) : null, h("span", {}, logLine(l)))));
    }
    fill(parts.scores, ranked(g.people).slice(0, drawing && g.queue.length > 3 ? 2 : 6).map((p) => h("div", {}, av(p, 32), h("span", {}, p.name), h("b", {}, p.score))));
  }

  async function showDone(g) {
    const wall = h("div", { class: "wall" });
    fill(stage, h("div", { class: "tv-done" },
      h("div", {}, h("h1", {}, winnerText(g.people)),
        h("div", { class: "podium" }, ranked(g.people).slice(0, 8).map((p) => h("div", { class: `place${p.place}` }, h("i", {}, p.place), av(p, 64), h("span", {}, p.name), h("b", {}, p.score))))),
      wall));
    play("right");
    const { drawings } = await api(`/api/gallery/${code}`).catch(() => ({ drawings: [] }));
    let page = 0;
    const PER = 4;
    const next = () => {
      const from = (page++ % Math.max(1, Math.ceil(drawings.length / PER))) * PER;
      fill(wall, drawings.slice(from, from + PER).map((d) => sheetOfPaper([picture(d.ink, 480), h("div", { class: "caption" }, h("b", {}, d.word), ` by ${d.by}`)])));
    };
    next();
    if (drawings.length > PER && shown === "done") slides = setInterval(next, 7000);
  }

  return () => {
    live.close();
    clearInterval(ticker);
    clearInterval(slides);
  };
}

export function logLine(l) {
  if (l.how === "close") return `${l.name} is so close`;
  if (l.how === "slow") return `${l.name} took too long`;
  return l.text ? `${l.name} said “${l.text}”. Nope.` : `${l.name} missed`;
}
