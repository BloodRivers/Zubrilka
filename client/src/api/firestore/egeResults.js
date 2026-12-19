import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "../../firebase";
import { uid } from "./core";

/** Результат устного задания ЕГЭ (last write wins per task+variant). */
export async function saveOralResult({ task, variant_id, score, max }) {
  const u = uid();
  return setDoc(doc(db, "oral_results", `${u}_${task}_${variant_id}`), {
    user_id: u,
    task: Number(task),
    variant_id,
    score: Number(score) || 0,
    max: Number(max) || 0,
    created_at: serverTimestamp(),
  });
}

export async function listOralResults() {
  const q = query(collection(db, "oral_results"), where("user_id", "==", uid()));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Written EGE task result (last write wins per task+variant). */
export async function saveWrittenResultDoc(rec) {
  const u = uid();
  const task = Number(rec.task);
  const variant_id = rec.variant_id;
  return setDoc(doc(db, "written_results", `${u}_${task}_${variant_id}`), {
    user_id: u,
    task,
    variant_id,
    photos: Number(rec.photos) || 0,
    photoHash: String(rec.photoHash || ""),
    total: Number.isFinite(rec.total) ? Number(rec.total) : null,
    maxTotal: Number.isFinite(rec.maxTotal) ? Number(rec.maxTotal) : 6,
    transcript: rec.transcript || "",
    wordCount: Number.isFinite(rec.wordCount) ? Number(rec.wordCount) : null,
    errors: Array.isArray(rec.errors) ? rec.errors : null,
    marks: Array.isArray(rec.marks) ? rec.marks : [],
    whys: Array.isArray(rec.whys) ? rec.whys : [],
    criteria: Array.isArray(rec.criteria) ? rec.criteria : [],
    created_at: serverTimestamp(),
  });
}

export async function deleteWrittenResultDoc(task, variant_id) {
  return deleteDoc(doc(db, "written_results", `${uid()}_${Number(task)}_${variant_id}`));
}

export async function loadWrittenResults() {
  const q = query(collection(db, "written_results"), where("user_id", "==", uid()));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/** Прогресс устных заданий: список пройденных id вариантов на (пользователь, задание). */
export async function loadOralDone(task) {
  const u = uid();
  const snap = await getDoc(doc(db, "oral_progress", `${u}_${task}`));
  return Array.isArray(snap.data()?.done_ids) ? snap.data().done_ids : [];
}

export async function markOralDone(task, ids) {
  const u = uid();
  return setDoc(doc(db, "oral_progress", `${u}_${task}`), {
    user_id: u,
    task: Number(task),
    done_ids: [...ids],
    updated_at: serverTimestamp(),
  });
}
