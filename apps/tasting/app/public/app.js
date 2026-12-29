import { resultsCard, myScoresCard, shareImage, saveImage } from "./share.js";
import { makeAvatar, takeAvatar } from "./avatar-link.js";
// Blind Tasting front end. Hash routes: #/ (home) and #/p/CODE (a party).
const main = document.getElementById("main");
const meBtn = document.getElementById("me");
const toastEl = document.getElementById("toast");

let me = null; // { id, name, avatar }
let avatarChoices = { emojis: [], colors: [] }; // from the server, for the avatar maker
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

// An avatar image; url comes from the server (it changes whenever the avatar does).
function av(url, size = 28) {
  return h("img", { class: "avatar", src: url, alt: "", width: size, height: size, loading: "lazy" });
}

function drawMeBtn() {
  meBtn.replaceChildren(av(me.avatar, 26), h("span", {}, me.name));
}

const PHASES = [["bring", "Bring"], ["taste", "Taste"], ["reveal", "Reveal"]];
const MEDALS = ["🥇", "🥈", "🥉"];
const LIMITS = [null, 1, 2, 3, 4, 5];
const limitText = (n) => (n ? `${n} ${n === 1 ? "entry" : "entries"} each` : "No limit");
function limitSelect(value) {
  return h("select", {}, LIMITS.map((n) => h("option", { value: n ?? "", selected: (value ?? null) === n }, limitText(n))));
}
const fmtAvg = (n) => (n == null ? "–" : n.toFixed(1));

// ---------- routing ----------

function route() {
  clearInterval(pollTimer);
  pollTimer = null;
  party = null;
  partyJson = "";
  closeSheet();
  stopTv();
  const tv = location.hash.match(/^#\/tv\/([A-Za-z]{4})$/);
  document.body.classList.toggle("tv", Boolean(tv));
  if (tv) return openTv(tv[1].toUpperCase()); // the TV screen needs no profile
  meBtn.hidden = !me;
  if (me) drawMeBtn();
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
      openProfileSheet(true);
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
  const limitIn = limitSelect(null);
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
      h("label", { class: "lbl" }, "How many can each person bring?"), limitIn,
      h("button", { class: "btn primary wide", style: "margin-top:12px", onclick: act(async () => {
        hostErr.textContent = "";
        try {
          const p = await api("/api/parties", { method: "POST", body: { name: nameIn.value, theme: themeIn.value, maxPerPerson: limitIn.value || null } });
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
    h("div", { class: "muted small" }, [p.theme, `hosted by ${p.isHost ? "you" : p.hostName}`].filter(Boolean).join(" · "), " · ", h("span", { class: "codechip" }, p.code),
      " ", h("a", { class: "tvchip", href: `#/tv/${p.code}`, target: "_blank", rel: "noopener" }, "📺 TV screen")),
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
      av(m.avatar),
      h("div", { class: "grow" }, m.name, m.id === me.id ? h("span", { class: "muted" }, " (you)") : null, m.host ? h("span", { class: "muted" }, " · host") : null),
      show(m),
    )));
}

function drawBring(p) {
  const mine = p.items;
  const atLimit = p.maxPerPerson != null && mine.length >= p.maxPerPerson;
  const labelIn = h("input", { type: "text", maxlength: 60, placeholder: p.theme ? `Which ${p.theme.toLowerCase()}?` : "What is it?" });
  const notesIn = h("textarea", { maxlength: 200, placeholder: "Notes for the reveal (optional): where it's from, price, story" });
  const add = act(async () => {
    setParty(await api(`/api/parties/${p.code}/items`, { method: "POST", body: { label: labelIn.value, notes: notesIn.value } }));
    drawParty();
    toast("Entry added");
  });
  labelIn.addEventListener("keydown", (e) => e.key === "Enter" && add());

  // Rating only opens once the host starts the tasting; say so up top so nobody hunts for it.
  const startNow = act(async () => setParty(await api(`/api/parties/${p.code}/start`, { method: "POST" })));
  const next = h("div", { class: "label-me next-step" },
    h("b", {}, "Step 1: add what you brought."),
    p.isHost
      ? [
          ` Rating opens for everyone when you start the tasting${p.itemCount < 2 ? " (needs at least 2 entries)" : ""}.`,
          h("button", { class: "btn primary wide", style: "margin-top:10px", disabled: p.itemCount < 2, onclick: startNow }, `Start tasting (${p.itemCount} ${p.itemCount === 1 ? "entry" : "entries"})`),
        ]
      : ` Rating opens when ${p.hostName} starts the tasting. This page switches to the rating screen by itself.`,
  );
  return h("div", {},
    next,
    h("div", { class: "card" },
      h("h2", {}, "What did you bring?"),
      h("p", { class: "muted small" }, "Only you can see this until the reveal. When tasting starts you'll get a number to put on it."),
      mine.map((it) =>
        h("div", { class: "list-item" },
          h("div", { class: "grow" }, h("div", {}, it.number ? `#${it.number} · ` : "", it.label), it.notes ? h("div", { class: "sub" }, it.notes) : null),
          h("button", { class: "btn small", onclick: () => editItemSheet(p, it) }, "Edit"),
        )),
      atLimit
        ? h("p", { class: "muted small" }, `The host set a limit of ${limitText(p.maxPerPerson).replace(" each", "")} per person. Edit or remove one to swap it.`)
        : [
            h("label", { class: "lbl" }, mine.length ? "Add another" : "Your entry"), labelIn,
            h("div", { style: "margin-top:8px" }, notesIn),
            h("button", { class: "btn primary wide", style: "margin-top:8px", onclick: add }, "Add entry"),
            p.maxPerPerson ? h("p", { class: "muted small center" }, `Up to ${limitText(p.maxPerPerson)}.`) : null,
          ],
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
  const rated = p.items.some((it) => it.ratings.some((r) => r.me));
  return h("div", {},
    h("h2", {}, "And the results are in…"),
    h("div", { class: "row share-row" },
      p.isHost ? h("button", { class: "btn primary grow", onclick: act(() => shareSheet(p, "results")) }, "📣 Share the results") : null,
      rated ? h("button", { class: `btn grow${p.isHost ? "" : " primary"}`, onclick: act(() => shareSheet(p, "mine")) }, "📣 Share my scores") : null,
    ),
    p.items.map((it, i) => {
      if (it.avg !== lastAvg) rank = i + 1; // ties share a place
      lastAvg = it.avg;
      return h("div", { class: `card reveal-card${rank === 1 && it.avg != null ? " first" : ""}${it.mine ? " mine" : ""}`, style: `animation-delay:${i * 120}ms` },
        h("div", { class: "reveal-item" },
          h("div", { class: "rank" }, it.avg != null && rank <= 3 ? MEDALS[rank - 1] : String(rank), h("small", {}, `#${it.number}`)),
          h("div", {},
            h("div", { class: "what" }, it.label),
            h("div", { class: "muted small by" }, av(it.ownerAvatar, 20), `brought by ${it.mine ? "you" : it.owner}`),
            it.notes ? h("div", { class: "small", style: "margin-top:4px" }, it.notes) : null,
          ),
          h("div", { class: "avg" }, fmtAvg(it.avg), h("small", {}, `${it.count} ${it.count === 1 ? "vote" : "votes"}`)),
        ),
        it.ratings.length
          ? h("details", { class: "scores-list" },
              h("summary", {}, "Everyone's scores"),
              it.ratings.map((r) => h("div", { class: "score-line" }, h("b", {}, r.score), av(r.avatar, 22), h("span", {}, r.me ? "You" : r.name, r.note ? h("span", { class: "note" }, ` · ${r.note}`) : null))),
            )
          : null,
      );
    }),
  );
}

// Builds the picture first, then shows it with Share and Save buttons. The share sheet has to
// open straight from a tap, so the picture must already exist when Share is pressed.
async function shareSheet(p, kind) {
  const blob = kind === "results" ? await resultsCard(p) : await myScoresCard(p, me);
  const slug = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tasting";
  const filename = `${slug}-${kind === "results" ? "results" : "my-scores"}.png`;
  const link = `${location.origin}/`;
  const text = kind === "results"
    ? `The results are in from ${p.name}! 🍷 Blind tasting by ${location.host}`
    : `My scores from ${p.name} 🍷 Blind tasting by ${location.host}`;
  const url = URL.createObjectURL(blob);
  showSheet(
    h("h2", {}, kind === "results" ? "Share the results" : "Share my scores"),
    h("img", { class: "share-preview", src: url, alt: "Preview of the picture to share" }),
    h("div", { class: "row", style: "margin-top:12px" },
      h("button", { class: "btn grow", onclick: () => { saveImage(blob, filename); toast("Picture saved"); } }, "Save picture"),
      h("button", { class: "btn primary grow", onclick: act(async () => {
        const r = await shareImage(blob, filename, `${text} ${link}`);
        if (r === "saved") toast("Saved. Post it from your photos.");
        if (r === "shared") closeSheet();
      }) }, "Share…"),
    ),
    h("button", { class: "btn ghost wide", style: "margin-top:6px", onclick: () => { URL.revokeObjectURL(url); closeSheet(); } }, "Close"),
  );
}

function drawHostTools(p) {
  const tools = [];
  if (p.phase === "bring") {
    const limitIn = limitSelect(p.maxPerPerson);
    limitIn.addEventListener("change", act(async () => {
      setParty(await api(`/api/parties/${p.code}`, { method: "PUT", body: { maxPerPerson: limitIn.value || null } }));
      drawParty();
      toast(`Entries per person: ${limitText(party.maxPerPerson).replace(" each", "")}`);
    }));
    tools.push(
      h("label", { class: "lbl" }, "Entries per person"), limitIn,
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
  return h("div", { class: "card stack" }, h("h2", {}, "Host controls"), tvLink(p), ...tools, h("div", { class: "row", style: "justify-content:center" }, delBtn));
}

function drawGuestTools(p) {
  if (p.phase === "reveal") return h("div", { class: "stack center", style: "margin-top:16px" }, tvLink(p), h("a", { href: "#/" }, "Back to your parties"));
  const wait = p.phase === "bring" ? `Waiting for ${p.hostName} to start the tasting.` : p.allDone ? `Everyone's done. Waiting for ${p.hostName} to reveal.` : null;
  const canLeave = p.phase === "bring" || !p.members.find((m) => m.id === me.id)?.brought;
  return h("div", { class: "stack center", style: "margin-top:16px" },
    wait ? h("p", { class: "muted" }, wait) : null,
    tvLink(p),
    canLeave
      ? h("button", { class: "btn ghost small", onclick: act(async () => {
          await api(`/api/parties/${p.code}/leave`, { method: "POST" });
          location.hash = "#/";
        }) }, "Leave this party")
      : null,
  );
}

function tvLink(p) {
  return h("a", { class: "btn wide tvlink", href: `#/tv/${p.code}`, target: "_blank", rel: "noopener" }, "📺 Open the TV screen");
}

// ---------- TV screen ----------
// Public, read-only party screen meant to be cast to a TV. Polls every 3 seconds.

let tvTimer = null;
let tvJson = "";
let tvRevealTimer = null;
let tvShown = 0; // how many results are showing during the reveal countdown
let wakeLock = null;

function stopTv() {
  clearInterval(tvTimer);
  clearTimeout(tvRevealTimer);
  tvTimer = tvRevealTimer = null;
  tvJson = "";
  tvShown = 0;
  wakeLock?.release().catch(() => {});
  wakeLock = null;
}

async function keepAwake() {
  try {
    if (!wakeLock && navigator.wakeLock && !document.hidden) {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => (wakeLock = null));
    }
  } catch { /* not allowed; the TV may dim */ }
}

async function openTv(code) {
  main.replaceChildren(h("p", { class: "tv-wait" }, "Loading…"));
  const tick = async () => {
    try {
      const s = await api(`/api/screen/${code}`);
      const j = JSON.stringify(s);
      if (j !== tvJson) {
        const prev = tvJson ? JSON.parse(tvJson) : null;
        tvJson = j;
        drawTv(s, prev);
      }
    } catch (e) {
      if (!tvJson) main.replaceChildren(h("p", { class: "tv-wait" }, e.message));
    }
    keepAwake();
  };
  await tick();
  tvTimer = setInterval(tick, 3000);
}

function tvJoin(s) {
  return h("div", { class: "tv-join" },
    h("img", { src: `/api/qr?code=${s.code}`, alt: "" }),
    h("div", {}, h("div", { class: "tv-dim" }, `Join at ${location.host}`), h("div", { class: "tv-code" }, s.code)),
  );
}

function drawTv(s, prev) {
  const head = h("header", { class: "tv-head" },
    h("div", {},
      h("div", { class: "tv-title" }, s.name),
      h("div", { class: "tv-dim" }, [s.theme, `hosted by ${s.hostName}`].filter(Boolean).join(" · ")),
    ),
    s.phase !== "reveal" ? tvJoin(s) : null,
  );
  let body;
  if (s.phase === "bring") {
    body = h("section", {},
      h("div", { class: "tv-big" }, `${s.itemCount} ${s.itemCount === 1 ? "entry" : "entries"} so far`),
      h("div", { class: "tv-dim tv-sub" }, "Register what you brought on your phone. Tasting starts soon.", s.maxPerPerson ? ` Up to ${limitText(s.maxPerPerson)}.` : ""),
      h("div", { class: "tv-guests" }, s.guests.map((g) => h("span", { class: g.brought ? "on" : "" }, av(g.avatar, 40), g.brought ? `✓ ${g.name}` : g.name))),
    );
  } else if (s.phase === "taste") {
    const banner = s.allDone
      ? h("div", { class: "tv-banner" }, h("div", {}, "🎉 All scores are in!"), h("div", { class: "tv-banner-sub" }, `${s.hostName}, reveal when you're ready.`))
      : h("div", { class: "tv-progress" },
          h("div", { class: "tv-dim" }, `${s.doneCount} of ${s.people} people done`),
          h("div", { class: "bar" }, h("span", { style: `width:${s.people ? (100 * s.doneCount) / s.people : 0}%` })),
        );
    body = h("section", {},
      banner,
      h("div", { class: "tv-tiles" }, s.items.map((it) =>
        h("div", { class: `tv-tile${it.left === 0 ? " done" : ""}` },
          h("div", { class: "n" }, `#${it.number}`),
          h("div", { class: "left" }, it.left === 0 ? "✓ all in" : `${it.left} left to rate`),
        ))),
    );
  } else {
    // Count up from last place to first, one every few seconds. A screen that was already
    // showing the reveal (or opened late) just shows everything.
    const fresh = prev && prev.phase !== "reveal";
    if (!fresh && !tvRevealTimer) tvShown = s.items.length;
    body = h("section", { id: "tv-results" });
    main.replaceChildren(head, body);
    drawTvResults(s);
    if (fresh) {
      clearTimeout(tvRevealTimer);
      tvShown = 0;
      const step = () => {
        tvShown++;
        drawTvResults(s);
        if (tvShown < s.items.length) tvRevealTimer = setTimeout(step, tvShown === s.items.length - 1 ? 5000 : 3500);
        else tvRevealTimer = null;
      };
      tvRevealTimer = setTimeout(step, 2500);
    }
    return;
  }
  main.replaceChildren(head, body);
}

function drawTvResults(s) {
  const box = document.getElementById("tv-results");
  if (!box) return;
  const n = s.items.length;
  const showing = s.items.slice(n - tvShown); // the bottom tvShown places
  let rank = 0;
  let lastAvg;
  const ranks = s.items.map((it, i) => (it.avg !== lastAvg ? ((lastAvg = it.avg), (rank = i + 1)) : rank));
  box.replaceChildren(
    h("div", { class: "tv-big" }, tvShown >= n ? "The results" : tvShown === n - 1 ? "And the winner is…" : "Counting up from last place…"),
    h("div", { class: `tv-results${n > 4 ? " many" : ""}` }, showing.map((it) => {
      const r = ranks[s.items.indexOf(it)];
      return h("div", { class: `tv-result${r === 1 && it.avg != null ? " first" : ""}` },
        h("div", { class: "rank" }, it.avg != null && r <= 3 ? MEDALS[r - 1] : String(r)),
        h("div", { class: "num" }, `#${it.number}`),
        h("div", { class: "what" }, h("div", {}, it.label), h("div", { class: "tv-dim by" }, av(it.ownerAvatar, 48), `brought by ${it.owner}`)),
        h("div", { class: "avg" }, fmtAvg(it.avg), h("small", {}, it.ratings.map((x) => x.score).join(" · "))),
      );
    })),
    tvShown < n ? h("button", { class: "btn ghost small", onclick: () => { clearTimeout(tvRevealTimer); tvRevealTimer = null; tvShown = n; drawTvResults(s); } }, "Show all") : null,
  );
}

// ---------- start ----------

try {
  const r = await api("/api/profile");
  me = r.profile;
  avatarChoices = { emojis: r.emojis || [], colors: r.colors || [] };
} catch {
  me = null;
}
await bringAvatar();
route();
