import { deleteWrittenResultDoc, loadWrittenResults, saveWrittenResultDoc } from "../../../api/firestore/egeResults";

export async function saveWrittenResult(rec) {
  await saveWrittenResultDoc(rec);
}

export async function deleteWrittenResult(task, variantId) {
  await deleteWrittenResultDoc(task, variantId);
}

export async function listWrittenResults() {
  try {
    return await loadWrittenResults();
  } catch {
    return [];
  }
}
