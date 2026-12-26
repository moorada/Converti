// Google Analytics viene caricato solo dopo il consenso esplicito dell'utente.
(function () {
  const GA_ID = "G-KKYCT5V96P";
  const STORAGE_KEY = "analyticsConsent";
  // Dopo sei mesi la scelta scade e viene chiesta di nuovo.
  const CHOICE_DURATION_MS = 182 * 24 * 60 * 60 * 1000;
  const TEXTS = {
    it: {
      label: "Preferenze cookie",
      message: "Vorremmo usare i cookie di Google Analytics per capire come viene usato Converti. Se rifiuti, il gioco funziona allo stesso modo.",
      privacy: "Privacy e cookie", deny: "Rifiuta", accept: "Accetta"
    },
    en: {
      label: "Cookie preferences",
      message: "We’d like to use Google Analytics cookies to see how Converti is used. If you decline, the game works just the same.",
      privacy: "Privacy and cookies", deny: "Decline", accept: "Accept"
    },
    es: {
      label: "Preferencias de cookies",
      message: "Nos gustaría usar cookies de Google Analytics para saber cómo se usa Converti. Si las rechazas, el juego funciona igual.",
      privacy: "Privacidad y cookies", deny: "Rechazar", accept: "Aceptar"
    },
    fr: {
      label: "Préférences de cookies",
      message: "Nous aimerions utiliser les cookies de Google Analytics pour savoir comment Converti est utilisé. Si vous refusez, le jeu fonctionne de la même façon.",
      privacy: "Confidentialité et cookies", deny: "Refuser", accept: "Accepter"
    }
  };
  let analyticsLoaded = false;

  function readChoice() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      const isValid = saved
        && (saved.value === "granted" || saved.value === "denied")
        && Date.now() - saved.date < CHOICE_DURATION_MS;
      return isValid ? saved.value : null;
    } catch (err) {
      return null;
    }
  }

  function saveChoice(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ value, date: Date.now() }));
    } catch (err) {
      console.warn("Consent choice not saved:", err);
    }
  }

  function loadAnalytics() {
    window["ga-disable-" + GA_ID] = false;
    if (analyticsLoaded) return;
    analyticsLoaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(script);
  }

  function disableAnalytics() {
    window["ga-disable-" + GA_ID] = true;

    // I cookie di Analytics possono essere impostati sul dominio principale.
    const hostParts = window.location.hostname.split(".");
    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      const expired = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
      document.cookie = expired;
      for (let i = 0; i < hostParts.length - 1; i++) {
        document.cookie = expired + "; domain=." + hostParts.slice(i).join(".");
      }
    });
  }

  function choose(value) {
    saveChoice(value);
    if (value === "granted") {
      loadAnalytics();
    } else {
      disableAnalytics();
    }
    const banner = document.getElementById("consent-banner");
    if (banner) banner.remove();
  }

  function showBanner() {
    if (document.getElementById("consent-banner")) return;
    const text = TEXTS[document.documentElement.lang] || TEXTS.en;
    const banner = document.createElement("section");
    banner.id = "consent-banner";
    banner.className = "consent-banner";
    banner.setAttribute("aria-label", text.label);
    banner.innerHTML = `
      <p>${text.message} <a href="${document.documentElement.dataset.privacy}">${text.privacy}</a></p>
      <div class="consent-actions">
        <button type="button" data-consent="denied">${text.deny}</button>
        <button type="button" data-consent="granted">${text.accept}</button>
      </div>
    `;
    banner.querySelectorAll("[data-consent]").forEach((button) => {
      button.addEventListener("click", () => choose(button.dataset.consent));
    });
    document.body.appendChild(banner);
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-open-consent]").forEach((button) => {
      button.addEventListener("click", showBanner);
    });

    const choice = readChoice();
    if (choice === "granted") {
      loadAnalytics();
    } else if (choice === null) {
      showBanner();
    }
  });
})();
