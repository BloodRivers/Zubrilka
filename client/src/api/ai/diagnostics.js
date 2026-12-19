const LOG_STORE = "zubrilka:polza:logs";
const LOG_CAP = 40;

function listLogs() {
  try {
    return JSON.parse(localStorage.getItem(LOG_STORE) || "[]");
  } catch {
    return [];
  }
}

const statusListeners = new Set();
export function onAIStatus(fn) {
  statusListeners.add(fn);
  return () => statusListeners.delete(fn);
}

export function emitStatus(text) {
  for (const fn of statusListeners) fn(text);
}

export function pushLog(entry) {
  try {
    const logs = [entry, ...listLogs()].slice(0, LOG_CAP);
    localStorage.setItem(LOG_STORE, JSON.stringify(logs));
  } catch {
    // Журнал диагностики не должен ломать уже полученный ответ модели.
  }
}
