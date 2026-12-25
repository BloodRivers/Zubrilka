import ORAL_TASK_1 from "../../../data/ege/english/oral/task-1/bank.js";
import ORAL_TASK_2 from "../../../data/ege/english/oral/task-2/bank.js";
import ORAL_TASK_3 from "../../../data/ege/english/oral/task-3/bank.js";

export const ORAL_TASKS = [ORAL_TASK_1, ORAL_TASK_2, ORAL_TASK_3];

export function oralTaskByNumber(n) {
  return ORAL_TASKS.find((task) => task.task === n);
}

export function pickRandomVariant(variants, doneIds) {
  const pool = variants.filter((v) => !doneIds.includes(v.id));
  const list = pool.length ? pool : variants;
  return list[Math.floor(Math.random() * list.length)];
}