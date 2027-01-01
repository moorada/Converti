// Makes the game work offline. tools/build-pages.mjs generates sw.js from this file.
const VERSION = "20270101-20";
const SHELL = [
  "/",
  "/en/",
  "/es/",
  "/fr/",
  "/css/style.css?v=20270101-20",
  "/css/consent.css?v=20270101-20",
  "/js/install.js?v=20270101-20",
  "/js/consent.js?v=20270101-20",
  "/js/phonetics.js?v=20270101-20",
  "/js/app-words.js?v=20270101-20",
  "/js/dictionaries.js?v=20270101-20",
  "/js/game.js?v=20270101-20",
  "/js/daily.js?v=20270101-20",
  "/js/lab.js?v=20270101-20",
  "/js/learn.js?v=20270101-20",
  "/js/app.js?v=20270101-20",
  "/js/lang/it.js?v=20270101-20",
  "/js/lang/en.js?v=20270101-20",
  "/js/lang/es.js?v=20270101-20",
  "/js/lang/fr.js?v=20270101-20",
  "/favicon/favicon.svg?v=20270101-20",
  "/images/icon-192.png?v=20270101-20"
];
const CACHE = `converti-${VERSION}`;
const FONTS = "converti-fonts";
const FONT_HOSTS = ["fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name !== CACHE && name !== FONTS).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

/** Pages: always the newest online, the saved copy offline. */
async function openPage(request) {
  const cache = await caches.open(CACHE);
  const url = new URL(request.url);
  const key = url.pathname.replace(/index\.html$/, "");
  try {
    const response = await fetch(request);
    if (response.ok && !response.redirected) await cache.put(key, response.clone());
    return response;
  } catch (err) {
    const home = SHELL.find((path) => path.length > 1 && path.endsWith("/") && key.startsWith(path)) || "/";
    return (await cache.match(key)) || (await cache.match(home)) || Response.error();
  }
}

/** Files whose address changes with every version: the saved copy is always right. */
async function openFile(request, cacheName) {
  const cache = await caches.open(cacheName);
  const saved = await cache.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  if (response.ok || response.type === "opaque") await cache.put(request, response.clone());
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate" && url.origin === self.location.origin) {
    event.respondWith(openPage(request));
  } else if (FONT_HOSTS.includes(url.hostname)) {
    event.respondWith(openFile(request, FONTS));
  } else if (url.origin === self.location.origin && url.searchParams.has("v") && !url.pathname.startsWith("/dictionaries/")) {
    // Dictionaries are already stored separately, in IndexedDB.
    event.respondWith(openFile(request, CACHE));
  }
});
