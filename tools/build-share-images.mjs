// Crea images/share-<lingua>.png (1200x630), mostrate quando si condivide un link.
// Uso: node tools/build-share-images.mjs   (usa Chrome; per un altro percorso: CHROME=/percorso)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { texts } from "./page-texts.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME || "google-chrome";
const work = fs.mkdtempSync(path.join(os.tmpdir(), "converti-share-"));

const tiles = (text) => `<div class="tiles">${[...text].map((letter) => `<span>${letter}</span>`).join("")}</div>`;
const page = ({ number, word, line }) => `<!DOCTYPE html><meta charset="UTF-8">
<link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@600&family=Patrick+Hand&display=block" rel="stylesheet">
<style>
  * { box-sizing: border-box; }
  body { display: grid; place-items: center; width: 1200px; height: 630px; margin: 0; background: #fff linear-gradient(#d5e4f6 2px, transparent 2px); background-image: linear-gradient(#d5e4f6 2px, transparent 2px), linear-gradient(90deg, #d5e4f6 2px, transparent 2px); background-size: 42px 42px; color: #1c2f7a; font-family: "Patrick Hand", cursive; }
  main { display: grid; justify-items: center; align-content: space-evenly; width: 1050px; height: 504px; padding: 0 40px; border: 4px solid #1c2f7a; border-radius: 12px; background: #fff; box-shadow: 14px 14px 0 #f6c9cf; }
  h1 { width: 100%; margin: 0; padding-bottom: 12px; border-bottom: 4px solid #e0485a; font-size: 84px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; text-align: center; }
  p { margin: 0; font-family: "Nunito Sans", sans-serif; font-size: 38px; font-weight: 600; line-height: 1.2; }
  .row, .tiles { display: flex; align-items: center; }
  .row { gap: 38px; }
  .tiles { gap: 12px; }
  .equals { font-size: 110px; line-height: 1; }
  span { display: grid; place-items: center; width: 108px; height: 158px; font-size: 158px; line-height: 1; text-transform: uppercase; }
  .tiles:last-child span { border-bottom: 5px solid #1c2f7a; }
  .tiles:first-child { color: #b81f36; }
</style>
<main><h1>CONVERTI</h1>
<div class="row">${tiles(number)}<div class="equals">=</div>${tiles(word)}</div>
<p>${line}</p></main>`;

try {
  for (const [code, { shareImage }] of Object.entries(texts)) {
    const source = path.join(work, `${code}.html`);
    const target = path.join(ROOT, "images", `share-${code}.png`);
    fs.writeFileSync(source, page(shareImage));
    execFileSync(CHROME, [
      "--headless=new", `--user-data-dir=${path.join(work, "profile")}`, "--no-first-run", "--hide-scrollbars",
      "--window-size=1200,630", "--force-device-scale-factor=1", "--virtual-time-budget=8000",
      `--screenshot=${target}`, pathToFileURL(source).href
    ], { stdio: "ignore", timeout: 45000 });
    console.log(`share-${code}.png`, Math.round(fs.statSync(target).size / 1024), "KB");
  }
} finally {
  fs.rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
