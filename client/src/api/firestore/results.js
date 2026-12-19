import { collection, getDocs, orderBy, query, where } from "firebase/firestore";
import { db } from "../../firebase";
import { uid } from "./core";

export async function listResults() {
  try {
    const q = query(
      collection(db, "test_results"),
      where("user_id", "==", uid()),
      orderBy("created_at", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    // Пока нет composite-индекса — сортируем на клиенте
    const q = query(collection(db, "test_results"), where("user_id", "==", uid()));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => (b.created_at?.toMillis?.() || 0) - (a.created_at?.toMillis?.() || 0));
  }
}
