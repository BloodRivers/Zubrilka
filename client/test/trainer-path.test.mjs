import assert from "node:assert/strict";
import { TRAINER_LIST, trainerPath } from "../src/data/ege/trainers.js";

// Математика профиля: всегда путь задания.
assert.equal(trainerPath("math-equations"), "/ege/math-profile/task-13");
assert.equal(trainerPath("math-inequalities"), "/ege/math-profile/task-15");

// Единственный тренажёр в задании: путь без id.
assert.equal(trainerPath("n-nn"), "/ege/russian/task-15");
assert.equal(trainerPath("n-nn", "easy"), "/ege/russian/task-15/easy");

// Несколько тренажёров в одном задании: путь с id.
assert.equal(trainerPath("pronouns"), "/ege/russian/task-1/pronouns");
assert.equal(trainerPath("particles", "hard"), "/ege/russian/task-1/particles/hard");

// Неизвестный id ведёт на главную.
assert.equal(trainerPath("unknown"), "/");

// Реестр: id уникальны, у каждого тренажёра есть предмет и задание.
const ids = TRAINER_LIST.map((item) => item.id);
assert.equal(new Set(ids).size, ids.length, "id тренажёров уникальны");
for (const item of TRAINER_LIST) {
  assert.ok(item.useSubject && item.task, `у ${item.id} заданы предмет и задание`);
}

console.log("ok: trainer path");
