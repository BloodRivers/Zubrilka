// Проверка генератора задания 16 ЕГЭ по информатике на реальных примерах из банка заданий.
// node client/test/informatics-task16.test.mjs
import assert from "node:assert/strict";
import { TEMPLATES, generateTask16, checkTask16 } from "../src/data/ege/informatics/task-16/generator.js";

const CASES = [
  ["smallAlternating", [15], "99"],
  ["smallAlternating", [31], "114243"],
  ["smallAlternating", [19], "577"],
  ["smallAlternating", [18], "169"],
  ["smallDouble", [24], "40852"],
  ["smallDouble", [22], "20380"],
  ["smallLinear", [36], "648"],
  ["smallLinear", [33], "545"],
  ["smallMixed", [24], "2072"],
  ["smallDivide", [26], "24559"],
  ["factorialQuotient", [0, 5324], "340342050"],
  ["factorialQuotient", [1, 3136], "29534855"],
  ["factorialQuotient", [2, 2022], "16374162"],
  ["factorialQuotient", [3, 2022], "1025661"],
  ["prefixDifference", [6, 2023, 2], "4045"],
  ["prefixDifference", [10, 2024, 3], "6069"],
  ["prefixDifference", [1, 2023, 3], "6066"],
  ["tripleQuotient", [519, 477], "1431"],
  ["reverseStepSum", [2025, 82], "1945"],
  ["stepTwoSum", [3, 2022, 4], "4042"],
  ["twoFunctionP", [37811], "37861"],
  ["twoFunctionQ", [26728], "40106"],
  ["twoFunctionR", [15548], "15588"],
];

for (const [name, args, expected] of CASES) {
  const item = TEMPLATES[name](...args);
  assert.equal(item.answer, expected, `${name}(${args.join(", ")})`);
  assert.ok(checkTask16(expected, item), `${name}: checkTask16`);
  assert.ok(!/undefined|NaN/.test(item.condition + item.question), `${name}: condition and question`);
  assert.match(item.question, /^Чему равно значени[ея] /, `${name}: question`);
  assert.ok(!item.condition.includes("Чему равно"), `${name}: condition has no question`);
}

const kinds = new Set();
for (let i = 0; i < 300; i += 1) {
  const item = generateTask16();
  assert.match(item.answer, /^-?\d+$/, "answer must be an integer");
  assert.ok(!/undefined|NaN/.test(item.condition + item.question), "condition and question must be complete");
  assert.match(item.question, /^Чему равно значени[ея] /, "question must be separate");
  assert.ok(!item.condition.includes("Чему равно"), "condition has no question");
  assert.ok(BigInt(item.answer) < 10n ** 15n, `answer too large: ${item.answer}`);
  kinds.add(item.kind);
}
assert.deepEqual([...kinds].sort(), ["functions", "large", "small"]);
