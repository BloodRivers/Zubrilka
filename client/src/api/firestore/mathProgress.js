import { addDoc, collection, doc, getDocs, serverTimestamp, setDoc } from "firebase/firestore";
import { db, auth } from "../../firebase";
import { uid } from "./core";

/** Спорная проверка задания 13: картинка, ответ модели и нажатие «Это не ошибка». */
export async function saveMathCheckReport({ item, result, imageDataUrl }) {
  return addDoc(collection(db, "math_check_reports"), {
    owner_id: uid(),
    item_id: item?.id ?? null,
    equation: item?.equation || "",
    interval: item?.interval || "",
    reference: item?.reference || "",
    image_data_url: imageDataUrl || "",
    result: JSON.parse(JSON.stringify(result || {})),
    created_at: serverTimestamp(),
  });
}

export async function getMathSolvedCloud(namespace = "equation") {
  const userId = auth.currentUser?.uid;
  if (!userId || auth.currentUser?.isAnonymous) return {};
  const snap = await getDocs(collection(db, "users", userId, "math_solved"));
  const solved = {};
  snap.forEach((mark) => {
    if (!mark.data().solved) return;
    const prefix = `${namespace}:`;
    const itemId = mark.id.startsWith(prefix) ? mark.id.slice(prefix.length) : null;
    if (itemId) solved[itemId] = 1;
  });
  return solved;
}

export async function saveMathSolvedCloud(itemId, namespace = "equation") {
  const userId = auth.currentUser?.uid;
  if (!userId || !itemId || auth.currentUser?.isAnonymous) return;
  await setDoc(doc(db, "users", userId, "math_solved", `${namespace}:${itemId}`), {
    solved: true,
    updated_at: serverTimestamp(),
  });
}
