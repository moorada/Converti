// Nell'app Android gli elenchi di parole non mostrano parolacce e insulti. Il sito resta completo.
// Ogni riga è l'inizio di una parola da togliere: "$" indica che la parola finisce lì.
(function () {
  if (!document.documentElement.classList.contains("is-android-app")) return;

  const BLOCKED = {
    it: `cazz(?!uol|eruol|arol|uff|ott) incazz scazz(?!ott) stracazz minchi mincion merd smerd immerd puttan sputtan
      stronz(?!io|ian) troia$ troie$ troiai troiat troiett troion froci ricchion recchion culatt busone$ busoni$
      checca$ checche$ terron[ei]$ terroncell coglion scoglion rincoglion rompicogl rompipall negr[aoie]$ negracc negrett
      negron zoccol[ae]$ zoccolett bagasc baldracc sgualdrin battona$ battone$ mignott cagat cagar cagh cagon cacat(?!oa|ua)
      cacare$ cacarell cacasott scacazz pisci(?!n|col|atell|form|cult|vor) scopat scopare$ scopar[eoi] scopand trombat trombare$
      trombar[eoi] tromband chiavat chiavare$ chiavand ingropp incul[aeoi] vaffa affancul fancul culo$ culi$ culon[aei]$ culett
      leccacul paracul rottincul figa$ fighe$ figat figon[aei]$ fica$ fregn(?!an) gnocca$ pompin[oi]$ bocchin[oi]$ bocchinar
      sborr sborat segaiol ditalin tett[ae]$ tetton zinn[ae]$ pirl[ae]$ pirlat ciulat ciulare$ handicappat mongoloid crucc[oh]
      pederast sodomi cornut sfigat bastard fott porno masturb scoregg scorregg zingar fuck shit bitch$ puta$ pute$ marica$`,
    en: `fuck motherf shit bullshit horseshit dipshit bitch whor(?!l) cunt dicks?$ dickhead cocks?$ cocksuck puss(y|ies)$ fags?$ faggot
      dykes?$ nigg(er|a) negro spics?$ kikes?$ chinks?$ gooks?$ wops?$ dago krauts?$ japs?$ pakis?$ raghead coons?$ slut bastard
      ass$ asses$ asshole arse(s|hole|holes)?$ jackass dumbass smartass twat wank(?!el) pricks?$ piss(?!ar) crap$ crapp(?!ie) damn
      goddam tits?$ titt(y|ies)$ boobs?$ boobies$ blowjob dildo bollock bugger hookers?$ cum$ cums$ cumming$ retard(s|ed)?$
      homos?$ queer honk(y|ies|ey|eys)$ redneck squaws?$ gyp(s|ped|per|pers|ping)?$ turds?$ schmuck putz wetback beaner peckers?$
      darkie darky porn helluva fart(?!h) poof(s|ter|ters)?$ bimbo skank scumbag douchebag tart(y|iest|ier)$ jizz jism masturbat`,
    es: `put(?!ativ|r|sch|s) mierd enmierd jod jód coño coñaz coñe maric marimach cabr[oó]n cabrona gilip pollas?$ pollad
      foll(?!aj|et|ón|on) cojon cojud vergas?$ ching(?!l) pendej culos?$ culer culon culiad cag(?!l) meada meadas mear$ meando$
      meón$ meon[ae] bolleras?$ sudaca negrat gabach subnormal mongoloid mongólic bastard[oa]s?$ ramer furcia guarr pajer[oa]s?$
      malparid carajo mamad mamón$ mamona mamones chochos?$ chumin boludo pelotud sodom ojete cipote pich[ao]s?$ puñet(?!e$|es$|az) encul(?!p)
      porno tetas?$ tetona bujarr sarasa panoch masturb`,
    fr: `put(es?|ain|ass|anat)(?!u) merd emmerd démerd salop(?!ett) salaud encul conn(ard|ass|er|eau) connes?$ cons?$ couill culs?$
      [^|]*-culs?$ [^|]*-couill péd[eé]s?$ pédé pédez tapettes?$ tantouz fiotte travelo gouin bougn(?!at) n[èe]gres?$ négress négro negro
      bamboula youp youtr bicots?$ ratonn chinet boches?$ rital spics?$ bitch shit fuck slut
      chi(ant(?!i)|é|er|e$|es$|ent$|ez$|ass|ott|eur|eus) foutr foutu fout$ foutai baise(?!main|ment) baisé baisa baisez bites?$
      branl(?!e-bas|e$) garces?$ pouff?ias pétass catins?$ grognass niqu nichon bordels?$ bordéli bâtard gogols?$ mongolien mongoloï
      trouduc enfoir piss(?!enl) nibard zobs?$ cocus?$ cocue bougress sodom porno masturb`
  };

  /** Copy of a dictionary { code: "word|word" } without the blocked words. */
  window.removeAppBlockedWords = (data, code) => {
    const stems = BLOCKED[code].trim().split(/\s+/).join("|");
    const blocked = new RegExp(`^(?:${stems})`, "i");
    // Quasi tutti i codici non hanno nulla da togliere: questo controllo evita di dividerli in parole.
    const suspect = new RegExp(`(?:^|\\|)(?:${stems.replace(/\$/g, "(?:$|\\|)")})`, "i");
    const clean = {};
    Object.keys(data).forEach((key) => {
      if (!suspect.test(data[key])) {
        clean[key] = data[key];
        return;
      }
      const words = data[key].split("|").filter((word) => !blocked.test(word));
      if (words.length > 0) clean[key] = words.join("|");
    });
    return clean;
  };
})();
