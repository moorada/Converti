// LAB: converter, personal 00–99 table and saved phrases.
const LAB_MAX_DIGITS = 100;
const LAB_IDEAS = 5;
const LAB_WORDS_PER_PAGE = 40;

const lab = { tab: "convert", number: "", parts: [], dictionary: "small", filter: "", limit: LAB_WORDS_PER_PAGE };

function createButton(className, text, onClick) {
  const button = createElement("button", className, text);
  button.type = "button";
  button.addEventListener("click", onClick);
  return button;
}

function showLabTab(tab) {
  lab.tab = tab;
  ["convert", "table", "saved"].forEach((name) => {
    $(`lab-tab-${name}`).setAttribute("aria-pressed", String(name === tab));
    $(`lab-panel-${name}`).hidden = name !== tab;
  });
  if (tab === "table") renderPegTable();
  if (tab === "saved") renderSaved();
}

/* ---------- Personal table ---------- */

function getPegs() {
  return { ...LANG.pegs, ...readStorage("pegs", {}) };
}

function composeFromPegs(number) {
  const pegs = getPegs();
  const parts = number.match(/\d{1,2}/g) || [];
  return parts.map((part) => cleanWord(pegs[part])).join(" ");
}

function renderPegTable() {
  const pegs = getPegs();
  const custom = readStorage("pegs", {});
  const keys = Object.keys(LANG.pegs).sort((a, b) => a.length - b.length || a.localeCompare(b));
  $("peg-grid").replaceChildren(...keys.map((key) => {
    const cell = createButton("peg", undefined, () => editPeg(key));
    cell.dataset.peg = key;
    cell.classList.toggle("is-custom", key in custom);
    cell.append(createElement("span", "peg-number", key), createElement("span", "peg-word", cleanWord(pegs[key])));
    return cell;
  }));
  $("peg-reset").hidden = Object.keys(custom).length === 0;
}

function editPeg(key) {
  const form = $("peg-form");
  form.hidden = false;
  form.dataset.peg = key;
  $("peg-label").textContent = T.tableEdit(key);
  $("peg-input").value = cleanWord(getPegs()[key]);
  $("peg-error").textContent = "";
  const words = [...new Set(getWords(dictionaries.small, key).map(cleanWord))].slice(0, 14);
  $("peg-suggestions").replaceChildren(...words.map((word) => createButton("chip", word, () => {
    $("peg-input").value = word;
    savePeg();
  })));
  form.scrollIntoView({ block: "nearest" });
  $("peg-input").focus();
  $("peg-input").select();
}

function closePegForm() {
  const key = $("peg-form").dataset.peg;
  $("peg-form").hidden = true;
  const cell = document.querySelector(`[data-peg="${key}"].peg`);
  if (cell) cell.focus();
}

function savePeg() {
  const key = $("peg-form").dataset.peg;
  const word = $("peg-input").value.trim().toLowerCase();
  if (!word) return;
  const { digits } = convert(word);
  if (digits !== key) {
    $("peg-error").textContent = T.tableWrong(word, digits, key);
    return;
  }
  const custom = readStorage("pegs", {});
  if (word === cleanWord(LANG.pegs[key])) delete custom[key];
  else custom[key] = word;
  writeStorage("pegs", custom);
  renderPegTable();
  closePegForm();
}

function resetPegs() {
  const previous = readStorage("pegs", {});
  writeStorage("pegs", {});
  renderPegTable();
  showToast(T.tableResetDone, T.undoReset, () => {
    writeStorage("pegs", previous);
    renderPegTable();
  });
}

function practicePegs() {
  switchSection("play");
  selectMode("numbers");
  const items = Object.keys(LANG.pegs).filter((key) => key.length === 2);
  startGame(shuffle(items).map((digits) => ({ digits, text: digits })));
}

/* ---------- Saved phrases ---------- */

function savePhrase(number, words) {
  const saved = readStorage("saved", []);
  if (saved.some((item) => item.number === number && item.words === words)) {
    showToast(T.alreadySaved);
    return;
  }
  if (writeStorage("saved", [{ number, words, note: "" }, ...saved])) showToast(T.saved);
}

function renderSaved() {
  const saved = readStorage("saved", []);
  $("saved-empty").hidden = saved.length > 0;
  $("saved-list").replaceChildren(...saved.map((item, index) => {
    const row = createElement("li", "phrase");
    const text = createElement("div", "phrase-text");
    text.append(createElement("strong", "", item.words), createElement("span", "phrase-number", item.number));
    const note = createElement("input", "saved-note");
    note.value = item.note || "";
    note.placeholder = T.savedNote;
    note.setAttribute("aria-label", `${T.savedNote} ${item.words}`);
    note.addEventListener("input", () => {
      const current = readStorage("saved", []);
      if (current[index]) {
        current[index].note = note.value;
        writeStorage("saved", current);
      }
    });
    const actions = createElement("div", "phrase-actions");
    actions.append(
      createButton("small-button", T.copy, () => copyText(`${item.words} = ${item.number}`)),
      createButton("small-button", T.remove, () => {
        const before = readStorage("saved", []);
        writeStorage("saved", before.filter((_, i) => i !== index));
        renderSaved();
        showToast(T.removed, T.undoRemove, () => {
          writeStorage("saved", before);
          renderSaved();
        });
      })
    );
    row.append(text, actions, note);
    return row;
  }));
}

/* ---------- Converter ---------- */

function createPhraseRow(number, words) {
  const row = createElement("li", "phrase");
  const text = createElement("div", "phrase-text");
  convert(words).words.forEach(({ word, digits }) => {
    const part = createElement("span", "phrase-word");
    part.append(createElement("strong", "", word), createElement("span", "phrase-digits", digits));
    text.append(part);
  });
  const actions = createElement("div", "phrase-actions");
  actions.append(
    createButton("small-button", T.copy, () => copyText(words)),
    createButton("small-button", T.save, () => savePhrase(number, words))
  );
  row.append(text, actions);
  return row;
}

function createPhraseList(number, phrases) {
  const list = createElement("ul", "phrase-list");
  list.append(...phrases.map((words) => createPhraseRow(number, words)));
  return list;
}

/** Under each letter that counts, the digit it gives. */
function createBreakdown(words) {
  const breakdown = createElement("div", "breakdown");
  words.forEach(({ segments }) => {
    const word = createElement("div", "breakdown-word");
    segments.forEach((segment) => {
      const part = createElement("span", segment.digits ? "sound" : "sound is-silent");
      part.append(createElement("span", "sound-letters", segment.text), createElement("span", "sound-digits", segment.digits || "\u00a0"));
      word.append(part);
    });
    breakdown.append(word);
  });
  return breakdown;
}

function renderWordResult(text) {
  const { words, digits } = convert(text);
  const result = createElement("div", "lab-block");
  result.append(createElement("p", "lab-label", T.wordValue), createElement("output", "lab-number", digits || "—"));

  result.append(createBreakdown(words));

  const unknown = words.filter(({ word }) => !isKnownWord(word)).map(({ word }) => word);
  if (unknown.length > 0 && dictionaryState.big === "ready") {
    result.append(createElement("p", "lab-note", T.unknownInLab(unknown.join(", "))));
  }
  if (digits) {
    const phrase = words.map(({ word }) => word).join(" ");
    const actions = createElement("div", "phrase-actions");
    actions.append(
      createButton("small-button", T.copy, () => copyText(digits)),
      createButton("small-button", T.save, () => savePhrase(digits, phrase))
    );
    result.append(actions);
  }
  $("lab-result-container").replaceChildren(result);
}

function renderNumberResult(number) {
  const container = $("lab-result-container");
  const table = createElement("div", "lab-block");
  table.append(createElement("h3", "", T.fromTable), createPhraseList(number, [composeFromPegs(number)]));

  const ideas = createElement("div", "lab-block");
  const phrases = suggestPhrases(number, LAB_IDEAS);
  const heading = createElement("div", "lab-block-head");
  heading.append(createElement("h3", "", T.ideas));
  if (phrases.length > 0) {
    heading.append(createButton("small-button", T.moreIdeas, () => {
      ideas.querySelector(".phrase-list").replaceWith(createPhraseList(number, suggestPhrases(number, LAB_IDEAS)));
    }));
    ideas.append(heading, createPhraseList(number, phrases));
  } else {
    ideas.append(heading, createElement("p", "lab-note", T.labNone));
  }

  const builder = createElement("div", "lab-block");
  builder.id = "lab-builder";
  container.replaceChildren(table, ideas, builder);
  Object.assign(lab, { number, parts: [], filter: "", limit: LAB_WORDS_PER_PAGE });
  renderBuilder();
}

function getBuilderCandidates(start) {
  const dictionary = dictionaries[lab.dictionary];
  const longest = Math.min(lab.number.length, start + getMaxCodeLength(dictionary));
  const filter = LANG.normalize(lab.filter.trim().toLowerCase());
  const candidates = [];
  for (let end = longest; end > start; end--) {
    const digits = lab.number.slice(start, end);
    getWords(dictionary, digits).forEach((entry) => {
      const word = cleanWord(entry);
      if (!filter || LANG.normalize(word.toLowerCase()).includes(filter)) candidates.push({ digits, word });
    });
  }
  return candidates;
}

function renderBuilder() {
  const builder = $("lab-builder");
  const covered = lab.parts.reduce((sum, part) => sum + part.digits.length, 0);
  const remaining = lab.number.slice(covered);
  const update = (changes) => {
    Object.assign(lab, { limit: LAB_WORDS_PER_PAGE }, changes);
    renderBuilder();
  };

  const head = createElement("div", "lab-block-head");
  head.append(createElement("h3", "", T.builder));
  if (lab.parts.length > 0) {
    const controls = createElement("div", "phrase-actions");
    controls.append(
      createButton("small-button", T.undo, () => update({ parts: lab.parts.slice(0, -1), filter: "" })),
      createButton("small-button", T.restart, () => update({ parts: [], filter: "" }))
    );
    head.append(controls);
  }

  const chosen = createElement("div", "builder-chosen");
  lab.parts.forEach((part, index) => {
    const chip = createButton("chip is-chosen", undefined, () => update({ parts: lab.parts.slice(0, index), filter: "" }));
    chip.setAttribute("aria-label", T.removeFrom(part.word));
    chip.append(part.word, createElement("span", "chip-digits", part.digits));
    chosen.append(chip);
  });
  if (remaining) {
    const rest = createElement("span", "builder-rest");
    rest.append(createElement("span", "", T.remaining), createElement("strong", "", remaining));
    chosen.append(rest);
  }
  builder.replaceChildren(head, createElement("p", "lab-note", T.builderHelp), chosen);

  if (!remaining) {
    builder.append(
      createElement("p", "builder-complete", T.complete),
      createPhraseList(lab.number, [lab.parts.map((part) => part.word).join(" ")])
    );
    return;
  }

  const tools = createElement("div", "builder-tools");
  const toggle = createElement("div", "segmented");
  [["small", T.common], ["big", T.all]].forEach(([name, label]) => {
    const button = createButton("", label, () => update({ dictionary: name }));
    button.setAttribute("aria-pressed", String(lab.dictionary === name));
    button.disabled = dictionaryState[name] === "loading";
    toggle.append(button);
  });
  const filter = createElement("input", "builder-filter");
  filter.id = "lab-filter";
  filter.type = "search";
  filter.value = lab.filter;
  filter.placeholder = T.filter;
  filter.setAttribute("aria-label", T.filter);
  const words = createElement("div", "builder-words");
  const renderWords = () => {
    const candidates = getBuilderCandidates(covered);
    words.replaceChildren(...candidates.slice(0, lab.limit).map(({ digits, word }) => {
      const chip = createButton("chip", undefined, () => update({ parts: [...lab.parts, { digits, word }], filter: "" }));
      chip.append(word, createElement("span", "chip-digits", digits));
      return chip;
    }));
    if (candidates.length === 0) words.append(createElement("p", "lab-note", T.noMatch));
    if (candidates.length > lab.limit) {
      words.append(createButton("small-button", T.moreWords(candidates.length - lab.limit), () => {
        lab.limit += LAB_WORDS_PER_PAGE * 2;
        renderWords();
      }));
    }
  };
  filter.addEventListener("input", () => {
    lab.filter = filter.value;
    lab.limit = LAB_WORDS_PER_PAGE;
    renderWords();
  });
  tools.append(toggle, filter);
  builder.append(tools, words);
  renderWords();
}

function runLabConversion() {
  const text = $("lab-unified-input").value.trim();
  $("lab-clear").hidden = text === "";
  const container = $("lab-result-container");
  if (!text) {
    container.replaceChildren(createElement("p", "lab-empty", T.labEmpty));
    return;
  }
  // Dates, phone numbers and amounts: spaces and punctuation between digits do not count.
  if (/^[\d\s.,:;/()+'-]+$/.test(text) && /\d/.test(text)) {
    const number = text.replace(/\D/g, "");
    if (number.length > LAB_MAX_DIGITS) {
      container.replaceChildren(createElement("p", "lab-empty", T.labTooLong(number.length, LAB_MAX_DIGITS)));
    } else {
      renderNumberResult(number);
    }
    return;
  }
  renderWordResult(text);
}

function initLab() {
  let pending = null;
  $("lab-unified-input").addEventListener("input", () => {
    clearTimeout(pending);
    pending = setTimeout(runLabConversion, 150);
  });
  $("lab-form").addEventListener("submit", (event) => {
    event.preventDefault();
    clearTimeout(pending);
    runLabConversion();
  });
  $("lab-clear").addEventListener("click", () => {
    $("lab-unified-input").value = "";
    runLabConversion();
    $("lab-unified-input").focus();
  });
  ["convert", "table", "saved"].forEach((name) => {
    $(`lab-tab-${name}`).addEventListener("click", () => showLabTab(name));
  });
  $("peg-form").addEventListener("submit", (event) => {
    event.preventDefault();
    savePeg();
  });
  $("peg-form").addEventListener("keydown", (event) => {
    if (event.key === "Escape") closePegForm();
  });
  $("peg-cancel").addEventListener("click", closePegForm);
  $("peg-reset").addEventListener("click", resetPegs);
  $("peg-practice").addEventListener("click", practicePegs);
  runLabConversion();
  showLabTab("convert");
}
