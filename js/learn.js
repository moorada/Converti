// Lezione iniziale: due cifre alla volta, poi qualche domanda a scelta.
const LESSON_STEPS = [["1", "2"], ["3", "4"], ["5", "6"], ["7", "8"], ["9", "0"]];

const lesson = { step: 0, queue: [], total: 0 };

function shuffle(items) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function getLearnedDigits() {
  return LESSON_STEPS.slice(0, lesson.step + 1).flat();
}

function getLearnedPairs() {
  const digits = getLearnedDigits();
  return digits.flatMap((first) => digits.map((second) => first + second));
}

/** The right answer plus up to three others, in random order. */
function createChoices(answer, candidates) {
  const others = shuffle(candidates.filter((item) => item !== answer)).slice(0, 3);
  return shuffle([answer, ...others]);
}

function createLessonQuestions() {
  const step = LESSON_STEPS[lesson.step];
  const singles = step.flatMap((digit) => shuffle(LANG.lesson[digit].words).slice(0, 2).map((word) => ({
    word, digits: digit, choices: createChoices(digit, getLearnedDigits())
  })));
  const pairs = getLearnedPairs().filter((pair) => step.some((digit) => pair.includes(digit)));
  const doubles = shuffle(pairs).slice(0, 2).map((pair) => ({
    word: cleanWord(LANG.pegs[pair]), digits: pair, choices: createChoices(pair, getLearnedPairs())
  }));
  return [...shuffle(singles), ...doubles];
}

function renderLesson(...children) {
  const heading = createElement("p", "lesson-step", T.lessonStep(lesson.step + 1, LESSON_STEPS.length));
  $("lesson-content").replaceChildren(heading, ...children);
}

function showLessonStep() {
  const cards = createElement("div", "lesson-cards");
  LESSON_STEPS[lesson.step].forEach((digit) => {
    const { hint, words } = LANG.lesson[digit];
    const card = createElement("div", "lesson-card");
    card.append(
      createElement("strong", "lesson-digit", digit),
      createElement("span", "lesson-letters", LANG.hints[digit]),
      createElement("p", "", hint),
      createElement("p", "lesson-examples", words.join(", "))
    );
    cards.append(card);
  });
  const start = createButton("button", T.lessonTry, () => {
    lesson.queue = createLessonQuestions();
    lesson.total = lesson.queue.length;
    showLessonQuestion();
  });
  renderLesson(...(lesson.step === 0 ? [createElement("p", "", T.lessonIntro)] : []), cards, start);
  start.focus({ preventScroll: true });
}

function showLessonQuestion() {
  if (lesson.queue.length === 0) {
    completeLessonStep();
    return;
  }
  const question = lesson.queue[0];
  const word = createElement("div", "lesson-word");
  word.setAttribute("role", "img");
  word.setAttribute("aria-label", question.word);
  word.append(createTileRow(question.word));
  const choices = createElement("div", "lesson-choices");
  const feedback = createElement("div", "lesson-feedback");
  feedback.setAttribute("role", "status");
  question.choices.forEach((choice) => {
    choices.append(createButton("lesson-choice", choice, () => answerLesson(choice, choices, feedback)));
  });
  const label = createElement("p", "lesson-question", `${T.questionWords} ${T.left(lesson.queue.length)}`);
  label.replaceChildren(T.questionWords, createElement("span", "", T.left(lesson.queue.length)));
  renderLesson(label, word, choices, feedback);
  choices.querySelector("button").focus({ preventScroll: true });
}

function answerLesson(choice, choices, feedback) {
  const question = lesson.queue.shift();
  const isRight = choice === question.digits;
  // Chi sbaglia ritrova la stessa parola alla fine del passo.
  if (!isRight) lesson.queue.push({ ...question, choices: shuffle(question.choices) });
  choices.querySelectorAll("button").forEach((button) => {
    button.disabled = true;
    if (button.textContent === question.digits) button.classList.add("is-right");
    else if (button.textContent === choice) button.classList.add("is-wrong");
  });
  const segments = LANG.splitWord(question.word, question.digits);
  const next = createButton("button", T.lessonNext, showLessonQuestion);
  feedback.append(
    createElement("p", "", isRight ? T.correct(question.word, question.digits) : T.lessonWrong(question.word, question.digits)),
    createBreakdown([{ segments }]),
    next
  );
  next.focus({ preventScroll: true });
  next.scrollIntoView({ block: "nearest" });
}

function completeLessonStep() {
  lesson.step++;
  if (lesson.step < LESSON_STEPS.length) {
    writeStorage("lesson", { step: lesson.step, done: false });
    showLessonStep();
    return;
  }
  writeStorage("lesson", { step: 0, done: true });
  const title = createElement("h2", "", T.lessonDone);
  title.tabIndex = -1;
  const actions = createElement("div", "start-actions");
  actions.append(
    createButton("button", T.lessonPlay, () => {
      switchSection("play");
      selectMode("words");
      startGame();
    }),
    createButton("button is-quiet", T.dailyTitle, () => switchSection("play"))
  );
  $("lesson-content").replaceChildren(title, createElement("p", "", T.lessonDoneText), actions);
  title.focus({ preventScroll: true });
}

function openLesson() {
  const saved = readStorage("lesson", {});
  lesson.step = LESSON_STEPS[saved.step] ? saved.step : 0;
  switchSection("learn");
  showLessonStep();
  window.scrollTo(0, 0);
}

function renderLessonCard() {
  const saved = readStorage("lesson", {});
  $("lesson-card").hidden = Boolean(saved.done);
  $("lesson-start").textContent = saved.step > 0 ? T.lessonResume : T.lessonStart;
}

function initLearn() {
  $("lesson-start").addEventListener("click", openLesson);
  $("lesson-dismiss").addEventListener("click", () => {
    writeStorage("lesson", { step: 0, done: true });
    renderLessonCard();
    showToast(T.lessonDismissed);
  });
  $("lesson-again").addEventListener("click", () => {
    closePopup();
    if (game.running) finishGame("stopped");
    openLesson();
  });
  renderLessonCard();
}
