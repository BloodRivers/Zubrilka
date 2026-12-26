// Проверка генератора задания 8 ЕГЭ по информатике на примерах из банка ФИПИ.
// node client/test/informatics-task8.test.mjs
import assert from "node:assert/strict";
import { TEMPLATES as T, generateTask8, checkTask8 } from "../src/data/ege/informatics/task-8/generator.js";

const L = (text) => [...text];
const CASES = [
  ["FBDD40", T.parityNumber(L("ТЕОРИЯ"), 6, { which: "first", parity: 0, banned: L("ЕИО"), letter: "Я", mode: "exact", amount: 1 }), 23334],
  ["F47F49", T.wordNumber(L("АБЗИ"), "ИЗБА"), 229],
  ["00AE47", T.parityCount(L("МУЖЧИНА"), 6, { banned: "Ж", letter: "Ч", mode: "atMost", amount: 1 }), 39528],
  ["B83748", T.parityNumber(L("СТРОКА"), 5, { which: "last", parity: 0, banned: L("АСТ"), letter: "О", mode: "exact", amount: 2 }), 5058],
  ["9CD54C", T.firstStartingWith(L("МАРТ"), 4, "М"), 65],
  ["89D841", T.lastNoPair(L("ЦИТРУС"), 5, "И", "У"), 7771],
  ["0270F3", T.lastWithout(L("ФОКУС"), 5, "Ф", "У"), 2313],
  ["8B3602", T.wordNumber(L("КЛНТЭ"), "ККЛККН"), 128],
  ["043370", T.lastLimited(L("МАНГУСТ"), 6, "У", "М", "Г"), 100810],
  ["9F1045", T.oneVowel(L("ПАУК"), 5), 160],
  ["4008B3", T.atMostOnce(L("ВИШНЯ"), 6, "В", "Ш"), 4352],
  ["125702", T.exactlyOnce(L("БЕЛКА"), 4, "Б"), 256],
  ["7C6443", T.alternating(10, 5), 2160],
  ["042DDB", T.alternating(10, 5, true), 480],
  ["A06B0D", T.alternating(16, 4), 5880],
  ["921F48", T.restrictedEnds(9, 5, { last: [1, 8], digit: 3, mode: "atMost", amount: 1 }), 18944],
  ["591A7D", T.restrictedEnds(9, 6, { last: [1, 2], digit: 8, mode: "atLeast", amount: 2 }), 36252],
  ["138B70", T.loneDigit(8, 5, 6, "odd"), 2961],
  ["A2F421", T.loneDigit(9, 5, 3, [5, 6, 7, 8]), 6400],
];

for (const [id, task, expected] of CASES) {
  assert.equal(task.answer, expected, id);
  assert.ok(checkTask8(expected, task), `${id}: checkTask8`);
}

for (let i = 0; i < 500; i += 1) {
  const task = generateTask8();
  assert.ok(Number.isInteger(task.answer) && task.answer > 0, task.intro);
  assert.ok(!/undefined|NaN/.test(task.intro + task.question), task.intro + task.question);
}

console.log("informatics task 8: ok");
