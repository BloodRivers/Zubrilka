// Банк задания 13 (новый формат): структура и LaTeX.
// node client/test/math-equations-bank.test.mjs
import assert from "node:assert/strict";
import katex from "katex";
import { MATH_EQUATION_BANK } from "../src/data/ege/math-profile/task-13/index.js";

const render = (tex, displayMode) =>
  katex.renderToString(tex, { displayMode, throwOnError: true, strict: false });

function mathChunks(src) {
  const out = [];
  const push = (m, display) => out.push([m[1], display]);
  for (const m of src.matchAll(/\\\[([\s\S]*?)\\\]/g)) push(m, true);
  for (const m of src.matchAll(/\\\(([\s\S]*?)\\\)/g)) push(m, false);
  for (const m of src.matchAll(/\$\$([\s\S]*?)\$\$/g)) push(m, true);
  for (const m of src.matchAll(/(?<!\$)\$([^$]+?)\$(?!\$)/g)) push(m, false);
  return out;
}

// Тренажёр показывает explanation через MarkdownText, а он понимает только $-разметку.
const mdMath = (src) =>
  String(src || "").replace(/\\\[|\\\]/g, () => "$$").replace(/\\\(|\\\)/g, () => "$");

function dollarChunks(src) {
  const out = [];
  let i = 0;
  while (i < src.length) {
    const j = src.indexOf("$", i);
    if (j === -1) break;
    const display = src[j + 1] === "$";
    const delim = display ? "$$" : "$";
    const end = src.indexOf(delim, j + delim.length);
    if (end === -1 || end === j + delim.length) {
      i = j + delim.length;
      continue;
    }
    out.push([src.slice(j + delim.length, end), display]);
    i = end + delim.length;
  }
  return out;
}

const items = MATH_EQUATION_BANK;
const TYPES = ["Показательное", "Логарифмическое", "Тригонометрическое", "Рациональное", "Иррациональное", "Смешанное"];
assert.ok(items.length >= 10, `в банке слишком мало уравнений: ${items.length}`);
assert.equal(new Set(items.map((x) => x.id)).size, items.length, "id уравнений повторяются");

for (const item of items) {
  const tag = `№${item.id}`;
  assert.ok(Number.isInteger(item.id), `${tag}: id не число`);
  assert.ok(TYPES.includes(item.type), `${tag}: неизвестный тип уравнения «${item.type || ""}»`);
  assert.ok(item.equation && item.equation.trim(), `${tag}: пустое equation`);
  assert.ok(item.reference && item.reference.trim(), `${tag}: пустой reference`);
  assert.ok(item.explanation && item.explanation.trim(), `${tag}: пустой explanation`);

  try {
    render(item.equation, true);
  } catch (e) {
    assert.fail(`${tag}: equation не парсится KaTeX — ${e.message}`);
  }
  if (item.interval) {
    try {
      render(item.interval, true);
    } catch (e) {
      assert.fail(`${tag}: interval не парсится KaTeX — ${e.message}`);
    }
  }

  const chunks = mathChunks(item.explanation);
  assert.ok(chunks.length > 0, `${tag}: в explanation нет формул`);
  for (const [tex, display] of chunks) {
    try {
      render(tex, display);
    } catch (e) {
      assert.fail(`${tag}: формула в explanation не парсится KaTeX — ${e.message}\n  ${tex.slice(0, 120)}`);
    }
  }

  const seen = dollarChunks(mdMath(item.explanation));
  assert.equal(seen.length, chunks.length, `${tag}: после перевода делимитеров разбор теряет формулы`);
  for (const [tex, display] of seen) {
    try {
      render(tex, display);
    } catch (e) {
      assert.fail(`${tag}: формула в разборе ломается после перевода в $-разметку — ${e.message}\n  ${tex.slice(0, 120)}`);
    }
  }
}

console.log(`ok: ${items.length} уравнений, LaTeX парсится`);
