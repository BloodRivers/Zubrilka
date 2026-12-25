import assert from "node:assert/strict";
import { titleFor } from "../src/app/appTitle.js";

assert.equal(titleFor("/"), "Главная");
assert.equal(titleFor("/login"), "");
assert.equal(titleFor("/subject/abc/quiz"), "Тест");
assert.equal(titleFor("/subject/abc/new"), "Новый конспект");
assert.equal(titleFor("/subject/abc"), "Предмет");
assert.equal(titleFor("/note/n1/quiz"), "Тест");
assert.equal(titleFor("/note/n1"), "Конспект");
assert.equal(titleFor("/ege/math-profile/task-13"), "Уравнения");
assert.equal(titleFor("/ege/math-profile/task-15"), "Неравенства");
assert.equal(titleFor("/ege/english/oral/1/task"), "Устная часть");
assert.equal(titleFor("/ege/english/written/37"), "Электронное письмо");
assert.equal(titleFor("/ege/math-profile"), "Математика (профиль)");
assert.equal(titleFor("/unknown"), "Зубрилка");

console.log("ok: app titles");
