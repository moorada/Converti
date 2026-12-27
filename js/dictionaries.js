// Dizionari, conversione con la lingua attiva e ricerca di frasi per un numero.
const LANG = window.CONVERTI_LANG;
const T = LANG.ui;

// "big" riconosce le parole esistenti, "small" contiene quelle comuni.
// Nei file ogni codice ha le parole unite da "|", dalla più comune: è molto più veloce
// da leggere di tanti elenchi separati. I dizionari importati usano invece elenchi.
const dictionaries = { small: {}, big: {} };
const dictionaryState = { small: "loading", big: "loading" };
// Solo per i dizionari importati, che possono contenere espressioni di più parole.
let importedWords = null;
let knownCodes = null;
let indexedDBInstance = null;

/* ---------- Memoria locale ---------- */

function storageKey(name) {
  return `converti:${LANG.code}:${name}`;
}

function readStorage(name, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey(name)));
    return value === null ? fallback : value;
  } catch (err) {
    return fallback;
  }
}

function writeStorage(name, value) {
  try {
    localStorage.setItem(storageKey(name), JSON.stringify(value));
    return true;
  } catch (err) {
    console.warn("Storage not available:", err);
    return false;
  }
}

/* ---------- Conversione ---------- */

function convert(text) {
  return convertText(text, LANG, knownCodes);
}

function cleanWord(word) {
  return String(word).replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
}

function getWords(dictionary, code) {
  const words = dictionary[code];
  if (!words) return [];
  return typeof words === "string" ? words.split("|") : words;
}

function getAllWords(dictionary) {
  return Object.keys(dictionary).flatMap((code) => getWords(dictionary, code));
}

/** Words are filed by code, so only those with the same sounds need checking. */
function isKnownWord(word) {
  // In francese "l'eau" vale se esiste "eau".
  const base = LANG.elision ? word.replace(LANG.elision, "") : word;
  if (base !== word && isKnownWord(base)) return true;
  const target = LANG.normalize(word.toLowerCase());
  if (importedWords && importedWords.has(target)) return true;
  const code = convert(word).digits || "-";
  return Object.values(dictionaries).some((dictionary) =>
    getWords(dictionary, code).some((entry) => LANG.normalize(cleanWord(entry).toLowerCase()) === target));
}

/* ---------- Caricamento ---------- */

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(LANG.databaseName, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("dicts")) {
        request.result.createObjectStore("dicts", { keyPath: "name" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function getDictionaryRecordFromDB(name) {
  return new Promise((resolve, reject) => {
    const request = indexedDBInstance.transaction("dicts", "readonly").objectStore("dicts").get(name);
    request.onsuccess = () => {
      const record = request.result || null;
      if (record && typeof record.data === "string") record.data = JSON.parse(record.data);
      resolve(record);
    };
    request.onerror = () => reject(request.error);
  });
}

function saveDictionaryToDB(name, data, source) {
  return new Promise((resolve, reject) => {
    if (!indexedDBInstance) {
      reject(new Error("IndexedDB not available"));
      return;
    }
    const tx = indexedDBInstance.transaction("dicts", "readwrite");
    tx.objectStore("dicts").put({ name, data: JSON.stringify(data), source, version: LANG.dictionaryVersions[name] });
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error);
  });
}

async function trySaveDictionary(name, data, source) {
  try {
    await saveDictionaryToDB(name, data, source);
  } catch (err) {
    console.warn(`Could not cache dictionary "${name}":`, err);
  }
}

function getRequiredEntries() {
  return [...Object.entries(LANG.pegs), ...LANG.extraWords];
}

/** Copies saved before versioning do not say whether the user imported them. */
function isCustomDictionaryRecord(name, record) {
  if (record.source) return record.source === "custom";
  if (!LANG.legacy) return false;

  const addedWords = new Set([...LANG.legacy.addedWords, ...getRequiredEntries().map(([, word]) => word)]);
  let count = 0;
  getAllWords(record.data).forEach((word) => {
    if (!addedWords.has(word)) count++;
  });
  return !LANG.legacy.wordCounts[name].includes(count);
}

/** Build { digits: [words] }. Words without sounds go under "-": they exist but have no digits. */
function buildDictionaryFromWords(words) {
  const sets = {};
  const add = (key, word) => {
    if (!sets[key]) sets[key] = new Set();
    sets[key].add(word);
  };
  words.forEach((word) => add(convert(word).digits || "-", word));
  getRequiredEntries().forEach(([key, word]) => add(key, word));
  return Object.fromEntries(Object.entries(sets).map(([key, set]) => [key, [...set]]));
}

async function downloadDictionary(name) {
  const url = `${document.documentElement.dataset.root}${LANG.dictionaryPath}${name}Dictionary.json?v=${LANG.dictionaryVersions[name]}`;
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
    const data = await response.json();
    return Object.keys(data).length > 0 ? data : null;
  } catch (err) {
    console.warn(`Could not download dictionary "${name}":`, err);
    return null;
  }
}

/**
 * User-imported copy, up-to-date cached copy, or download. A failed download is
 * never saved, so the next visit tries again.
 */
async function loadDictionary(name) {
  let record = null;
  if (indexedDBInstance) {
    try {
      record = await getDictionaryRecordFromDB(name);
    } catch (err) {
      console.warn(`Could not read cached dictionary "${name}":`, err);
    }
  }

  if (record && record.data) {
    const isCurrent = record.source && record.version === LANG.dictionaryVersions[name];
    if (isCurrent) return { data: record.data, complete: true };
    if (isCustomDictionaryRecord(name, record)) {
      // Le regole possono essere cambiate: ricalcoliamo i codici delle parole importate.
      const data = buildDictionaryFromWords(getAllWords(record.data));
      await trySaveDictionary(name, data, "custom");
      return { data, complete: true };
    }
  }

  const downloaded = await downloadDictionary(name);
  if (downloaded) {
    await trySaveDictionary(name, downloaded, "default");
    return { data: downloaded, complete: true };
  }

  const oldWords = record && record.data ? getAllWords(record.data) : [];
  const complete = oldWords.length > getRequiredEntries().length + 10;
  return { data: buildDictionaryFromWords(complete ? oldWords : []), complete };
}

function setDictionary(name, { data: loaded, complete }) {
  // Solo nell'app Android (js/app-words.js); le parole importate dall'utente non si toccano.
  const isImportedList = Object.values(loaded).some((words) => typeof words !== "string");
  const data = window.removeAppBlockedWords && !isImportedList
    ? window.removeAppBlockedWords(loaded, LANG.code)
    : loaded;
  dictionaries[name] = data;
  dictionaryState[name] = complete ? "ready" : "failed";
  maxCodeLengths.delete(data);

  if (name === "big") {
    importedWords = isImportedList
      ? new Set(getAllWords(data).flatMap((word) => cleanWord(word).toLowerCase().split(" ").map(LANG.normalize)))
      : null;
  }

  // Finché il grande non arriva, il comune basta a riconoscere molte parole.
  if (!LANG.usesPronunciation || (name === "small" && dictionaryState.big === "ready")) return;
  const codes = new Map();
  Object.keys(data).forEach((key) => {
    getWords(data, key).forEach((word) => codes.set(word, key === "-" ? "" : key));
  });
  knownCodes = codes;
}

/** Load the common dictionary first, so the page is usable while the full one arrives. */
async function loadDictionaries(onChange) {
  try {
    indexedDBInstance = await openDatabase();
  } catch (err) {
    indexedDBInstance = null;
    console.warn("IndexedDB not available, dictionaries will not be cached:", err);
  }
  setDictionary("small", await loadDictionary("small"));
  onChange();
  setDictionary("big", await loadDictionary("big"));
  onChange();
}

async function importDictionary(file, name) {
  const words = (await file.text()).split(/\r?\n/).map((line) => line.trim()).filter((line) => line !== "");
  if (words.length === 0) throw new Error("Empty dictionary");
  const data = buildDictionaryFromWords(words);
  setDictionary(name, { data, complete: true });
  try {
    await saveDictionaryToDB(name, data, "custom");
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

function exportDictionary(name) {
  const text = [...new Set(getAllWords(dictionaries[name]))].join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `converti-${LANG.code}-${name}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/* ---------- Frasi per un numero ---------- */

const maxCodeLengths = new WeakMap();

function getMaxCodeLength(dictionary) {
  if (!maxCodeLengths.has(dictionary)) {
    let longest = 0;
    Object.keys(dictionary).forEach((key) => {
      if (key.length > longest) longest = key.length;
    });
    maxCodeLengths.set(dictionary, longest);
  }
  return maxCodeLengths.get(dictionary);
}

/** Fewest words needed to cover the number from each position to the end (Infinity if impossible). */
function getMinimumWords(number, dictionary) {
  const longest = getMaxCodeLength(dictionary);
  const minimum = Array(number.length + 1).fill(Infinity);
  minimum[number.length] = 0;
  for (let start = number.length - 1; start >= 0; start--) {
    for (let end = start + 1; end <= Math.min(number.length, start + longest); end++) {
      if (minimum[end] + 1 < minimum[start] && dictionary[number.slice(start, end)]) {
        minimum[start] = minimum[end] + 1;
      }
    }
  }
  return minimum;
}

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/** Words are sorted from the most familiar: the higher the preference, the more those win. */
function pickFamiliar(words, preference) {
  return words[Math.floor(Math.random() ** preference * words.length)];
}

function composePhrase(number, dictionary, minimum, extraWords, preference = 1.4) {
  const longest = getMaxCodeLength(dictionary);
  const words = [];
  let slack = extraWords;
  let start = 0;
  while (start < number.length) {
    const options = [];
    for (let end = start + 1; end <= Math.min(number.length, start + longest); end++) {
      const waste = minimum[end] + 1 - minimum[start];
      if (waste <= slack && dictionary[number.slice(start, end)]) options.push({ end, waste });
    }
    const option = pickRandom(options);
    words.push(cleanWord(pickFamiliar(getWords(dictionary, number.slice(start, option.end)), preference)));
    slack -= option.waste;
    start = option.end;
  }
  return words.join(" ");
}

/** Up to `count` different phrases, preferring few, familiar words and no repetitions. */
function suggestPhrases(number, count) {
  for (const name of ["small", "big"]) {
    const minimum = getMinimumWords(number, dictionaries[name]);
    if (minimum[0] === Infinity) continue;
    const phrases = new Set();
    const usedWords = new Set();
    for (let attempt = 0; attempt < count * 16 && phrases.size < count; attempt++) {
      const phrase = composePhrase(number, dictionaries[name], minimum, attempt < count * 3 ? 0 : 1, 2);
      const words = phrase.split(" ");
      // All'inizio cerchiamo frasi fatte di parole tutte diverse tra loro.
      const repeats = words.some((word) => usedWords.has(word)) || new Set(words).size < words.length;
      if (repeats && attempt < count * 11) continue;
      phrases.add(phrase);
      words.forEach((word) => usedWords.add(word));
    }
    return [...phrases];
  }
  return [];
}
