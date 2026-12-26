// English: Major System. Spelling does not tell the pronunciation, so words in the
// dictionary use the code of their real sounds; the rules below are for all the others.
window.CONVERTI_LANG = (() => {
  const isStart = (before) => before === "";

  const RULES = [
    [/^(kn|gn|pn)/, "2", isStart],
    [/^wr/, "4", isStart],
    [/^ps/, "0", isStart],
    [/^x/, "0", isStart],
    [/^gn$/, "2"],
    [/^mb$/, "3"],
    [/^bt$/, "1"],
    [/^(tion|ssion|sion|cian)/, "62"],
    [/^(ci|ti)(?=(al|ous|ent|ence))/, "6"],
    [/^tch/, "6"],
    [/^sch/, "07"],
    [/^sc(?=[eiy])/, "0"],
    [/^dge?/, "6", (before, rest) => /^dg[eiy]/.test(rest)],
    [/^gh/, "7", isStart],
    [/^gh/, ""],
    [/^(ch|sh)/, "6"],
    [/^ph/, "8"],
    [/^th/, "1"],
    [/^ng$/, "27"],
    [/^ngs$/, "270"],
    [/^ng(?=(ing|er|ed|s)$)/, "27"],
    [/^cc(?=[eiy])/, "70"],
    [/^c(?=[eiy])/, "0"],
    [/^(g+)(?=[eiy])/, "6", (before, rest) => !rest.startsWith("gg")],
    [/^(c+k?|k+|qu?|g+)/, "7"],
    [/^x/, "70"],
    [/^j/, "6"],
    [/^(s+|z+)/, "0"],
    [/^(t+|d+)/, "1"],
    [/^n+/, "2"],
    [/^m+/, "3"],
    [/^r+/, "4"],
    [/^l+/, "5"],
    [/^(f+|v+)/, "8"],
    [/^(p+|b+)/, "9"]
  ];

  // Which digits a group of letters can stand for: used to show where a known code comes from.
  const GRAPHEMES = {
    b: ["9", ""], c: ["7", "0", "6", ""], d: ["1", "6", ""], f: ["8"], g: ["7", "6", ""], j: ["6", ""],
    k: ["7", ""], l: ["5", "", "4"], m: ["3", ""], n: ["2", "27", ""], p: ["9", ""], q: ["7"], r: ["4", ""],
    s: ["0", "6", ""], t: ["1", "6", ""], v: ["8"], x: ["70", "0", "76", "7"], z: ["0", "6", "10"],
    cc: ["7", "70", "6"], gg: ["7", "6", "76"], ss: ["0", "6"], zz: ["0", "10"], ll: ["5", ""],
    ch: ["6", "7"], sh: ["6"], th: ["1", ""], ph: ["8"], gh: ["7", "8", ""], ck: ["7"], tch: ["6"], dg: ["6"],
    ng: ["27", "2", "26"], qu: ["7"], sch: ["6", "07"], sc: ["0", "6"]
  };

  /** Match the letters of a word to a code, leaving as few silent consonants as possible. */
  function splitByCode(word, code) {
    const memo = new Map();
    const isDoubled = (text) => text.length === 2 && text[0] === text[1];

    function best(index, position) {
      if (index === word.length) return position === code.length ? { cost: 0, segments: null } : null;
      const key = index * 100 + position;
      if (memo.has(key)) return memo.get(key);
      let result = null;
      for (let length = 3; length >= 1; length--) {
        const text = word.slice(index, index + length);
        if (text.length < length) continue;
        const options = GRAPHEMES[text] || (isDoubled(text) && GRAPHEMES[text[0]]) || (length === 1 ? [""] : null);
        if (!options) continue;
        const isConsonant = Boolean(GRAPHEMES[text] || GRAPHEMES[text[0]]);
        for (const digits of options) {
          if (!code.startsWith(digits, position)) continue;
          const tail = best(index + length, position + digits.length);
          if (!tail) continue;
          const cost = tail.cost + (isConsonant && digits === "" ? 1 : 0) + options.indexOf(digits) * 0.1;
          if (!result || cost < result.cost) result = { cost, segments: { text, digits, next: tail.segments } };
        }
      }
      memo.set(key, result);
      return result;
    }

    const found = best(0, 0);
    // Rare spellings such as "one" or "colonel": show the whole word with its code.
    if (!found) return [{ text: word, digits: code }];
    const segments = [];
    for (let item = found.segments; item; item = item.next) segments.push({ text: item.text, digits: item.digits });
    return segments;
  }

  const HINTS = {
    "0": "S, Z",
    "1": "T, D, TH",
    "2": "N",
    "3": "M",
    "4": "R",
    "5": "L",
    "6": "CH, SH, J",
    "7": "K, hard G",
    "8": "F, V",
    "9": "P, B"
  };
  const PEGS = {
    "0": "sea", "1": "tea", "2": "knee", "3": "ham", "4": "ear",
    "5": "owl", "6": "shoe", "7": "cow", "8": "ivy", "9": "bee",
    "00": "sauce", "01": "seed", "02": "sun", "03": "swim", "04": "zero",
    "05": "seal", "06": "sash", "07": "sock", "08": "sofa", "09": "soap",
    "10": "dice", "11": "toad", "12": "tuna", "13": "team", "14": "door",
    "15": "doll", "16": "dish", "17": "duck", "18": "dove", "19": "tape",
    "20": "nose", "21": "net", "22": "onion", "23": "gnome", "24": "winner",
    "25": "nail", "26": "inch", "27": "neck", "28": "knife", "29": "nap",
    "30": "mouse", "31": "moth", "32": "moon", "33": "mime", "34": "hammer",
    "35": "mule", "36": "match", "37": "mug", "38": "movie", "39": "map",
    "40": "rose", "41": "rat", "42": "rain", "43": "ram", "44": "rower",
    "45": "roll", "46": "arch", "47": "rock", "48": "roof", "49": "rope",
    "50": "lace", "51": "lady", "52": "lion", "53": "lamb", "54": "lawyer",
    "55": "lily", "56": "leash", "57": "lock", "58": "leaf", "59": "lip",
    "60": "cheese", "61": "sheet", "62": "chain", "63": "jam", "64": "chair",
    "65": "shell", "66": "judge", "67": "chalk", "68": "chef", "69": "ship",
    "70": "goose", "71": "cat", "72": "coin", "73": "comb", "74": "car",
    "75": "glue", "76": "cage", "77": "cake", "78": "cave", "79": "cup",
    "80": "vase", "81": "foot", "82": "phone", "83": "foam", "84": "fire",
    "85": "flea", "86": "fish", "87": "fig", "88": "five", "89": "vibe",
    "90": "bus", "91": "bat", "92": "pen", "93": "bomb", "94": "bear",
    "95": "ball", "96": "beach", "97": "book", "98": "beef", "99": "pipe"
  };

  // Per ogni cifra, un appiglio per ricordarla e parole che contengono solo quel suono.
  const LESSON = {
    "1": { hint: "A T has one leg.", words: ["tie", "day", "the"] },
    "2": { hint: "An N has two legs.", words: ["no", "knee", "new"] },
    "3": { hint: "An M has three legs.", words: ["me", "home", "ham"] },
    "4": { hint: "Four ends in R.", words: ["ear", "row", "hero"] },
    "5": { hint: "L is 50 in Roman numerals.", words: ["oil", "low", "eel"] },
    "6": { hint: "A J in the mirror looks a bit like a 6.", words: ["shoe", "jaw", "chew"] },
    "7": { hint: "Two 7s joined together make a K.", words: ["key", "go", "cow"] },
    "8": { hint: "A handwritten f has two loops, like an 8.", words: ["foe", "ivy", "view"] },
    "9": { hint: "A P is a 9 in the mirror.", words: ["pie", "boy", "ape"] },
    "0": { hint: "Zero starts with Z.", words: ["sea", "zoo", "ice"] }
  };

  return {
    code: "en",
    hints: HINTS,
    pegs: PEGS,
    lesson: LESSON,
    extraWords: [],
    usesPronunciation: true,
    databaseName: "converti-en",
    dictionaryPath: "dictionaries/en/",
    dictionaryVersions: { big: 2, small: 2 },
    normalize: (word) => stripAccents(word).replace(/['’]/g, ""),
    splitWord: (word, knownCode) => {
      const plain = stripAccents(word).replace(/['’]/g, "");
      const segments = knownCode === undefined ? splitWordSounds(plain, RULES) : splitByCode(plain, knownCode);
      return alignToOriginal(word, segments);
    },
    ui: {
    locale: "en",
    modeNumbers: "From numbers", modeWords: "From words", play: "Play", lab: "Lab",
    startNumbers: "Start from numbers", startWords: "Start from words",
    minutes: (n) => (n === 0 ? "No timer" : `${n} min`),
    level: (n) => `Level ${n}`,
    fixedLevel: (n) => `${n} ${n === 1 ? "sound" : "sounds"}`,
    progressiveHelp: "Start with one sound and add another every 3 right answers.",
    fixedHelp: (n) => `Every question will have ${n} ${n === 1 ? "sound" : "sounds"}.`,
    record: (n) => `Your best with these settings: ${n}`,
    install: "Install the app", installIos: "To install it on iPhone: tap Share, then “Add to Home Screen”.",
    reviewButton: (n) => `Practice mistakes (${n})`,
    wordPlaceholder: "Type one or more words", numberPlaceholder: "Type the number",
    questionNumbers: "Find words with these sounds", questionWords: "What number is it?",
    left: (n) => `${n} left`,
    correct: (a, b) => `Right! ${a} = ${b}`,
    levelUp: (n) => `Level ${n}!`,
    useWords: "Answer with words, not digits.",
    useDigits: "Answer with digits only.",
    noSounds: (word) => `“${word}” has no sounds that stand for a digit.`,
    wrongWord: (word, got, need) => `“${word}” is ${got}. You need ${need}.`,
    wrongNumber: (hints) => `Not yet. Check: ${hints}`,
    wrongLength: (n) => `There are ${n} sounds to convert.`,
    unknownWord: (words) => `The sounds are right, but this isn’t in the dictionary: ${words}`,
    skipped: (a, b) => `One answer for ${a}: ${b}`,
    endTime: "Time’s up", endStopped: "Game stopped", endDone: "Practice finished",
    points: (n) => `${n} ${n === 1 ? "point" : "points"}`,
    newRecord: "New best score!",
    accuracy: (n) => `Accuracy ${n}%`, bestStreak: (n) => `Best streak ${n}`,
    toReview: "To practice", again: "Play again", share: "Share your score",
    shareText: (points, url) => `I got ${points} in CONVERTI, the game that turns numbers into words.\nCan you beat me? ${url}`,
    copied: "Copied!", copyFailed: "Couldn’t copy. Select the text by hand.",
    loadFailed: "Some words couldn’t be downloaded. You can play, but with a smaller dictionary.",
    retry: "Try again",
    importDone: "Dictionary imported.", importUnsaved: "Dictionary imported but not saved, so it only works for this visit.",
    importFailed: "Couldn’t read the file.",
    labEmpty: "Type a number to find words that help you remember it, or a word to see its number.",
    labTooLong: (n, max) => `That number has ${n} digits. The limit is ${max}.`,
    labNone: "No combination found.",
    wordValue: "Number", copy: "Copy", save: "Save", saved: "Added to Saved.", alreadySaved: "You’ve already saved this.",
    unknownInLab: (words) => `Not in the dictionary: ${words}. The number is a guess based on spelling.`,
    fromTable: "From your 00–99 table", ideas: "Ready-made ideas", moreIdeas: "More ideas",
    builder: "Build your own", builderHelp: "Pick one word at a time. The number gets shorter until it’s all covered.",
    remaining: "Left to cover", complete: "Number complete!",
    common: "Common words", all: "All words", filter: "Search these words", undo: "Back", restart: "Start over",
    moreWords: (n) => `Show more (${n})`, noMatch: "No word fits. Try “All words” or go back.",
    removeFrom: (word) => `Remove ${word} and the words after it`,
    tableEdit: (n) => `Your word for ${n}`, tableSave: "Save", tableCancel: "Cancel",
    tableWrong: (word, got, need) => `“${word}” is ${got || "no digits"}, not ${need}.`,
    tableSuggestions: "Suggestions", tableReset: "Restore the original words", tableResetDone: "Table restored.", undoReset: "Undo restore",
    lessonStart: "Start the lesson", lessonResume: "Continue the lesson", lessonDismissed: "You can find the lesson under “?”.",
    lessonStep: (n, total) => `Step ${n} of ${total}`,
    lessonIntro: "Each digit is a consonant sound. Vowels don’t count. Let’s start with two digits.",
    lessonTry: "Try it", lessonNext: "Continue",
    lessonWrong: (word, digits) => `Not quite: ${word} is ${digits}.`,
    lessonDone: "You know all ten digits!", lessonDoneText: "Now for some practice. Starting from words is easier, then try numbers.",
    lessonPlay: "Play from words",
    dailyTitle: "Daily challenge", dailyNumber: (n) => `Daily challenge #${n}`,
    dailyTomorrow: "A new one arrives tomorrow.",
    dailyPlay: "Play", dailyResume: "Continue", dailyShareButton: "Share",
    dailyStreak: (n) => `${n} ${n === 1 ? "day" : "days in a row"}`,
    dailyScore: (n, total) => `${n} of ${total} on the first try`,
    dailyPaused: "You can continue the challenge until midnight.",
    dailyShare: (n, marks, streak, url) => `CONVERTI challenge #${n}\n${marks}${streak > 1 ? `\n${streak} days in a row` : ""}\n${url}`,
    savedEmpty: "Phrases you save from the converter appear here, with a note about what they’re for.",
    savedNote: "What’s it for? (optional)", remove: "Delete", removed: "Deleted.", undoRemove: "Undo"
  }
  };
})();
