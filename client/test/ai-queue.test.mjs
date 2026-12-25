import assert from "node:assert/strict";
import { createAiQueue } from "../src/app/aiQueueStore.js";

const tick = () => new Promise((r) => setImmediate(r));
const seen = [];
let release;
const gate = new Promise((r) => { release = r; });

const q = createAiQueue(() => {});
q.enqueue({ key: "a", label: "A", run: async () => { seen.push("a-start"); await gate; seen.push("a-end"); return "/a"; } });
q.enqueue({ key: "a", label: "duplicate", run: async () => seen.push("dup") });
q.enqueue({ key: "b", label: "B", run: async () => { seen.push("b-start"); } });
q.enqueue({ key: "c", label: "C", run: async () => { throw new Error("boom"); } });
q.enqueue({ key: "d", label: "D", run: async () => { seen.push("d"); } });

assert.equal(q.jobs().length, 4, "дубль с тем же key не должен попадать в очередь");
await tick();
assert.deepEqual(seen, ["a-start"], "задачи идут строго по очереди");
assert.ok(q.activeFor("a"), "активная задача видна по key");

release();
await tick();
assert.deepEqual(seen, ["a-start", "a-end", "b-start", "d"], "ошибка не ломает очередь");
assert.equal(q.jobs().find((j) => j.key === "c").status, "error");
assert.equal(q.jobs().find((j) => j.key === "a").to, "/a");
assert.equal(q.activeFor("a"), undefined);

q.clear();
assert.equal(q.jobs().length, 0);
console.log("ai queue ok");
