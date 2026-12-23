const ALPHABET = Array.from("АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЭЮЯ");
const WORDS = ["БЕЗДНА", "БЕГЕМОТ", "ТАРАКАН", "КОМАНДА", "МАРТЕН", "КАРМАН", "БАРАНКА", "КАПУСТА", "МАЛИНА", "МАШИНА", "РАКЕТА", "КОСТЮМ", "КАРТОНА", "КАРТИНА", "ПАРУСА", "РОМАШКА", "БАРАБАН", "КОРОВА", "КАРАБАН", "КОМАРЫ", "КАНАВА", "КОНФЕТА", "ПИРАТЫ", "ЗАКАТЫ", "МОРЕ", "ЛЕТО", "КИНО", "БАНАН", "КАМИН", "БАЛКОН", "МОЛОКО", "КОМАНДИР", "КАРАНДАШ"];

export const TASK4_KINDS = ["letter", "sum", "word", "fano-word"];

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a += 0x6d2b79f5;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const shuffled = (rng, values) => {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

function isPrefixFree(codes) {
  const words = Object.values(codes);
  return words.every((word, i) => words.every((other, j) => i === j || !other.startsWith(word)));
}

function freeWords(codes, maxLength = 6) {
  const result = [];
  for (let length = 1; length <= maxLength; length++) {
    for (let n = 0; n < 2 ** length; n++) {
      const word = n.toString(2).padStart(length, "0");
      if (Object.values(codes).every((code) => !code.startsWith(word) && !word.startsWith(code))) result.push(word);
    }
  }
  return result;
}

function shortestAvailable(codes, count) {
  const blocked = Object.values(codes);
  const selected = [];
  const candidates = freeWords(codes, 6).sort((a, b) => a.length - b.length || a.localeCompare(b));
  for (const word of candidates) {
    if (blocked.some((code) => code.startsWith(word) || word.startsWith(code))) continue;
    selected.push(word);
    blocked.push(word);
    if (selected.length === count) return selected;
  }
  return null;
}

// Minimize total encoded length for a concrete word. Known codewords stay fixed;
// unknown letters receive available prefix-free codewords by descending frequency.
function optimalWordCodes(known, letters, word) {
  const frequencies = Object.fromEntries(letters.map((letter) => [letter, 0]));
  for (const letter of word) frequencies[letter]++;
  const unknown = letters.filter((letter) => !known[letter] && frequencies[letter] > 0)
    .sort((a, b) => frequencies[b] - frequencies[a] || a.localeCompare(b));
  const candidates = freeWords(known, 5).sort((a, b) => a.length - b.length || a.localeCompare(b));
  let best = Infinity;
  let bestCodes = null;

  function search(index, blocked, cost, assigned) {
    if (cost >= best) return;
    if (index === unknown.length) {
      best = cost;
      bestCodes = { ...assigned };
      return;
    }
    const letter = unknown[index];
    for (const code of candidates) {
      if (blocked.some((other) => code.startsWith(other) || other.startsWith(code))) continue;
      assigned[letter] = code;
      search(index + 1, [...blocked, code], cost + frequencies[letter] * code.length, assigned);
      delete assigned[letter];
    }
  }

  search(0, Object.values(known), 0, {});
  return bestCodes && { codes: bestCodes, length: best };
}

function makeInstance(rng, kind) {
  for (let attempt = 0; attempt < 500; attempt++) {
    const word = kind === "word" || kind === "fano-word" ? WORDS[Math.floor(rng() * WORDS.length)] : null;
    let letters = word ? [...new Set(word)] : shuffled(rng, ALPHABET).slice(0, 6);
    if (word) {
      const extraCount = Math.floor(rng() * 3);
      for (const extra of shuffled(rng, ALPHABET)) {
        if (letters.length >= new Set(word).size + extraCount) break;
        if (!letters.includes(extra)) letters.push(extra);
      }
      letters = shuffled(rng, letters);
    }
    const codes = {};
    // Reserve a few leaves in a valid binary prefix tree, then show subset as known codes.
    for (const letter of letters) {
      const candidates = freeWords(codes, 4).filter((code) => code.length <= 4);
      if (!candidates.length) break;
      const code = candidates[Math.floor(rng() * candidates.length)];
      codes[letter] = code;
    }
    if (Object.keys(codes).length !== letters.length || !isPrefixFree(codes)) continue;

    const knownCount = kind === "word" || kind === "fano-word" ? 2 : kind === "letter" ? 4 : 3;
    const knownLetters = shuffled(rng, letters).slice(0, knownCount);
    const known = Object.fromEntries(knownLetters.map((letter) => [letter, codes[letter]]));
    const unknown = letters.filter((letter) => !knownLetters.includes(letter));
    const assigned = shortestAvailable(known, unknown.length);
    if (!assigned) continue;
    const table = [...knownLetters.map((letter) => ({ letter, code: known[letter] })), ...unknown.map((letter, i) => ({ letter, code: "" }))];

    if (kind === "letter") {
      if (assigned[0].length < 3) continue;
      const target = unknown[0];
      return { kind, alphabet: letters, table, target, answer: assigned[0], knownCodes: known };
    }
    if (kind === "sum") {
      const targets = shuffled(rng, unknown).slice(0, Math.min(2, unknown.length));
      const answer = targets.reduce((sum, letter) => sum + assigned[unknown.indexOf(letter)].length, 0);
      return { kind, alphabet: letters, table, targets, answer, knownCodes: known };
    }
    if (kind === "fano-word") {
      const optimal = optimalWordCodes(known, letters, word);
      if (!optimal) continue;
      const knownLength = [...word].reduce((sum, letter) => sum + (known[letter] ? known[letter].length : 0), 0);
      return { kind, alphabet: letters, table, word, answer: knownLength + optimal.length, knownCodes: known };
    }
    const answer = [...word].reduce((sum, letter) => sum + (known[letter] ?? assigned[unknown.indexOf(letter)]).length, 0);
    return { kind, alphabet: letters, table, word, answer, knownCodes: known };
  }
  throw new Error(`Не удалось создать задание 4 (${kind})`);
}

/** Seeded generator. table rows are ready for a two-column letter/code table. */
export function generateTask4(seed = Math.floor(Math.random() * 2 ** 31), kind = "letter") {
  if (!TASK4_KINDS.includes(kind)) throw new Error(`Неизвестный тип задания 4: ${kind}`);
  return { seed, ...makeInstance(mulberry32(seed), kind) };
}

export function randomTask4(kind) {
  return generateTask4(Math.floor(Math.random() * 2 ** 31), kind);
}
