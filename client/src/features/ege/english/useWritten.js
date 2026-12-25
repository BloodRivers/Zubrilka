import { WRITTEN_TASK_37, WRITTEN_TASK_37_THEORY } from "../../../data/ege/english/written/task-37";

export const WRITTEN_TASKS = [{ ...WRITTEN_TASK_37, theory: WRITTEN_TASK_37_THEORY }];

export function writtenTaskByNumber(n) {
  return WRITTEN_TASKS.find((task) => task.task === n);
}
