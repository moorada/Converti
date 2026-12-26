// Italiano: "conversione fonetica".
window.CONVERTI_LANG = (() => {
  // "gl" davanti a "i" è dura (g + l) in glicine, geroglifico, negligente, anglicano...
  const hasHardGl = (before, rest) =>
    (before === "" && /^gli([cfpstu]|a$|om)/.test(rest))
    || before.endsWith("n")
    || (before.endsWith("ne") && rest.startsWith("glig"))
    || (before === "si" && /^gli(no|amo|ate)?$/.test(rest))
    || (rest.startsWith("glif") && before !== "ma" && before !== "fo")
    || /^glic(em|er|in|id|og|os|op|or)/.test(rest)
    || (/^glicol/.test(rest) && !before.endsWith("coni"));
  const FOREIGN_J = /^(jazz|jeans|jeep|jet|jingle|job|jogging|joint|joker|jolly|joystick|judo|juke|jumbo|jungle|junior)/;

  const RULES = [
    [/^x/, "70"],
    [/^sc(?=[ei])/, "0"],
    [/^(s+|z+)/, "0"],
    [/^(t+|d+)/, "1"],
    [/^gn/, "2"],
    [/^n+/, "2"],
    [/^m+/, "3"],
    [/^r+/, "4"],
    [/^gl(?=i)/, "5", (before, rest) => !hasHardGl(before, rest)],
    [/^l+/, "5"],
    // Parole inglesi in cui la C dolce si legge S.
    [/^c(?=e)/, "0", (before) => /(influen|freelan|performan)$/.test(before)],
    [/^(c+|g+)(?=[ei])/, "6"],
    [/^j/, "6", (before, rest) => before === "" && FOREIGN_J.test(rest)],
    [/^j/, "6", (before) => before === "emo"],
    [/^(c*q+|c+k?h?|g+h?|k+)/, "7"],
    [/^(f+|v+)/, "8"],
    [/^(p+|b+)/, "9"]
  ];

  const HINTS = {
    "0": "S, SC, Z",
    "1": "T, D",
    "2": "N, GN",
    "3": "M",
    "4": "R",
    "5": "L, GL",
    "6": "C, G (dolci)",
    "7": "C, G (dure), K",
    "8": "F, V",
    "9": "P, B"
  };
  const PEGS = {
    "0": "sci", "1": "tè", "2": "anna", "3": "amo", "4": "re",
    "5": "ali", "6": "ciao", "7": "oca", "8": "ufo", "9": "ape",
    "00": "sasso", "01": "sedia", "02": "zaino", "03": "sim", "04": "zorro",
    "05": "sella", "06": "saggio", "07": "secchio", "08": "sofia", "09": "seppia",
    "10": "tasso", "11": "dadi", "12": "tonno", "13": "dama", "14": "toro",
    "15": "tela", "16": "doccia", "17": "tacchi", "18": "duff", "19": "topo",
    "20": "naso", "21": "nido", "22": "nonno", "23": "nemo", "24": "nero",
    "25": "anello", "26": "noci", "27": "nico", "28": "neve", "29": "nube",
    "30": "mazza", "31": "moto", "32": "mina", "33": "mamma", "34": "muro",
    "35": "mela", "36": "mocio", "37": "mago", "38": "muffa", "39": "mappa",
    "40": "razzo", "41": "rete", "42": "rana", "43": "ramo", "44": "orrore",
    "45": "rullo", "46": "riccio", "47": "riga", "48": "raf", "49": "rabbia",
    "50": "lisa", "51": "latte", "52": "lana", "53": "lama", "54": "lira",
    "55": "lollo", "56": "luce", "57": "luca", "58": "lava", "59": "lupo",
    "60": "cesso", "61": "cidi (cd)", "62": "cina", "63": "gemma", "64": "gerry",
    "65": "giolli (jolly)", "66": "ciccio", "67": "giak (jack)", "68": "ciuffo", "69": "giubba",
    "70": "gas", "71": "gatto", "72": "cane", "73": "gomma", "74": "carro",
    "75": "gallo", "76": "cuccia", "77": "cacca", "78": "caffè", "79": "cubo",
    "80": "vaso", "81": "fede", "82": "fon (phon)", "83": "fiamme", "84": "faro",
    "85": "vela", "86": "faccia", "87": "vacca", "88": "fave", "89": "fibbia",
    "90": "pizza", "91": "piede", "92": "pane", "93": "piuma", "94": "pera",
    "95": "palla", "96": "buccia", "97": "pacco", "98": "puffo", "99": "papà"
  };

  // Varianti sempre accettate, oltre alla tabella.
  const EXTRA_WORDS = [["16", "digei (dj)"], ["55", "lolla"], ["620", "gins (jeans)"], ["78", "caffe"], ["99", "papa"], ["1", "te"]];

  // Le copie salvate prima del versionamento non dicono se sono originali o importate
  // dall'utente. Riconosciamo le originali dal numero di parole (escluse quelle aggiunte
  // dal codice) dei dizionari pubblicati finora; 0 indica una copia rimasta vuota.
  const LEGACY_ADDED_WORDS = ["jolly", "jack", "cd", "phon"];
  const LEGACY_DEFAULT_WORD_COUNTS = {
    big: [0, 952730, 952733, 952738, 952739, 986532, 986587],
    small: [0, 1099, 1132, 1146, 2481, 2563, 2568, 2569]
  };

  // Per ogni cifra, un appiglio per ricordarla e parole che contengono solo quel suono.
  const LESSON = {
    "1": { hint: "La T ha una gamba sola.", words: ["tè", "dio", "due"] },
    "2": { hint: "La N ha due gambe.", words: ["neo", "anno", "uno"] },
    "3": { hint: "La M ha tre gambe.", words: ["amo", "mio", "uomo"] },
    "4": { hint: "C’è una R in quattRo.", words: ["re", "oro", "aria"] },
    "5": { hint: "In numeri romani L è 50.", words: ["ali", "aglio", "olio"] },
    "6": { hint: "La G somiglia a un 6. Vale solo il suono dolce.", words: ["ciao", "oggi", "gioia"] },
    "7": { hint: "Due 7 uniti formano una K. Vale solo il suono duro.", words: ["eco", "occhio", "acqua"] },
    "8": { hint: "La f in corsivo ha due anelli, come l’8.", words: ["uva", "ufo", "via"] },
    "9": { hint: "La P è un 9 allo specchio.", words: ["ape", "boa", "buio"] },
    "0": { hint: "Zero inizia con la Z.", words: ["zio", "sei", "ascia"] }
  };

  return {
    code: "it",
    hints: HINTS,
    pegs: PEGS,
    lesson: LESSON,
    extraWords: EXTRA_WORDS,
    legacy: { addedWords: LEGACY_ADDED_WORDS, wordCounts: LEGACY_DEFAULT_WORD_COUNTS },
    databaseName: "twoDictDB",
    dictionaryPath: "dictionaries/",
    // Da aumentare quando cambia il file: chi ha una copia salvata scarica la nuova.
    dictionaryVersions: { big: 3, small: 3 },
    normalize: (word) => stripAccents(word).replace(/y/g, "i"),
    splitWord: (word) => alignToOriginal(word, splitWordSounds(stripAccents(word).replace(/y/g, "i"), RULES)),
    ui: {
    locale: "it",
    modeNumbers: "Da numeri", modeWords: "Da parole", play: "Gioca", lab: "Lab",
    startNumbers: "Inizia da numeri", startWords: "Inizia da parole",
    minutes: (n) => (n === 0 ? "Senza tempo" : `${n} min`),
    level: (n) => `Livello ${n}`,
    fixedLevel: (n) => `${n} ${n === 1 ? "suono" : "suoni"}`,
    progressiveHelp: "Parti da un suono e ne aggiungi uno ogni 3 risposte giuste.",
    fixedHelp: (n) => `Ogni domanda avrà ${n} ${n === 1 ? "suono" : "suoni"}.`,
    record: (n) => `Il tuo record con queste impostazioni: ${n}`,
    install: "Installa l’app", installIos: "Per installare l’app su iPhone: tocca Condividi, poi “Aggiungi alla schermata Home”.",
    reviewButton: (n) => `Ripassa gli errori (${n})`,
    wordPlaceholder: "Scrivi una o più parole", numberPlaceholder: "Scrivi il numero",
    questionNumbers: "Trova parole con questi suoni", questionWords: "Quale numero vale?",
    left: (n) => `Ancora ${n}`,
    correct: (a, b) => `Giusto! ${a} = ${b}`,
    levelUp: (n) => `Livello ${n}!`,
    useWords: "Rispondi con delle parole, non con le cifre.",
    useDigits: "Rispondi solo con le cifre.",
    noSounds: (word) => `“${word}” non contiene suoni che valgono una cifra.`,
    wrongWord: (word, got, need) => `“${word}” vale ${got}. Serve ${need}.`,
    wrongNumber: (hints) => `Non ancora. Controlla: ${hints}`,
    wrongLength: (n) => `I suoni da convertire sono ${n}.`,
    unknownWord: (words) => `I suoni sono giusti, ma non trovo nel dizionario: ${words}`,
    skipped: (a, b) => `Una soluzione per ${a}: ${b}`,
    endTime: "Tempo scaduto", endStopped: "Partita interrotta", endDone: "Ripasso finito",
    points: (n) => `${n} ${n === 1 ? "punto" : "punti"}`,
    newRecord: "Nuovo record!",
    accuracy: (n) => `Precisione ${n}%`, bestStreak: (n) => `Serie migliore ${n}`,
    toReview: "Da ripassare", again: "Gioca ancora", share: "Condividi il risultato",
    shareText: (points, url) => `Ho fatto ${points} a CONVERTI, il gioco che trasforma i numeri in parole.\nProva a battermi: ${url}`,
    copied: "Copiato!", copyFailed: "Copia non riuscita: seleziona il testo a mano.",
    loadFailed: "Non è stato possibile scaricare tutte le parole: puoi giocare, ma con un dizionario ridotto.",
    retry: "Riprova",
    importDone: "Dizionario importato.", importUnsaved: "Dizionario importato, ma non salvato: vale solo per questa visita.",
    importFailed: "Non sono riuscito a leggere il file.",
    labEmpty: "Scrivi un numero per trovare parole che lo ricordano, oppure una parola per vedere quanto vale.",
    labTooLong: (n, max) => `Il numero ha ${n} cifre: il massimo è ${max}.`,
    labNone: "Nessuna combinazione trovata.",
    wordValue: "Vale", copy: "Copia", save: "Salva", saved: "Salvato nella scheda Salvati.", alreadySaved: "È già tra i salvati.",
    unknownInLab: (words) => `Non nel dizionario: ${words}. Il numero è calcolato dalle regole di scrittura.`,
    fromTable: "Dalla tua tabella 00–99", ideas: "Idee pronte", moreIdeas: "Altre idee",
    builder: "Componi tu", builderHelp: "Scegli una parola alla volta: il numero si accorcia finché è tutto coperto.",
    remaining: "Resta da coprire", complete: "Numero completo!",
    common: "Parole comuni", all: "Tutte le parole", filter: "Cerca tra le parole", undo: "Indietro", restart: "Ricomincia",
    moreWords: (n) => `Mostra altre (${n})`, noMatch: "Nessuna parola adatta. Prova con “Tutte le parole” o torna indietro.",
    removeFrom: (word) => `Togli ${word} e le parole successive`,
    tableEdit: (n) => `La tua parola per ${n}`, tableSave: "Salva", tableCancel: "Annulla",
    tableWrong: (word, got, need) => `“${word}” vale ${got || "zero suoni"}, non ${need}.`,
    tableSuggestions: "Suggerimenti", tableReset: "Ripristina le parole iniziali", tableResetDone: "Tabella ripristinata.", undoReset: "Annulla ripristino",
    lessonStart: "Inizia la lezione", lessonResume: "Riprendi la lezione", lessonDismissed: "Ritrovi la lezione toccando “?”.",
    lessonStep: (n, total) => `Passo ${n} di ${total}`,
    lessonIntro: "Ogni cifra è un suono di consonante. Le vocali non contano. Iniziamo da due cifre.",
    lessonTry: "Prova", lessonNext: "Continua",
    lessonWrong: (word, digits) => `Non proprio: ${word} vale ${digits}.`,
    lessonDone: "Conosci tutte e dieci le cifre!", lessonDoneText: "Ora serve un po’ di pratica: con le parole è più facile, poi prova con i numeri.",
    lessonPlay: "Gioca da parole",
    dailyTitle: "Sfida del giorno", dailyNumber: (n) => `Sfida del giorno n. ${n}`,
    dailyTomorrow: "Domani ce n’è una nuova.",
    dailyPlay: "Gioca", dailyResume: "Riprendi", dailyShareButton: "Condividi",
    dailyStreak: (n) => `${n} ${n === 1 ? "giorno" : "giorni di fila"}`,
    dailyScore: (n, total) => `${n} su ${total} al primo colpo`,
    dailyPaused: "Puoi riprendere la sfida fino a mezzanotte.",
    dailyShare: (n, marks, streak, url) => `CONVERTI, sfida n. ${n}\n${marks}${streak > 1 ? `\n${streak} giorni di fila` : ""}\n${url}`,
    savedEmpty: "Qui trovi le frasi che salvi dal convertitore, con una nota per ricordare a cosa servono.",
    savedNote: "A cosa serve? (facoltativo)", remove: "Elimina", removed: "Eliminato.", undoRemove: "Annulla"
  }
  };
})();
