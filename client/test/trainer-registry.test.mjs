// Тренажёр должен быть в трёх местах: реестр, каталог, экран.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { TRAINER_LIST } from "../src/data/ege/trainers.js";
import { USE_TASK_GROUPS } from "../src/data/ege/catalog.js";

const views = readFileSync(new URL("../src/features/ege/EgeTrainerRouter.jsx", import.meta.url), "utf8");
const grouped = new Set(USE_TASK_GROUPS.flatMap((group) => group.ids));

for (const { id } of TRAINER_LIST) {
  assert.ok(grouped.has(id), `${id}: нет в USE_TASK_GROUPS`);
  assert.match(views, new RegExp(`^\\s*"?${id}"?: \\w+,`, "m"), `${id}: нет экрана в EgeTrainerRouter.jsx`);
}

console.log("ok: trainer registry");
