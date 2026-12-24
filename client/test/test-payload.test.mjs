// Загрузка сохранённых тестов и пороги генерации.
import assert from "node:assert/strict";
import {
  CONTROL_COUNTS,
  TEST_SIZES,
  minimumQuestionCount,
  normalizeStoredTest,
  normalizeTestPayload,
} from "../src/api/testPayload.js";

const raw = {
  questions: Array.from({ length: 18 }, (_, i) => [
    { kind: "single", q: `Вопрос ${i}`, options: ["А", "Б", "В", "Г"], correct: 0, topic: "Тема" },
    { kind: "multi", q: `Множественный ${i}`, options: ["А", "Б", "В", "Г"], correct: [0, 1], topic: "Тема" },
  ]).flat(),
  quizlet: Array.from({ length: 18 }, (_, i) => ({ term: `Термин ${i}`, definition: `Определение ${i}` })),
  match: Array.from({ length: 18 }, (_, i) => ({ left: `Лево ${i}`, right: `Право ${i}` })),
  written: Array.from({ length: 8 }, (_, i) => ({ prompt: `Задание ${i}` })),
};
const modes = ["single", "multi", "quizlet", "match", "written"];

for (const [size, counts] of Object.entries(TEST_SIZES)) {
  const generated = normalizeTestPayload(raw, modes, counts);
  assert.equal(generated.questions.filter((q) => q.kind === "single").length, counts.single, `${size}: single`);
  assert.equal(generated.questions.filter((q) => q.kind === "multi").length, counts.multi, `${size}: multi`);
  assert.equal(generated.quizlet.length, counts.quizlet, `${size}: quizlet`);
  assert.equal(generated.match.length, counts.match, `${size}: match`);
  assert.equal(generated.written.questions.length, counts.written, `${size}: written`);

  const stored = normalizeStoredTest({ ...generated, size });
  assert.deepEqual(
    {
      single: stored.questions.filter((q) => q.kind === "single").length,
      multi: stored.questions.filter((q) => q.kind === "multi").length,
      quizlet: stored.quizlet.length,
      match: stored.match.length,
      written: stored.written.questions.length,
    },
    {
      single: counts.single,
      multi: counts.multi,
      quizlet: counts.quizlet,
      match: counts.match,
      written: counts.written,
    },
    `${size}: сохранённый тест не должен обрезаться`,
  );
}

// Старые тесты без size тоже не должны обрезаться до стандартного объёма.
const legacy = normalizeStoredTest({ modes, ...raw });
assert.equal(legacy.questions.filter((q) => q.kind === "single").length, 18);
assert.equal(legacy.questions.filter((q) => q.kind === "multi").length, 18);
assert.equal(legacy.quizlet.length, 18);
assert.equal(legacy.match.length, 18);
assert.equal(legacy.written.questions.length, 8);

// Ровно multi не должен требовать объёма от single.
for (const counts of [...Object.values(TEST_SIZES), CONTROL_COUNTS]) {
  assert.ok(minimumQuestionCount(["multi"], counts) <= counts.multi);
  assert.ok(minimumQuestionCount(["single", "multi"], counts) <= counts.single + counts.multi);
}
assert.equal(minimumQuestionCount(["multi"], TEST_SIZES.standard), 3);
assert.equal(minimumQuestionCount(["single"], TEST_SIZES.standard), 6);

// Без correct и с дублями вариантов вопрос отбрасывается.
const bad = normalizeTestPayload({
  questions: [
    { kind: "single", q: "Без ответа", options: ["a", "b", "c", "d"] },
    { kind: "multi", q: "Дубли", options: ["a", "a", "b", "c"], correct: [0, 1] },
  ],
}, ["single", "multi"]);
assert.equal(bad.questions.length, 0);

console.log("ok: test payload limits and stored tests");
