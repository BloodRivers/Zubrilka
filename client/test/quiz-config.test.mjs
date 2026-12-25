import assert from "node:assert/strict";
import { DIFFICULTIES, MATCH_ROUND, MODE_OPTS, SCOPES, VARIANT_OPTIONS, sameSet, shuffleList } from "../src/features/quiz/quizConfig.js";

assert.equal(MATCH_ROUND, 4);
assert.deepEqual(VARIANT_OPTIONS.map((x) => x.v), [1, 2, 3, 4]);
assert.equal(new Set(MODE_OPTS.map((x) => x.id)).size, MODE_OPTS.length);
assert.ok(MODE_OPTS.every((x) => x.label && x.hint));
assert.ok(SCOPES.every((x) => x.v && x.label));
assert.ok(DIFFICULTIES.every((x) => x.v && x.label));

assert.equal(sameSet([2, 1], ["1", "2"]), true);
assert.equal(sameSet([1], [1, 1]), false);
assert.equal(sameSet(null, []), true);

const input = [1, 2, 3, 4, 5];
const shuffled = shuffleList(input);
assert.deepEqual([...shuffled].sort(), input, "перемешивание не теряет и не добавляет элементы");
assert.deepEqual(input, [1, 2, 3, 4, 5], "исходный массив не меняется");

console.log("ok: quiz config");
