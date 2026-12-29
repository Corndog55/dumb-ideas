// One connection to a game: gets the game and the drawing as they change, and reconnects on its own.
export class Live {
  // on: { game(g), ink(turn, ink), draw(m), up(), down(), gone(message) }
  constructor(code, tv, on) {
    Object.assign(this, { code, tv, on, tries: 0, closed: false });
    this.wake = () => !document.hidden && this.check();
    document.addEventListener("visibilitychange", this.wake);
    window.addEventListener("online", this.wake);
    this.beat = setInterval(() => this.check(), 15_000);
    this.open();
  }

  open() {
    clearTimeout(this.retry);
    const ws = new WebSocket(`${location.protocol === "http:" ? "ws" : "wss"}://${location.host}/ws?code=${this.code}${this.tv ? "&tv=1" : ""}`);
    this.ws = ws;
    ws.onmessage = (e) => {
      if (ws !== this.ws) return;
      clearTimeout(this.late);
      this.late = null;
      const m = JSON.parse(e.data);
      if (m.t === "hi") {
        reloadIfOld(m.build);
        this.tries = 0;
        this.on.up();
      } else if (m.t === "game") this.on.game(m.g);
      else if (m.t === "ink") this.on.ink(m.turn, m.ink);
      else if (m.t === "d") this.on.draw(m);
    };
    ws.onclose = (e) => {
      if (ws !== this.ws || this.closed) return;
      if (e.code === 4004 || e.code === 4001 || e.code === 4008) {
        this.close();
        return this.on.gone(e.code === 4004 ? "No game with that code" : e.reason);
      }
      this.on.down();
      this.retry = setTimeout(() => this.open(), Math.min(5000, 300 * 2 ** this.tries++));
    };
  }

  // A phone that was asleep can hold a dead connection that still looks open, so ask for a sign of life.
  check() {
    if (this.closed || this.late) return;
    if (this.ws.readyState > 1) return this.open();
    if (this.ws.readyState === 0) return;
    this.ws.send('{"t":"ping"}');
    this.late = setTimeout(() => {
      this.late = null;
      const old = this.ws;
      this.on.down();
      this.open();
      old.close();
    }, 3000);
  }

  send(m) {
    if (this.ws.readyState === 1) this.ws.send(JSON.stringify(m));
  }

  close() {
    this.closed = true;
    document.removeEventListener("visibilitychange", this.wake);
    window.removeEventListener("online", this.wake);
    clearInterval(this.beat);
    clearTimeout(this.retry);
    clearTimeout(this.late);
    this.ws.close();
  }
}

// After a deploy, a page that was already open reloads itself (once per version, so it can't loop).
function reloadIfOld(build) {
  try {
    if (!build || build === document.documentElement.dataset.build || sessionStorage.getItem("reloadedFor") === build) return;
    sessionStorage.setItem("reloadedFor", build);
  } catch {
    return; // storage is blocked, so there's no way to be sure it wouldn't loop
  }
  location.reload();
}
