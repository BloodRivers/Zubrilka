import assert from "node:assert/strict";
import { smoothStrokePoints } from "../src/shared/utils/whiteboard.js";

const pts = [
  { x: 0, y: 0, w: 2 },
  { x: 10, y: 0, w: 4 },
  { x: 20, y: 10, w: 3 },
];

// Нет сглаживания — точки не трогаем.
assert.deepEqual(smoothStrokePoints(pts, 0), pts);

// Полное сглаживание — середина отрезка, нажим берётся с исходной точки.
const full = smoothStrokePoints(pts, 100);
assert.equal(full.length, 3);
assert.deepEqual(full[1], { x: 15, y: 5, w: 4 });
assert.equal(full[0], pts[0]);
assert.equal(full[2], pts[2]);

// Половина силы — середина между точкой и серединой отрезка.
assert.deepEqual(smoothStrokePoints(pts, 50)[1], { x: 12.5, y: 2.5, w: 4 });

// Две точки сглаживать нечем.
assert.deepEqual(smoothStrokePoints(pts.slice(0, 2), 100), pts.slice(0, 2));

console.log("ok: whiteboard smoothing");
