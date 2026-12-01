// Blind Tasting front end. Hash routes: #/ (home) and #/p/CODE (a party).
const main = document.getElementById("main");
const meBtn = document.getElementById("me");
const toastEl = document.getElementById("toast");

let me = null; // { id, name }
let party = null; // current party view from the server
let partyJson = ""; // last party response, to skip redraws when nothing changed
let pollTimer = null;
let sheetOpen = false;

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

async function api(path, opts = {}) {
  const res = await fetch(path, {
    method: opts.method || "GET",
    headers: opts.body ? { "content-type": "application/json" } : {},
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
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

const PHASES = [["bring", "Bring"], ["taste", "Taste"], ["reveal", "Reveal"]];
const MEDALS = ["🥇", "🥈", "🥉"];
const fmtAvg = (n) => (n == null ? "–" : n.toFixed(1));

// ---------- routing ----------

function route() {
  clearInterval(pollTimer);
  pollTimer = null;
  party = null;
  partyJson = "";
  closeSheet();
  meBtn.hidden = !me;
  if (me) meBtn.textContent = `👤 ${me.name}`;
  if (!me) return renderWelcome();
  const m = location.hash.match(/^#\/p\/([A-Za-z]{4})$/);
  if (m) return openParty(m[1].toUpperCase());
  return renderHome();
}

window.addEventListener("hashchange", route);
meBtn.addEventListener("click", () => openProfileSheet());

// ---------- profile ----------

function renderWelcome() {
  const joining = location.hash.match(/^#\/p\/([A-Za-z]{4})$/);
  const nameIn = h("input", { type: "text", maxlength: 30, placeholder: "Your name", autocomplete: "nickname" });
  const err = h("p", { class: "err" });
  const start = act(async () => {
    err.textContent = "";
    try {
      const r = await api("/api/profile", { method: "POST", body: { name: nameIn.value } });
      me = r.profile;
      route();
      toast("You're in. Your sign-in code is under your name.");
    } catch (e) {
      err.textContent = e.message;
    }
  });
  nameIn.addEventListener("keydown", (e) => e.key === "Enter" && start());

  const codeIn = h("input", { type: "text", class: "code", maxlength: 11, placeholder: "XXXXX-XXXXX", autocomplete: "off" });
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
      h("div", { class: "big" }, "🍷🧀🍺"),
      h("h1", {}, joining ? "You're invited to a tasting" : "Blind Tasting"),
      h("p", { class: "muted" }, "Everyone brings something. Taste by number. Rate it. Then find out who brought what."),
    ),
    h("div", { class: "steps" },
      h("div", {}, h("b", {}, "1"), "Register what you brought"),
      h("div", {}, h("b", {}, "2"), "Rate each number, 1 to 10"),
      h("div", {}, h("b", {}, "3"), "Reveal the winners"),
    ),
    h("div", { class: "card stack" },
      h("h2", {}, "What should we call you?"),
      nameIn,
      h("button", { class: "btn primary wide", onclick: start }, joining ? "Continue to the party" : "Get started"),
      err,
      h("p", { class: "muted small" }, "No password. This device remembers you, and you get a code to sign in on another one."),
    ),
    h("details", { class: "card" },
      h("summary", {}, "I already have a sign-in code"),
      h("div", { class: "stack", style: "margin-top:10px" }, codeIn, h("button", { class: "btn wide", onclick: signin }, "Sign in"), codeErr),
    ),
  );
  nameIn.focus();
}

async function openProfileSheet() {
  const nameIn = h("input", { type: "text", maxlength: 30, value: me.name });
  const codeBox = h("p", { class: "codechip", style: "display:inline-block;font-size:1.3rem" }, "…");
  showSheet(
    h("h2", {}, "Your profile"),
    h("label", { class: "lbl" }, "Name"),
    h("div", { class: "row" }, h("div", { class: "grow" }, nameIn),
      h("button", { class: "btn", onclick: act(async () => {
        me = (await api("/api/profile", { method: "PUT", body: { name: nameIn.value } })).profile;
        meBtn.textContent = `👤 ${me.name}`;
        toast("Name saved");
        closeSheet();
        refreshCurrent();
      }) }, "Save")),
    h("label", { class: "lbl" }, "Sign-in code"),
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
  if (sheetOpen) {
    sheetOpen = false;
    if (party) drawParty(); // apply anything that arrived while the sheet was open
  }
}

document.addEventListener("keydown", (e) => e.key === "Escape" && closeSheet());

// ---------- home ----------

async function renderHome() {
  const nameIn = h("input", { type: "text", maxlength: 50, placeholder: "Friday beer night" });
  const themeIn = h("input", { type: "text", maxlength: 40, placeholder: "Beer, cheese, hot sauce…" });
  const hostErr = h("p", { class: "err" });
  const joinIn = h("input", { type: "text", class: "code", maxlength: 4, placeholder: "ABCD", autocomplete: "off" });
  const joinErr = h("p", { class: "err" });
  const list = h("div", {}, h("p", { class: "muted small" }, "Loading…"));

  const join = () => {
    const c = joinIn.value.trim().toUpperCase();
    if (!/^[A-Z]{4}$/.test(c)) return (joinErr.textContent = "Party codes are 4 letters");
    location.hash = `#/p/${c}`;
  };
  joinIn.addEventListener("keydown", (e) => e.key === "Enter" && join());

  main.replaceChildren(
    h("h1", {}, `Hi, ${me.name}`),
    h("div", { class: "card stack" },
      h("h2", {}, "Join a party"),
      h("div", { class: "row" }, h("div", { class: "grow" }, joinIn), h("button", { class: "btn primary", onclick: join }, "Join")),
      joinErr,
    ),
    h("div", { class: "card" },
      h("h2", {}, "Host a party"),
      h("label", { class: "lbl" }, "Party name"), nameIn,
      h("label", { class: "lbl" }, "What are you tasting? (optional)"), themeIn,
      h("button", { class: "btn primary wide", style: "margin-top:12px", onclick: act(async () => {
        hostErr.textContent = "";
        try {
          const p = await api("/api/parties", { method: "POST", body: { name: nameIn.value, theme: themeIn.value } });
          location.hash = `#/p/${p.code}`;
        } catch (e) {
          hostErr.textContent = e.message;
        }
      }) }, "Create party"),
      hostErr,
    ),
    h("h2", {}, "Your parties"),
    list,
  );

  try {
    const { parties } = await api("/api/parties");
    list.replaceChildren(
      parties.length
        ? h("div", { class: "card" }, parties.map((p) =>
            h("a", { class: "list-item", href: `#/p/${p.code}` },
              h("div", { class: "grow" }, h("div", {}, p.name), h("div", { class: "sub" }, [p.theme, p.isHost ? "you're hosting" : null, new Date(p.created).toLocaleDateString()].filter(Boolean).join(" · "))),
              h("span", { class: p.phase === "reveal" ? "tag accent" : "tag" }, PHASES.find(([k]) => k === p.phase)[1]),
            )))
        : h("p", { class: "muted small" }, "None yet. Host one or join with a code."),
    );
  } catch (e) {
    list.replaceChildren(h("p", { class: "err" }, e.message));
  }
}

// ---------- party ----------

async function openParty(code) {
  main.replaceChildren(h("p", { class: "muted center" }, "Loading…"));
  try {
    setParty(await api(`/api/parties/${code}`));
  } catch (e) {
    main.replaceChildren(
      h("div", { class: "card center" }, h("p", {}, e.message), h("a", { href: "#/", class: "btn" }, "Back home")),
    );
    return;
  }
  pollTimer = setInterval(poll, 4000);
}

async function poll() {
  if (document.hidden || !party) return;
  try {
    setParty(await api(`/api/parties/${party.code}`));
  } catch (e) {
    if (e.status === 404) {
      toast("This party was deleted");
      location.hash = "#/";
    }
  }
}

function refreshCurrent() {
  if (party) poll();
}

function setParty(p) {
  const j = JSON.stringify(p);
  const changed = j !== partyJson;
  const phaseChanged = party && party.phase !== p.phase;
  party = p;
  partyJson = j;
  if (!changed) return;
  if (phaseChanged && p.phase === "reveal") closeSheet();
  // Don't redraw under someone who is typing or has a sheet open; it catches up afterwards.
  const typing = main.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName);
  if ((sheetOpen || typing) && !phaseChanged) return;
  drawParty();
}

function drawParty() {
  const p = party;
  if (!p.joined) return drawJoin(p);
  const idx = PHASES.findIndex(([k]) => k === p.phase);
  const body = p.phase === "bring" ? drawBring(p) : p.phase === "taste" ? drawTaste(p) : drawReveal(p);
  main.replaceChildren(
    h("h1", {}, p.name),
    h("div", { class: "muted small" }, [p.theme, `hosted by ${p.isHost ? "you" : p.hostName}`].filter(Boolean).join(" · "), " · ", h("span", { class: "codechip" }, p.code)),
    h("div", { class: "phase" }, PHASES.map(([k, label], i) => h("span", { class: i === idx ? "on" : i < idx ? "past" : "" }, label))),
    body,
    p.isHost ? drawHostTools(p) : drawGuestTools(p),
  );
}

function drawJoin(p) {
  main.replaceChildren(
    h("div", { class: "hero" },
      h("div", { class: "big" }, "🎉"),
      h("h1", {}, p.name),
      h("p", { class: "muted" }, [p.theme, `hosted by ${p.hostName}`].filter(Boolean).join(" · ")),
    ),
    p.phase === "reveal"
      ? h("div", { class: "card center" }, "This party has already been revealed.")
      : h("button", { class: "btn primary wide", onclick: act(async () => setParty(await api(`/api/parties/${p.code}/join`, { method: "POST" }))) }, `Join as ${me.name}`),
  );
}

function drawInvite(p) {
  const link = `${location.origin}/#/p/${p.code}`;
  return h("div", { class: "card" },
    h("h2", {}, "Invite people"),
    h("div", { class: "invite" },
      h("img", { src: `/api/qr?code=${p.code}`, alt: `QR code to join party ${p.code}` }),
      h("div", {},
        h("div", { class: "muted small" }, "Party code"),
        h("div", { class: "bigcode" }, p.code),
        h("button", { class: "btn small", onclick: act(async () => {
          if (navigator.share) {
            try { await navigator.share({ title: p.name, text: `Join my tasting party: ${p.name}`, url: link }); } catch { /* closed */ }
          } else {
            await navigator.clipboard.writeText(link);
            toast("Link copied");
          }
        }) }, "Share link"),
      ),
    ),
  );
}

function memberList(p, show) {
  return h("div", { class: "card" }, p.members.map((m) =>
    h("div", { class: "list-item" },
      h("div", { class: "grow" }, m.name, m.id === me.id ? h("span", { class: "muted" }, " (you)") : null, m.host ? h("span", { class: "muted" }, " · host") : null),
      show(m),
    )));
}

function drawBring(p) {
  const mine = p.items;
  const labelIn = h("input", { type: "text", maxlength: 60, placeholder: p.theme ? `Which ${p.theme.toLowerCase()}?` : "What is it?" });
  const notesIn = h("textarea", { maxlength: 200, placeholder: "Notes for the reveal (optional): where it's from, price, story" });
  const add = act(async () => {
    setParty(await api(`/api/parties/${p.code}/items`, { method: "POST", body: { label: labelIn.value, notes: notesIn.value } }));
    drawParty();
    toast("Entry added");
  });
  labelIn.addEventListener("keydown", (e) => e.key === "Enter" && add());

  return h("div", {},
    h("div", { class: "card" },
      h("h2", {}, "What did you bring?"),
      h("p", { class: "muted small" }, "Only you can see this until the reveal. When tasting starts you'll get a number to put on it."),
      mine.map((it) =>
        h("div", { class: "list-item" },
          h("div", { class: "grow" }, h("div", {}, it.number ? `#${it.number} · ` : "", it.label), it.notes ? h("div", { class: "sub" }, it.notes) : null),
          h("button", { class: "btn small", onclick: () => editItemSheet(p, it) }, "Edit"),
        )),
      h("label", { class: "lbl" }, mine.length ? "Add another" : "Your entry"), labelIn,
      h("div", { style: "margin-top:8px" }, notesIn),
      h("button", { class: "btn primary wide", style: "margin-top:8px", onclick: add }, "Add entry"),
    ),
    drawInvite(p),
    h("h2", {}, `Who's here (${p.members.length}) · ${p.itemCount} ${p.itemCount === 1 ? "entry" : "entries"}`),
    memberList(p, (m) => h("span", { class: m.brought ? "tag ok" : "tag" }, m.brought ? `brought ${m.brought}` : "nothing yet")),
  );
}

function editItemSheet(p, it) {
  const labelIn = h("input", { type: "text", maxlength: 60, value: it.label });
  const notesIn = h("textarea", { maxlength: 200 }, it.notes || "");
  showSheet(
    h("h2", {}, "Edit entry"),
    h("label", { class: "lbl" }, "What it is"), labelIn,
    h("label", { class: "lbl" }, "Notes"), notesIn,
    h("div", { class: "row", style: "margin-top:12px" },
      h("button", { class: "btn ghost danger", onclick: act(async () => {
        const r = await api(`/api/parties/${p.code}/items/${it.id}`, { method: "DELETE" });
        closeSheet();
        setParty(r);
      }) }, "Remove"),
      h("div", { class: "grow" }),
      h("button", { class: "btn", onclick: closeSheet }, "Cancel"),
      h("button", { class: "btn primary", onclick: act(async () => {
        const r = await api(`/api/parties/${p.code}/items/${it.id}`, { method: "PUT", body: { label: labelIn.value, notes: notesIn.value } });
        closeSheet();
        setParty(r);
      }) }, "Save"),
    ),
  );
}

function drawTaste(p) {
  const mine = p.items.filter((it) => it.mine);
  const toRate = p.items.filter((it) => !it.mine);
  const ratedCount = toRate.filter((it) => it.myScore).length;
  return h("div", {},
    mine.map((it) => h("div", { class: "label-me" }, "Label your entry ", h("b", {}, `#${it.number}`), `: ${it.label}`)),
    h("h2", {}, ratedCount === toRate.length ? "All rated. Nice work. 🎉" : `Tap a number to rate it (${ratedCount} of ${toRate.length})`),
    h("div", { class: "tiles" }, p.items.map((it) =>
      h("button", {
        class: `tile${it.mine ? " mine" : ""}${it.myScore ? " rated" : ""}`,
        disabled: it.mine,
        "aria-label": it.mine ? `Number ${it.number}, yours` : `Rate number ${it.number}`,
        onclick: it.mine ? null : () => rateSheet(p, it),
      },
        h("span", { class: "num" }, `#${it.number}`),
        h("span", { class: "sub" }, it.mine ? "yours" : it.myScore ? `${it.myScore}/10` : "rate"),
      ))),
    h("h2", {}, `Progress · ${p.members.filter((m) => m.done).length} of ${p.members.length} done`),
    memberList(p, (m) => h("span", { class: m.done ? "tag ok" : "tag" }, m.done ? "done ✓" : `${m.rated}/${m.toRate}`)),
  );
}

function rateSheet(p, it) {
  let score = it.myScore || 0;
  const scoreBtns = [];
  const noteIn = h("textarea", { maxlength: 200, placeholder: "Tasting notes (optional)" }, it.myNote || "");
  const save = h("button", { class: "btn primary wide", disabled: !score }, "Save rating");
  for (let i = 1; i <= 10; i++) {
    const b = h("button", { class: `btn${i === score ? " on" : ""}`, "aria-pressed": String(i === score), onclick: () => {
      score = i;
      scoreBtns.forEach((x, j) => { x.classList.toggle("on", j + 1 === i); x.setAttribute("aria-pressed", String(j + 1 === i)); });
      save.disabled = false;
    } }, String(i));
    scoreBtns.push(b);
  }
  save.addEventListener("click", act(async () => {
    const r = await api(`/api/parties/${p.code}/ratings/${it.id}`, { method: "PUT", body: { score, note: noteIn.value } });
    closeSheet();
    setParty(r);
    drawParty();
    toast(`#${it.number}: ${score}/10`);
  }));
  showSheet(
    h("h2", {}, `Rate #${it.number}`),
    h("p", { class: "muted small" }, "1 is \"no thanks\", 10 is \"I need more of this\"."),
    h("div", { class: "scores" }, scoreBtns),
    h("label", { class: "lbl" }, "Notes"), noteIn,
    h("div", { style: "margin-top:12px" }, save),
  );
}

function drawReveal(p) {
  let rank = 0;
  let lastAvg = null;
  return h("div", {},
    h("h2", {}, "And the results are in…"),
    p.items.map((it, i) => {
      if (it.avg !== lastAvg) rank = i + 1; // ties share a place
      lastAvg = it.avg;
      return h("div", { class: `card reveal-card${rank === 1 && it.avg != null ? " first" : ""}${it.mine ? " mine" : ""}`, style: `animation-delay:${i * 120}ms` },
        h("div", { class: "reveal-item" },
          h("div", { class: "rank" }, it.avg != null && rank <= 3 ? MEDALS[rank - 1] : String(rank), h("small", {}, `#${it.number}`)),
          h("div", {},
            h("div", { class: "what" }, it.label),
            h("div", { class: "muted small" }, `brought by ${it.mine ? "you" : it.owner}`),
            it.notes ? h("div", { class: "small", style: "margin-top:4px" }, it.notes) : null,
          ),
          h("div", { class: "avg" }, fmtAvg(it.avg), h("small", {}, `${it.count} ${it.count === 1 ? "vote" : "votes"}`)),
        ),
        it.ratings.length
          ? h("details", { class: "scores-list" },
              h("summary", {}, "Everyone's scores"),
              it.ratings.map((r) => h("div", { class: "score-line" }, h("b", {}, r.score), h("span", {}, r.me ? "You" : r.name, r.note ? h("span", { class: "note" }, ` · ${r.note}`) : null))),
            )
          : null,
      );
    }),
  );
}

function drawHostTools(p) {
  const tools = [];
  if (p.phase === "bring") {
    tools.push(
      h("button", { class: "btn primary wide", disabled: p.itemCount < 2, onclick: act(async () => setParty(await api(`/api/parties/${p.code}/start`, { method: "POST" }))) }, "Start tasting"),
      h("p", { class: "muted small center" }, p.itemCount < 2 ? "Needs at least 2 entries." : "Closes entries and hands out numbers. Everyone sees the number for their own entry."),
    );
  } else if (p.phase === "taste") {
    const forceBtn = h("button", { class: "btn ghost small" }, "Reveal now anyway");
    forceBtn.addEventListener("click", act(async () => {
      if (forceBtn.dataset.sure !== "1") {
        forceBtn.dataset.sure = "1";
        forceBtn.textContent = "Tap again to reveal without everyone";
        return;
      }
      setParty(await api(`/api/parties/${p.code}/reveal`, { method: "POST", body: { force: true } }));
    }));
    tools.push(
      h("button", { class: "btn primary wide", disabled: !p.allDone, onclick: act(async () => setParty(await api(`/api/parties/${p.code}/reveal`, { method: "POST", body: {} }))) }, p.allDone ? "Reveal who brought what" : "Reveal unlocks when everyone's done"),
      h("div", { class: "row", style: "justify-content:center" },
        p.allDone ? null : forceBtn,
        h("button", { class: "btn ghost small", onclick: act(async () => setParty(await api(`/api/parties/${p.code}/reopen`, { method: "POST" }))) }, "Reopen entries"),
      ),
    );
  } else {
    tools.push(h("div", { class: "row", style: "justify-content:center" },
      h("button", { class: "btn ghost small", onclick: act(async () => setParty(await api(`/api/parties/${p.code}/unreveal`, { method: "POST" }))) }, "Back to tasting")));
  }

  const delBtn = h("button", { class: "btn ghost small danger" }, "Delete party");
  delBtn.addEventListener("click", act(async () => {
    if (delBtn.dataset.sure !== "1") {
      delBtn.dataset.sure = "1";
      delBtn.textContent = "Tap again to delete for everyone";
      return;
    }
    await api(`/api/parties/${p.code}`, { method: "DELETE" });
    location.hash = "#/";
  }));
  return h("div", { class: "card stack" }, h("h2", {}, "Host controls"), ...tools, h("div", { class: "row", style: "justify-content:center" }, delBtn));
}

function drawGuestTools(p) {
  if (p.phase === "reveal") return h("p", { class: "center" }, h("a", { href: "#/" }, "Back to your parties"));
  const wait = p.phase === "bring" ? `Waiting for ${p.hostName} to start the tasting.` : p.allDone ? `Everyone's done. Waiting for ${p.hostName} to reveal.` : null;
  const canLeave = p.phase === "bring" || !p.members.find((m) => m.id === me.id)?.brought;
  return h("div", { class: "stack center", style: "margin-top:16px" },
    wait ? h("p", { class: "muted" }, wait) : null,
    canLeave
      ? h("button", { class: "btn ghost small", onclick: act(async () => {
          await api(`/api/parties/${p.code}/leave`, { method: "POST" });
          location.hash = "#/";
        }) }, "Leave this party")
      : null,
  );
}

// ---------- start ----------

try {
  me = (await api("/api/profile")).profile;
} catch {
  me = null;
}
route();
