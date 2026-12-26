// Sfida del giorno: cinque domande ricavate dalla data, uguali per chi gioca nella stessa lingua.
const DAY_MS = 24 * 60 * 60 * 1000;
const DAILY_FIRST_DAY = Date.UTC(2026, 11, 26) / DAY_MS;
const DAILY_MARKS = { right: "🟩", late: "🟨", skipped: "⬛" };

function getToday() {
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY_MS;
}

function createSeededRandom(seed) {
  let state = Math.imul(seed, 0x9e3779b1);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** Uses only the built-in table: custom words and dictionaries must not change the questions. */
function createDailyQuestions(day) {
  const random = createSeededRandom(day);
  const pick = (length) => Array.from({ length }, () => Math.floor(random() * 10)).join("");
  const words = (digits) => ({
    mode: "words", digits, text: digits.match(/../g).map((pair) => cleanWord(LANG.pegs[pair])).join(" ")
  });
  const number = (digits) => ({ mode: "numbers", digits, text: digits });
  return [words(pick(2)), number(pick(2)), words(pick(4)), number(pick(3)), number(pick(4))];
}

function getDailyState() {
  const today = getToday();
  const saved = readStorage("daily", {});
  const streak = saved.lastDone >= today - 1 ? saved.streak : 0;
  if (saved.day === today) return { ...saved, streak };
  return { day: today, marks: [], missed: false, streak, lastDone: saved.lastDone ?? null };
}

function getDailyNumber(day) {
  return day - DAILY_FIRST_DAY + 1;
}

function startDaily() {
  const state = getDailyState();
  const questions = createDailyQuestions(state.day);
  if (state.marks.length >= questions.length) return;
  startGame(questions.slice(state.marks.length), state);
}

function saveDailyMiss() {
  if (!game.daily || game.daily.missed) return;
  game.daily.missed = true;
  writeStorage("daily", game.daily);
}

function saveDailyMark(isSkipped) {
  const state = game.daily;
  if (!state) return;
  state.marks.push(isSkipped ? "skipped" : state.missed ? "late" : "right");
  state.missed = false;
  if (state.marks.length === createDailyQuestions(state.day).length) {
    state.streak = state.lastDone === state.day - 1 ? state.streak + 1 : 1;
    state.lastDone = state.day;
  }
  writeStorage("daily", state);
}

function getDailyMarks(state) {
  return state.marks.map((mark) => DAILY_MARKS[mark]).join("");
}

function getDailyScore(state) {
  return state.marks.filter((mark) => mark === "right").length;
}

function shareDaily(state) {
  const url = document.querySelector('link[rel="canonical"]').href;
  shareText(T.dailyShare(getDailyNumber(state.day), getDailyMarks(state), state.streak, url));
}

function renderDailyCard() {
  const state = getDailyState();
  const isDone = state.lastDone === state.day;
  $("daily-status").textContent = isDone
    ? `${getDailyMarks(state)} ${T.dailyTomorrow}`
    : getDailyMarks(state);
  $("daily-streak").hidden = state.streak < 1;
  $("daily-streak").textContent = T.dailyStreak(state.streak);
  $("daily-start").textContent = isDone ? T.dailyShareButton : state.marks.length > 0 || state.missed ? T.dailyResume : T.dailyPlay;
  // In inglese le risposte si giudicano dalla pronuncia, che arriva col dizionario grande.
  $("daily-start").disabled = !isDone
    && (dictionaryState.small === "loading" || (LANG.usesPronunciation && dictionaryState.big === "loading"));
}

function initDaily() {
  $("daily-start").addEventListener("click", () => {
    const state = getDailyState();
    if (state.lastDone === state.day) shareDaily(state);
    else startDaily();
  });
  // Una scheda lasciata aperta passa alla sfida nuova quando si torna a guardarla.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !game.running) renderDailyCard();
  });
  renderDailyCard();
}
