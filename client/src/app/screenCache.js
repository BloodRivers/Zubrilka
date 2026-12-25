// Небольшой in-memory кэш для экранов-вкладок: данные переживают
// размонтирование, а при возврате обновляются фоном без скелетона.
const snapshots = new Map();

export function getCachedScreen(key) {
  return snapshots.get(key);
}

export function setCachedScreen(key, snapshot) {
  snapshots.set(key, snapshot);
  return snapshot;
}
