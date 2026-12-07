// Пачки фото для OCR: node client/test/ocr-batches.test.mjs
import assert from "node:assert/strict";
import { ocrBatches } from "../src/api/ocrBatches.js";

const photos = Array.from({ length: 18 }, (_, i) => `photo-${i + 1}`);
const batches = ocrBatches(photos);

assert.deepEqual(batches.map((b) => b.length), [4, 4, 4, 4, 2]);
assert.deepEqual(batches.flat(), photos, "порядок страниц не меняется");
assert.deepEqual(ocrBatches([]), []);
assert.deepEqual(ocrBatches(["one"]), [["one"]]);

console.log("ocr-batches ok");
