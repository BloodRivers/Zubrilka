// Задание 1 ЕГЭ по информатике: генератор «граф + таблица».
// Граф рисуется с буквами и без длин. Таблица содержит длины (или звёздочки) и номера пунктов.
// Виды задач:
//   length - длина дороги между двумя пунктами;
//   sum    - сумма длин двух дорог;
//   pair   - неоднозначное соотнесение: какие номера могут соответствовать двум пунктам.
import { TEMPLATES } from "./bank.js";

export const LETTERS = ["A", "B", "C", "D", "E", "F", "G"];
export const N = LETTERS.length;
export const KINDS = ["length", "sum", "pair"];
export const VIEW = { w: 360, h: 260, padX: 30, padY: 25 };

/** Доли 0..1 в пиксели SVG. */
export function toPx([x, y]) {
  return [VIEW.padX + x * (VIEW.w - 2 * VIEW.padX), VIEW.padY + y * (VIEW.h - 2 * VIEW.padY)];
}

/** Детерминированный генератор случайных чисел: один seed даёт одну задачу. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const randInt = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));

function shuffled(rng, arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function isConnected(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [u, v] of edges) {
    adj[u].push(v);
    adj[v].push(u);
  }
  const seen = new Set([0]);
  const stack = [0];
  while (stack.length) {
    for (const v of adj[stack.pop()]) {
      if (!seen.has(v)) {
        seen.add(v);
        stack.push(v);
      }
    }
  }
  return seen.size === n;
}

/** Матрица N×N: вес дороги между пунктами с номерами i+1 и j+1, 0 если дороги нет. */
export function buildTable({ edges, numbering }) {
  const table = Array.from({ length: N }, () => Array(N).fill(0));
  for (const [u, v, w] of edges) {
    const i = numbering[u] - 1;
    const j = numbering[v] - 1;
    table[i][j] = w;
    table[j][i] = w;
  }
  return table;
}

/**
 * Все соответствия букв и номеров, при которых структура графа совпадает со структурой таблицы.
 * Каждое соответствие: массив, где элемент i - индекс строки таблицы (номер минус 1) для i-й буквы.
 */
export function mappings({ edges, letters = LETTERS }, table) {
  const idx = (l) => letters.indexOf(l);
  const adj = Array.from({ length: N }, () => Array(N).fill(false));
  for (const [u, v] of edges) {
    adj[idx(u)][idx(v)] = true;
    adj[idx(v)][idx(u)] = true;
  }
  const perm = Array(N).fill(-1);
  const used = Array(N).fill(false);
  const out = [];

  const rec = (i) => {
    if (i === N) {
      out.push([...perm]);
      return;
    }
    for (let c = 0; c < N; c++) {
      if (used[c]) continue;
      let ok = true;
      for (let j = 0; j < i; j++) {
        if (adj[i][j] !== table[c][perm[j]] > 0) {
          ok = false;
          break;
        }
      }
      if (!ok) continue;
      used[c] = true;
      perm[i] = c;
      rec(i + 1);
      used[c] = false;
      perm[i] = -1;
    }
  };
  rec(0);
  return out;
}

/** Ответ задачи при одном соответствии. */
function evaluate(task, table, perm) {
  const letters = task.letters || LETTERS;
  const at = (l) => perm[letters.indexOf(l)];
  const { ask } = task;
  switch (task.kind) {
    case "sum":
      return table[at(ask[0])][at(ask[1])] + table[at(ask[2])][at(ask[3])];
    case "pair":
      return [at(ask[0]) + 1, at(ask[1]) + 1].sort((x, y) => x - y).join("");
    default:
      return table[at(ask[0])][at(ask[1])];
  }
}

const compare = (x, y) => (typeof x === "number" ? x - y : String(x).localeCompare(String(y)));

/** Все возможные ответы. Ответ однозначен, если вернулся один элемент. */
export function possibleAnswers(task, table, perms = mappings(task, table)) {
  return [...new Set(perms.map((p) => evaluate(task, table, p)))].sort(compare);
}

/** Число дорог у каждого пункта: { A: 3, B: 2, ... }. */
export function degrees({ edges, letters = LETTERS }) {
  const deg = Object.fromEntries(letters.map((l) => [l, 0]));
  for (const [u, v] of edges) {
    deg[u]++;
    deg[v]++;
  }
  return deg;
}

/**
 * Задача по seed и виду. Структура:
 * { seed, kind, letters, weighted, pos: {буква: [x, y]}, edges: [[u, v, вес]],
 *   numbering: {буква: номер}, ask: [буквы вопроса], answer }
 * ask: 2 буквы для length и pair, 4 буквы для sum (две дороги подряд).
 * answer: число для length и sum, строка из двух цифр по возрастанию для pair.
 */
export function generate(seed, kind = "length") {
  const rng = mulberry32(seed);
  const letters = LETTERS;
  const weighted = kind !== "pair";
  const maxAttempts = kind === "pair" ? 3000 : 300;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const tpl = TEMPLATES[Math.floor(rng() * TEMPLATES.length)];
    const slotLetter = shuffled(rng, letters);
    const m = Math.min(tpl.edges.length, randInt(rng, 8, 10));
    const picked = shuffled(rng, tpl.edges).slice(0, m);
    if (!isConnected(N, picked)) continue;

    const weights = weighted ? shuffled(rng, Array.from({ length: 42 }, (_, k) => k + 4)).slice(0, m) : Array(m).fill(1);
    const edges = picked.map(([s, t], k) => [slotLetter[s], slotLetter[t], weights[k]]);
    const numbers = shuffled(rng, [1, 2, 3, 4, 5, 6, 7]);
    const numbering = Object.fromEntries(letters.map((l, i) => [l, numbers[i]]));
    const pos = Object.fromEntries(tpl.pos.map((p, s) => [slotLetter[s], p]));
    const base = { seed, kind, letters, weighted, pos, edges, numbering };
    const table = buildTable(base);
    const perms = mappings(base, table);
    const orient = ([u, v]) => (rng() < 0.5 ? [u, v] : [v, u]);

    if (kind === "length") {
      for (const edge of shuffled(rng, edges)) {
        const ask = orient(edge);
        const answers = possibleAnswers({ ...base, ask }, table, perms);
        if (answers.length === 1) return { ...base, ask, answer: answers[0] };
      }
    } else if (kind === "sum") {
      for (let k = 0; k < 10; k++) {
        const [e1, e2] = shuffled(rng, edges);
        const ask = [...orient(e1), ...orient(e2)];
        const answers = possibleAnswers({ ...base, ask }, table, perms);
        if (answers.length === 1) return { ...base, ask, answer: answers[0] };
      }
    } else if (kind === "pair") {
      if (perms.length < 2) continue;
      const pairs = [];
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) pairs.push([letters[i], letters[j]]);
      for (const ask of shuffled(rng, pairs)) {
        const answers = possibleAnswers({ ...base, ask }, table, perms);
        if (answers.length !== 1) continue;
        const [a, b] = ask.map((l) => letters.indexOf(l));
        const varies = new Set(perms.map((p) => p[a])).size > 1 || new Set(perms.map((p) => p[b])).size > 1;
        if (varies) return { ...base, ask, answer: answers[0] };
      }
    }
  }
  throw new Error(`Не удалось сгенерировать задачу ${kind} для seed ${seed}`);
}

export function randomSeed() {
  return Math.floor(Math.random() * 2 ** 31);
}
