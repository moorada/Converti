// Rebuilds the JSON dictionaries { "code": "word|word|..." } (most common first) from word lists.
// Usage: node tools/build-dictionaries.mjs <it|en|es|fr> <all-words.txt> <common-words.txt> [codes.json]
// codes.json (English and French) holds { word: code } taken from the pronunciation.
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
  if (convert(word) !== digits) throw new Error(`Table: ${word} is ${convert(word)}, not ${digits}`);
}

const small = read(smallFile);
const lists = { small, big: [...read(bigFile), ...small] };
for (const [name, words] of Object.entries(lists)) {
  const dictionary = {};
  // Words without sounds ("ahi") go under "-": they exist but have no digits.
  const add = (word) => (dictionary[convert(word) || "-"] ??= new Set()).add(word);
  words.forEach(add);
  required.forEach(([, word]) => add(word));
  const output = Object.fromEntries(Object.entries(dictionary).map(([key, set]) => [key, [...set].join("|")]));
  const target = path.join(root, lang.dictionaryPath, `${name}Dictionary.json`);
  fs.writeFileSync(target, JSON.stringify(output));
  const pairs = Array.from({ length: 1000 }, (_, i) => String(i).padStart(3, "0")).filter((key) => output[key]).length;
  console.log(language, name, new Set(words).size, "words,", Object.keys(output).length, "codes,", pairs, "of 1000 three-digit ones,", (fs.statSync(target).size / 1e6).toFixed(1), "MB");
}
