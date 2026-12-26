// Partita: domande, risposte, tempo, record e ripasso degli errori.
const ANSWERS_PER_LEVEL = 3;
const REVIEW_LIMIT = 60;

const game = {
  mode: "numbers",
  running: false,
  paused: false,
  minutes: 2,
  progressive: true,
  fixedLevel: 1,
  timeLeft: 0,
  timer: null,
  queue: null,
  daily: null,
  current: null,
  correct: 0,
  wrong: 0,
  streak: 0,
  bestStreak: 0,
  missed: new Map()
};

const $ = (id) => document.getElementById(id);

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

/* ---------- Tessere ---------- */

/** One tile per character, keeping each word together. */
function createTileRow(text) {
  const words = String(text).split(/\s+/).filter((word) => word !== "");
  const row = createElement("div", "tile-row");
  row.style.setProperty("--longest", Math.max(1, ...words.map((word) => word.length)));
  words.forEach((word) => {
    const wordElement = createElement("div", "tile-word");
    [...word].forEach((character) => wordElement.appendChild(createElement("span", "tile", character)));
    row.appendChild(wordElement);
  });
  return row;
}

function updateAnswerTiles() {
  const text = $("answer-input").value.trim();
  if (!text) {
    $("answer-tiles").replaceChildren();
    return;
  }
  const row = createTileRow(text);
  row.style.setProperty("--longest", text.length);
  $("answer-tiles").replaceChildren(row);
}

/* ---------- Spazio fisso durante la partita ---------- */

const BOX_HEIGHT = { min: 84, tight: 44, max: 230 };
const TILE_SIZE = { max: 84, split: 24, min: 16, last: 11 };

// Dal più comodo al più stretto: si usa il primo che entra sopra la tastiera (stili in css/style.css).
const BOARD_LAYOUTS = [[], ["is-snug"], ["is-snug", "is-pinned"], ["is-snug", "is-pinned", "is-tight"], ["is-snug", "is-pinned", "is-tight", "is-mini"]];

function setBoardLayout(layout) {
  BOARD_LAYOUTS.at(-1).forEach((name) => document.body.classList.toggle(name, layout.includes(name)));
}

/** iPhones slide the page under the keyboard: keep the board on the part that can be seen. */
function followViewport() {
  const view = window.visualViewport;
  document.body.style.setProperty("--view-top", `${view ? Math.max(0, Math.round(view.offsetTop)) : 0}px`);
}

/** The question gets the room left on screen, the same for the whole game: answers never move the page. */
function fitBoard() {
  const view = window.visualViewport;
  if (view && view.scale > 1.05) return; // pagina ingrandita con le dita: non toccare nulla
  if (!game.running || !$("play-section").classList.contains("active")) {
    setBoardLayout([]);
    return;
  }
  const visible = Math.floor(view ? Math.min(view.height, window.innerHeight) : window.innerHeight);
  const main = document.querySelector("main");
  const box = $("box");
  let free = 0;
  let min = BOX_HEIGHT.min;
  for (const layout of BOARD_LAYOUTS) {
    setBoardLayout(layout);
    min = layout.includes("is-tight") ? BOX_HEIGHT.tight : BOX_HEIGHT.min;
    box.style.height = `${min}px`;
    const edges = main.getBoundingClientRect();
    free = Math.floor(visible - (layout.includes("is-pinned") ? edges.height : edges.bottom + window.scrollY));
    if (free >= 0) break;
  }
  box.style.height = `${Math.min(BOX_HEIGHT.max, min + Math.max(0, free))}px`;
  followViewport();
  fitQuestion();
  fitFeedback();
}

/** Largest letters that fit the box. Words are split over two lines only when they would become too small. */
function fitQuestion() {
  const box = $("box");
  const row = box.firstElementChild;
  if (!row) return;
  const words = [...row.children];
  const fits = (size, allowSplit) => {
    row.style.setProperty("--tile", `${size}px`);
    return row.offsetHeight <= box.clientHeight
      && words.every((word) => word.scrollWidth <= box.clientWidth && (allowSplit || word.offsetHeight < size * 1.6));
  };
  for (let size = TILE_SIZE.max; size >= TILE_SIZE.min; size -= 2) if (fits(size, false)) return;
  for (let size = TILE_SIZE.split; size > TILE_SIZE.min; size -= 1) if (fits(size, true)) return;
  for (let size = TILE_SIZE.min; size >= TILE_SIZE.last; size -= 1) if (fits(size, true)) return;
}

/* ---------- Impostazioni e schermata iniziale ---------- */

function loadGameSettings() {
  const saved = readStorage("settings", {});
  if (saved.mode === "words") game.mode = "words";
  if (Number.isInteger(saved.minutes)) game.minutes = Math.min(10, Math.max(0, saved.minutes));
  if (typeof saved.progressive === "boolean") game.progressive = saved.progressive;
  if (Number.isInteger(saved.fixedLevel)) game.fixedLevel = Math.min(8, Math.max(1, saved.fixedLevel));
  $("minutes-slider").value = game.minutes;
  $("difficulty-growth-toggle").checked = game.progressive;
  $("difficulty-slider").value = game.fixedLevel;
}

function readGameSettings() {
  game.minutes = Number($("minutes-slider").value);
  game.progressive = $("difficulty-growth-toggle").checked;
  game.fixedLevel = Number($("difficulty-slider").value);
  const { mode, minutes, progressive, fixedLevel } = game;
  writeStorage("settings", { mode, minutes, progressive, fixedLevel });
  renderGameSettings();
}

function getRecordKey() {
  return [game.mode, game.minutes, game.progressive ? "progressive" : game.fixedLevel].join("|");
}

/** The daily challenge mixes both modes, so its questions carry their own. */
function getQuestionMode() {
  return (game.current && game.current.mode) || game.mode;
}

function getReviewItems(mode = game.mode) {
  return readStorage("review", []).filter((item) => item.mode === mode);
}

function renderGameSettings() {
  [["btn-numbers", "numbers"], ["btn-words", "words"]].forEach(([id, mode]) => {
    $(id).classList.toggle("active", game.mode === mode);
    $(id).setAttribute("aria-pressed", String(game.mode === mode));
  });
  $("minutes-value").textContent = T.minutes(game.minutes);
  $("minutes-slider").setAttribute("aria-valuetext", T.minutes(game.minutes));
  $("difficulty-value").textContent = T.fixedLevel(game.fixedLevel);
  $("difficulty-slider").setAttribute("aria-valuetext", T.fixedLevel(game.fixedLevel));
  $("difficulty-fixed-controls").hidden = game.progressive;
  $("difficulty-mode-description").textContent = game.progressive ? T.progressiveHelp : T.fixedHelp(game.fixedLevel);

  const record = readStorage("records", {})[getRecordKey()];
  $("record-line").hidden = !record || game.minutes === 0;
  $("record-line").textContent = record ? T.record(record) : "";

  const difficulty = game.progressive ? $("progressive-label").textContent : T.fixedLevel(game.fixedLevel);
  $("settings-summary").textContent = `${T.minutes(game.minutes)} · ${difficulty}`;

  const reviewCount = getReviewItems().length;
  $("review-button").hidden = reviewCount === 0;
  $("review-button").textContent = T.reviewButton(reviewCount);

  const hasSummary = !$("summary").hidden && !game.daily;
  const startLabel = game.mode === "numbers" ? T.startNumbers : T.startWords;
  $("start-button").textContent = hasSummary ? T.again : startLabel;
  // In inglese le risposte si giudicano dalla pronuncia, che arriva col dizionario grande.
  const needsBig = LANG.usesPronunciation && game.mode === "numbers";
  $("start-button").disabled = dictionaryState.small === "loading" || (needsBig && dictionaryState.big === "loading");
  $("review-button").disabled = $("start-button").disabled;
  renderDailyCard();
}

function selectMode(mode) {
  game.mode = mode;
  game.daily = null;
  $("summary").hidden = true;
  $("resoconto").hidden = true;
  readGameSettings();
}

/* ---------- Domande ---------- */

function getLevel() {
  return game.progressive ? 1 + Math.floor(game.correct / ANSWERS_PER_LEVEL) : game.fixedLevel;
}

function createRandomDigits(length) {
  return Array.from({ length }, () => Math.floor(Math.random() * 10)).join("");
}

function createQuestion() {
  const level = getLevel();
  const previous = game.current ? game.current.digits : "";
  for (let attempt = 0; attempt < 40; attempt++) {
    const digits = createRandomDigits(level);
    if (digits === previous) continue;
    if (game.mode === "numbers") return { digits, text: digits };
    const minimum = getMinimumWords(digits, dictionaries.small);
    if (minimum[0] !== Infinity) {
      return { digits, text: composePhrase(digits, dictionaries.small, minimum, Math.floor(Math.random() * 2)) };
    }
  }
  return null;
}

function showQuestion(question) {
  game.current = question;
  const isNumbers = getQuestionMode() === "numbers";
  const input = $("answer-input");
  $("question-label").textContent = isNumbers ? T.questionNumbers : T.questionWords;
  input.inputMode = isNumbers ? "text" : "numeric";
  input.placeholder = isNumbers ? T.wordPlaceholder : T.numberPlaceholder;
  input.setAttribute("aria-label", input.placeholder);
  const box = $("box");
  // Le tessere spezzano la parola: ai lettori di schermo la diamo intera.
  box.setAttribute("role", "img");
  box.setAttribute("aria-label", question.text);
  box.replaceChildren(createTileRow(question.text));
  $("progress").textContent = game.queue ? T.left(game.queue.length + 1) : T.level(getLevel());
  $("score").textContent = String(game.correct);
  fitQuestion();
}

function nextQuestion() {
  if (game.queue && game.queue.length === 0) {
    finishGame("done");
    return;
  }
  const question = game.queue ? game.queue.shift() : createQuestion();
  if (!question) {
    finishGame("stopped");
    return;
  }
  showQuestion(question);
}

/* ---------- Partita ---------- */

function startGame(queue = null, daily = null) {
  Object.assign(game, {
    running: true, paused: false, queue, daily, current: null,
    correct: 0, wrong: 0, streak: 0, bestStreak: 0, missed: new Map(),
    timeLeft: queue ? 0 : game.minutes * 60
  });
  const isTimed = game.timeLeft > 0;
  $("game-container").classList.remove("is-mode-preview");
  $("play-section").classList.add("is-playing");
  document.body.classList.add("is-playing-page");
  $("summary").hidden = true;
  $("resoconto").replaceChildren();
  $("resoconto").hidden = true;
  $("timer").hidden = !isTimed;

  const input = $("answer-input");
  input.value = "";
  updateAnswerTiles();
  setFeedback("", "");
  renderTimer();
  clearInterval(game.timer);
  game.timer = isTimed ? setInterval(tick, 1000) : null;
  nextQuestion();
  fitBoard();
  input.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

function startReview() {
  const items = getReviewItems();
  startGame(shuffle(items).map(({ digits, text }) => ({ digits, text })));
}

function renderTimer() {
  const seconds = String(game.timeLeft % 60).padStart(2, "0");
  $("timer").textContent = `${Math.floor(game.timeLeft / 60)}:${seconds}`;
  $("timer").classList.toggle("is-low", game.timeLeft <= 10);
}

function tick() {
  if (game.paused || document.hidden) return;
  game.timeLeft--;
  renderTimer();
  if (game.timeLeft <= 0) finishGame("time");
}

function setFeedback(kind, message) {
  $("feedback").className = `feedback ${kind}`;
  $("feedback").textContent = message;
  fitFeedback();
}

/** Un messaggio lungo si rimpicciolisce per restare nel suo spazio. */
function fitFeedback() {
  const feedback = $("feedback");
  feedback.style.fontSize = "";
  for (let size = 20; size >= 12 && feedback.scrollHeight > feedback.clientHeight; size--) {
    feedback.style.fontSize = `${size}px`;
  }
}

function flashBoard(className) {
  const board = $("game-container");
  board.classList.remove("correct", "incorrect");
  void board.offsetWidth;
  board.classList.add(className);
  setTimeout(() => board.classList.remove(className), 500);
}

function addLogEntry(kind, question, answer) {
  const symbols = { right: "✅", wrong: "❌", unknown: "⁉️", skipped: "⏭️" };
  const line = createElement("p");
  line.append(`${symbols[kind]} `, createElement("strong", "", question), " ➜ ", createElement("strong", "", answer));
  $("resoconto").hidden = false;
  $("resoconto").prepend(line);
}

function saveReview(items, mode) {
  const others = readStorage("review", []).filter((item) => item.mode !== mode);
  writeStorage("review", [...others, ...items.slice(-REVIEW_LIMIT)]);
}

function addToReview(question) {
  game.missed.set(question.text, question);
  const mode = getQuestionMode();
  const items = getReviewItems(mode);
  if (!items.some((item) => item.text === question.text)) {
    saveReview([...items, { mode, digits: question.digits, text: question.text }], mode);
  }
}

function getSolution(question) {
  return (question.mode || game.mode) === "numbers" ? suggestPhrases(question.digits, 1)[0] || "—" : question.digits;
}

function registerCorrect(answer) {
  const question = game.current;
  const previousLevel = getLevel();
  game.correct++;
  game.streak++;
  game.bestStreak = Math.max(game.bestStreak, game.streak);
  if (!game.missed.has(question.text)) {
    const mode = getQuestionMode();
    saveReview(getReviewItems(mode).filter((item) => item.text !== question.text), mode);
  }
  saveDailyMark(false);
  addLogEntry("right", question.text, answer);
  flashBoard("correct");
  const levelUp = !game.queue && getLevel() > previousLevel ? ` ${T.levelUp(getLevel())}` : "";
  setFeedback("right", T.correct(question.text, answer) + levelUp);
  $("answer-input").value = "";
  nextQuestion();
}

function registerWrong(answer, message, kind = "wrong") {
  if (kind === "wrong") {
    game.wrong++;
    game.streak = 0;
    addToReview(game.current);
    saveDailyMiss();
  }
  addLogEntry(kind, game.current.text, answer);
  flashBoard("incorrect");
  setFeedback(kind, message);
  // La risposta resta, già selezionata: si può correggere o riscrivere subito.
  $("answer-input").select();
}

function checkWordsForNumber(text) {
  if (/\d/.test(text)) {
    setFeedback("unknown", T.useWords);
    $("answer-input").select();
    return;
  }
  const { words, digits } = convert(text);
  const answer = text.toLowerCase();
  if (digits === "") {
    registerWrong(answer, T.noSounds(answer));
  } else if (digits !== game.current.digits) {
    registerWrong(answer, T.wrongWord(answer, digits, game.current.digits));
  } else {
    // Col dizionario ridotto rifiuteremmo parole valide: in quel caso non verifichiamo.
    const mustExist = $("check-words").checked && dictionaryState.big === "ready";
    const unknown = mustExist ? words.filter(({ word }) => !isKnownWord(word)).map(({ word }) => word) : [];
    if (unknown.length > 0) registerWrong(answer, T.unknownWord(unknown.join(", ")), "unknown");
    else registerCorrect(answer);
  }
}

function checkNumberForWords(text) {
  const answer = text.replace(/\s+/g, "");
  const expected = game.current.digits;
  if (!/^\d+$/.test(answer)) {
    setFeedback("unknown", T.useDigits);
    $("answer-input").select();
  } else if (answer === expected) {
    registerCorrect(answer);
  } else if (answer.length !== expected.length) {
    registerWrong(answer, T.wrongLength(expected.length));
  } else {
    const missedDigits = [...new Set([...expected].filter((digit, index) => digit !== answer[index]))];
    registerWrong(answer, T.wrongNumber(missedDigits.map((digit) => LANG.hints[digit]).join(" · ")));
  }
}

function submitAnswer() {
  const text = $("answer-input").value.trim();
  if (!game.running || game.paused) return;
  if (text) {
    if (getQuestionMode() === "numbers") checkWordsForNumber(text);
    else checkNumberForWords(text);
    updateAnswerTiles();
  }
  if (game.running) $("answer-input").focus();
}

function skipQuestion() {
  if (!game.running) return;
  const question = game.current;
  const solution = getSolution(question);
  game.streak = 0;
  addToReview(question);
  saveDailyMark(true);
  addLogEntry("skipped", question.text, solution);
  setFeedback("unknown", T.skipped(question.text, solution));
  $("answer-input").value = "";
  updateAnswerTiles();
  nextQuestion();
  if (game.running) $("answer-input").focus();
}

function setGamePaused(paused) {
  game.paused = paused;
}

/* ---------- Fine partita ---------- */

function finishGame(reason) {
  clearInterval(game.timer);
  const wasReview = game.queue !== null;
  Object.assign(game, { running: false, paused: false, timer: null, queue: null });
  $("game-container").classList.add("is-mode-preview");
  $("play-section").classList.remove("is-playing");
  document.body.classList.remove("is-playing-page");
  $("answer-input").blur(); // chiude la tastiera del telefono
  fitBoard();

  // La sfida lasciata a metà si riprende: niente riepilogo.
  if (game.daily && reason === "stopped") {
    game.daily = null;
    $("resoconto").hidden = true;
    renderGameSettings();
    showToast(T.dailyPaused);
    return;
  }

  let isRecord = false;
  if (reason === "time") {
    const records = readStorage("records", {});
    if (game.correct > (records[getRecordKey()] || 0)) {
      records[getRecordKey()] = game.correct;
      isRecord = writeStorage("records", records);
    }
  }

  const attempts = game.correct + game.wrong;
  $("summary-title").textContent = { time: T.endTime, stopped: T.endStopped, done: T.endDone }[reason];
  $("summary-points").textContent = T.points(game.correct);
  $("summary-points").classList.remove("is-marks");
  $("summary-record").hidden = !isRecord;
  $("summary-details").textContent = attempts === 0
    ? ""
    : `${T.accuracy(Math.round((game.correct / attempts) * 100))} · ${T.bestStreak(game.bestStreak)}`;

  if (game.daily) {
    $("summary-title").textContent = T.dailyNumber(getDailyNumber(game.daily.day));
    $("summary-points").textContent = getDailyMarks(game.daily);
    $("summary-points").classList.add("is-marks");
    $("summary-details").textContent = `${T.dailyScore(getDailyScore(game.daily), game.daily.marks.length)} · ${T.dailyStreak(game.daily.streak)}`;
  }

  const missed = [...game.missed.values()];
  $("summary-missed").hidden = missed.length === 0;
  $("summary-missed-list").replaceChildren(...missed.map((question) => {
    const item = createElement("li");
    item.append(createElement("strong", "", question.text), ` ➜ ${getSolution(question)}`);
    return item;
  }));
  $("share-button").hidden = !game.daily && (wasReview || game.correct === 0);
  $("summary").hidden = false;
  renderGameSettings();
  $("summary-title").focus({ preventScroll: true });
  $("summary").scrollIntoView({ block: "center" });
}

function shareResult() {
  if (game.daily) {
    shareDaily(game.daily);
    return;
  }
  const url = document.querySelector('link[rel="canonical"]').href;
  shareText(T.shareText(T.points(game.correct), url));
}

async function shareText(text) {
  if (navigator.share) {
    try {
      await navigator.share({ text });
    } catch (err) {
      if (err.name !== "AbortError") copyText(text);
    }
  } else {
    copyText(text);
  }
}

function initGame() {
  window.addEventListener("resize", fitBoard);
  window.visualViewport?.addEventListener("resize", fitBoard);
  window.visualViewport?.addEventListener("scroll", followViewport);
  // Toccare Invia o Salta non deve chiudere e riaprire la tastiera.
  $("game-board").addEventListener("mousedown", (event) => {
    if (event.target.closest("button")) event.preventDefault();
  });
  loadGameSettings();
  renderGameSettings();
  $("btn-numbers").addEventListener("click", () => selectMode("numbers"));
  $("btn-words").addEventListener("click", () => selectMode("words"));
  ["minutes-slider", "difficulty-growth-toggle", "difficulty-slider"].forEach((id) => {
    $(id).addEventListener("input", readGameSettings);
  });
  $("start-button").addEventListener("click", () => startGame());
  $("review-button").addEventListener("click", startReview);
  $("answer-form").addEventListener("submit", (event) => {
    event.preventDefault();
    submitAnswer();
  });
  // Senza questo, toccare un pulsante chiuderebbe la tastiera del telefono.
  ["submit-btn", "skip-button"].forEach((id) => {
    $(id).addEventListener("pointerdown", (event) => event.preventDefault());
  });
  $("answer-input").addEventListener("input", updateAnswerTiles);
  $("skip-button").addEventListener("click", skipQuestion);
  $("stop-button").addEventListener("click", () => finishGame("stopped"));
  $("share-button").addEventListener("click", shareResult);
}
