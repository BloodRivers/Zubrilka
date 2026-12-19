import {
  addDoc,
  collection,
  doc,
  getDoc,
  runTransaction,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db, auth } from "../../firebase";
import { uid } from "./core";

export async function createUserProfile({ name, email, photo_url }) {
  const ref = doc(db, "users", uid());
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists() ? snap.data() : {};
    const patch = {};
    if (!data.name && name) patch.name = name;
    if (!data.email && email) patch.email = email;
    if (!data.photo_url && photo_url) patch.photo_url = photo_url;
    if (!snap.exists()) patch.created_at = serverTimestamp();
    if (Object.keys(patch).length) tx.set(ref, patch, { merge: true });
  });
}

export async function getUserProfile() {
  const snap = await getDoc(doc(db, "users", uid()));
  return snap.exists() ? snap.data() : null;
}

/** Удаление Auth требует свежего входа; проверяем это до необратимого удаления данных. */
export async function hasRecentLogin(maxAgeMs = 5 * 60 * 1000) {
  const token = await auth.currentUser?.getIdTokenResult();
  const authTime = Date.parse(token?.authTime || "");
  return Number.isFinite(authTime) && Date.now() - authTime <= maxAgeMs;
}

export async function claimFeedbackPrompt() {
  const ref = doc(db, "users", uid());
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    const profile = snap.exists() ? snap.data() : null;
    if (Number(profile?.streak?.days) <= 1 || profile?.feedback_prompted_at) return false;
    tx.set(ref, { feedback_prompted_at: serverTimestamp() }, { merge: true });
    return true;
  });
}

export async function submitAnonymousFeedback(rating) {
  const value = Number(rating);
  if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error("Rating must be between 1 and 5");
  return addDoc(collection(db, "feedback"), { rating: value, created_at: serverTimestamp() });
}

export async function updateUserProfile({ name, photo_url, polza_key, fcm_token, push_enabled }) {
  const patch = {};
  if (name !== undefined) patch.name = name;
  if (photo_url !== undefined) patch.photo_url = photo_url;
  if (polza_key !== undefined) patch.polza_key = polza_key || "";
  if (fcm_token !== undefined) patch.fcm_token = fcm_token || null;
  if (push_enabled !== undefined) patch.push_enabled = Boolean(push_enabled);
  return setDoc(doc(db, "users", uid()), patch, { merge: true });
}

/** Сохранить FCM-токен текущего пользователя. */
export async function saveFcmToken(token) {
  if (!token) return;
  return setDoc(
    doc(db, "users", uid()),
    {
      fcm_token: token,
      push_enabled: true,
      fcm_updated_at: serverTimestamp(),
    },
    { merge: true }
  );
}
