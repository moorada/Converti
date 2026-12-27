// Genera home, guida e privacy in ogni lingua, più sitemap.xml, manifest dell'app e sw.js.
// Uso: node tools/build-pages.mjs   (dopo aver cambiato testi, tabelle o file js/css)
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, texts } from "./page-texts.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const UPDATED = "2026-12-26";
// Da cambiare a ogni pubblicazione, così i browser scaricano i file nuovi.
const VERSION = "20261227-19";
const LANGUAGES = Object.keys(texts);

function loadLanguage(code) {
  const context = vm.createContext({ window: {} });
  for (const file of ["js/phonetics.js", `js/lang/${code}.js`]) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), context);
  }
  const lang = context.window.CONVERTI_LANG;
  const dictionary = JSON.parse(fs.readFileSync(path.join(ROOT, lang.dictionaryPath, "bigDictionary.json"), "utf8"));
  const known = lang.usesPronunciation
    ? new Map(Object.entries(dictionary).flatMap(([key, words]) => words.split("|").map((word) => [word, key === "-" ? "" : key])))
    : null;
  return { lang, convert: (text) => context.convertText(text, lang, known).digits };
}

function checkExamples(code, t, lang, convert) {
  const check = (word, digits) => {
    if (convert(word) !== digits) throw new Error(`${code}: "${word}" vale ${convert(word)}, non ${digits}`);
  };
  Object.entries(t.examples).forEach(([digit, words]) => words.split(", ").forEach((word) => check(word, digit)));
  check(t.guide.exampleWord, t.guide.exampleNumber);
  Object.entries(t.examplesPage?.check || {}).forEach(([word, digits]) => check(word, digits));
  Object.entries(lang.lesson).forEach(([digit, { words }]) => words.forEach((word) => check(word, digit)));
}

// Online le pagine si aprono senza ".html": Cloudflare rimanda lì chi lo scrive.
const address = (file) => file.replace(/\.html$/, "");
const pageUrl = (code, page) => SITE + texts[code].folder + (page === "home" ? "" : address(texts[code].files[page]));
const languagesWith = (page) => LANGUAGES.filter((code) => texts[code].files[page]);
const pageHref = (from, to, page) => (texts[from].folder ? "../" : "./") + texts[to].folder + (page === "home" ? "" : address(texts[to].files[page]));
const attribute = (text) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;");

function head(code, page, title, description, extra = "") {
  const t = texts[code];
  const root = t.folder ? "../" : "./";
  const languages = languagesWith(page);
  const alternates = [
    ...languages.map((other) => `  <link rel="alternate" hreflang="${other}" href="${pageUrl(other, page)}" />`),
    `  <link rel="alternate" hreflang="x-default" href="${pageUrl(languages.includes("en") ? "en" : code, page)}" />`
  ].join("\n");
  return `<!DOCTYPE html>
<!-- Pagina generata da tools/build-pages.mjs: modifica i testi in tools/page-texts.mjs. -->
<html lang="${code}" data-root="${root}" data-privacy="${pageHref(code, code, "privacy")}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover, interactive-widget=resizes-content" />
  <title>${title}</title>
  <meta name="description" content="${attribute(description)}" />
  <meta name="author" content="moorada" />
  <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" />
  <link rel="canonical" href="${pageUrl(code, page)}" />
${alternates}
  <meta property="og:locale" content="${t.locale}" />
  <meta property="og:type" content="${["guide", "examples"].includes(page) ? "article" : "website"}" />
  <meta property="og:site_name" content="Converti" />
  <meta property="og:title" content="${attribute(title)}" />
  <meta property="og:description" content="${attribute(description)}" />
  <meta property="og:url" content="${pageUrl(code, page)}" />
  <meta property="og:image" content="${SITE}images/share-${code}.png" />
  <meta property="og:image:type" content="image/png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content="${attribute(t.shareImage.alt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/favicon/favicon.ico?v=${VERSION}" sizes="any" />
  <link rel="icon" href="/favicon/favicon.svg?v=${VERSION}" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/images/icon-180.png?v=${VERSION}" />
  <link rel="manifest" href="${root}manifest.webmanifest" />
  <meta name="theme-color" content="#ffffff" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;500;600;700;800&family=Patrick+Hand&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="${root}css/${page === "home" ? "style" : "page"}.css?v=${VERSION}" />
  <link rel="stylesheet" href="${root}css/consent.css?v=${VERSION}" />
${extra}</head>
`;
}

function jsonLd(data) {
  return `  <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...data })}</script>\n`;
}

function languageLinks(code, page) {
  const links = LANGUAGES.map((other) => {
    const current = other === code ? ' aria-current="page"' : "";
    return `<a href="${pageHref(code, other, page)}" hreflang="${other}" lang="${other}"${current}>${texts[other].languageName}</a>`;
  });
  return `<nav class="languages" aria-label="${texts[code].language}">${links.join("\n        ")}</nav>`;
}

function soundTable(t, lang) {
  const rows = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"]
    .map((digit) => `        <tr><td>${digit}</td><td>${lang.hints[digit]}</td><td>${t.examples[digit]}</td></tr>`);
  return `<table>
      <thead><tr>${t.tableHead.map((title) => `<th scope="col">${title}</th>`).join("")}</tr></thead>
      <tbody>
${rows.join("\n")}
      </tbody>
    </table>`;
}

const list = (items, tag = "ul") => `<${tag}>\n${items.map((item) => `      <li>${item}</li>`).join("\n")}\n    </${tag}>`;

function homePage(code, lang) {
  const t = texts[code];
  const root = t.folder ? "../" : "./";
  const ui = lang.ui;
  const switchRow = (id, label, help) => `<div class="setting">
      <label class="setting-row" for="${id}"><span>${label}</span>
        <span class="switch"><input type="checkbox" id="${id}" role="switch" checked aria-describedby="${id}-help" /><span class="slider"></span></span>
      </label>
      <small id="${id}-help">${help}</small>
    </div>`;
  const dictionaryRow = (name, label) => `<div class="dictionary-row">
      <span>${label}</span>
      <button type="button" id="export-${name}" class="small-button" aria-label="${t.exportLabel}: ${label}">${t.exportLabel}</button>
      <button type="button" id="import-${name}" class="small-button" aria-label="${t.importLabel}: ${label}">${t.importLabel}</button>
      <input type="file" id="import-file-${name}" accept=".txt" hidden />
    </div>`;
  const labTab = (name) => `<button type="button" id="lab-tab-${name}" aria-pressed="${name === "convert"}">${t.labTabs[name]}</button>`;

  return head(code, "home", t.title, t.description, jsonLd({
    "@type": "SoftwareApplication", name: "Converti", applicationCategory: "EducationalApplication", operatingSystem: "Web",
    url: pageUrl(code, "home"), inLanguage: code, description: t.description, offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" }
  })) + `<body>
  <div id="custom-alert" role="status" aria-live="polite"></div>

  <header class="header">
    <button id="lab-toggle" class="lab-toggle" type="button">${ui.lab}</button>
    <p class="title">CONVERTI</p>
    <div class="header-actions">
      <button type="button" class="icon" id="help-icon" aria-label="${t.help}">?</button>
      <button type="button" class="icon" id="settings-icon" aria-label="${t.settings}">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9" /><circle cx="16" cy="7" r="2.6" /><circle cx="8" cy="17" r="2.6" /></svg>
      </button>
    </div>
  </header>

  <div id="overlay"></div>

  <div id="help-popup" class="popup" role="dialog" aria-modal="true" aria-labelledby="help-title">
    <button type="button" class="popup-close" data-close-popup aria-label="${t.close}">×</button>
    <h2 id="help-title">${t.helpTitle}</h2>
    <p>${t.helpIntro}</p>
    ${soundTable(t, lang)}
    <h3>${t.rulesTitle}</h3>
    ${list(t.rules)}
    <p class="popup-links">
      <button type="button" id="lesson-again" class="small-button">${t.lessonAgain}</button>
      <a href="./${address(t.files.guide)}">${t.readGuide}</a>
    </p>
  </div>

  <div id="settings-popup" class="popup" role="dialog" aria-modal="true" aria-labelledby="settings-title">
    <button type="button" class="popup-close" data-close-popup aria-label="${t.close}">×</button>
    <h2 id="settings-title">${t.settings}</h2>
    ${switchRow("check-words", t.onlyReal, t.onlyRealHelp)}
    ${switchRow("show-table", t.showTable, t.showTableHelp)}
    <div id="install-block" class="setting" hidden>
      <button type="button" id="install-button" class="button">${ui.install}</button>
      <p id="install-ios" hidden>${ui.installIos}</p>
    </div>
    <details class="more">
      <summary>${t.dictionaries}</summary>
      <p>${t.dictionariesHelp}</p>
      ${dictionaryRow("big", t.bigDictionary)}
      ${dictionaryRow("small", t.smallDictionary)}
    </details>
    <!-- Google Play non ammette donazioni esterne: nell'app Android questo blocco è nascosto. -->
    <div class="web-only">
      <hr />
      <p>${t.support}</p>
      <div class="support-actions">
        <a class="button" href="https://www.buymeacoffee.com/moorada" target="_blank" rel="noopener noreferrer">Buy Me a Coffee</a>
        <a class="button" href="https://www.paypal.com/donate/?hosted_button_id=8KWRVYPQ5Q49J" target="_blank" rel="noopener noreferrer">${t.donate}</a>
      </div>
    </div>
    <p class="popup-links">
      <a href="https://github.com/moorada/Converti/issues/new" target="_blank" rel="noopener noreferrer">${t.feedback}</a>
      <a class="web-only" href="https://github.com/moorada/Converti" target="_blank" rel="noopener noreferrer">${t.star}</a>
    </p>
  </div>

  <main>
    <div id="loading-message" role="status"></div>

    <section id="play-section" class="app-section active">
      <h1 class="home-heading">${t.homeHeading}</h1>

      <div id="lesson-card" class="home-row" hidden>
        <h2>${t.lessonTitle}</h2>
        <button type="button" id="lesson-start" class="small-button is-main"></button>
        <button type="button" id="lesson-dismiss" class="row-close" aria-label="${attribute(t.lessonDismiss)}" title="${attribute(t.lessonDismiss)}">×</button>
      </div>

      <div class="menu" role="group" aria-label="${t.mode}">
        <button type="button" id="btn-numbers" aria-pressed="true">${ui.modeNumbers}</button>
        <button type="button" id="btn-words" aria-pressed="false">${ui.modeWords}</button>
      </div>

      <div id="game-container" class="is-mode-preview">
        <div id="summary" class="card summary" hidden>
          <h2 id="summary-title" tabindex="-1"></h2>
          <p id="summary-points"></p>
          <p id="summary-record" hidden>${ui.newRecord}</p>
          <p id="summary-details"></p>
          <div id="summary-missed" hidden>
            <h3>${ui.toReview}</h3>
            <ul id="summary-missed-list"></ul>
          </div>
          <button type="button" id="share-button" class="small-button">${ui.share}</button>
        </div>

        <div class="start-actions">
          <button type="button" id="start-button" class="button" disabled>${ui.startNumbers}</button>
          <button type="button" id="review-button" class="button is-quiet" hidden></button>
        </div>
        <p id="record-line"></p>

        <details id="game-settings" class="game-settings">
          <summary id="settings-summary"></summary>
          <div class="card">
            <div class="card-head">
              <label for="minutes-slider">${t.duration}</label>
              <span id="minutes-value" class="value"></span>
            </div>
            <input type="range" id="minutes-slider" min="0" max="10" step="1" value="2" />
          </div>
          <div class="card">
            <label class="card-head" for="difficulty-growth-toggle"><span id="progressive-label">${t.progressive}</span>
              <span class="switch"><input type="checkbox" id="difficulty-growth-toggle" role="switch" checked aria-describedby="difficulty-mode-description" /><span class="slider"></span></span>
            </label>
            <div id="difficulty-fixed-controls" hidden>
              <div class="card-head">
                <label for="difficulty-slider">${t.fixed}</label>
                <span id="difficulty-value" class="value"></span>
              </div>
              <input type="range" id="difficulty-slider" min="1" max="8" step="1" value="1" />
            </div>
            <p id="difficulty-mode-description" class="help-text"></p>
          </div>
        </details>

        <div id="game-board">
          <div class="board-head">
            <span id="progress"></span>
            <span id="timer" role="timer"></span>
            <span>${t.score}: <strong id="score">0</strong></span>
          </div>
          <p id="question-label"></p>
          <div id="box"></div>
          <div id="answer-tiles" aria-hidden="true"></div>
          <form id="answer-form">
            <input type="text" id="answer-input" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="send" />
            <button type="submit" id="submit-btn" class="button">${t.submit}</button>
          </form>
          <p id="feedback" class="feedback" role="status" aria-live="polite"></p>
          <div class="board-actions">
            <button type="button" id="skip-button" class="small-button">${t.skip}</button>
            <button type="button" id="stop-button" class="small-button">${t.stop}</button>
          </div>
        </div>
      </div>

      <div id="daily-card" class="home-row">
        <h2>${ui.dailyTitle} <span id="daily-streak" hidden></span></h2>
        <span id="daily-status"></span>
        <button type="button" id="daily-start" class="small-button" disabled>${ui.dailyPlay}</button>
      </div>

      <div id="play-footer" class="sounds">
${["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"].map((digit) => `        <div><strong>${digit}</strong> ${lang.hints[digit]}</div>`).join("\n")}
      </div>

      <div id="resoconto" aria-label="${t.log}" hidden></div>
    </section>

    <section id="learn-section" class="app-section" aria-label="${t.lessonTitle}">
      <div id="lesson-content" class="lab-sheet"></div>
    </section>

    <section id="lab-section" class="app-section" aria-label="${ui.lab}">
      <div class="menu lab-tabs" role="group" aria-label="${ui.lab}">
        ${["convert", "table", "saved"].map(labTab).join("\n        ")}
      </div>

      <div id="lab-panel-convert">
        <form id="lab-form" role="search">
          <label for="lab-unified-input">${t.labInput}</label>
          <div class="lab-input">
            <input type="text" id="lab-unified-input" placeholder="${attribute(t.labPlaceholder)}" autocomplete="off" autocapitalize="none" spellcheck="false" />
            <button type="button" id="lab-clear" aria-label="${t.labClear}" hidden>×</button>
          </div>
        </form>
        <div id="lab-result-container" class="lab-sheet"></div>
      </div>

      <div id="lab-panel-table" class="lab-sheet" hidden>
        <p class="lab-note">${t.tableIntro}</p>
        <div class="phrase-actions">
          <button type="button" id="peg-practice" class="small-button">${t.tablePractice}</button>
          <button type="button" id="peg-reset" class="small-button" hidden>${ui.tableReset}</button>
        </div>
        <form id="peg-form" hidden>
          <label id="peg-label" for="peg-input"></label>
          <div class="peg-edit">
            <input type="text" id="peg-input" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="peg-error" />
            <button type="submit" class="small-button is-main">${t.tableSave}</button>
            <button type="button" id="peg-cancel" class="small-button">${t.tableCancel}</button>
          </div>
          <p id="peg-error" role="status"></p>
          <div id="peg-suggestions" class="builder-words" aria-label="${ui.tableSuggestions}"></div>
        </form>
        <div id="peg-grid"></div>
      </div>

      <div id="lab-panel-saved" class="lab-sheet" hidden>
        <p id="saved-empty" class="lab-empty">${ui.savedEmpty}</p>
        <ul id="saved-list" class="phrase-list"></ul>
        <p class="lab-note">${t.savedDevice}</p>
      </div>
    </section>
  </main>

  <footer class="page-footer">
    ${languageLinks(code, "home")}
    <nav><a href="./${address(t.files.guide)}">${t.guideLink}</a> <a href="./${address(t.files.privacy)}">${t.privacyLink}</a></nav>
  </footer>

${["install", "consent", "phonetics", `lang/${code}`, "app-words", "dictionaries", "game", "daily", "lab", "learn", "app"].map((file) => `  <script src="${root}js/${file}.js?v=${VERSION}"></script>`).join("\n")}
</body>
</html>
`;
}

function guidePage(code, lang) {
  const t = texts[code];
  const g = t.guide;
  const pegs = Object.keys(lang.pegs).filter((key) => key.length === 2).sort()
    .map((key) => `      <div><strong>${key}</strong> ${lang.pegs[key]}</div>`);
  return head(code, "guide", g.title, g.description, jsonLd({
    "@type": "Article", headline: g.heading, author: { "@type": "Person", name: "moorada" },
    datePublished: code === "it" ? "2026-04-26" : UPDATED, dateModified: UPDATED, inLanguage: code, mainEntityOfPage: pageUrl(code, "guide")
  })) + `<body>
  <main>
    <a class="back" href="./">&larr; ${t.back}</a>
    <h1>${g.heading}</h1>
    <p class="intro">${g.intro}</p>

    <h2>${g.whatTitle}</h2>
    <p>${g.what}</p>
    ${soundTable(t, lang)}

    <h2>${g.rulesTitle}</h2>
    ${list(t.rules)}

    <h2>${g.exampleTitle}</h2>
    <p>${g.example}</p>${t.examplesPage ? `\n    <p><a href="./${address(t.files.examples)}">${t.examplesPage.link}</a></p>` : ""}

    <h2 id="tabella">${g.tableTitle}</h2>
    <p>${g.table}</p>
    <div class="pegs">
${pegs.join("\n")}
    </div>

    <h2>${g.methodTitle}</h2>
    ${list(g.method, "ol")}

    <h2>${g.playTitle}</h2>
    ${list(g.play)}

    <h2>${g.labTitle}</h2>
    ${list(g.lab)}

    <h2 id="import-export">${g.dictTitle}</h2>
    <p>${g.dict}</p>

    <p><a class="button" href="./">${g.cta}</a></p>
  </main>
  <footer>
    ${languageLinks(code, "guide")}
    <a href="./${address(t.files.privacy)}">${t.privacyLink}</a>
  </footer>
  <script src="${t.folder ? "../" : "./"}js/install.js?v=${VERSION}"></script>
  <script src="${t.folder ? "../" : "./"}js/consent.js?v=${VERSION}"></script>
</body>
</html>
`;
}

function examplesPage(code, lang) {
  const t = texts[code];
  const e = t.examplesPage;
  const sections = (items) => items.map(([title, text]) => `    <h3>${title}</h3>\n    <p>${text}</p>`).join("\n");
  return head(code, "examples", e.title, e.description, jsonLd({
    "@graph": [
      {
        "@type": "Article", headline: e.heading, author: { "@type": "Person", name: "moorada" },
        datePublished: "2026-12-22", dateModified: UPDATED, inLanguage: code, mainEntityOfPage: pageUrl(code, "examples")
      },
      {
        "@type": "FAQPage",
        mainEntity: e.faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text } }))
      }
    ]
  })) + `<body>
  <main>
    <a class="back" href="./">&larr; ${t.back}</a>
    <h1>${e.heading}</h1>
    <p class="intro">${e.intro}</p>

    <h2 id="metodo">${e.methodTitle}</h2>
    <p>${e.method}</p>
    ${soundTable(t, lang)}
    ${list(e.steps, "ol")}

    <h2 id="esempi">${e.examplesTitle}</h2>
${sections(e.examples)}
    <p>${e.more}</p>

    <h2 id="errori">${e.mistakesTitle}</h2>
    ${list(e.mistakes)}

    <h2 id="faq">${e.faqTitle}</h2>
${sections(e.faq)}

    <p><a class="button" href="./">${t.guide.cta}</a></p>
  </main>
  <footer>
    <a href="./${address(t.files.guide)}">${t.guideLink}</a>
    <a href="./${address(t.files.privacy)}">${t.privacyLink}</a>
  </footer>
  <script src="${t.folder ? "../" : "./"}js/install.js?v=${VERSION}"></script>
  <script src="${t.folder ? "../" : "./"}js/consent.js?v=${VERSION}"></script>
</body>
</html>
`;
}

function privacyPage(code) {
  const t = texts[code];
  const p = t.privacy;
  const paragraph = (text) => {
    if (text === "BUTTON") return `    <p><button type="button" class="button" data-open-consent>${p.change}</button></p>`;
    if (text.startsWith("OWNER ")) {
      return `    <!-- DA COMPLETARE PRIMA DI PUBBLICARE (in tools/page-texts.mjs): nome del titolare e indirizzo email di contatto. -->\n    <p>${text.slice(6)}</p>`;
    }
    return `    <p>${text}</p>`;
  };
  return head(code, "privacy", `${p.title} | Converti`, p.description) + `<body>
  <main>
    <a class="back" href="./">&larr; ${t.back}</a>
    <h1>${p.title}</h1>
    <p>${p.updated}</p>
${p.sections.map(([title, ...paragraphs]) => `\n    <h2>${title}</h2>\n${paragraphs.map(paragraph).join("\n")}`).join("\n")}
  </main>
  <footer>
    ${languageLinks(code, "privacy")}
  </footer>
  <script src="${t.folder ? "../" : "./"}js/install.js?v=${VERSION}"></script>
  <script src="${t.folder ? "../" : "./"}js/consent.js?v=${VERSION}"></script>
</body>
</html>
`;
}

/** Same id everywhere: it is one app, whatever language it was installed from. */
function manifest(code) {
  const t = texts[code];
  const icon = (file, size, purpose) => ({ src: `/images/${file}.png?v=${VERSION}`, sizes: `${size}x${size}`, type: "image/png", purpose });
  return JSON.stringify({
    id: "/", name: "Converti", short_name: "Converti", description: t.description, lang: code,
    start_url: `/${t.folder}`, scope: "/", display: "standalone",
    background_color: "#ffffff", theme_color: "#ffffff", categories: ["education", "games"],
    icons: [icon("icon-192", 192, "any"), icon("icon-512", 512, "any"), icon("icon-maskable-512", 512, "maskable")]
  }, null, 2) + "\n";
}

/** Files needed to play offline: every home page with its scripts and styles. */
function serviceWorker() {
  const versioned = [
    ...["style", "consent"].map((name) => `/css/${name}.css`),
    ...["install", "consent", "phonetics", "app-words", "dictionaries", "game", "daily", "lab", "learn", "app"].map((name) => `/js/${name}.js`),
    ...LANGUAGES.map((code) => `/js/lang/${code}.js`),
    "/favicon/favicon.svg", "/images/icon-192.png"
  ].map((file) => `${file}?v=${VERSION}`);
  const shell = [...LANGUAGES.map((code) => `/${texts[code].folder}`), ...versioned];
  return fs.readFileSync(path.join(ROOT, "tools/service-worker.js"), "utf8")
    .replace("__VERSION__", JSON.stringify(VERSION))
    .replace("__SHELL__", JSON.stringify(shell, null, 2));
}

function sitemap() {
  const urls = ["home", "guide", "examples"].flatMap((page) => languagesWith(page).map((code) => `  <url>
    <loc>${pageUrl(code, page)}</loc>
${languagesWith(page).map((other) => `    <xhtml:link rel="alternate" hreflang="${other}" href="${pageUrl(other, page)}" />`).join("\n")}
    <lastmod>${UPDATED}</lastmod>
  </url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

for (const code of LANGUAGES) {
  const { lang, convert } = loadLanguage(code);
  const { folder, files } = texts[code];
  checkExamples(code, texts[code], lang, convert);
  fs.mkdirSync(path.join(ROOT, folder), { recursive: true });
  fs.writeFileSync(path.join(ROOT, folder, files.home), homePage(code, lang));
  fs.writeFileSync(path.join(ROOT, folder, files.guide), guidePage(code, lang));
  if (files.examples) fs.writeFileSync(path.join(ROOT, folder, files.examples), examplesPage(code, lang));
  fs.writeFileSync(path.join(ROOT, folder, files.privacy), privacyPage(code));
  fs.writeFileSync(path.join(ROOT, folder, "manifest.webmanifest"), manifest(code));
}
fs.writeFileSync(path.join(ROOT, "sw.js"), serviceWorker());
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), sitemap());
console.log("Pagine generate:", LANGUAGES.join(", "));
