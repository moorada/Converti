// Ricrea i dizionari JSON { "codice": "parola|parola|..." } (dalla più comune) a partire da elenchi di parole.
// Uso: node tools/build-dictionaries.mjs <it|en|es|fr> <parole-grande.txt> <parole-comuni.txt> [codici.json]
// codici.json (inglese e francese) contiene { parola: codice } ricavato dalla pronuncia.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const [language, bigFile, smallFile, codesFile] = process.argv.slice(2);
const context = vm.createContext({ window: {} });
for (const file of ["js/phonetics.js", `js/lang/${language}.js`]) {
  vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context);
}
const lang = context.window.CONVERTI_LANG;
const known = codesFile ? new Map(Object.entries(JSON.parse(fs.readFileSync(codesFile, "utf8")))) : null;
context.known = known;
const convert = (text) => context.convertText(text, lang, known).digits;
const read = (file) => fs.readFileSync(file, "utf8").split(/\s*\n\s*/).filter(Boolean);
const required = [...Object.entries(lang.pegs), ...lang.extraWords];

for (const [digits, word] of required) {
  if (convert(word) !== digits) throw new Error(`Tabella: ${word} vale ${convert(word)}, non ${digits}`);
}

const small = read(smallFile);
const lists = { small, big: [...read(bigFile), ...small] };
for (const [name, words] of Object.entries(lists)) {
  const dictionary = {};
  // Le parole senza suoni ("ahi") stanno sotto "-": esistono, ma non valgono cifre.
  const add = (word) => (dictionary[convert(word) || "-"] ??= new Set()).add(word);
  words.forEach(add);
  required.forEach(([, word]) => add(word));
  const output = Object.fromEntries(Object.entries(dictionary).map(([key, set]) => [key, [...set].join("|")]));
  const target = path.join(root, lang.dictionaryPath, `${name}Dictionary.json`);
  fs.writeFileSync(target, JSON.stringify(output));
  const pairs = Array.from({ length: 1000 }, (_, i) => String(i).padStart(3, "0")).filter((key) => output[key]).length;
  console.log(language, name, new Set(words).size, "parole,", Object.keys(output).length, "codici,", pairs, "su 1000 a tre cifre,", (fs.statSync(target).size / 1e6).toFixed(1), "MB");
}
