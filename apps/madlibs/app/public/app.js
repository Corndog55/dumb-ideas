import { STORIES, HINTS, WORD_BANK } from "./stories.js";
import { blanksFor, fill, cleanWord, LENGTHS, lengthOf, blankTitle } from "./madlib.js";

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const state = { theme: "all", length: "all", story: null, words: [], voice: null, audioUrl: null };
const themes = [...new Set(STORIES.map((s) => s.theme))];
const counts = new Map(STORIES.map((s) => [s.id, blanksFor(s).length]));

// ---------- navigation ----------

function show(step) {
  for (const s of document.querySelectorAll(".step")) s.hidden = s.id !== step;
  window.scrollTo({ top: 0 });
}
document.addEventListener("click", (e) => {
  const go = e.target.closest("[data-go]")?.dataset.go;
  if (go) show(go);
});
$("home").addEventListener("click", (e) => (e.preventDefault(), show("pick")));

// ---------- step 1: pick ----------

function chips(el, options, current, onPick) {
  el.innerHTML = options.map((o) => `<button type="button" class="chip" aria-pressed="${o.id === current}" data-id="${esc(o.id)}">${esc(o.label)}</button>`).join("");
  el.onclick = (e) => {
    const b = e.target.closest(".chip");
    if (b) onPick(b.dataset.id);
  };
}

function filtered() {
  return STORIES.filter((s) => (state.theme === "all" || s.theme === state.theme) && (state.length === "all" || lengthOf(counts.get(s.id)).id === state.length));
}

function renderPick() {
  chips($("themes"), [{ id: "all", label: "All" }, ...themes.map((t) => ({ id: t, label: t }))], state.theme, (id) => ((state.theme = id), renderPick()));
  const lengthOpts = LENGTHS.map((l, i) => {
    const min = i === 0 ? 1 : LENGTHS[i - 1].max + 1;
    const range = l.max === Infinity ? `${min}+` : i === 0 ? `up to ${l.max}` : `${min} to ${l.max}`;
    return { id: l.id, label: `${l.label} (${range})` };
  });
  chips($("lengths"), [{ id: "all", label: "Any" }, ...lengthOpts], state.length, (id) => ((state.length = id), renderPick()));

  const list = filtered().sort((a, b) => counts.get(a.id) - counts.get(b.id));
  $("count").textContent = list.length === 1 ? "1 story" : `${list.length} stories`;
  $("cards").innerHTML = list.length
    ? list
        .map(
          (s) => `<li><button type="button" class="card" data-id="${s.id}">
            <span class="card-theme">${esc(s.theme)}</span>
            <span class="card-title">${esc(blankTitle(s))}</span>
            <span class="card-count">${counts.get(s.id)} words &middot; ${lengthOf(counts.get(s.id)).label}</span>
          </button></li>`
        )
        .join("")
    : `<li class="empty">No stories match. Try another theme or length.</li>`;
}
$("cards").addEventListener("click", (e) => {
  const c = e.target.closest(".card");
  if (c) startStory(c.dataset.id);
});
$("random").addEventListener("click", () => {
  const list = filtered();
  startStory(pick(list.length ? list : STORIES).id);
});

// ---------- step 2: fill in ----------

function startStory(id, keepWords = false) {
  state.story = STORIES.find((s) => s.id === id);
  if (!keepWords) state.words = [];
  const blanks = blanksFor(state.story);
  $("fill-title").textContent = blankTitle(state.story);
  $("fill-meta").textContent = `${state.story.theme} · ${blanks.length} words. Don't peek at the story; just fill in the blanks.`;
  $("blanks").innerHTML = blanks
    .map((b, i) => {
      const hint = HINTS[b.type.toLowerCase()];
      return `<li>
        <label for="w${i}"><span class="type">${esc(b.type)}</span>${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</label>
        <input id="w${i}" name="w${i}" maxlength="40" required ${b.type === "number" ? 'inputmode="numeric"' : ""} value="${esc(state.words[i] || "")}">
      </li>`;
    })
    .join("");
  show("fillin");
  $("w0")?.focus();
}

$("autofill").addEventListener("click", () => {
  blanksFor(state.story).forEach((b, i) => {
    const input = $(`w${i}`);
    if (!input.value.trim()) input.value = pick(WORD_BANK[b.type.toLowerCase()] || WORD_BANK.noun);
  });
});

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  state.words = blanksFor(state.story).map((_, i) => cleanWord($(`w${i}`).value));
  renderStory();
  show("story");
});

// ---------- step 3: story and audio ----------

function renderStory() {
  const mark = (w) => `\u0001${w}\u0002`;
  const { title, text } = fill(state.story, state.words, mark);
  const html = (s) => esc(s).replace(/\u0001/g, '<mark>').replace(/\u0002/g, "</mark>");
  $("story-title").innerHTML = html(title);
  $("story-text").innerHTML = text
    .split(/\n\s*\n/)
    .map((p) => `<p>${html(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
  resetAudio();
}

function resetAudio() {
  if (state.audioUrl) URL.revokeObjectURL(state.audioUrl);
  state.audioUrl = null;
  $("player").hidden = true;
  $("audio").removeAttribute("src");
  $("status").textContent = "";
}

$("again").addEventListener("click", () => startStory(state.story.id));

let voices = [];
async function loadVoices() {
  let data = {};
  try {
    data = await (await fetch("/api/voices")).json();
  } catch {}
  const normal = data.voices || [];
  const chars = data.characters || [];
  voices = [...chars, ...normal];
  if (!voices.length) {
    $("voices").innerHTML = `<p class="status">Audio is not available right now.</p>`;
    $("make-audio").disabled = true;
    return;
  }
  state.voice = (normal[0] || chars[0]).id;
  const card = (v, meta) => `<div class="voice">
        <label><input type="radio" name="voice" value="${esc(v.id)}" ${v.id === state.voice ? "checked" : ""}>
          <span class="voice-name">${esc(v.label)}</span><span class="voice-meta">${esc(meta)}</span></label>
        <button type="button" class="link sample" data-voice="${esc(v.id)}" aria-label="Hear a sample of ${esc(v.label)}">Sample</button>
      </div>`;
  $("voices").innerHTML =
    (normal.length ? `<h3 class="voice-group">Narrators</h3>` + normal.map((v) => card(v, `${v.accent} ${v.voice}`)).join("") : "") +
    (chars.length ? `<h3 class="voice-group">Characters</h3>` + chars.map((v) => card(v, v.blurb)).join("") : "");
}
// Changing voice or speed after making audio clears the old clip so it can't be mistaken for the new choice.
function choiceChanged() {
  if (!state.audioUrl) return;
  resetAudio();
  $("status").textContent = "Settings changed. Press Make audio to hear the new version.";
}
$("voices").addEventListener("change", (e) => {
  if (e.target.name !== "voice") return;
  state.voice = e.target.value;
  choiceChanged();
});
$("speed").addEventListener("change", choiceChanged);

const sampler = new Audio();
$("voices").addEventListener("click", (e) => {
  const b = e.target.closest(".sample");
  if (!b) return;
  sampler.src = `/api/preview?voice=${encodeURIComponent(b.dataset.voice)}`;
  sampler.play().catch(() => ($("status").textContent = "Could not play the sample."));
});

$("make-audio").addEventListener("click", async () => {
  const btn = $("make-audio");
  resetAudio();
  btn.disabled = true;
  const voice = voices.find((v) => v.id === state.voice);
  $("status").textContent = `${voice?.label || "The narrator"} is reading your story. This can take a few seconds...`;
  try {
    const res = await fetch("/api/speak", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: state.story.id, words: state.words, voice: state.voice, speed: $("speed").value }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Audio failed.");
    state.audioUrl = URL.createObjectURL(await res.blob());
    $("audio").src = state.audioUrl;
    const slug = state.story.id + "-" + (voice?.label || "audio").toLowerCase();
    $("download").href = state.audioUrl;
    $("download").download = `madlib-${slug}.wav`;
    $("player").hidden = false;
    $("status").textContent = "";
    $("audio").play().catch(() => {});
  } catch (err) {
    $("status").textContent = err.message;
  } finally {
    btn.disabled = false;
  }
});

renderPick();
loadVoices();
