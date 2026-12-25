import { doc, getDoc, runTransaction } from "firebase/firestore";
import { db } from "../firebase";
import { dayKey } from "../../features/quiz/progress";
import { uid } from "./core";

/** Текущий дневной счётчик ИИ-запросов пользователя. */
export async function fetchAiUsage() {
  const day = dayKey();
  const snap = await getDoc(doc(db, "users", uid()));
  const usage = snap.data()?.ai_usage || {};
  const count = usage.day === day ? Number(usage.count) || 0 : 0;
  return { day, count };
}

/**
 * Резервирует 1 ИИ-запрос на сегодня (транзакция).
 * @param {number} limit
 * @returns {Promise<number>} новое значение count
 */
export async function consumeAiQuota(limit = 20) {
  const ref = doc(db, "users", uid());
  const day = dayKey();
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists() ? snap.data() : {};
    const usage = data.ai_usage || {};
    const count = usage.day === day ? Number(usage.count) || 0 : 0;
    if (count >= limit) {
      throw new Error(`Лимит на сегодня: ${limit} запросов к ИИ. Завтра снова можно.`);
    }
    const next = count + 1;
    tx.set(ref, { ai_usage: { day, count: next } }, { merge: true });
    return next;
  });
}
