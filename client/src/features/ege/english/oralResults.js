import { auth } from "../../../api/firebase";
import {
  saveOralResult as saveRemote,
  listOralResults as listRemote,
  loadOralDone as loadDoneRemote,
  markOralDone as markDoneRemote,
} from "../../../api/firestore/egeResults";

const KEY = "zubrilka:oral-results";
const scope = () => auth.currentUser?.uid || "anon";
const resultsKey = () => `${KEY}:${scope()}`;
const doneKey = (task) => `use-oral-${scope()}-${task}-done`;
const shouldUseRemote = () => Boolean(auth.currentUser && !auth.currentUser.isAnonymous);

const loadMap = () => {
  try {
    return JSON.parse(localStorage.getItem(resultsKey()) || "{}");
  } catch {
    return {};
  }
};

export async function saveOralResult(rec) {
  if (shouldUseRemote()) return saveRemote(rec);
  const map = loadMap();
  map[`${rec.task}:${rec.variant_id}`] = {
    task: Number(rec.task),
    variant_id: rec.variant_id,
    score: Number(rec.score) || 0,
    max: Number(rec.max) || 0,
    created_at: Date.now(),
  };
  localStorage.setItem(resultsKey(), JSON.stringify(map));
}

export async function listOralResults() {
  if (shouldUseRemote()) return listRemote();
  return Object.values(loadMap());
}

export async function loadOralDone(task) {
  if (shouldUseRemote()) return loadDoneRemote(task);
  try {
    return JSON.parse(localStorage.getItem(doneKey(task)) || "[]");
  } catch {
    return [];
  }
}

export async function markOralDone(task, ids) {
  if (shouldUseRemote()) return markDoneRemote(task, ids);
  localStorage.setItem(doneKey(task), JSON.stringify([...ids]));
}

/** Отметить один вариант пройденным (добавить в done_ids). */
export async function addOralDone(task, variantId) {
  const ids = await loadOralDone(task);
  if (ids.includes(variantId)) return;
  return markOralDone(task, [...ids, variantId]);
}
