import { collection, getDocs, query, serverTimestamp, where, writeBatch } from "firebase/firestore";
import { db, auth } from "../../firebase";

export const uid = () => {
  const user = auth.currentUser?.uid;
  if (!user) throw new Error("Не авторизован: войди в аккаунт");
  return user;
};

export const meta = () => ({
  owner_id: uid(),
  shared_with: [],
  created_at: serverTimestamp(),
});

export async function batchDelete(refs) {
  for (let i = 0; i < refs.length; i += 450) {
    const batch = writeBatch(db);
    refs.slice(i, i + 450).forEach((ref) => batch.delete(ref));
    await batch.commit();
  }
}

export async function ownResultsRefsForTests(testIds) {
  if (!testIds.length) return [];
  const ids = new Set(testIds);
  const snap = await getDocs(query(collection(db, "test_results"), where("user_id", "==", uid())));
  return snap.docs.filter((d) => ids.has(d.data().test_id)).map((d) => d.ref);
}
