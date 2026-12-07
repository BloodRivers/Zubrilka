/** Один запрос Polza не должен тащить все фото конспекта сразу. */
export const OCR_BATCH_SIZE = 4;

export function ocrBatches(photos, size = OCR_BATCH_SIZE) {
  const out = [];
  for (let i = 0; i < photos.length; i += size) out.push(photos.slice(i, i + size));
  return out;
}
