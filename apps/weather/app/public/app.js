import { summarize, sky, hourLabel, dayKey, compass, rainWord, windLevel, TZ } from "./summary.js";

const PLACES = [
  ["downtown", "Downtown San Diego", 32.7157, -117.1611],
  ["pointloma", "Point Loma", 32.7339, -117.2306],
  ["ob", "Ocean Beach", 32.7484, -117.2505],
  ["pb", "Pacific Beach", 32.7979, -117.2405],
  ["lajolla", "La Jolla", 32.8328, -117.2713],
  ["clairemont", "Clairemont", 32.825, -117.205],
  ["missionvalley", "Mission Valley", 32.7678, -117.1557],
  ["northpark", "North Park", 32.748, -117.13],
  ["lamesa", "La Mesa", 32.7678, -117.0231],
  ["elcajon", "El Cajon", 32.7948, -116.9625],
  ["chulavista", "Chula Vista", 32.6401, -117.0842],
  ["poway", "Poway", 32.9628, -117.0359],
  ["escondido", "Escondido", 33.1192, -117.0864],
  ["ramona", "Ramona", 33.0417, -116.8681],
  ["carlsbad", "Carlsbad", 33.1581, -117.3506],
  ["oceanside", "Oceanside", 33.1959, -117.3795],
  ["valencia", "Valencia (Santa Clarita)", 34.4434, -118.6098],
].map(([id, name, lat, lon]) => ({ id, name, lat, lon }));

const HOUR = 3600 * 1000;
const $ = (s) => document.querySelector(s);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

let place = pickInitialPlace();
let data = null;
let showAllHours = false;

function pickInitialPlace() {
  const q = new URLSearchParams(location.search).get("place");
  const saved = store.get("wx.place");
  return PLACES.find((p) => p.id === q) || (saved && saved.lat ? saved : null) || PLACES[0];
}

// ---------- place picker ----------
const select = $("#place");
for (const p of PLACES) select.append(new Option(p.name, p.id));
select.append(new Option("📍 My location", "here"));
function syncSelect() {
  select.value = PLACES.some((p) => p.id === place.id) ? place.id : "here";
  if (place.id === "here") select.options[select.options.length - 1].text = "📍 My location";
}
syncSelect();
select.addEventListener("change", () => {
  if (select.value === "here") return useMyLocation();
  place = PLACES.find((p) => p.id === select.value);
  store.set("wx.place", place);
  load();
});

function useMyLocation() {
  if (!navigator.geolocation) return note("This browser can't share its location.");
  note("Finding you…");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      place = { id: "here", name: "My location", lat: +pos.coords.latitude.toFixed(3), lon: +pos.coords.longitude.toFixed(3) };
      store.set("wx.place", place);
      load();
    },
    () => { note("Couldn't get your location. Pick a neighborhood instead."); syncSelect(); },
    { timeout: 15000, maximumAge: 10 * 60 * 1000 },
  );
}

function note(msg) { $("#status").textContent = msg; }

// ---------- loading ----------
async function load() {
  syncSelect();
  $("#refresh").disabled = true;
  try {
    const r = await fetch(`/api/weather?lat=${place.lat}&lon=${place.lon}`);
    const body = await r.json();
    if (!r.ok) throw new Error(body.error || "Something went wrong.");
    data = body;
    store.set("wx.last", { place, data });
    render();
  } catch (e) {
    const last = store.get("wx.last");
    if (!data && last && last.place?.id === place.id) { data = last.data; render(); }
    note(`${e.message} ${data ? "Showing the last forecast I have." : ""}`.trim());
  } finally {
    $("#refresh").disabled = false;
  }
}
$("#refresh").addEventListener("click", load);
// Refresh every 10 minutes while the page is open, and when coming back to it.
setInterval(() => { if (!document.hidden) load(); }, 10 * 60 * 1000);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && data && Date.now() - data.fetched > 10 * 60 * 1000) load();
});

// ---------- rendering ----------
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
const dayFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long", month: "short", day: "numeric" });
const shortDayFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short" });
const amt = (x) => (x >= 0.005 ? `${x.toFixed(2).replace(/^0/, "")}″` : "");

function render() {
  const now = Date.now();
  const s = summarize(data, now);
  document.body.dataset.tone = s.tone;
  const age = Math.round((now - data.fetched) / 60000);
  note(`Updated ${timeFmt.format(data.fetched)}${age > 30 ? ` (${age} min ago)` : ""}${data.stale ? ". The forecast service is slow; this may be a bit old." : ""}`);
  renderAlerts(data.alerts);
  renderSummary(s);
  renderCharts(now);
  renderHours(now);
  renderDays();
}

function renderAlerts(alerts) {
  const box = $("#alerts");
  box.replaceChildren();
  if (alerts === null) {
    box.append(el("p", "alert-none", "Couldn't reach the National Weather Service for alerts just now."));
    return;
  }
  if (!alerts.length) {
    const p = el("p", "alert-none");
    p.append(el("span", "dot"), "No weather alerts from the National Weather Service here.");
    box.append(p);
    return;
  }
  for (const a of alerts) {
    const serious = a.severity === "Severe" || a.severity === "Extreme";
    const d = el("details", `alert ${serious ? "serious" : "minor"}`);
    const sum = el("summary");
    sum.append(el("strong", null, a.event));
    if (a.ends) sum.append(el("span", "until", ` until ${dayFmt.format(new Date(a.ends)).split(",")[0]} ${timeFmt.format(new Date(a.ends))}`));
    d.append(sum);
    if (a.headline) d.append(el("p", "headline", a.headline));
    if (a.instruction) d.append(el("p", "instruction", a.instruction));
    if (a.description) d.append(el("p", "desc", a.description));
    d.append(el("p", "source", "From the National Weather Service."));
    box.append(d);
  }
}

function renderSummary(s) {
  const c = data.current;
  const [icon, word] = sky(c.code, c.day);
  $("#now-icon").textContent = icon;
  $("#now-temp").textContent = `${Math.round(c.temp)}°`;
  $("#now-sky").textContent = `${word}. Wind ${Math.round(c.wind)} mph from the ${compass(c.dir)}, gusts ${Math.round(c.gust)}.`;
  $("#headline").textContent = s.headline;
  const list = (id, lines) => $(id).replaceChildren(...lines.map((t) => el("li", null, t)));
  list("#rain-lines", s.rain);
  list("#wind-lines", s.wind);
  $("#wind-level").textContent = s.level.word;
  $("#wind-level").dataset.level = String(["Light winds", "Breezy", "Windy", "Strong gusts", "Damaging gusts"].indexOf(s.level.word));
}

// ---------- charts (next 48 hours, shared crosshair) ----------
function renderCharts(now) {
  const start = Math.floor(now / HOUR) * HOUR;
  const hrs = data.hourly.filter((h) => h.t >= start && h.t < start + 48 * HOUR);
  const wrap = $("#charts");
  const W = Math.max(280, wrap.clientWidth);
  const padL = 34, padR = 8, n = hrs.length;
  const x = (i) => padL + ((W - padL - padR) * i) / n;
  const bw = (W - padL - padR) / n;
  const NS = "http://www.w3.org/2000/svg";
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  function frame(svg, H, top, bottom, yTicks, yFmt, yMax) {
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    svg.replaceChildren();
    const y = (v) => H - bottom - ((H - bottom - top) * v) / yMax;
    for (const v of yTicks) {
      svg.append(svgEl("line", { x1: padL, x2: W - padR, y1: y(v), y2: y(v), class: "grid" }));
      const t = svgEl("text", { x: padL - 6, y: y(v) + 4, class: "axis", "text-anchor": "end" });
      t.textContent = yFmt(v);
      svg.append(t);
    }
    // Midnight separators and day names; hour labels every 6 hours.
    hrs.forEach((h, i) => {
      const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", hourCycle: "h23" }).format(h.t)) % 24;
      if (hour === 0 && i > 0) {
        svg.append(svgEl("line", { x1: x(i), x2: x(i), y1: top - 4, y2: H - bottom, class: "midnight" }));
        const t = svgEl("text", { x: x(i) + 4, y: top + 6, class: "axis day" });
        t.textContent = shortDayFmt.format(h.t);
        svg.append(t);
      }
      if (hour % 6 === 0 && i > 1 && i < n - 2) {
        const t = svgEl("text", { x: x(i), y: H - bottom + 14, class: "axis", "text-anchor": "middle" });
        t.textContent = hour === 0 ? "12 AM" : hourLabel(h.t).replace(" ", " ");
        svg.append(t);
      }
    });
    return y;
  }

  // Rain: bars for amount, plus a strip underneath for chance.
  const rainSvg = $("#rain-chart");
  const rainMax = Math.max(0.1, ...hrs.map((h) => h.rain)) * 1.1;
  const rStep = rainMax > 0.6 ? 0.25 : rainMax > 0.25 ? 0.1 : 0.05;
  const rTicks = []; for (let v = 0; v <= rainMax; v += rStep) rTicks.push(+v.toFixed(2));
  const RH = 150, rBottom = 40;
  const ry = frame(rainSvg, RH, 14, rBottom, rTicks, (v) => (v ? `${v}″` : "0"), rainMax);
  hrs.forEach((h, i) => {
    if (h.rain > 0) {
      const top = ry(h.rain), hgt = Math.max(2, ry(0) - top);
      rainSvg.append(svgEl("rect", { x: x(i) + 1, y: ry(0) - hgt, width: Math.max(1, bw - 2), height: hgt, rx: Math.min(2, bw / 3), class: "rain-bar" }));
    }
    rainSvg.append(svgEl("rect", { x: x(i), y: RH - 18, width: bw + 0.5, height: 10, class: "chance", "fill-opacity": (h.chance / 100).toFixed(2) }));
  });
  const ct = svgEl("text", { x: padL - 6, y: RH - 9, class: "axis", "text-anchor": "end" });
  ct.textContent = "%";
  rainSvg.append(ct);

  // Wind: sustained (solid) and gusts (dashed), same mph axis.
  const windSvg = $("#wind-chart");
  const windMax = Math.max(25, ...hrs.map((h) => h.gust)) * 1.1;
  const wStep = windMax > 60 ? 20 : 10;
  const wTicks = []; for (let v = 0; v <= windMax; v += wStep) wTicks.push(v);
  const WH = 140;
  const wy = frame(windSvg, WH, 14, 22, wTicks, String, windMax);
  const cx = (i) => x(i) + bw / 2;
  const path = (key) => hrs.map((h, i) => `${i ? "L" : "M"}${cx(i).toFixed(1)},${wy(h[key]).toFixed(1)}`).join("");
  windSvg.append(svgEl("path", { d: path("gust"), class: "gust-line" }));
  windSvg.append(svgEl("path", { d: path("wind"), class: "wind-line" }));
  // Direct labels at the right end.
  const last = hrs[n - 1];
  const gl = svgEl("text", { x: W - padR - 2, y: wy(last.gust) - 6, class: "axis label", "text-anchor": "end" });
  gl.textContent = "gusts";
  const sl = svgEl("text", { x: W - padR - 2, y: Math.min(wy(last.wind) + 14, WH - 26), class: "axis label", "text-anchor": "end" });
  sl.textContent = "wind";
  windSvg.append(gl, sl);

  // Shared crosshair and tooltip.
  const tip = $("#tip");
  const cross = [rainSvg, windSvg].map((svg) => {
    const l = svgEl("line", { y1: 8, y2: svg.viewBox.baseVal.height - 18, class: "cross", visibility: "hidden" });
    svg.append(l);
    return l;
  });
  function show(evt) {
    const r = evt.currentTarget.getBoundingClientRect();
    const i = Math.max(0, Math.min(n - 1, Math.floor(((evt.clientX - r.left) * (W / r.width) - padL) / bw)));
    const h = hrs[i];
    for (const l of cross) { l.setAttribute("x1", cx(i)); l.setAttribute("x2", cx(i)); l.setAttribute("visibility", "visible"); }
    tip.replaceChildren(
      el("strong", null, `${shortDayFmt.format(h.t)} ${hourLabel(h.t)}`),
      el("span", null, `Rain ${h.chance}%${h.rain >= 0.005 ? `, ${h.rain.toFixed(2)} in (${rainWord(h.rain)})` : ""}`),
      el("span", null, `Wind ${Math.round(h.wind)} mph ${compass(h.dir)}, gusts ${Math.round(h.gust)}`),
    );
    tip.hidden = false;
    const wr = wrap.getBoundingClientRect();
    const px = (cx(i) / W) * r.width + r.left - wr.left;
    tip.style.left = `${Math.max(4, Math.min(wr.width - tip.offsetWidth - 4, px - tip.offsetWidth / 2))}px`;
    tip.style.top = `${r.top - wr.top - tip.offsetHeight - 6}px`;
  }
  function hide() { tip.hidden = true; for (const l of cross) l.setAttribute("visibility", "hidden"); }
  for (const svg of [rainSvg, windSvg]) {
    svg.onpointermove = show;
    svg.onpointerdown = show;
    svg.onpointerleave = hide;
  }
}

// ---------- hour-by-hour list ----------
function renderHours(now) {
  const start = Math.floor(now / HOUR) * HOUR;
  const hrs = data.hourly.filter((h) => h.t >= start && (showAllHours || h.t < start + 48 * HOUR));
  const box = $("#hours");
  box.replaceChildren();
  let day = null, tbody = null;
  for (const h of hrs) {
    if (dayKey(h.t) !== day) {
      day = dayKey(h.t);
      box.append(el("h3", "day-head", dayKey(h.t) === dayKey(now) ? "Today" : dayFmt.format(h.t)));
      const table = el("table", "hours");
      tbody = el("tbody");
      table.append(tbody);
      box.append(table);
    }
    const tr = el("tr", h.rain >= 0.01 || h.chance >= 60 ? "wet" : "");
    const [icon, word] = sky(h.code, h.day);
    tr.append(el("td", "time", h.t === start ? "Now" : hourLabel(h.t)));
    const sk = el("td", "sky", icon);
    sk.title = word;
    sk.setAttribute("aria-label", word);
    tr.append(sk);
    tr.append(el("td", "temp", `${Math.round(h.temp)}°`));
    const rainTd = el("td", "rain");
    const bar = el("span", "chance-bar");
    bar.style.setProperty("--p", `${h.chance}%`);
    rainTd.append(bar, el("span", "pct", `${h.chance}%`), el("span", "amt", amt(h.rain)));
    tr.append(rainTd);
    const windTd = el("td", "wind");
    const arrow = el("span", "arrow", "↓");
    arrow.style.transform = `rotate(${h.dir}deg)`;
    arrow.title = `From the ${compass(h.dir)}`;
    const lvl = ["Light winds", "Breezy", "Windy", "Strong gusts", "Damaging gusts"].indexOf(windLevel(h.gust).word);
    const g = el("span", "gust", `g${Math.round(h.gust)}`);
    g.dataset.level = String(lvl);
    windTd.append(arrow, el("span", "spd", `${Math.round(h.wind)}`), g);
    tr.append(windTd);
    tbody.append(tr);
  }
  $("#more-hours").textContent = showAllHours ? "Show the next 48 hours only" : "Show all 7 days, hour by hour";
}
$("#more-hours").addEventListener("click", () => { showAllHours = !showAllHours; renderHours(Date.now()); });

// ---------- 7 days ----------
function renderDays() {
  const box = $("#days");
  box.replaceChildren();
  const today = dayKey(Date.now());
  for (const d of data.daily) {
    if (d.t + 24 * HOUR <= Date.now()) continue; // skip yesterday
    const [icon, word] = sky(d.code);
    const tr = el("tr");
    tr.append(el("td", "dname", dayKey(d.t) === today ? "Today" : shortDayFmt.format(d.t)));
    const sk = el("td", "sky", icon);
    sk.title = word;
    tr.append(sk);
    tr.append(el("td", "temp", `${Math.round(d.hi)}° / ${Math.round(d.lo)}°`));
    tr.append(el("td", "rain", d.chance ? `${d.chance}%${d.rain >= 0.01 ? ` · ${d.rain.toFixed(2).replace(/^0/, "")}″` : ""}` : "dry"));
    const w = el("td", "wind", `gusts ${Math.round(d.gust)}`);
    tr.append(w);
    box.append(tr);
  }
}

window.addEventListener("resize", () => { if (data) renderCharts(Date.now()); });

// Show the last forecast instantly while the fresh one loads.
const last = store.get("wx.last");
if (last && last.place?.id === place.id && last.place.lat === place.lat) { data = last.data; render(); }
load();
