import { deleteUser, signOut } from "firebase/auth";
import { auth } from "../../api/firebase";
import { clearApiKeyForUser } from "../../api/ai/settings";
import { deleteAllUserData } from "../../api/firestore";
import { hasRecentLogin } from "../../api/firestore/profile";
import { deleteBookPdf } from "../library/bookStore";
import { clearMathSolvedLocal, deleteMathBoardsForUser } from "../ege/math-profile/mathBoardStore";

export const ACCOUNT_NEEDS_RELOGIN = "account/needs-recent-login";

function removeLocalKeys(uid) {
  const exact = new Set([
    `zubrilka:polza:key:${uid}`,
    `zubrilka:oral-results:${uid}`,
    `zubrilka:consent:${uid}`,
    `zubrilka:read:terms:${uid}`,
    `zubrilka:read:privacy:${uid}`,
    `zubrilka:read:cookies:${uid}`,
  ]);
  const donePrefix = `use-oral-${uid}-`;
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && (exact.has(key) || key.startsWith(donePrefix))) keys.push(key);
    }
    for (const key of keys) localStorage.removeItem(key);
  } catch {
    /* localStorage недоступен */
  }
  clearMathSolvedLocal(uid);
}

async function clearLocalAccountData(uid, textbookIds) {
  removeLocalKeys(uid);
  clearApiKeyForUser(uid);
  await Promise.allSettled([
    deleteMathBoardsForUser(uid),
    ...(textbookIds || []).map((id) => deleteBookPdf(id)),
  ]);
}

/**
 * Удаляет данные и Auth-пользователя.
 * Проверка свежего входа выполняется до первого необратимого действия.
 */
export async function deleteCurrentAccount() {
  const user = auth.currentUser;
  if (!user) throw new Error("Нет активного пользователя");
  if (!(await hasRecentLogin())) {
    const error = new Error("Для удаления аккаунта нужен свежий вход");
    error.code = ACCOUNT_NEEDS_RELOGIN;
    throw error;
  }

  const { textbookIds } = await deleteAllUserData();
  try {
    await deleteUser(user);
  } catch (error) {
    error.accountDataDeleted = true;
    throw error;
  }
  await clearLocalAccountData(user.uid, textbookIds);
  try {
    await signOut(auth);
  } catch {
    /* deleteUser уже завершил сессию */
  }
}
