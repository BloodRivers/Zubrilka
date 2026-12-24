// Разбор JSON-ответа модели: node client/test/parse-json.test.mjs
// Импортируем боевую реализацию, чтобы тест не расходился с приложением.
import assert from "node:assert/strict";
import { parseJSON } from "../src/api/ai/json.js";

const summary = [
  { title: "Население", body: "### Плотность\n- $270$ чел/км$^2$.\n- Доля городских: более $84\\%$." },
  { title: "Экономика", body: "- ВВП $\\$4,26$ трлн.\n- Рост $0,8\\%$." },
];
const retelling = "ВВП около $\\$4,26$ трлн, рост $0,8\\%$, безработица $4,9\\%$.";

const GOOD = JSON.stringify({ subject: "География", title: "Великобритания", retelling, summary });

// Модель пишет LaTeX-escape «\%» вместо валидного JSON-экрана «\\%» и сырые
// переводы строк вместо «\n» — ровно то, что было в ответе Polza.
const BROKEN = GOOD.replace(/\\\\([%$&#_])/g, "\\$1").replace(/\\n/g, "\n");
assert.throws(() => JSON.parse(BROKEN), null, "фикстура действительно невалидна");

const fixed = parseJSON(BROKEN);
assert.equal(fixed.title, "Великобритания", "заголовок на месте");
assert.ok(fixed.retelling.includes("\\%") && fixed.retelling.includes("\\$"), "LaTeX-escape сохранены как текст");
assert.equal(fixed.summary.length, 2, "конспект на месте");
assert.equal(fixed.summary[0].title, "Население", "блоки не потеряны");
assert.ok(fixed.summary[1].body.includes("\\$4,26"), "тело блока не побито");
assert.ok(fixed.summary[0].body.includes("84\\%"), "процент внутри блока цел");
assert.ok(fixed.summary[0].body.includes("\n"), "переносы строк восстановлены");

// Валидный ответ обязан пройти БЕЗ починки и не измениться.
assert.deepEqual(parseJSON(GOOD), JSON.parse(GOOD), "валидный JSON не трогаем");

// Обёртка и fence продолжают работать.
assert.equal(parseJSON("Вот JSON:\n```json\n" + GOOD + "\n```").title, "Великобритания");

// 5. Никаких вложенных фрагментов: битое без починки — ошибка, а не первый блок.
const NOT_JSON = '{"title": "Великобритания", "summary": [{"title": "X", "body": "y"}], "слом';
assert.throws(() => parseJSON(NOT_JSON), /невалидный JSON/, "не отдаём вложенный блок");
assert.throws(() => parseJSON("[1,2,3]"), /невалидный JSON/, "массив — не наш контракт");

// LaTeX-команды с одним `\` не превращаются в управляющие символы.
const latex = parseJSON(String.raw`{"text":"$\nu + \frac{1}{2} \times \\beta$","plain":"a\nb"}`);
assert.equal(latex.text, String.raw`$\nu + \frac{1}{2} \times \beta$`);
assert.equal(latex.plain, "a\nb");

console.log("parse-json ok");
