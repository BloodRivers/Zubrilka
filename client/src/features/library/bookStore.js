import { createIdbStore } from "../../shared/utils/idb.js";

const store = createIdbStore("zubrilka-books", "pdfs");

/** PDF живёт только на устройстве: в Firestore уходит лишь реестр учебников. */
export function saveBookPdf(id, blob) {
  return store.put(blob, id);
}

export async function getBookPdf(id) {
  return (await store.get(id)) || null;
}

export function deleteBookPdf(id) {
  return store.remove(id);
}
