import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  deleteDoc,
  doc,
  getCountFromServer,
  serverTimestamp,
  writeBatch,
  runTransaction,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { nextReview, nextStreak } from "../progress";
import { remapDoc, sanitizeProfileForExport, validateImport } from "../importData";
import { exportMathBoards, importMathBoards } from "../mathBoardStore";
import { batchDelete, meta, ownResultsRefsForTests, uid } from "./firestore/core";
import { getUserProfile } from "./firestore/profile";
import { syncLeaderboardEntry } from "./firestore/library";

export * from "./firestore/profile";
export * from "./firestore/aiQuota";
export * from "./firestore/mathProgress";
export * from "./firestore/results";
export * from "./firestore/egeResults";
export * from "./firestore/library";

export async function listSubjects() {
  const q = query(collection(db, "subjects"), where("owner_id", "==", uid()));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function createSubject(name, icon, color) {
  return addDoc(collection(db, "subjects"), { name, icon: icon || "Book", color: color || null, ...meta() });
}

export async function updateSubject(id, { name, icon, color }) {
  const patch = {};
  if (name !== undefined) patch.name = name;
  if (icon !== undefined) patch.icon = icon;
  if (color !== undefined) patch.color = color;
  return setDoc(doc(db, "subjects", id), patch, { merge: true });
}

export async function deleteSubject(id) {
  const subjNotes = await listNotes(id);
  const noteSet = new Set(subjNotes.map((n) => n.id));

  const ts = await getDocs(query(collection(db, "tests"), where("owner_id", "==", uid())));
  const tests = ts.docs.filter((d) => {
    const t = d.data();
    // ponytail: A test spanning notes in two subjects dies with either subject — acceptable.
    return t.subject_id === id || (t.note_ids || []).some((nid) => noteSet.has(nid));
  });
  const testIds = tests.map((d) => d.id);

  const resultRefs = await ownResultsRefsForTests(testIds);

  const batch = writeBatch(db);
  batch.delete(doc(db, "subjects", id));
  subjNotes.forEach((n) => batch.delete(doc(db, "notes", n.id)));
  tests.forEach((d) => batch.delete(d.ref));
  await batch.commit();
  await batchDelete(resultRefs);
  await Promise.all([
    removeReviewsForTests(testIds).catch(() => {}),
    syncLeaderboardEntry().catch(() => {}),
  ]);
}

export async function getSubject(id) {
  const snap = await getDoc(doc(db, "subjects", id));
  return snap.exists() ? { id, ...snap.data() } : null;
}

export async function listTextbooks(subjectId) {
  const q = query(
    collection(db, "textbooks"),
    where("subject_id", "==", subjectId),
    where("owner_id", "==", uid())
  );
  const snap = await getDocs(q);
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => String(a.title || "").localeCompare(String(b.title || ""), "ru"));
}

export async function getTextbook(id) {
  const snap = await getDoc(doc(db, "textbooks", id));
  return snap.exists() ? { id, ...snap.data() } : null;
}

export async function createTextbook({ subject_id, title }) {
  if (!subject_id) throw new Error("Не указан предмет");
  if (!title?.trim()) throw new Error("Не указано название учебника");
  return addDoc(collection(db, "textbooks"), {
    title: title.trim(),
    subject_id,
    ...meta(),
  });
}

export async function updateTextbook(id, { title }) {
  if (!title?.trim()) throw new Error("Не указано название учебника");
  return setDoc(doc(db, "textbooks", id), { title: title.trim() }, { merge: true });
}

export async function deleteTextbook(id) {
  return deleteDoc(doc(db, "textbooks", id));
}

export async function listNotes(subjectId) {
  const q = query(
    collection(db, "notes"),
    where("subject_id", "==", subjectId),
    where("owner_id", "==", uid())
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function countNotes(subjectId) {
  const q = query(
    collection(db, "notes"),
    where("subject_id", "==", subjectId),
    where("owner_id", "==", uid())
  );
  const snap = await getCountFromServer(q);
  return snap.data().count;
}

export async function getNote(id) {
  const snap = await getDoc(doc(db, "notes", id));
  return snap.exists() ? { id, ...snap.data() } : null;
}

export async function createNote({ subject_id, title, text, plan, retelling, summary, image_ref, images }) {
  if (!subject_id) throw new Error("Не указан предмет");
  if (!title?.trim()) throw new Error("Не указано название конспекта");
  if (!text?.trim()) throw new Error("Нет текста конспекта");

  title = title.trim();
  text = text.trim();

  if (plan === null) {
    plan = [];
  } else if (!Array.isArray(plan) || !plan.length) {
    const sections = text.split(/\n{2,}/).filter((s) => s.trim());
    plan = sections.slice(0, 5).map((s) => ({
      title: s.split("\n")[0].replace(/^[\s\d.▪•-]+/, "").trim().slice(0, 100) || "Раздел",
      summary: "",
      items: [],
    }));
  }

  try {
    return await addDoc(collection(db, "notes"), {
      subject_id,
      owner_id: uid(),
      shared_with: [],
      title,
      text,
      plan,
      retelling: retelling || "",
      summary: summary || "",
      image_ref: image_ref || null,
      images: images || [],
      pinned: false,
      public: false,
      published_at: null,
      author_name: "",
      author_uid: "",
      author_photo_url: "",
      subject_name: "",
      created_at: serverTimestamp(),
    });
  } catch (err) {
    const msg = err?.message || "";
    if (/failed to fetch|network/i.test(msg)) {
      throw new Error("Нет связи с Firebase. Проверь интернет и войди снова.");
    }
    throw err;
  }
}

/** Копия чужого публичного конспекта себе в предмет. */
export async function copyNoteToSubject(note, subjectId) {
  if (!note?.id) throw new Error("Нет конспекта");
  if (!subjectId) throw new Error("Выбери предмет");
  const ref = await createNote({
    subject_id: subjectId,
    title: note.title || "Конспект",
    text: note.text || "",
    plan: Array.isArray(note.plan) && note.plan.length ? note.plan : null,
    retelling: note.retelling || "",
    summary: note.summary || null,
    image_ref: note.image_ref || null,
    images: note.images || [],
  });
  return ref;
}

export async function updateNote(id, { title, pinned, text }) {
  const patch = {};
  if (title !== undefined) patch.title = title;
  if (pinned !== undefined) patch.pinned = pinned;
  if (text !== undefined) patch.text = text;
  return setDoc(doc(db, "notes", id), patch, { merge: true });
}

/** Сохранить сгенерированный конспект вкладки «Конспект». */
export async function updateNoteSummary(id, summary) {
  return setDoc(doc(db, "notes", id), { summary: normalizeSummaryForStore(summary) }, { merge: true });
}

function normalizeSummaryForStore(summary) {
  if (Array.isArray(summary)) return summary;
  if (typeof summary === "string" && summary.trim()) return [{ title: "Конспект", body: summary.trim() }];
  return [];
}

export async function setNotePublic(id, isPublic, subjectName) {
  const profile = await getUserProfile().catch(() => null);
  const photo = profile?.photo_url || auth.currentUser?.photoURL || "";
  const patch = {
    public: Boolean(isPublic),
    published_at: isPublic ? serverTimestamp() : null,
    author_name: isPublic ? profile?.name || "" : "",
    author_uid: isPublic ? uid() : "",
    author_photo_url: isPublic ? photo : "",
  };
  if (subjectName !== undefined) patch.subject_name = isPublic ? subjectName : "";
  return setDoc(doc(db, "notes", id), patch, { merge: true });
}

export async function deleteNote(id) {
  const ts = await getDocs(query(collection(db, "tests"), where("owner_id", "==", uid())));
  const tests = ts.docs.filter((d) => (d.data().note_ids || []).includes(id));
  const testIds = tests.map((d) => d.id);
  const resultRefs = await ownResultsRefsForTests(testIds);

  const batch = writeBatch(db);
  batch.delete(doc(db, "notes", id));
  tests.forEach((d) => batch.delete(d.ref));
  await batch.commit();
  await batchDelete(resultRefs);
  await Promise.all([
    removeReviewsForTests(testIds).catch(() => {}),
    syncLeaderboardEntry().catch(() => {}),
  ]);
}

export async function saveTest({ note_ids, type, questions, modes, quizlet, match, written, subject_id, title, size, variants, variant_count, difficulty }) {
  return addDoc(collection(db, "tests"), {
    note_ids: note_ids || [],
    owner_id: uid(),
    type: type || "mixed",
    mode: "mixed",
    modes: modes || ["single"],
    size: size || null,
    questions: questions || [],
    quizlet: quizlet || [],
    match: match || [],
    written: written || null,
    variants: Array.isArray(variants) ? variants : [],
    variant_count: Math.max(1, Math.min(4, Number(variant_count) || variants?.length || 1)),
    difficulty: ["easy", "medium", "hard"].includes(difficulty) ? difficulty : "medium",
    subject_id: subject_id || null,
    title: title || "",
    public: false,
    published_at: null,
    author_name: "",
    author_uid: "",
    author_photo_url: "",
    subject_name: "",
    created_at: serverTimestamp(),
  });
}

export async function setTestPublic(id, isPublic, subjectName) {
  const profile = await getUserProfile().catch(() => null);
  const photo = profile?.photo_url || auth.currentUser?.photoURL || "";
  const patch = {
    public: Boolean(isPublic),
    published_at: isPublic ? serverTimestamp() : null,
    author_name: isPublic ? profile?.name || "" : "",
    author_uid: isPublic ? uid() : "",
    author_photo_url: isPublic ? photo : "",
  };
  if (subjectName !== undefined) patch.subject_name = isPublic ? subjectName : "";
  return setDoc(doc(db, "tests", id), patch, { merge: true });
}

export async function updateTest(id, { title, public: isPublic }) {
  const patch = {};
  if (title !== undefined) patch.title = title;
  if (isPublic !== undefined) patch.public = Boolean(isPublic);
  return setDoc(doc(db, "tests", id), patch, { merge: true });
}

export async function deleteTest(id) {
  await deleteDoc(doc(db, "tests", id));
  await batchDelete(await ownResultsRefsForTests([id]));
  await Promise.all([
    removeReviewsForTests([id]).catch(() => {}),
    syncLeaderboardEntry().catch(() => {}),
  ]);
}

async function removeReviewsForTests(testIds) {
  const ids = [...new Set((testIds || []).filter(Boolean))];
  if (!ids.length) return;
  const ref = doc(db, "users", uid());
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return;
    const reviews = { ...(snap.data().reviews || {}) };
    let changed = false;
    for (const id of ids) {
      if (Object.prototype.hasOwnProperty.call(reviews, id)) {
        delete reviews[id];
        changed = true;
      }
    }
    if (changed) tx.set(ref, { reviews }, { merge: true });
  });
}

/** Планирует следующее повторение и обновляет серию в профиле. */
async function recordReview({ test_id, score, total, weak_topics, title, subject_id }) {
  if (!test_id) return null;
  const ref = doc(db, "users", uid());
  const result = { score, total, weak_topics, title, subject_id };
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists() ? snap.data() : {};
    const reviews = { ...(data.reviews || {}) };
    reviews[test_id] = nextReview(reviews[test_id], result);
    const streak = nextStreak(data.streak);
    tx.set(ref, { reviews, streak }, { merge: true });
    return reviews[test_id];
  });
}

export async function saveTestResult({
  user_id,
  test_id,
  score,
  total,
  weak_topics,
  detail,
  note_ids,
  title,
  subject_id,
  quizlet_score,
  quizlet_total,
  match_score,
  match_total,
  written_grade,
  written_comment,
  variant_index,
}) {
  const ref = await addDoc(collection(db, "test_results"), {
    user_id,
    test_id,
    score,
    total,
    weak_topics,
    detail,
    note_ids: note_ids || [],
    title: title || "",
    subject_id: subject_id || null,
    quizlet_score: quizlet_score ?? null,
    quizlet_total: quizlet_total ?? null,
    match_score: match_score ?? null,
    match_total: match_total ?? null,
    written_grade: written_grade ?? null,
    written_comment: written_comment || "",
    variant_index: Number(variant_index) || 1,
    created_at: serverTimestamp(),
  });
  await Promise.all([
    syncLeaderboardEntry().catch(() => {}),
    recordReview({
      test_id,
      score,
      total,
      weak_topics,
      title,
      subject_id,
    }).catch(() => {}),
  ]);
  return ref;
}

export async function getTest(id) {
  const snap = await getDoc(doc(db, "tests", id));
  return snap.exists() ? { id, ...snap.data() } : null;
}

function mapTestDocs(snap) {
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.created_at?.toMillis?.() || 0) - (a.created_at?.toMillis?.() || 0));
}

function testTypeOk(t) {
  return t.type === "choice" || t.type === "mixed" || !t.type;
}

/** Все тесты текущего пользователя. */
async function listOwnedTests() {
  const q = query(collection(db, "tests"), where("owner_id", "==", uid()));
  const snap = await getDocs(q);
  return mapTestDocs(snap).filter(testTypeOk);
}

/**
 * Тесты по набору конспектов.
 * Один id — любой тест, где этот конспект в note_ids.
 * Несколько — точное совпадение набора (тест «по всему предмету» на момент создания).
 */
export async function listTestsForNotes(ids) {
  const list = [...(ids || [])].filter(Boolean);
  if (!list.length) return [];
  const all = await listOwnedTests();
  if (list.length === 1) {
    const id = list[0];
    return all.filter((t) => (t.note_ids || []).includes(id));
  }
  const key = [...list].sort().join("|");
  return all.filter((t) => [...(t.note_ids || [])].sort().join("|") === key);
}

/** Тесты предмета: по subject_id или по конспектам предмета. */
export async function listTestsForSubject(subjectId, noteIds = []) {
  if (!subjectId) return [];
  const idSet = new Set(noteIds || []);
  const all = await listOwnedTests();
  return all.filter((t) => {
    if (t.subject_id === subjectId) return true;
    return (t.note_ids || []).some((id) => idSet.has(id));
  });
}

/** Копия чужого публичного теста себе в предмет. */
export async function copyTestToSubject(test, subjectId) {
  if (!test?.id) throw new Error("Нет теста");
  if (!subjectId) throw new Error("Выбери предмет");
  return addDoc(collection(db, "tests"), {
    // Сохраняем исходные id: если конспекты публичные, письменная проверка
    // сможет прочитать их по правилам. Недоступный конспект обработает Quiz.
    note_ids: Array.isArray(test.note_ids) ? [...test.note_ids] : [],
    owner_id: uid(),
    type: test.type || "mixed",
    modes: test.modes || ["single"],
    size: test.size || null,
    questions: test.questions || [],
    quizlet: test.quizlet || [],
    match: test.match || [],
    written: test.written || null,
    variants: Array.isArray(test.variants) ? test.variants : [],
    variant_count: Math.max(1, Math.min(4, Number(test.variant_count) || test.variants?.length || 1)),
    difficulty: ["easy", "medium", "hard"].includes(test.difficulty) ? test.difficulty : "medium",
    subject_id: subjectId,
    title: test.title || "Тест",
    public: false,
    published_at: null,
    author_name: "",
    author_uid: "",
    author_photo_url: "",
    subject_name: "",
    copied_from: test.id,
    created_at: serverTimestamp(),
  });
}

export async function exportUserData() {
  const subjects = await listSubjects();
  const notes = [];
  for (const s of subjects) notes.push(...(await listNotes(s.id)));
  const at = (c) =>
    query(collection(db, c), where(c === "test_results" ? "user_id" : "owner_id", "==", uid()));
  const ts = await getDocs(at("tests"));
  const rs = await getDocs(at("test_results"));
  return {
    profile: sanitizeProfileForExport(await getUserProfile()),
    subjects,
    notes,
    tests: ts.docs.map((d) => ({ id: d.id, ...d.data() })),
    results: rs.docs.map((d) => ({ id: d.id, ...d.data() })),
    math_boards: await exportMathBoards(auth.currentUser?.uid),
  };
}

export async function deleteAllUserData() {
  const myUid = uid();
  const refs = [];
  let textbookIds = [];
  const addQuery = async (collectionName, field) => {
    const snap = await getDocs(query(collection(db, collectionName), where(field, "==", myUid)));
    snap.forEach((d) => refs.push(d.ref));
    return snap.docs;
  };

  // Всё, что принадлежит пользователю и читается по owner_id.
  for (const collectionName of ["subjects", "textbooks", "notes", "tests", "math_check_reports"]) {
    const docs = await addQuery(collectionName, "owner_id");
    if (collectionName === "textbooks") textbookIds = docs.map((d) => d.id);
  }
  // Результаты и прогресс хранят user_id, а не owner_id.
  for (const collectionName of ["test_results", "oral_results", "oral_progress", "written_results"]) {
    await addQuery(collectionName, "user_id");
  }
  // Удаление родительского документа не удаляет подколлекции Firestore.
  for (const collectionName of ["math_boards", "math_solved"]) {
    const snap = await getDocs(collection(db, "users", myUid, collectionName));
    snap.forEach((d) => refs.push(d.ref));
  }

  refs.push(doc(db, "leaderboard", myUid));
  // Профиль удаляем последним: при обрыве связи его ещё можно прочитать
  // и повторить очистку.
  refs.push(doc(db, "users", myUid));
  await batchDelete(refs);
  return { textbookIds };
}

function importedTime(raw) {
  if (typeof raw?.toMillis === "function") return raw;
  if (typeof raw === "number") return new Date(raw);
  if (typeof raw === "string") {
    const d = new Date(raw);
    return Number.isNaN(d.getTime()) ? serverTimestamp() : d;
  }
  if (typeof raw?.seconds === "number") return new Date(raw.seconds * 1000);
  return serverTimestamp();
}

/** Восстанавливает выгрузку в текущий аккаунт. Ключ Polza и настройки не трогает. */
export async function importUserData(data) {
  validateImport(data);
  const me = uid();
  await importMathBoards(me, data.math_boards || []);
  const alloc = (kind, items) => items.map((old) => ({ old, ref: doc(collection(db, kind)) }));
  const plans = {
    subjects: alloc("subjects", data.subjects),
    notes: alloc("notes", data.notes),
    tests: alloc("tests", data.tests),
  };
  const ids = Object.fromEntries(
    Object.entries(plans).map(([kind, list]) => [kind, new Map(list.map((p) => [p.old.id, p.ref.id]))])
  );
  const clean = {
    public: false,
    published_at: null,
    author_name: "",
    author_uid: "",
    author_photo_url: "",
    subject_name: "",
  };
  for (const [kind, extra] of Object.entries({ subjects: clean, notes: clean, tests: clean })) {
    for (const { old, ref } of plans[kind]) {
      await setDoc(ref, {
        ...remapDoc(old, ids),
        owner_id: me,
        created_at: serverTimestamp(),
        ...extra,
      });
    }
  }
  for (const old of data.results) {
    await addDoc(collection(db, "test_results"), {
      ...remapDoc(old, ids),
      user_id: me,
      created_at: importedTime(old.created_at),
    });
  }
  if (data.profile?.reviews) {
    const reviews = {};
    for (const [oldId, review] of Object.entries(data.profile.reviews)) {
      const newId = ids.tests.get(oldId);
      if (newId) reviews[newId] = review;
    }
    if (Object.keys(reviews).length) await setDoc(doc(db, "users", me), { reviews }, { merge: true });
  }
  await syncLeaderboardEntry().catch(() => {});
  return {
    subjects: plans.subjects.length,
    notes: plans.notes.length,
    tests: plans.tests.length,
    results: data.results.length,
  };
}
