import { dayKey } from "../../features/quiz/progress";
import { consumeAiQuota, fetchAiUsage } from "../firestore/aiQuota";
import { AI_DAILY_LIMIT } from "./config";

const USAGE_STORE = "zubrilka:ai:usage";

function setLocalUsage(day, count) {
  try {
    localStorage.setItem(USAGE_STORE, JSON.stringify({ day, count }));
  } catch {
    // Счётчик в памяти всё равно ограничит запросы до перезагрузки.
  }
}

export function aiUsedToday() {
  try {
    const u = JSON.parse(localStorage.getItem(USAGE_STORE) || "{}");
    if (u.day !== dayKey()) return 0;
    return Number(u.count) || 0;
  } catch {
    return 0;
  }
}

export function aiRemainingToday() {
  return Math.max(0, AI_DAILY_LIMIT - aiUsedToday());
}

/** Подтянуть счётчик с сервера (после логина). */
export async function syncAiUsage() {
  try {
    const { day, count } = await fetchAiUsage();
    setLocalUsage(day, count);
    return count;
  } catch {
    return aiUsedToday();
  }
}

export async function reserveAiSlot() {
  if (aiUsedToday() >= AI_DAILY_LIMIT) {
    throw new Error(`Лимит на сегодня: ${AI_DAILY_LIMIT} запросов к ИИ. Завтра снова можно.`);
  }
  try {
    const next = await consumeAiQuota(AI_DAILY_LIMIT);
    setLocalUsage(dayKey(), next);
  } catch (err) {
    const msg = err?.message || "";
    if (/лимит/i.test(msg)) throw err;
    const next = aiUsedToday() + 1;
    if (next > AI_DAILY_LIMIT) {
      throw new Error(`Лимит на сегодня: ${AI_DAILY_LIMIT} запросов к ИИ. Завтра снова можно.`);
    }
    setLocalUsage(dayKey(), next);
  }
}
