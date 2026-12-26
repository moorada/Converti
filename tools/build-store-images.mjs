// Crea in store/ le immagini per il Play Store: icona, copertina e schermate in ogni lingua.
// Uso: avviare un server locale nella cartella del progetto, poi
//      node tools/build-store-images.mjs http://127.0.0.1:8000
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { texts } from "./page-texts.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = process.argv[2] || "http://127.0.0.1:8000";
const work = fs.mkdtempSync(path.join(os.tmpdir(), "converti-store-"));
const chrome = spawn(process.env.CHROME || "google-chrome", [
  "--headless=new", `--user-data-dir=${work}`, "--no-first-run", "--hide-scrollbars", "--remote-debugging-port=0", "about:blank"
], { stdio: ["ignore", "ignore", "pipe"] });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const port = await new Promise((resolve) => {
  chrome.stderr.on("data", (data) => {
    const match = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(String(data));
    if (match) resolve(match[1]);
  });
});

let lastShot = Promise.resolve();

async function openTab() {
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve) => { socket.onopen = resolve; });
  const pending = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data);
    if (pending.has(message.id)) pending.get(message.id)(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve) => {
    pending.set(++id, resolve);
    socket.send(JSON.stringify({ id, method, params }));
  });
  const run = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails).slice(0, 400));
  };
  const size = (width, height, scale) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: true });
  // Chrome disegna solo la scheda in primo piano: una foto alla volta.
  const shoot = (file) => {
    const shot = lastShot.then(() => capture(file));
    lastShot = shot;
    return shot;
  };
  const capture = async (file) => {
    await send("Page.bringToFront");
    await wait(300);
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(data, "base64"));
  };
  return { send, run, size, shoot };
}

const screens = {
  "1-home": "switchSection('play')",
  "2-gioco": "startGame([{digits:'72',text:'72'}]); const w = getWords(dictionaries.small, '72')[0]; $('answer-input').value = w; updateAnswerTiles(); document.activeElement.blur()",
  "3-lab": "finishGame('done'); switchSection('lab'); $('lab-unified-input').value = '12/05/1990'; runLabConversion(); document.activeElement.blur(); scrollTo(0, 0)",
  "4-lezione": "openLesson(); scrollTo(0, 0)"
};

async function shootLanguage(code) {
  const tab = await openTab();
  await tab.size(360, 640, 3);
  await tab.send("Page.navigate", { url: `${SITE}/${texts[code].folder}` });
  await wait(1500);
  await tab.run("localStorage.setItem('analyticsConsent', JSON.stringify({ value: 'denied', date: Date.now() })); location.reload()");
  await wait(1500);
  await tab.run("(async () => { while (Object.values(dictionaryState).includes('loading')) await new Promise((r) => setTimeout(r, 100)); await document.fonts.ready; })()");
  for (const [name, action] of Object.entries(screens)) {
    await tab.run(`{ ${action} }`);
    await wait(700);
    await tab.shoot(path.join(ROOT, "store", code, `${name}.png`));
  }
}

async function shootPage(html, width, height, file) {
  const tab = await openTab();
  await tab.size(width, height, 1);
  await tab.send("Page.navigate", { url: `data:text/html;charset=utf-8,${encodeURIComponent(html)}` });
  await wait(2500);
  await tab.shoot(path.join(ROOT, "store", file));
}

try {
  const icon = fs.readFileSync(path.join(ROOT, "images/icon-maskable-512.png")).toString("base64");
  const cover = `<link href="https://fonts.googleapis.com/css2?family=Patrick+Hand&display=block" rel="stylesheet"><style>
    body{margin:0;width:1024px;height:500px;display:grid;place-items:center;font-family:"Patrick Hand";color:#1c2f7a;background-color:#fff;background-image:linear-gradient(#d5e4f6 2px,transparent 2px),linear-gradient(90deg,#d5e4f6 2px,transparent 2px);background-size:40px 40px}
    main{width:780px;padding:26px 0 34px;border:4px solid #1c2f7a;border-radius:12px;background:#fff;box-shadow:12px 12px 0 #f6c9cf;text-align:center}
    h1{margin:0 40px;padding-bottom:10px;border-bottom:4px solid #e0485a;font-size:84px;font-weight:400;line-height:1}
    p{margin:26px 0 0;font-size:150px;line-height:1}b{color:#b81f36;font-weight:400;letter-spacing:.12em}</style>
    <main><h1>CONVERTI</h1><p><b>7</b> = C</p></main>`;
  await Promise.all([
    ...Object.keys(texts).map(shootLanguage),
    shootPage(`<body style="margin:0"><img src="data:image/png;base64,${icon}" style="display:block">`, 512, 512, "icona-512.png"),
    shootPage(cover, 1024, 500, "copertina-1024x500.png")
  ]);
  console.log("Immagini create in store/");
} finally {
  chrome.kill();
  await wait(500);
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
