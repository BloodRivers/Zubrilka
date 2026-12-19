import { collection, doc, getDocs, query, serverTimestamp, setDoc, where } from "firebase/firestore";
import { auth, db } from "../../firebase";
import { averageResultsByTest } from "../../progress";
import { uid } from "./core";
import { getUserProfile } from "./profile";
import { listResults } from "./results";

export async function listPublicNotes() {
  const q = query(collection(db, "notes"), where("public", "==", true));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.published_at?.toMillis?.() || 0) - (a.published_at?.toMillis?.() || 0));
}

export async function listPublicTests() {
  const q = query(collection(db, "tests"), where("public", "==", true));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.published_at?.toMillis?.() || 0) - (a.published_at?.toMillis?.() || 0));
}

/** Публичные тесты, связанные с конспектом (note_ids содержит id). */
export async function listPublicTestsForNote(noteId) {
  if (!noteId) return [];
  const all = await listPublicTests();
  return all.filter((t) => (t.note_ids || []).includes(noteId));
}

export async function countPublishedContent() {
  const myUid = uid();
  const [notesSnap, testsSnap] = await Promise.all([
    getDocs(query(collection(db, "notes"), where("owner_id", "==", myUid), where("public", "==", true))),
    getDocs(query(collection(db, "tests"), where("owner_id", "==", myUid), where("public", "==", true))),
  ]);
  return { notes: notesSnap.size, tests: testsSnap.size };
}

export async function listPublicNotesByUser(userId) {
  const q = query(collection(db, "notes"), where("owner_id", "==", userId), where("public", "==", true));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.published_at?.toMillis?.() || 0) - (a.published_at?.toMillis?.() || 0));
}

export async function listPublicTestsByUser(userId) {
  const q = query(collection(db, "tests"), where("owner_id", "==", userId), where("public", "==", true));
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.published_at?.toMillis?.() || 0) - (a.published_at?.toMillis?.() || 0));
}

/** Публичная строка лидерборда: только имя, фото и суммарные результаты. */
export async function syncLeaderboardEntry() {
  const u = uid();
  if (auth.currentUser?.isAnonymous) return;
  const [profile, results] = await Promise.all([getUserProfile().catch(() => null), listResults()]);
  const average = averageResultsByTest(results);
  await setDoc(doc(db, "leaderboard", u), {
    user_id: u,
    name: profile?.name || auth.currentUser?.displayName || "",
    photo_url: profile?.photo_url || auth.currentUser?.photoURL || "",
    correct: average.reduce((sum, r) => sum + (r.score || 0), 0),
    total: average.reduce((sum, r) => sum + (r.total || 0), 0),
    tests: average.length,
    updated_at: serverTimestamp(),
  });
}

export async function listLeaderboard() {
  const snap = await getDocs(collection(db, "leaderboard"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
