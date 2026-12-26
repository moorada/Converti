// Francese: code chiffres-sons (grand système). La grafia non basta per conoscere la
// pronuncia: le parole del dizionario usano il codice dei loro suoni reali (Lexique);
// le regole qui sotto servono per tutte le altre.
// Scelte: le vocali nasali non contano (bon = 9), GN vale 2, NG inglese vale 27 e il
// suono di Y e di ILL (fille) è una semivocale, quindi non vale nessuna cifra.
window.CONVERTI_LANG = (() => {
  const isStart = (before) => before === "";
  const ends = (pattern) => (before) => pattern.test(before);

  // Parole in -er/-ers in cui la R si sente (hiver, univers), oltre a quelle di una sillaba.
  const SOUNDED_ER = /(^([cfmv]|am|t|cut|bunk|post|las|mast|rol|chart)|hiv|canc|enf|div|univ|env|trav|adv|perv|conv|inv|sup|lead|least|gangst|hamst|sweat|pok|broth|thrill|blaz|comput|boost|deal|surf|rock|corn|cuill|aft|teenag|manag|volv|carpent|kaiz|poncif|junk|cook)e$/;
  const isSilentR = (before) => !SOUNDED_ER.test(before) && (/[aeiouyé].*?[^aeiouyé]+[iy]?e$/.test(before) || /[aeouyé][iuy]?e$/.test(before) || /^(pl|pr|cr|tr|n|sc|l|br|gr|sk|str)(i|é)e$/.test(before));

  const RULES = [
    // Combinazioni
    [/^(tch|tsch)/, "16"],
    [/^sch/, "6"],
    [/^ch(?=[rlnm])/, "7"],
    [/^ch(?=(o$|os$|est|iat|éo[^n]|olog|iro|aos|orist|orégr|oral|orus|ol[eé]))/, "7"],
    [/^s?ch/, "6"],
    [/^sh/, "0", ends(/^d[eé]$/)],
    [/^sh/, "6"],
    [/^ph/, "8"],
    [/^rrh|^rh/, "4"],
    [/^gn/, "72", isStart],
    [/^gn/, "2"],
    [/^sc(?=[eiyé])/, "0"],
    [/^xc(?=[eiyé])/, "70"],
    [/^cc(?=[eiyé])/, "70"],
    [/^gg(?=[eiyé])/, "76"],
    [/^(cqu|qu|cq|q)/, "7"],
    [/^ck/, "7"],
    [/^gu(?=[eiyé])/, "7"],
    [/^ge(?=[aou])/, "6"],
    // ILL e IL finale: semivocale, tranne dopo certe lettere (ville, mille, tranquille)
    [/^ill/, "5", isStart],
    [/^ill/, "5", ends(/(^|[^aeou])(^v|^m|bv|é?v|^m|^mi|tranqu|dist|instill|osc|^p|pup|^ach|^dis|capill|mon?t|^bac|^l|^g)$/)],
    [/^ill/, ""],
    [/^il(?=s?$)/, "", ends(/([ae]|[eo]u|œ|oe|ue)$/)],
    [/^l(?=s?$)/, "", ends(/^(outi|fusi|genti|persi|sourci|nombri|feni|cheni|sou|pou|cu)$/)],
    // T davanti a I con suono S
    [/^t(?=i(ons?|on[nai].*|el.*|eux|euse.*|al.*|aux|aire.*|enc.*|um)$)/, "0", (before) => !/[sx]$/.test(before) && before !== ""],
    [/^t(?=ien(t|c|n))/, "0", ends(/(pa|quo|mar|egyp|égyp|tahi|véni|haï|ini)$/)],
    [/^t(?=ies?$)/, "0", ends(/(cra|dipl?oma|iner|aristocra|péripé|minu|calvi|fac[eé])$/)],
    // Nasali: davanti a consonante o a fine parola N e M non si sentono
    [/^nn+/, "2"],
    [/^mm+/, "3"],
    [/^m(?=n)/, "", ends(/(auto|^da|conda)$/)],
    [/^m(?=s?$)/, "", ends(/parfu$/)],
    [/^m(?=s?$)/, "3", ends(/(^|[^aeio])u$|[^f]iu$|[^o]a$|[^a]i$|[^e]e$/)],
    [/^m(?=[pb]|s?$)/, "", ends(/[aeiouyé]$/)],
    [/^ng(?=s?$)/, "27", ends(/i$/)],
    [/^ng(?=s?$)/, ""],
    [/^n(?=[^aeiouyéh]|$)/, "", ends(/[aeiouyé]$/)],
    // Consonanti finali mute
    [/^(ct|cts)$/, "", ends(/(asp|resp|susp|inst[i]n)e?$/)],
    [/^(ct)(?=s?$)/, "71"],
    [/^pt(?=s?$)/, "91", ends(/ce$/)],
    [/^(gt|pt)(?=s?$)/, ""],
    [/^gt/, "1"],
    [/^p(?=t)/, "", ends(/(m|sc?ul|ba|^se)$/)],
    [/^p(?=s?$)/, "", (before) => !/(ca|cli|sli|jee|sto|po|ke|cho|hi|ho|ra|ga|scoo|cro|kidna|chi|zi|tri|wa|ste)$/.test(before) || /(^co|tro|galo|siro)$/.test(before)],
    [/^b(?=s?$)/, "", ends(/m$/)],
    [/^(st)(?=s?$)/, "01"],
    [/^c(?=s?$)/, "", ends(/(n|r|taba|estoma|cro|caoutchou)$/)],
    [/^g(?=s?$)/, "", ends(/[rn]$/)],
    [/^r(?=s?$)/, "", isSilentR],
    [/^r(?=s?$)/, "", ends(/^(monsieu|messieu)$/)],
    [/^fs?$/, "", ends(/^(cle|cer|chef-?d)$/)],
    [/^fs$/, "", ends(/(œu|oeu)$/)],
    [/^(tt|dd)(?=s?$)/, "1"],
    [/^s$/, "0", ends(/(^bu|autobu|omnibu|viru|cactu|campu|terminu|focu|bonu|minu|processu|consensu|lapsu|typhu|cirru|humu|papyru|f(œ|oe)tu|hibiscu|eucalyptu|cosmo|albatro|rhinocéro|tétano|tenni|oasi|jadi|iri|péni|clitori|métropoli|atla|héla|^our|^mar|^o)$/)],
    [/^ss$/, "0"],
    [/^z(?=$)/, "", ends(/[eiéo]$/)],
    [/^x$/, "70", ends(/([^u]e|la|ly|ni|mi|thora|bo|pho|fi|cli)$/)],
    [/^[tdsx]+$/, ""],
    [/^[td](?=s?$)/, ""],
    // Consonanti semplici
    [/^x(?=i[eè]?m|ante|ell)/, "0", ends(/^(deu|si|di|soi|soixantedi|bru)$/)],
    [/^x/, "70"],
    [/^c(?=[eiyé])/, "0"],
    [/^ç/, "0"],
    [/^(c+|k+)/, "7"],
    [/^g(?=[eiyé])/, "6"],
    [/^g+/, "7"],
    [/^j/, "6"],
    [/^(s+|z+)/, "0"],
    [/^(t+h?|d+h?)/, "1"],
    [/^n+/, "2"],
    [/^m+/, "3"],
    [/^r+/, "4"],
    [/^l+/, "5"],
    [/^(f+|v+)/, "8"],
    [/^w(?=ag)/, "8"],
    [/^(p+|b+)/, "9"]
  ];

  // Which digits a group of letters can stand for: used to show where a known code comes from.
  const GRAPHEMES = {
    b: ["9", ""], c: ["7", "0", "", "6"], ç: ["0"], d: ["1", ""], f: ["8", ""], g: ["7", "6", "", "16"], j: ["6", "16", "", "7"],
    k: ["7", ""], l: ["5", ""], m: ["3", ""], n: ["2", ""], p: ["9", ""], q: ["7"], r: ["4", ""],
    s: ["0", "", "6"], t: ["1", "", "0"], v: ["8"], w: ["", "8"], x: ["70", "0", "", "7"], z: ["0", "", "10"],
    cc: ["7", "70", "6"], gg: ["7", "76", "6"], ss: ["0", "6"], zz: ["0", "10"], ll: ["5", ""],
    ch: ["6", "7", "16", ""], sh: ["6"], sch: ["6", "07"], th: ["1", "", "0"], ph: ["8"], ck: ["7"], tch: ["16", "6"],
    gn: ["2", "72"], ng: ["27", "", "26"], qu: ["7"], cqu: ["7"], gu: ["7"], sc: ["0", "07", "6"], xc: ["70", "707"], ct: ["71", "", "7", "0"]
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
    // Grafie rare: mostriamo la parola intera con il suo codice.
    if (!found) return [{ text: word, digits: code }];
    const segments = [];
    for (let item = found.segments; item; item = item.next) segments.push({ text: item.text, digits: item.digits });
    return segments;
  }

  /** "l'eau", "qu'il": the elided word keeps its consonant, then the rest follows its own rules. */
  function splitUnknown(word) {
    const elision = /^(l|d|j|m|t|s|n|c|qu|jusqu|lorsqu|puisqu|quoiqu)['’](?=.)/.exec(word);
    if (!elision) return splitWordSounds(word.replace(/['’]/g, ""), RULES);
    const start = splitWordSounds(`${elision[1]}e`, RULES).slice(0, -1);
    return [...start, { text: "’", digits: "" }, ...splitWordSounds(word.slice(elision[0].length).replace(/['’]/g, ""), RULES)];
  }

  const HINTS = {
    "0": "S, Z, C doux",
    "1": "T, D",
    "2": "N, GN",
    "3": "M",
    "4": "R",
    "5": "L",
    "6": "CH, J, G doux",
    "7": "K, C dur, G dur",
    "8": "F, V",
    "9": "P, B"
  };
  const PEGS = {
    "0": "seau", "1": "thé", "2": "nid", "3": "main", "4": "roue",
    "5": "lit", "6": "chou", "7": "cou", "8": "feu", "9": "pain",
    "00": "ciseau", "01": "assiette", "02": "usine", "03": "saumon", "04": "souris",
    "05": "selle", "06": "singe", "07": "sac", "08": "savon", "09": "soupe",
    "10": "tasse", "11": "tente", "12": "tonneau", "13": "dame", "14": "train",
    "15": "étoile", "16": "douche", "17": "ticket", "18": "divan", "19": "tapis",
    "20": "anis", "21": "natte", "22": "ananas", "23": "ennemi", "24": "annuaire",
    "25": "noël", "26": "neige", "27": "nougat", "28": "navet", "29": "nappe",
    "30": "maison", "31": "moto", "32": "moine", "33": "momie", "34": "mer",
    "35": "melon", "36": "mouche", "37": "mangue", "38": "mauve", "39": "mambo",
    "40": "rose", "41": "rideau", "42": "reine", "43": "rame", "44": "aurore",
    "45": "rouleau", "46": "rocher", "47": "requin", "48": "ravin", "49": "robe",
    "50": "lacet", "51": "laitue", "52": "lune", "53": "lama", "54": "loir",
    "55": "lilas", "56": "luge", "57": "lac", "58": "éléphant", "59": "lapin",
    "60": "chaise", "61": "château", "62": "chêne", "63": "chameau", "64": "charrue",
    "65": "échelle", "66": "juge", "67": "chèque", "68": "cheveu", "69": "chapeau",
    "70": "caisse", "71": "gâteau", "72": "canne", "73": "gomme", "74": "gare",
    "75": "clé", "76": "cage", "77": "coq", "78": "café", "79": "cube",
    "80": "fusée", "81": "photo", "82": "vigne", "83": "fumée", "84": "phare",
    "85": "vélo", "86": "vache", "87": "phoque", "88": "fève", "89": "amphibien",
    "90": "poisson", "91": "bateau", "92": "bonnet", "93": "pomme", "94": "poire",
    "95": "ballon", "96": "bouche", "97": "bague", "98": "pavé", "99": "poupée"
  };

  // Per ogni cifra, un appiglio per ricordarla e parole che contengono solo quel suono.
  const LESSON = {
    "1": { hint: "Le T a une seule jambe.", words: ["thé", "dé", "toit"] },
    "2": { hint: "Le N a deux jambes.", words: ["nid", "nez", "année"] },
    "3": { hint: "Le M a trois jambes.", words: ["ami", "main", "mou"] },
    "4": { hint: "En lettres, « quatre » finit par le son R.", words: ["roi", "rue", "heure"] },
    "5": { hint: "L vaut 50 en chiffres romains.", words: ["lit", "loup", "île"] },
    "6": { hint: "Dans un miroir, le J ressemble un peu à un 6.", words: ["chat", "jeu", "joue"] },
    "7": { hint: "Deux 7 collés l’un à l’autre forment un K.", words: ["cou", "gant", "quai"] },
    "8": { hint: "Écrit à la main, le f a deux boucles, comme un 8.", words: ["feu", "vie", "fée"] },
    "9": { hint: "Dans un miroir, le P ressemble à un 9.", words: ["pain", "bois", "pont"] },
    "0": { hint: "Zéro commence par un Z.", words: ["seau", "zoo", "oiseau"] }
  };

  return {
    code: "fr",
    hints: HINTS,
    pegs: PEGS,
    lesson: LESSON,
    extraWords: [],
    usesPronunciation: true,
    elision: /^(?:[cdjlmnst]|qu|jusqu|lorsqu|puisqu)['’]/i,
    databaseName: "converti-fr",
    dictionaryPath: "dictionaries/fr/",
    dictionaryVersions: { big: 1, small: 1 },
    normalize: (word) => stripAccents(word).replace(/['’]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae"),
    splitWord: (word, knownCode) => {
      const plain = stripAccents(word, "çé");
      const segments = knownCode === undefined ? splitUnknown(plain) : splitByCode(plain.replace(/['’]/g, ""), knownCode);
      return alignToOriginal(word, segments);
    },
    ui: {
    locale: "fr",
    modeNumbers: "Des nombres", modeWords: "Des mots", play: "Jouer", lab: "Labo",
    startNumbers: "Partir des nombres", startWords: "Partir des mots",
    minutes: (n) => (n === 0 ? "Sans chrono" : `${n} min`),
    level: (n) => `Niveau ${n}`,
    fixedLevel: (n) => `${n} ${n === 1 ? "son" : "sons"}`,
    progressiveHelp: "On commence par un son et on en ajoute un toutes les 3 bonnes réponses.",
    fixedHelp: (n) => `Chaque question aura ${n} ${n === 1 ? "son" : "sons"}.`,
    record: (n) => `Votre record avec ces réglages : ${n}`,
    install: "Installer l’appli", installIos: "Pour installer l’appli sur iPhone : touchez Partager, puis « Sur l’écran d’accueil ».",
    reviewButton: (n) => `Revoir les erreurs (${n})`,
    wordPlaceholder: "Écrivez un ou plusieurs mots", numberPlaceholder: "Écrivez le nombre",
    questionNumbers: "Trouvez des mots avec ces sons", questionWords: "Quel est ce nombre ?",
    left: (n) => `Encore ${n}`,
    correct: (a, b) => `Bravo ! ${a} = ${b}`,
    levelUp: (n) => `Niveau ${n} !`,
    useWords: "Répondez avec des mots, pas avec des chiffres.",
    useDigits: "Répondez uniquement avec des chiffres.",
    noSounds: (word) => `« ${word} » ne contient aucun son qui corresponde à un chiffre.`,
    wrongWord: (word, got, need) => `« ${word} » donne ${got}. Il faut ${need}.`,
    wrongNumber: (hints) => `Pas encore. Vérifiez : ${hints}`,
    wrongLength: (n) => `Il y a ${n} ${n === 1 ? "son" : "sons"} à convertir.`,
    unknownWord: (words) => `Les sons sont bons, mais ce n’est pas dans le dictionnaire : ${words}`,
    skipped: (a, b) => `Une réponse pour ${a} : ${b}`,
    endTime: "Temps écoulé", endStopped: "Partie arrêtée", endDone: "Révision terminée",
    points: (n) => `${n} ${n < 2 ? "point" : "points"}`,
    newRecord: "Nouveau record !",
    accuracy: (n) => `Précision ${n} %`, bestStreak: (n) => `Meilleure série ${n}`,
    toReview: "À revoir", again: "Rejouer", share: "Partager le score",
    shareText: (points, url) => `J’ai fait ${points} à CONVERTI, le jeu qui transforme les nombres en mots.\nFerez-vous mieux ? ${url}`,
    copied: "Copié !", copyFailed: "Copie impossible. Sélectionnez le texte à la main.",
    loadFailed: "Certains mots n’ont pas pu être téléchargés. Vous pouvez jouer, mais avec un dictionnaire réduit.",
    retry: "Réessayer",
    importDone: "Dictionnaire importé.", importUnsaved: "Dictionnaire importé mais pas enregistré : il ne servira que pour cette visite.",
    importFailed: "Impossible de lire le fichier.",
    labEmpty: "Écrivez un nombre pour trouver des mots qui aident à le retenir, ou un mot pour voir son nombre.",
    labTooLong: (n, max) => `Ce nombre a ${n} chiffres. Le maximum est ${max}.`,
    labNone: "Aucune combinaison trouvée.",
    wordValue: "Nombre", copy: "Copier", save: "Enregistrer", saved: "Ajouté aux phrases enregistrées.", alreadySaved: "Vous l’avez déjà enregistré.",
    unknownInLab: (words) => `Absent du dictionnaire : ${words}. Le nombre est estimé d’après l’orthographe.`,
    fromTable: "Avec votre table 00–99", ideas: "Idées toutes prêtes", moreIdeas: "D’autres idées",
    builder: "Composez la vôtre", builderHelp: "Choisissez un mot à la fois. Le nombre raccourcit jusqu’à ce que tout soit couvert.",
    remaining: "Reste à couvrir", complete: "Nombre complet !",
    common: "Mots courants", all: "Tous les mots", filter: "Chercher parmi ces mots", undo: "Retour", restart: "Recommencer",
    moreWords: (n) => `En voir plus (${n})`, noMatch: "Aucun mot ne convient. Essayez « Tous les mots » ou revenez en arrière.",
    removeFrom: (word) => `Retirer ${word} et les mots suivants`,
    tableEdit: (n) => `Votre mot pour ${n}`, tableSave: "Enregistrer", tableCancel: "Annuler",
    tableWrong: (word, got, need) => (got ? `« ${word} » donne ${got}, pas ${need}.` : `« ${word} » ne donne aucun chiffre. Il faut ${need}.`),
    tableSuggestions: "Suggestions", tableReset: "Rétablir les mots d’origine", tableResetDone: "Table rétablie.", undoReset: "Annuler",
    lessonStart: "Commencer la leçon", lessonResume: "Continuer la leçon", lessonDismissed: "Vous retrouverez la leçon sous « ? ».",
    lessonStep: (n, total) => `Étape ${n} sur ${total}`,
    lessonIntro: "Chaque chiffre correspond à un son de consonne. Les voyelles ne comptent pas. Commençons par deux chiffres.",
    lessonTry: "À vous d’essayer", lessonNext: "Continuer",
    lessonWrong: (word, digits) => `Pas tout à fait : ${word} donne ${digits}.`,
    lessonDone: "Vous connaissez les dix chiffres !", lessonDoneText: "Place à l’entraînement. Partir des mots est plus facile ; ensuite, essayez les nombres.",
    lessonPlay: "Jouer avec les mots",
    dailyTitle: "Défi du jour", dailyNumber: (n) => `Défi du jour n° ${n}`,
    dailyTomorrow: "Un nouveau défi arrive demain.",
    dailyPlay: "Jouer", dailyResume: "Continuer", dailyShareButton: "Partager",
    dailyStreak: (n) => `${n} ${n < 2 ? "jour" : "jours d’affilée"}`,
    dailyScore: (n, total) => `${n} sur ${total} du premier coup`,
    dailyPaused: "Vous pouvez continuer le défi jusqu’à minuit.",
    dailyShare: (n, marks, streak, url) => `Défi CONVERTI n° ${n}\n${marks}${streak > 1 ? `\n${streak} jours d’affilée` : ""}\n${url}`,
    savedEmpty: "Les phrases que vous enregistrez depuis le convertisseur apparaissent ici, avec une note pour vous rappeler à quoi elles servent.",
    savedNote: "À quoi sert-elle ? (facultatif)", remove: "Supprimer", removed: "Supprimé.", undoRemove: "Annuler"
  }
  };
})();
