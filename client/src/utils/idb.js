// Общая обёртка над IndexedDB: одна база, одно хранилище, ключ передаётся отдельно.
// Новое локальное хранилище на устройстве — это одна строка createIdbStore(...), без копии open().

const settle = (value) => {
  if (typeof IDBRequest !== "undefined" && value instanceof IDBRequest) return value.result;
  return typeof value === "function" ? value() : value;
};

/**
 * Создаёт доступ к хранилищу IndexedDB.
 * run(mode, work): work получает objectStore и возвращает IDBRequest (берётся result),
 * функцию (вызывается после завершения транзакции) или обычное значение.
 */
export function createIdbStore(dbName, storeName, version = 1) {
  let dbPromise;

  function open() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const rq = indexedDB.open(dbName, version);
        rq.onupgradeneeded = () => rq.result.createObjectStore(storeName);
        rq.onsuccess = () => resolve(rq.result);
        rq.onerror = () => {
          // Неудачное открытие не кэшируем: следующий вызов попробует снова.
          dbPromise = undefined;
          reject(rq.error);
        };
      });
    }
    return dbPromise;
  }

  async function run(mode, work) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      let result;
      try {
        result = work(tx.objectStore(storeName));
      } catch (error) {
        reject(error);
        try {
          tx.abort();
        } catch {
          /* транзакция уже завершена */
        }
        return;
      }
      tx.oncomplete = () => resolve(settle(result));
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  }

  return {
    run,
    get: (key) => run("readonly", (store) => store.get(key)),
    put: (value, key) => run("readwrite", (store) => void store.put(value, key)),
    remove: (key) => run("readwrite", (store) => void store.delete(key)),
    /** Все пары { key, value } хранилища. */
    entries: () =>
      run("readonly", (store) => {
        const keys = store.getAllKeys();
        const values = store.getAll();
        return () => (keys.result || []).map((key, index) => ({ key, value: values.result?.[index] }));
      }),
    /** Удаляет все записи, чей ключ подходит под predicate. */
    removeWhere: (predicate) =>
      run("readwrite", (store) => {
        const keys = store.getAllKeys();
        keys.onsuccess = () => {
          for (const key of keys.result || []) if (predicate(key)) store.delete(key);
        };
      }),
  };
}
