// Motore fonetico comune: ogni lingua (js/lang/*.js) fornisce le proprie regole.

/**
 * Split a word into [{ text, digits }]. Rules are tried in order at each position:
 * [regex, digits, condition?], where condition receives the text before and after.
 * Letters without a rule have no digits.
 */
function splitWordSounds(word, rules) {
  const segments = [];
  let index = 0;
  while (index < word.length) {
    const rest = word.slice(index);
    const before = word.slice(0, index);
    let text = rest[0];
    let digits = "";
    for (const [pattern, value, condition] of rules) {
      const match = pattern.exec(rest);
      if (match && (!condition || condition(before, rest))) {
        text = match[0];
        digits = value;
        break;
      }
    }
    segments.push({ text, digits });
    index += text.length;
  }
  return segments;
}

function joinDigits(segments) {
  return segments.map((segment) => segment.digits).join("");
}

function stripAccents(value, keep = "") {
  return [...value.normalize("NFC")]
    .map((character) => (keep.includes(character) ? character : character.normalize("NFD").replace(/[\u0300-\u036f]/g, "")))
    .join("");
}

/** Give the segments the letters as typed (accents included) when lengths match. */
function alignToOriginal(word, segments) {
  const original = word.normalize("NFC");
  const length = segments.reduce((sum, segment) => sum + segment.text.length, 0);
  if (length !== original.length) return segments;
  let index = 0;
  return segments.map((segment) => {
    const text = original.slice(index, index + segment.text.length);
    index += segment.text.length;
    return { ...segment, text };
  });
}

/**
 * Convert free text. `knownCodes` (word -> digits) wins over spelling rules in the
 * languages where spelling is not enough to know the pronunciation.
 */
function convertText(text, lang, knownCodes = null) {
  const words = String(text)
    .replace(/\([^)]*\)/g, " ")
    .toLowerCase()
    .split(/[\s\-–—_/.,;:!?"“”«»()]+/)
    .map((word) => word.replace(/^['’]+|['’]+$/g, ""))
    .filter((word) => word !== "")
    .map((word) => {
      const segments = lang.splitWord(word, knownCodes ? knownCodes.get(word) : undefined);
      return { word, segments, digits: joinDigits(segments) };
    });
  return { words, digits: joinDigits(words) };
}
