// Промпт и разбор ответа vision-модели: node client/test/math-check.test.mjs
import assert from "node:assert/strict";
import { buildSystem, hasBareLatex, normalizeVerdict, shouldShowHint } from "../src/api/mathCheckCore.js";

const system = buildSystem(1);
assert.ok(system.includes("Различай { (система) и [ (совокупность). Проверяй их смысл."), "нет правила про систему/совокупность");
assert.ok(system.includes('"errors"'), "промпт не просит массив errors");
assert.ok(system.includes("каждый символ"), "промпт не требует проверять каждый символ");
assert.ok(system.includes("Каждую формулу пиши внутри $...$"), "нет требования оборачивать формулы в $...$");
assert.ok(system.includes("до 12 слов"), "нет ограничения подсказки в 12 слов");
assert.ok(/не называй правильный ответ/i.test(system), "подсказка может выдать ответ");
assert.ok(system.includes('"explain"'), "промпт не просит explain");
assert.ok(system.length < 1500, `промпт слишком длинный: ${system.length} символов`);

const parsed = normalizeVerdict({
  verdict: "critical",
  confidence: "high",
  errors: [
    { severity: "high", step: "x > 2", hint: "Потерян минус.", explain: "Знак влияет на ответ.", bbox: [100, 200, 300, 260] },
    { severity: "low", step: "[", hint: "Квадратная скобка вместо фигурной.", bbox: [400, 500, 420, 540] },
  ],
});
assert.equal(parsed.verdict, "critical");
assert.equal(parsed.errors.length, 2);
assert.equal(parsed.errors[0].explain, "Знак влияет на ответ.");
const box = parsed.errors[0].bbox;
assert.ok(Math.abs(box.x - 0.1) < 1e-9 && Math.abs(box.y - 0.2) < 1e-9, "bbox: неверная позиция");
assert.ok(Math.abs(box.width - 0.2) < 1e-9 && Math.abs(box.height - 0.06) < 1e-9, "bbox: неверный размер");
assert.equal(parsed.errors[1].severity, "low");
assert.equal(parsed.step, "x > 2");
assert.equal(parsed.severity, "high");
assert.ok(shouldShowHint(parsed), "две уверенные ошибки должны показываться");

const legacy = normalizeVerdict({ verdict: "critical", confidence: "high", step: "2+2=5", hint: "Неверно.", bbox: [0, 0, 1000, 1000] });
assert.equal(legacy.errors.length, 1);
assert.equal(legacy.errors[0].step, "2+2=5");

const correct = normalizeVerdict({ verdict: "correct", confidence: "high", errors: [] });
assert.equal(correct.errors.length, 0);
assert.equal(shouldShowHint(correct), false);

const brokenBox = normalizeVerdict({ verdict: "critical", confidence: "high", errors: [{ step: "x", hint: "y", bbox: [1, 2, 3] }] });
assert.equal(brokenBox.errors.length, 1);
assert.equal(brokenBox.errors[0].bbox, null);

const fractions = normalizeVerdict({ verdict: "critical", confidence: "high", errors: [{ step: "x", hint: "y", bbox: [0.1, 0.2, 0.3, 0.26] }] });
assert.ok(Math.abs(fractions.errors[0].bbox.width - 0.2) < 1e-9, "bbox из долей 0..1 должен читаться как доли");

assert.equal(hasBareLatex("Проверь \\frac{1}{2}"), true, "голый LaTeX должен требовать повтора");
assert.equal(hasBareLatex("При каком $\\cos x$ знаменатель равен нулю?"), false, "LaTeX в $...$ — норма");
assert.equal(hasBareLatex("Квадратная скобка вместо фигурной."), false);

console.log("ok: math-check prompt и errors[]");
