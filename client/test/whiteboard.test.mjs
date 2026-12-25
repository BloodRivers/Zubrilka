// Геометрия доски: масштаб и ровная линия по Shift. node client/test/whiteboard.test.mjs
import assert from "node:assert/strict";
import { clampScale, MAX_SCALE, MIN_SCALE, snapLine } from "../src/shared/utils/whiteboard.js";

assert.equal(clampScale(10), MAX_SCALE);
assert.equal(clampScale(0.01), MIN_SCALE);
assert.equal(clampScale(1.5), 1.5);

const near = (a, b) => Math.abs(a - b) < 1e-9;

// Почти горизонтальный жест → строго горизонтальная линия.
let p = snapLine({ x: 0, y: 0 }, { x: 100, y: 6 });
assert.ok(near(p.y, 0) && near(p.x, Math.hypot(100, 6)), "Shift не выровнял линию по горизонтали");

// Почти вертикальный → строго вертикальный.
p = snapLine({ x: 5, y: 5 }, { x: 9, y: 105 });
assert.ok(near(p.x, 5) && p.y > 5, "Shift не выровнял линию по вертикали");

// Диагональ 45° сохраняет длину и направление.
p = snapLine({ x: 0, y: 0 }, { x: 50, y: 52 });
assert.ok(near(p.x, p.y), "диагональ не стала 45°");

// Нулевой штрих не ломается.
p = snapLine({ x: 3, y: 4 }, { x: 3, y: 4 });
assert.deepEqual(p, { x: 3, y: 4 });

console.log("ok: масштаб и ровные линии");
