// Installable app: offline use, "Install" button and adjustments for the Android app.
(function () {
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  let installPrompt = null;

  // The Play Store app opens the site with this address: remember it while the app stays open.
  function isAndroidApp() {
    try {
      const isFromApp = document.referrer.startsWith("android-app://com.alongale.converti")
        || new URLSearchParams(window.location.search).get("app") === "android";
      if (isFromApp) sessionStorage.setItem("converti:androidApp", "1");
      return sessionStorage.getItem("converti:androidApp") === "1";
    } catch (err) {
      return false;
    }
  }

  if (isAndroidApp()) document.documentElement.classList.add("is-android-app");

  function renderInstall() {
    const block = document.getElementById("install-block");
    if (!block) return;
    const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent)
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const showIosHelp = isIos && !isStandalone;
    document.getElementById("install-button").hidden = !installPrompt;
    document.getElementById("install-ios").hidden = !showIosHelp;
    block.hidden = !installPrompt && !showIosHelp;
  }

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    renderInstall();
  });
  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    renderInstall();
  });

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("install-button");
    if (button) {
      button.addEventListener("click", async () => {
        const prompt = installPrompt;
        installPrompt = null;
        await prompt.prompt();
        renderInstall();
      });
    }
    renderInstall();
  });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch((err) => console.warn("Offline mode not available:", err));
    });
  }
})();
