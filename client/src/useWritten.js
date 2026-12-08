import WRITTEN_TASK_37 from "./data/use/english/written/task-37.json" with { type: "json" };

export const WRITTEN_TASKS = [WRITTEN_TASK_37];

export function writtenTaskByNumber(n) {
  return WRITTEN_TASKS.find((task) => task.task === n);
}

export function pickRandomVariant(variants, doneIds) {
  const pool = variants.filter((v) => !doneIds.includes(v.id));
  const list = pool.length ? pool : variants;
  return list[Math.floor(Math.random() * list.length)];
}
