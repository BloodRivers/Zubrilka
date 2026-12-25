import { createIdbStore } from "../../../shared/utils/idb.js";

const store = createIdbStore("zubrilka-audio", "recs");

/** Блоб записывается напрямую — квоты localStorage (5 МБ) тут нет. */
export function saveAudio(key, blob) {
  return store.put(blob, key);
}

/** Блоб из IDB; старые записи из localStorage — dataURL-строкой (миграция). */
export async function getAudio(key) {
  const val = await store.get(key);
  if (val) return val;
  const ls = localStorage.getItem(key);
  return ls || null;
}
