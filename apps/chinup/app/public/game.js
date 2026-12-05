// Chin Up: screens, rounds and scoring. Decks live in decks.js, tilt detection in
// tilt.js and sound effects in audio.js.
import { DECKS, CATEGORIES } from "./decks.js";
import { requestMotionPermission, createTiltDetector } from "./tilt.js";
import { ensureAudio, sound, setSoundEnabled, loadClip, playClip, stopClip } from "./audio.js";

/* ---------------- SETTINGS ---------------- */
const TIMER_MIN = 15, TIMER_MAX = 180, TIMER_STEP = 15;
const SKIP_LIMIT = 3;            // skips per round when "Skips" is on
const MIN_TEAMS = 2, MAX_TEAMS = 4;
const TEAM_NAME_MAX = 18;
const COUNTDOWN_FROM = 3, COUNTDOWN_STEP_MS = 700;
const REFILL_BELOW = 5;          // start reusing words once fewer than this are unseen
const NO_SIGNAL_MS = 1500;       // show "no motion signal" if tilt sends nothing this long
const PRELOAD_AHEAD = 3;         // pictures/sounds fetched ahead of the card that shows them
const PREFS_KEY = "chinup-prefs", BEST_KEY = "chinup-best";

/* ---------------- STATE ---------------- */
const state = {
  // settings (saved between visits)
  mode: "solo",              // 'solo' | 'team'
  timerSeconds: 60,
  limitSkips: false,
  soundOn: true,
  // game
  selectedDecks: new Set(),
  teams: [{ name: "Team 1", total: 0 }, { name: "Team 2", total: 0 }],
  currentTeamIndex: 0,
  usedWords: new Set(),      // words already shown this visit, so rounds don't repeat
  motionActive: false,
  // round
  wordPool: [],
  wordIndex: 0,
  currentCard: null,         // { text, image?, sound? }
  currentWord: "",           // currentCard.text
  correctWords: [],
  skippedWords: [],
  skipsUsed: 0,
  score: 0,
  secondsLeft: 60,
  roundEndsAt: 0,
  timerHandle: null,
};

const $ = id => document.getElementById(id);

/* ---------------- STORAGE (may be unavailable, e.g. private mode) ---------------- */
function storageGet(key){
  try { return localStorage.getItem(key); } catch(e) { return null; }
}
function storageSet(key, value){
  try { localStorage.setItem(key, value); } catch(e) { /* continue without saving */ }
}

function loadPrefs(){
  try {
    const p = JSON.parse(storageGet(PREFS_KEY) || "null");
    if (!p) return;
    if (p.timerSeconds) state.timerSeconds = p.timerSeconds;
    if (p.mode) state.mode = p.mode;
    if (typeof p.limitSkips === "boolean") state.limitSkips = p.limitSkips;
    if (typeof p.soundOn === "boolean") state.soundOn = p.soundOn;
  } catch(e) { /* ignore, use defaults */ }
}
function savePrefs(){
  const { timerSeconds, mode, limitSkips, soundOn } = state;
  storageSet(PREFS_KEY, JSON.stringify({ timerSeconds, mode, limitSkips, soundOn }));
}
function bestScore(){
  return parseInt(storageGet(BEST_KEY) || "0", 10) || 0;
}

/* ---------------- SCREEN NAV ---------------- */
let currentScreen = "screen-home";
function show(id){
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  $(id).classList.add("active");
  currentScreen = id;
}
const inRound = () => currentScreen === "screen-game";

function escapeHtml(s){
  return s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------------- CARDS ---------------- */
// A deck card is plain text or { text, image, sound } with file names in media/<deck key>/.
function toCard(raw, deckKey){
  if (typeof raw === "string") return { text: raw };
  const card = { text: raw.text };
  if (raw.image) card.image = "media/" + deckKey + "/" + raw.image;
  if (raw.sound) card.sound = "media/" + deckKey + "/" + raw.sound;
  return card;
}

// The picked decks' cards, keyed by text: the same answer can live in several decks; only offer it once.
function selectedCards(){
  const cards = new Map();
  state.selectedDecks.forEach(key => DECKS[key].cards.forEach(raw => {
    const card = toCard(raw, key);
    if (!cards.has(card.text)) cards.set(card.text, card);
  }));
  return cards;
}

const isTextOnly = deck => deck.cards.every(c => typeof c === "string");

function deckCountLabel(deck){
  const n = deck.cards.length;
  if (isTextOnly(deck)) return n + " words";
  if (deck.cards.every(c => c.sound)) return n + " sounds";
  if (deck.cards.every(c => c.image)) return n + " pictures";
  return n + " cards";
}

/* ---------------- HOME SCREEN ---------------- */
const deckGrid = $("deck-grid");

// [category name, deck keys sorted by label], in CATEGORIES order, "Other" last.
function deckCategories(){
  const names = [...CATEGORIES, "Other"];
  return names.map(name => {
    const keys = Object.keys(DECKS).filter(k =>
      name === "Other" ? !CATEGORIES.includes(DECKS[k].category) : DECKS[k].category === name);
    keys.sort((a, b) => DECKS[a].label.localeCompare(DECKS[b].label, undefined, { numeric: true }));
    return [name, keys];
  }).filter(([, keys]) => keys.length);
}

function toggleDeck(key){
  if (state.selectedDecks.has(key)) state.selectedDecks.delete(key);
  else state.selectedDecks.add(key);
}

function renderDeckGrid(){
  deckGrid.innerHTML = "";
  deckCategories().forEach(([catName, keys]) => {
    const allOn = keys.every(k => state.selectedDecks.has(k));
    const header = document.createElement("div");
    header.className = "deck-cat-header";
    const title = document.createElement("span");
    title.textContent = catName;
    const toggle = document.createElement("button");
    toggle.className = "text-btn";
    toggle.textContent = allOn ? "None" : "All";
    toggle.addEventListener("click", () => {
      keys.forEach(k => allOn ? state.selectedDecks.delete(k) : state.selectedDecks.add(k));
      renderDeckGrid();
    });
    header.append(title, toggle);
    deckGrid.appendChild(header);

    const grid = document.createElement("div");
    grid.className = "deck-grid";
    keys.forEach(key => {
      const d = DECKS[key];
      const chip = document.createElement("div");
      chip.className = "deck-chip" + (d.light ? " light" : "") + (state.selectedDecks.has(key) ? " selected" : "");
      chip.style.background = d.color;
      chip.innerHTML = '<span class="deck-name">' + escapeHtml(d.label) + '</span><span class="deck-count">' + deckCountLabel(d) + '</span><span class="check">✓</span>';
      chip.addEventListener("click", () => { toggleDeck(key); renderDeckGrid(); });
      grid.appendChild(chip);
    });
    deckGrid.appendChild(grid);
  });
  renderDeckPickerLabel();
  $("btn-continue").disabled = state.selectedDecks.size === 0;
}

function renderDeckPickerLabel(){
  const labelEl = $("deck-picker-label");
  if (!state.selectedDecks.size) {
    labelEl.textContent = "Picked Decks: none yet — tap a deck below";
    return;
  }
  const names = [...state.selectedDecks].map(key => DECKS[key].label)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const unit = [...state.selectedDecks].every(key => isTextOnly(DECKS[key])) ? " words" : " cards";
  labelEl.textContent = "Picked Decks (" + selectedCards().size + unit + "): " + names.join(", ");
}

$("btn-select-all").addEventListener("click", () => {
  state.selectedDecks = new Set(Object.keys(DECKS));
  renderDeckGrid();
});
$("btn-clear-all").addEventListener("click", () => {
  state.selectedDecks = new Set();
  renderDeckGrid();
});

$("btn-help").addEventListener("click", () => { renderCredits(); show("screen-help"); });

// Picture and sound decks list where their media came from, on the help screen.
function renderCredits(){
  const decks = Object.values(DECKS).filter(d => d.credit);
  $("credits").hidden = !decks.length;
  $("credits-list").innerHTML = decks.map(d =>
    '<li><strong>' + escapeHtml(d.label) + ':</strong> <a href="' + escapeHtml(d.credit.url) + '" target="_blank" rel="noopener">' + escapeHtml(d.credit.text) + '</a></li>'
  ).join("");
}
$("btn-help-back").addEventListener("click", () => show("screen-home"));

const soundBtn = $("btn-sound");
function renderSoundBtn(){ soundBtn.textContent = state.soundOn ? "🔊" : "🔇"; }
soundBtn.addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  setSoundEnabled(state.soundOn);
  renderSoundBtn();
  savePrefs();
  if (state.soundOn) { ensureAudio(); sound("correct"); }
});

const modeSoloBtn = $("mode-solo");
const modeTeamBtn = $("mode-team");
function renderMode(){
  modeSoloBtn.classList.toggle("active", state.mode === "solo");
  modeTeamBtn.classList.toggle("active", state.mode === "team");
}
modeSoloBtn.addEventListener("click", () => { state.mode = "solo"; renderMode(); });
modeTeamBtn.addEventListener("click", () => { state.mode = "team"; renderMode(); });

const timerVal = $("timer-val");
function renderTimer(){ timerVal.textContent = state.timerSeconds; }
$("timer-down").addEventListener("click", () => {
  state.timerSeconds = Math.max(TIMER_MIN, state.timerSeconds - TIMER_STEP);
  renderTimer();
});
$("timer-up").addEventListener("click", () => {
  state.timerSeconds = Math.min(TIMER_MAX, state.timerSeconds + TIMER_STEP);
  renderTimer();
});

const limitSkipsBox = $("opt-limit-skips");
limitSkipsBox.addEventListener("change", () => { state.limitSkips = limitSkipsBox.checked; });

$("btn-continue").addEventListener("click", () => {
  savePrefs();
  if (state.mode === "team") {
    renderTeamInputs();
    show("screen-team-setup");
  } else {
    goToReady();
  }
});

function renderBestScoreLine(){
  const el = $("best-score-line");
  const best = bestScore();
  el.textContent = best > 0 ? "Best: " + best : "";
  el.style.display = best > 0 ? "block" : "none";
}

function goHome(){
  renderDeckGrid();
  renderMode();
  renderTimer();
  renderBestScoreLine();
  show("screen-home");
}

/* ---------------- TEAM SETUP ---------------- */
$("team-back").addEventListener("click", () => show("screen-home"));
function renderTeamInputs(){
  const wrap = $("team-inputs");
  wrap.innerHTML = "";
  state.teams.forEach((t, i) => {
    const row = document.createElement("div");
    row.className = "team-row";
    const input = document.createElement("input");
    input.className = "team-input";
    input.maxLength = TEAM_NAME_MAX;
    input.value = t.name;
    input.addEventListener("input", () => { state.teams[i].name = input.value; });
    row.appendChild(input);
    if (state.teams.length > MIN_TEAMS) {
      const rm = document.createElement("button");
      rm.className = "remove-team-btn";
      rm.textContent = "✕";
      rm.setAttribute("aria-label", "Remove team");
      rm.addEventListener("click", () => { state.teams.splice(i, 1); renderTeamInputs(); });
      row.appendChild(rm);
    }
    wrap.appendChild(row);
  });
  $("btn-add-team").style.display = state.teams.length >= MAX_TEAMS ? "none" : "inline-block";
}
$("btn-add-team").addEventListener("click", () => {
  if (state.teams.length >= MAX_TEAMS) return;
  state.teams.push({ name: "Team " + (state.teams.length + 1), total: 0 });
  renderTeamInputs();
});

$("team-continue").addEventListener("click", () => {
  state.teams.forEach((t, i) => {
    t.name = (t.name || "").trim() || ("Team " + (i + 1));
    t.total = 0; // fresh game: scores always start at zero
  });
  state.currentTeamIndex = 0;
  goToReady();
});

/* ---------------- READY SCREEN ---------------- */
const readyBadge = $("ready-turn-badge");
const motionStatusEl = $("motion-status");
const startRoundBtn = $("btn-start-round");

function goToReady(){
  if (state.mode === "team") {
    readyBadge.style.display = "inline-block";
    readyBadge.textContent = state.teams[state.currentTeamIndex].name + "'s turn";
  } else {
    readyBadge.style.display = "none";
  }
  if (!state.motionActive) motionStatusEl.textContent = "";
  show("screen-ready");
}
$("btn-back-home-2").addEventListener("click", () => show("screen-home"));

startRoundBtn.addEventListener("click", async () => {
  ensureAudio();
  requestWakeLock();
  lockLandscape();
  startRoundBtn.disabled = true;
  state.motionActive = await requestMotionPermission();
  startRoundBtn.disabled = false;
  if (!state.motionActive) {
    motionStatusEl.textContent = "Tilt isn't available here — use the ✓ / ✕ buttons instead.";
  }
  startCountdown();
});

/* ---------------- WAKE LOCK (keep screen on during a round) ---------------- */
let wakeLock = null;
async function requestWakeLock(){
  try {
    if ("wakeLock" in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; });
    }
  } catch(e) { wakeLock = null; }
}
function releaseWakeLock(){
  try { if (wakeLock) wakeLock.release(); } catch(e) { /* ignore */ }
  wakeLock = null;
}
document.addEventListener("visibilitychange", () => {
  const playing = currentScreen === "screen-game" || currentScreen === "screen-countdown";
  if (document.visibilityState === "visible" && playing) requestWakeLock();
});

/* ---------------- FULLSCREEN + LANDSCAPE ---------------- */
function lockLandscape(){
  try {
    const el = document.documentElement;
    const fsRequest = el.requestFullscreen ? el.requestFullscreen()
      : el.webkitRequestFullscreen ? el.webkitRequestFullscreen()
      : Promise.reject(new Error("no fullscreen API"));
    const tryLock = () => {
      if (screen.orientation && screen.orientation.lock) {
        screen.orientation.lock("landscape").catch(() => {});
      }
    };
    Promise.resolve(fsRequest).then(tryLock).catch(tryLock);
  } catch(e) { /* orientation lock unsupported here; game still works in portrait */ }
}

function unlockOrientation(){
  try {
    if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
  } catch(e) { /* ignore */ }
}

/* ---------------- COUNTDOWN ---------------- */
const countdownNum = $("countdown-num");
function startCountdown(){
  show("screen-countdown");
  let n = COUNTDOWN_FROM;
  countdownNum.textContent = n;
  sound("count");
  const iv = setInterval(() => {
    n -= 1;
    if (n <= 0) {
      clearInterval(iv);
      sound("go");
      beginRound();
    } else {
      countdownNum.textContent = n;
      sound("count");
    }
  }, COUNTDOWN_STEP_MS);
}

/* ---------------- CARD POOL ---------------- */
// Shuffled cards from the picked decks that haven't been shown yet this visit.
function buildPool(){
  const all = [...selectedCards().values()];
  let available = all.filter(c => !state.usedWords.has(c.text));
  if (available.length < REFILL_BELOW) {
    state.usedWords.clear();
    available = all.slice();
  }
  for (let i = available.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [available[i], available[j]] = [available[j], available[i]];
  }
  return available;
}

/* ---------------- ROUND ---------------- */
const flashLayer = $("flash-layer");
const wordStage = $("word-stage");
const wordTextEl = $("word-text");
const cardImageEl = $("card-image");
const replayBtn = $("btn-replay");
const gameScoreEl = $("game-score");
const gameTimerEl = $("game-timer");
const progressFill = $("progress-fill");
const tapSkipBtn = $("btn-tap-skip");
const tapCorrectBtn = $("btn-tap-correct");
const tiltHint = $("tilt-hint");

const tilt = createTiltDetector(dir => dir === "correct" ? markCorrect() : markSkip());

function beginRound(){
  Object.assign(state, {
    wordPool: buildPool(),
    wordIndex: 0,
    correctWords: [],
    skippedWords: [],
    skipsUsed: 0,
    score: 0,
    secondsLeft: state.timerSeconds,
  });

  gameScoreEl.textContent = "0";
  gameTimerEl.textContent = state.secondsLeft;
  progressFill.style.width = "100%";
  tiltHint.textContent = state.motionActive ? "Tilt down = correct · Tilt up = skip" : "Tap the buttons below";
  updateSkipButtonState();
  showWord();

  show("screen-game");
  fitWordText();

  if (state.motionActive) {
    tilt.start();
    setTimeout(() => {
      if (!tilt.sawSignal() && inRound()) tiltHint.textContent = "No motion signal detected — use the buttons below";
    }, NO_SIGNAL_MS);
  }

  state.roundEndsAt = Date.now() + state.timerSeconds * 1000;
  state.timerHandle = setInterval(tickTimer, 200);
}

function tickTimer(){
  const msLeft = state.roundEndsAt - Date.now();
  const secs = Math.max(0, Math.ceil(msLeft / 1000));
  if (secs !== state.secondsLeft) {
    state.secondsLeft = secs;
    gameTimerEl.textContent = secs;
    if (secs > 0 && secs <= 5) sound("tick");
  }
  progressFill.style.width = Math.max(0, (msLeft / (state.timerSeconds * 1000)) * 100) + "%";
  if (msLeft <= 0) endRound();
}

function showWord(){
  if (state.wordIndex >= state.wordPool.length) {
    state.wordPool = buildPool();
    state.wordIndex = 0;
  }
  const card = state.wordPool[state.wordIndex];
  state.currentCard = card;
  state.currentWord = card.text;
  state.usedWords.add(card.text);

  stopClip();
  wordStage.classList.toggle("media", Boolean(card.image || card.sound));
  wordTextEl.textContent = card.text;
  cardImageEl.hidden = !card.image;
  if (card.image) {
    cardImageEl.src = card.image;
    cardImageEl.alt = card.text;
  } else {
    cardImageEl.removeAttribute("src");
  }
  replayBtn.hidden = !card.sound;
  if (card.sound) playCardSound();
  preloadUpcoming();
  fitWordText();
}

function playCardSound(){
  const card = state.currentCard;
  if (!card || !card.sound) return;
  replayBtn.classList.remove("failed");
  playClip(card.sound).then(ok => {
    if (!ok && state.currentCard === card) replayBtn.classList.add("failed");
  });
}
replayBtn.addEventListener("click", playCardSound);

// Fetch the next few cards' pictures and sounds so they show up without a wait.
function preloadUpcoming(){
  state.wordPool.slice(state.wordIndex + 1, state.wordIndex + 1 + PRELOAD_AHEAD).forEach(card => {
    if (card.image) new Image().src = card.image;
    if (card.sound) loadClip(card.sound);
  });
}

// Shrink long entries so they fit on at most two lines when possible.
// Picture and sound cards use a fixed smaller caption (see .word-stage.media in style.css).
function fitWordText(){
  const stage = wordStage;
  if (stage.classList.contains("media")) { wordTextEl.style.fontSize = ""; return; }
  if (!stage || stage.clientHeight === 0) return; // screen not visible yet
  const cs = getComputedStyle(stage);
  const availW = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const availH = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  let size = Math.min(90, Math.max(28, Math.min(window.innerWidth, window.innerHeight) * 0.12));
  wordTextEl.style.fontSize = size + "px";
  while (size > 20) {
    const lines = Math.round(wordTextEl.offsetHeight / (size * 1.05));
    if (wordTextEl.offsetHeight <= availH && wordTextEl.scrollWidth <= availW + 1 && lines <= 2) break;
    size -= 2;
    wordTextEl.style.fontSize = size + "px";
  }
}
window.addEventListener("resize", () => { if (inRound()) fitWordText(); });

const skipsLeft = () => !state.limitSkips || state.skipsUsed < SKIP_LIMIT;
function updateSkipButtonState(){ tapSkipBtn.disabled = !skipsLeft(); }

function flash(kind){
  flashLayer.classList.remove("show-correct", "show-skip");
  void flashLayer.offsetWidth; // restart animation
  flashLayer.classList.add(kind === "correct" ? "show-correct" : "show-skip");
  setTimeout(() => flashLayer.classList.remove("show-correct", "show-skip"), 220);
}

function nextWord(kind, vibration){
  flash(kind);
  sound(kind);
  if (navigator.vibrate) navigator.vibrate(vibration);
  state.wordIndex += 1;
  showWord();
}

function markCorrect(){
  if (!inRound()) return;
  state.correctWords.push(state.currentWord);
  state.score += 1;
  gameScoreEl.textContent = state.score;
  nextWord("correct", 40);
}

function markSkip(){
  if (!inRound() || !skipsLeft()) return;
  state.skippedWords.push(state.currentWord);
  state.skipsUsed += 1;
  updateSkipButtonState();
  nextWord("skip", [20, 40, 20]);
}

tapCorrectBtn.addEventListener("click", markCorrect);
tapSkipBtn.addEventListener("click", markSkip);

function endRound(){
  if (!inRound()) return;
  clearInterval(state.timerHandle);
  releaseWakeLock();
  stopClip();
  sound("end");
  tilt.stop();
  unlockOrientation();
  if (state.mode === "team") state.teams[state.currentTeamIndex].total += state.score;
  if (state.score > bestScore()) storageSet(BEST_KEY, String(state.score));
  renderResults();
  show("screen-results");
}
$("btn-quit-round").addEventListener("click", endRound);

/* ---------------- RESULTS ---------------- */
const playAgainBtn = $("btn-play-again");
const newGameBtn = $("btn-new-game");

function scoreRows(teams, numbered){
  return teams.map((t, i) =>
    '<div class="scoreboard-row"><span>' + (numbered ? (i + 1) + ". " : "") + escapeHtml(t.name) + '</span><span>' + t.total + '</span></div>'
  ).join("");
}

function wordTags(words, cls, empty){
  return words.map(w => '<span class="word-tag ' + cls + '">' + escapeHtml(w) + '</span>').join("")
    || '<span class="muted">' + empty + '</span>';
}

function renderResults(){
  const team = state.mode === "team";
  const scoreboard = $("results-scoreboard");
  $("results-title").textContent = team ? state.teams[state.currentTeamIndex].name + "'s round" : "Round over!";
  playAgainBtn.textContent = team ? "Next team's turn" : "Play again";
  newGameBtn.textContent = team ? "End game" : "New game";
  scoreboard.style.display = team ? "block" : "none";
  if (team) scoreboard.innerHTML = scoreRows(state.teams, false);

  $("results-score").textContent = state.score;
  $("correct-count").textContent = state.correctWords.length;
  $("skip-count").textContent = state.skippedWords.length;
  $("correct-list").innerHTML = wordTags(state.correctWords, "correct", "None yet");
  $("skip-list").innerHTML = wordTags(state.skippedWords, "skip", "None");

  const lastCardList = $("lastcard-list");
  const hasLast = Boolean(state.currentWord);
  $("lastcard-label").style.display = hasLast ? "block" : "none";
  lastCardList.style.display = hasLast ? "flex" : "none";
  lastCardList.innerHTML = hasLast ? wordTags([state.currentWord], "neutral", "") : "";
}

newGameBtn.addEventListener("click", () => {
  if (state.mode === "team") {
    renderFinal();
    show("screen-final");
  } else {
    goHome();
  }
});

playAgainBtn.addEventListener("click", () => {
  if (state.mode === "team") {
    state.currentTeamIndex = (state.currentTeamIndex + 1) % state.teams.length;
  }
  goToReady();
});

/* ---------------- FINAL STANDINGS ---------------- */
function renderFinal(){
  const ranked = state.teams.slice().sort((a, b) => b.total - a.total);
  const top = ranked.length ? ranked[0].total : 0;
  const winners = ranked.filter(t => t.total === top);
  $("final-winner").textContent = winners.length > 1
    ? "It's a tie: " + winners.map(t => t.name).join(" & ")
    : ranked[0].name + " wins!";
  $("final-standings").innerHTML = scoreRows(ranked, true);
}

$("btn-final-home").addEventListener("click", () => {
  state.teams.forEach(t => { t.total = 0; });
  goHome();
});

/* ---------------- INIT ---------------- */
loadPrefs();
setSoundEnabled(state.soundOn);
renderDeckGrid();
renderMode();
renderTimer();
renderBestScoreLine();
renderSoundBtn();
limitSkipsBox.checked = state.limitSkips;
