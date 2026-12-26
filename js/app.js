// Avvio, navigazione, finestre e avvisi.
let toastTimer = null;
let openedPopup = null;
let popupOpener = null;

function showToast(message, actionLabel, action) {
  const toast = $("custom-alert");
  toast.replaceChildren(createElement("span", "", message));
  if (action) {
    toast.append(createButton("toast-action", actionLabel, () => {
      toast.style.display = "none";
      action();
    }));
  }
  toast.style.display = "flex";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.style.display = "none";
  }, action ? 7000 : 2500);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(T.copied);
  } catch (err) {
    showToast(T.copyFailed);
  }
}

function switchSection(name) {
  const isPlay = name === "play";
  $("play-section").classList.toggle("active", isPlay);
  $("lab-section").classList.toggle("active", name === "lab");
  $("learn-section").classList.toggle("active", name === "learn");
  $("lab-toggle").textContent = isPlay ? T.lab : T.play;
  setGamePaused(!isPlay);
  updateSoundTable();
  renderLessonCard();
  if (isPlay && game.running) $("answer-input").focus();
}

function updateSoundTable() {
  $("play-footer").hidden = !$("show-table").checked;
  fitBoard();
}

function openPopup(popup, opener) {
  popupOpener = opener;
  openedPopup = popup;
  popup.style.display = "block";
  $("overlay").style.display = "block";
  setGamePaused(true);
  popup.querySelector("[data-close-popup]").focus();
}

function closePopup() {
  if (!openedPopup) return;
  openedPopup.style.display = "none";
  $("overlay").style.display = "none";
  openedPopup = null;
  setGamePaused(!$("play-section").classList.contains("active"));
  if (popupOpener) popupOpener.focus();
}

function trapPopupFocus(event) {
  if (!openedPopup) return;
  if (event.key === "Escape") {
    closePopup();
  } else if (event.key === "Tab") {
    const items = [...openedPopup.querySelectorAll("a[href], button, input:not([type=file])")].filter((item) => item.offsetParent);
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
}

function renderLoadingState() {
  const message = $("loading-message");
  // Il dizionario grande arriva in sottofondo: avvisiamo solo se qualcosa va storto.
  const hasFailed = Object.values(dictionaryState).includes("failed");
  message.replaceChildren();
  if (hasFailed) {
    message.append(T.loadFailed, createButton("dictionary-retry-button", T.retry, () => window.location.reload()));
  }
  message.style.display = hasFailed ? "block" : "none";
}

function initDictionarySettings() {
  ["big", "small"].forEach((name) => {
    $(`export-${name}`).addEventListener("click", () => exportDictionary(name));
    $(`import-${name}`).addEventListener("click", () => $(`import-file-${name}`).click());
    $(`import-file-${name}`).addEventListener("change", async (event) => {
      const [file] = event.target.files;
      event.target.value = "";
      if (!file) return;
      try {
        showToast(await importDictionary(file, name) ? T.importDone : T.importUnsaved);
        renderLoadingState();
        renderGameSettings();
      } catch (err) {
        console.error(err);
        showToast(T.importFailed);
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", async () => {
  const preferences = readStorage("preferences", {});
  // "checkWords" è la chiave usata dalle versioni precedenti.
  $("check-words").checked = preferences.checkWords ?? (localStorage.getItem("checkWords") !== "false");
  $("show-table").checked = preferences.showTable ?? true;
  ["check-words", "show-table"].forEach((id) => {
    $(id).addEventListener("change", () => {
      writeStorage("preferences", { checkWords: $("check-words").checked, showTable: $("show-table").checked });
      updateSoundTable();
    });
  });

  $("help-icon").addEventListener("click", (event) => openPopup($("help-popup"), event.currentTarget));
  $("settings-icon").addEventListener("click", (event) => openPopup($("settings-popup"), event.currentTarget));
  $("overlay").addEventListener("click", closePopup);
  document.querySelectorAll("[data-close-popup]").forEach((button) => button.addEventListener("click", closePopup));
  document.addEventListener("keydown", trapPopupFocus);
  $("lab-toggle").addEventListener("click", () => {
    switchSection($("play-section").classList.contains("active") ? "lab" : "play");
  });

  initGame();
  initDaily();
  initLearn();
  initLab();
  initDictionarySettings();
  switchSection("play");
  renderLoadingState();
  await loadDictionaries(() => {
    renderLoadingState();
    if (!game.running) renderGameSettings();
    // Aggiorna un risultato chiesto prima che il dizionario fosse pronto, senza perdere una frase in corso.
    if ($("lab-unified-input").value && lab.parts.length === 0) runLabConversion();
  });
});
