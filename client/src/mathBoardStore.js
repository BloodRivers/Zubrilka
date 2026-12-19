// Черновики доски задания 13 — только на устройстве: штрихи могут быть тяжёлыми.
// Отметки «решено» — крошечные, им хватает localStorage.

const DB_NAME = "zubrilka-math";
const STORE = "boards";
let dbPromise;

function open() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const rq = indexedDB.open(DB_NAME, 1);
      rq.onupgradeneeded = () => rq.result.createObjectStore(STORE);
      rq.onsuccess = () => resolve(rq.result);
      rq.onerror = () => reject(rq.error);
    });
  }
  return dbPromise;
}

const boardKey = (uid, itemId) => `${uid || "anon"}:${itemId}`;

export async function saveMathBoard(uid, itemId, strokes) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    // Очищенная доска должна убрать старый черновик, а не оставить пустышку.
    if (!strokes?.length) store.delete(boardKey(uid, itemId));
    else store.put(strokes, boardKey(uid, itemId));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getMathBoard(uid, boardId, legacyItemId = null) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const rq = store.get(boardKey(uid, boardId));
    rq.onsuccess = () => {
      if (Array.isArray(rq.result)) return resolve(rq.result);
      if (legacyItemId == null) return resolve([]);
      const legacy = store.get(boardKey(uid, legacyItemId));
      legacy.onsuccess = () => resolve(Array.isArray(legacy.result) ? legacy.result : []);
      legacy.onerror = () => reject(legacy.error);
    };
    rq.onerror = () => reject(rq.error);
  });
}

export async function listMathBoardAttempts(uid, namespace = "equation") {
  const db = await open();
  const userPrefix = `${uid || "anon"}:`;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const keysRequest = store.getAllKeys();
    const valuesRequest = store.getAll();
    tx.oncomplete = () => {
      const attempts = {};
      const keys = keysRequest.result || [];
      const values = valuesRequest.result || [];
      keys.forEach((key, index) => {
        if (!String(key).startsWith(userPrefix) || !Array.isArray(values[index]) || !values[index].length) return;
        const id = String(key).slice(userPrefix.length);
        const namespacePrefix = `${namespace}:`;
        const itemId = id.startsWith(namespacePrefix) ? id.slice(namespacePrefix.length) : namespace === "equation" && /^\d+$/.test(id) ? id : null;
        if (itemId) attempts[itemId] = true;
      });
      resolve(attempts);
    };
    tx.onerror = () => reject(tx.error);
  });
}

export async function exportMathBoards(uid) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const store = tx.objectStore(STORE);
    const keysRequest = store.getAllKeys();
    const valuesRequest = store.getAll();
    tx.oncomplete = () => {
      const prefix = `${uid || "anon"}:`;
      const boards = [];
      (keysRequest.result || []).forEach((key, index) => {
        const value = valuesRequest.result?.[index];
        const keyString = String(key);
        if (!keyString.startsWith(prefix) || !Array.isArray(value) || !value.length) return;
        let itemId = keyString.slice(prefix.length);
        let namespace = "equation";
        if (itemId.startsWith("equation:")) {
          itemId = itemId.slice("equation:".length);
        } else if (itemId.startsWith("inequality:")) {
          namespace = "inequality";
          itemId = itemId.slice("inequality:".length);
        }
        if (/^\d+$/.test(itemId)) boards.push({ namespace, item_id: itemId, strokes: value });
      });
      resolve(boards);
    };
    tx.onerror = () => reject(tx.error);
  });
}

export async function importMathBoards(uid, boards = []) {
  await Promise.all(boards.map(({ namespace = "equation", item_id, strokes }) => {
    if (!["equation", "inequality"].includes(namespace)) return Promise.resolve();
    if (!/^\d+$/.test(String(item_id)) || !Array.isArray(strokes)) return Promise.resolve();
    return saveMathBoard(uid, `${namespace}:${item_id}`, strokes);
  }));
}

/** Удалить все доски пользователя из этого браузера. */
export async function deleteMathBoardsForUser(uid) {
  const db = await open();
  const prefix = `${uid || "anon"}:`;
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store = tx.objectStore(STORE);
    const keysRequest = store.getAllKeys();
    keysRequest.onsuccess = () => {
      for (const key of keysRequest.result || []) {
        if (String(key).startsWith(prefix)) store.delete(key);
      }
    };
    keysRequest.onerror = () => reject(keysRequest.error);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

const solvedKey = (uid, namespace = "equation") => `zubrilka:math:solved:${uid || "anon"}${namespace === "equation" ? "" : `:${namespace}`}`;

export function loadMathSolved(uid, namespace = "equation") {
  try {
    const parsed = JSON.parse(localStorage.getItem(solvedKey(uid, namespace)) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function saveMathSolved(uid, itemId, solved = true, namespace = "equation") {
  const all = loadMathSolved(uid, namespace);
  if (solved) all[itemId] = 1;
  else delete all[itemId];
  try {
    localStorage.setItem(solvedKey(uid, namespace), JSON.stringify(all));
  } catch {
    // Место на устройстве кончилось — тренажёр продолжает работать без отметки.
  }
  return all;
}

export function clearMathSolvedLocal(uid) {
  const prefix = `zubrilka:math:solved:${uid || "anon"}`;
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key === prefix || key?.startsWith(`${prefix}:`)) keys.push(key);
    }
    for (const key of keys) localStorage.removeItem(key);
  } catch {
    /* localStorage недоступен */
  }
}
