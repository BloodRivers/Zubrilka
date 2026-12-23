// Задание 1 ЕГЭ по информатике: проверка заготовок и генератора.
// node client/test/informatics-task1.test.mjs
import assert from "node:assert/strict";
import { TEMPLATES } from "../src/data/ege/informatics/task-1/bank.js";
import {
  KINDS,
  N,
  toPx,
  isConnected,
  buildTable,
  possibleAnswers,
  mappings,
  generate,
} from "../src/data/ege/informatics/task-1/graph.js";

const NODE_R = 17;
const CLEARANCE = NODE_R + 7;

function cross(o, a, b) {
  return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
}
function segmentsCross(p1, p2, p3, p4) {
  const d1 = cross(p3, p4, p1);
  const d2 = cross(p3, p4, p2);
  const d3 = cross(p1, p2, p3);
  const d4 = cross(p1, p2, p4);
  return d1 * d2 < 0 && d3 * d4 < 0;
}
function distToSegment(p, a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(p[0] - (a[0] + t * dx), p[1] - (a[1] + t * dy));
}

// Заготовки.
for (const tpl of TEMPLATES) {
  assert.equal(tpl.pos.length, N, `${tpl.name}: нужно ${N} вершин`);
  const px = tpl.pos.map(toPx);
  const keys = new Set();
  for (const [u, v] of tpl.edges) {
    assert.ok(u !== v && u >= 0 && v >= 0 && u < N && v < N, `${tpl.name}: плохое ребро ${u}-${v}`);
    const key = [u, v].sort().join("-");
    assert.ok(!keys.has(key), `${tpl.name}: ребро ${key} повторяется`);
    keys.add(key);
  }
  assert.ok(isConnected(N, tpl.edges), `${tpl.name}: заготовка не связна`);
  assert.ok(tpl.edges.length >= 8, `${tpl.name}: меньше 8 рёбер`);
  for (let i = 0; i < tpl.edges.length; i++) {
    const [a, b] = tpl.edges[i];
    for (let k = 0; k < N; k++) {
      if (k === a || k === b) continue;
      assert.ok(
        distToSegment(px[k], px[a], px[b]) >= CLEARANCE,
        `${tpl.name}: вершина ${k} слишком близко к ребру ${a}-${b}`,
      );
    }
    for (let j = i + 1; j < tpl.edges.length; j++) {
      const [c, d] = tpl.edges[j];
      if (c === a || c === b || d === a || d === b) continue;
      assert.ok(!segmentsCross(px[a], px[b], px[c], px[d]), `${tpl.name}: рёбра ${a}-${b} и ${c}-${d} пересекаются`);
    }
  }
}

// Генератор.
const SEEDS = 300;
for (const kind of KINDS) {
  const used = new Set();
  for (let seed = 1; seed <= SEEDS; seed++) {
    const task = generate(seed, kind);
    const tag = `${kind} seed ${seed}`;
    assert.deepEqual(generate(seed, kind), task, `${tag}: результат не повторяется`);
    assert.equal(task.kind, kind, `${tag}: вид`);
    const { letters } = task;

    assert.ok(task.edges.length >= 8 && task.edges.length <= 10, `${tag}: число рёбер ${task.edges.length}`);
    const weights = task.edges.map((e) => e[2]);
    if (kind === "pair") {
      assert.equal(task.weighted, false, `${tag}: звёздочки`);
      assert.ok(weights.every((w) => w === 1), `${tag}: у звёздочек вес 1`);
    } else {
      assert.equal(task.weighted, true, `${tag}: веса`);
      assert.equal(new Set(weights).size, weights.length, `${tag}: веса повторяются`);
      assert.ok(weights.every((w) => Number.isInteger(w) && w >= 4 && w <= 45), `${tag}: вес вне диапазона`);
    }

    const letterIdx = (l) => letters.indexOf(l);
    assert.ok(isConnected(N, task.edges.map(([u, v]) => [letterIdx(u), letterIdx(v)])), `${tag}: граф не связен`);
    assert.deepEqual(Object.keys(task.numbering).sort(), [...letters].sort(), `${tag}: нумерация`);
    assert.deepEqual(Object.values(task.numbering).sort(), [1, 2, 3, 4, 5, 6, 7], `${tag}: номера`);

    const table = buildTable(task);
    for (let i = 0; i < N; i++) {
      assert.equal(table[i][i], 0, `${tag}: диагональ`);
      for (let j = 0; j < N; j++) assert.equal(table[i][j], table[j][i], `${tag}: таблица не симметрична`);
    }

    const hasRoad = (a, b) => task.edges.some(([u, v]) => (u === a && v === b) || (u === b && v === a));
    const cellOf = (a, b) => table[task.numbering[a] - 1][task.numbering[b] - 1];
    const perms = mappings(task, table);
    assert.ok(perms.length >= 1, `${tag}: нет ни одного соответствия`);
    assert.deepEqual(possibleAnswers(task, table), [task.answer], `${tag}: ответ неоднозначен`);

    if (kind === "length") {
      const [from, to] = task.ask;
      assert.equal(task.ask.length, 2);
      assert.notEqual(from, to);
      assert.ok(hasRoad(from, to), `${tag}: между пунктами вопроса нет дороги`);
      assert.equal(cellOf(from, to), task.answer, `${tag}: ответ не совпал с таблицей`);
    } else if (kind === "sum") {
      const [a, b, c, d] = task.ask;
      assert.equal(task.ask.length, 4);
      assert.ok(hasRoad(a, b) && hasRoad(c, d), `${tag}: нет дороги`);
      assert.notEqual([a, b].sort().join(), [c, d].sort().join(), `${tag}: одна и та же дорога`);
      assert.equal(cellOf(a, b) + cellOf(c, d), task.answer, `${tag}: сумма не совпала с таблицей`);
    } else {
      const [a, b] = task.ask;
      assert.equal(task.ask.length, 2);
      assert.notEqual(a, b);
      assert.match(task.answer, /^[1-7][1-7]$/, `${tag}: формат ответа ${task.answer}`);
      assert.ok(task.answer[0] < task.answer[1], `${tag}: номера не по возрастанию`);
      const real = [task.numbering[a], task.numbering[b]].sort((x, y) => x - y).join("");
      assert.equal(real, task.answer, `${tag}: ответ не совпал с исходной нумерацией`);
      assert.ok(perms.length >= 2, `${tag}: нет симметрии`);
    }

    used.add(`${task.edges.map((e) => e.join("")).sort().join("")}|${task.ask.join("")}`);
  }
  assert.ok(used.size > SEEDS * 0.95, `${kind}: мало разных задач: ${used.size} из ${SEEDS}`);
}

console.log(`ok: ${TEMPLATES.length} раскладок, ${KINDS.length} вида по ${SEEDS} задач, ответ каждой подтверждён перебором`);
