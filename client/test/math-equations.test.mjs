// Теория задания 13: проверяем, что карточки не пустые.
// node client/test/math-equations.test.mjs
import assert from "node:assert/strict";
import { MATH_EQUATIONS_THEORY } from "../src/data/ege/math-profile/task-13/index.js";

assert.ok(MATH_EQUATIONS_THEORY.length >= 1, "нет теории");

for (const group of MATH_EQUATIONS_THEORY) {
  assert.ok(group.title, "у карточки теории нет заголовка");
  assert.ok(group.md, `пустая теория: ${group.title}`);
}

console.log(`ok: ${MATH_EQUATIONS_THEORY.length} карточек теории`);
