// Один общий тренажёр для заданий 13 и 15: проверяем, что конфигурации полные
// и что данные по-прежнему читаются из предметных банков.
import assert from "node:assert/strict";
import { MATH_EQUATIONS_TASK } from "../src/data/ege/math-profile/task-13/config.js";
import { MATH_INEQUALITIES_TASK } from "../src/data/ege/math-profile/task-15/config.js";

for (const task of [MATH_EQUATIONS_TASK, MATH_INEQUALITIES_TASK]) {
  assert.ok(task.taskNumber >= 13);
  assert.ok(task.namespace);
  assert.ok(task.itemField);
  assert.ok(task.bank.length > 0);
  assert.ok(task.theory.length > 0);
  assert.ok(task.forms.one && task.forms.oneGen && task.forms.many && task.forms.manyGen);
  assert.ok(task.formulaSearchLabel);
  assert.ok(task.bankFile);
  assert.ok(task.bank.every((item) => String(item[task.itemField] || "").trim()));
}

assert.equal(MATH_EQUATIONS_TASK.namespace, "equation");
assert.equal(MATH_EQUATIONS_TASK.itemField, "equation");
assert.equal(MATH_EQUATIONS_TASK.showInterval, true);
assert.equal(MATH_INEQUALITIES_TASK.namespace, "inequality");
assert.equal(MATH_INEQUALITIES_TASK.itemField, "inequality");
assert.equal(MATH_INEQUALITIES_TASK.showInterval, false);
assert.ok(MATH_INEQUALITIES_TASK.bank.some((item) => item.is_brutal));

console.log(`ok: one solution trainer config for ${MATH_EQUATIONS_TASK.bank.length} equations and ${MATH_INEQUALITIES_TASK.bank.length} inequalities`);
