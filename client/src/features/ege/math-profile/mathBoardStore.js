// Черновики доски задания 13 — только на устройстве: штрихи могут быть тяжёлыми.
// Отметки «решено» — крошечные, им хватает localStorage.
import { createIdbStore } from "../../../shared/utils/idb.js";

const store = createIdbStore("zubrilka-math", "boards");

const NAMESPACES = ["equation", "inequality"];
const boardKey = (uid, itemId) => `${uid || "anon"}:${itemId}`;
const userPrefix = (uid) => `${uid || "anon"}:`;
const hasStrokes = (value) => Array.isArray(value) && value.length > 0;

export function saveMathBoard(uid, itemId, strokes) {
  const key = boardKey(uid, itemId);
  // Очищенная доска должна убрать старый черновик, а не оставить пустышку.
  if (!strokes?.length) return store.remove(key);
  return store.put(strokes, key);
}

export async function getMathBoard(uid, boardId, legacyItemId = null) {
  const board = await store.get(boardKey(uid, boardId));
  if (Array.isArray(board)) return board;
  if (legacyItemId == null) return [];
  const legacy = await store.get(boardKey(uid, legacyItemId));
  return Array.isArray(legacy) ? legacy : [];
}

/** Разбирает ключ вида "uid:namespace:id" (или старый "uid:id" для уравнений). null — битый ключ. */
function parseBoardKey(key, prefix) {
  const rest = String(key).slice(prefix.length);
  for (const namespace of NAMESPACES) {
    if (rest.startsWith(`${namespace}:`)) return { namespace, itemId: rest.slice(namespace.length + 1) };
  }
  return /^\d+$/.test(rest) ? { namespace: "equation", itemId: rest } : null;
}

/** Все непустые доски пользователя: [{ namespace, itemId, strokes }]. */
async function userBoards(uid) {
  const prefix = userPrefix(uid);
  const boards = [];
  for (const { key, value } of await store.entries()) {
    if (!String(key).startsWith(prefix) || !hasStrokes(value)) continue;
    const parsed = parseBoardKey(key, prefix);
    if (parsed) boards.push({ ...parsed, strokes: value });
  }
  return boards;
}

export async function listMathBoardAttempts(uid, namespace = "equation") {
  const attempts = {};
  for (const board of await userBoards(uid)) {
    if (board.namespace === namespace) attempts[board.itemId] = true;
  }
  return attempts;
}

export async function exportMathBoards(uid) {
  return (await userBoards(uid))
    .filter(({ itemId }) => /^\d+$/.test(itemId))
    .map(({ namespace, itemId, strokes }) => ({ namespace, item_id: itemId, strokes }));
}

export async function importMathBoards(uid, boards = []) {
  await Promise.all(boards.map(({ namespace = "equation", item_id, strokes }) => {
    if (!NAMESPACES.includes(namespace)) return Promise.resolve();
    if (!/^\d+$/.test(String(item_id)) || !Array.isArray(strokes)) return Promise.resolve();
    return saveMathBoard(uid, `${namespace}:${item_id}`, strokes);
  }));
}

/** Удалить все доски пользователя из этого браузера. */
export function deleteMathBoardsForUser(uid) {
  const prefix = userPrefix(uid);
  return store.removeWhere((key) => String(key).startsWith(prefix));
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
