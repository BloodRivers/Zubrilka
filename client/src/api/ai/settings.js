import { auth } from "../../firebase";
import { DEFAULT_MODEL, MODEL_OPTIONS } from "./config";

const KEY_STORE = "zubrilka:polza:key";
const MODEL_STORE = "zubrilka:polza:model";
const KEY_EVENT = "zubrilka:polza:keychange";
const BALANCE_API = "https://polza.ai/api/v1/balance";

export function getApiKey() {
  const store = keyStoreForCurrentUser();
  if (!store) return "";
  try {
    const current = localStorage.getItem(store);
    if (current !== null) return current;
    // Одноразовая миграция старого ключа без uid: после входа первому владельцу
    // key остаётся в его namespace и больше не виден следующему аккаунту.
    const legacy = localStorage.getItem(KEY_STORE);
    if (legacy !== null) {
      localStorage.setItem(store, legacy);
      localStorage.removeItem(KEY_STORE);
      return legacy;
    }
  } catch {
    /* localStorage может быть недоступен */
  }
  return "";
}

function keyStoreForCurrentUser() {
  const userId = auth.currentUser?.uid;
  return userId ? `${KEY_STORE}:${userId}` : null;
}

export function setApiKey(k) {
  const store = keyStoreForCurrentUser();
  if (!store) return;
  try {
    if (k) localStorage.setItem(store, k);
    else localStorage.removeItem(store);
    localStorage.removeItem(KEY_STORE);
  } catch {
    /* без localStorage настройка останется только в памяти экрана */
  }
  try {
    window.dispatchEvent(new CustomEvent(KEY_EVENT, { detail: getApiKey() }));
  } catch {
    /* ignore */
  }
}

/** Локальный ключ удалённого аккаунта больше не должен оставаться в браузере. */
export function clearApiKeyForUser(userId) {
  if (!userId) return;
  try {
    localStorage.removeItem(`${KEY_STORE}:${userId}`);
  } catch {
    /* ignore */
  }
}

/** Подписка на смену ключа (синк с Firestore / вставка в настройках). */
export function onApiKeyChange(fn) {
  const handler = (e) => fn(e.detail ?? getApiKey());
  window.addEventListener(KEY_EVENT, handler);
  return () => window.removeEventListener(KEY_EVENT, handler);
}

export async function getBalance(explicitKey) {
  const key = (explicitKey ?? getApiKey()).trim();
  if (!key) return null;

  const res = await fetch(BALANCE_API, {
    headers: { Authorization: `Bearer ${key}` },
  });
  const raw = await res.text();
  let data = null;
  try {
    data = JSON.parse(raw);
  } catch {
    data = null;
  }
  if (!res.ok) {
    throw new Error(data?.message || data?.error?.message || `Polza AI ${res.status}`);
  }
  const amount = data?.amount ?? data?.balance ?? data?.data?.amount;
  if (amount == null || amount === "") throw new Error("Polza не вернул баланс");
  const num = Number(amount);
  if (Number.isNaN(num)) throw new Error("Некорректный баланс от Polza");
  return num;
}

export function getModel() {
  const m = localStorage.getItem(MODEL_STORE) || DEFAULT_MODEL;
  if (!MODEL_OPTIONS.some((o) => o.v === m)) {
    setModel(DEFAULT_MODEL);
    return DEFAULT_MODEL;
  }
  return m;
}

export function setModel(m) {
  if (m) localStorage.setItem(MODEL_STORE, m);
  else localStorage.removeItem(MODEL_STORE);
}
