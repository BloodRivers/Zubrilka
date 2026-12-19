import { getNote } from "./firestore";
import { aiJSON, aiText, collapseRepeats, assertVisionWorks } from "./ai";
import { ocrBatches } from "./ocrBatches";
import {
  ALL_TEST_MODES,
  TEST_SIZES,
  CONTROL_COUNTS,
  DEFAULT_COUNTS,
  buildTestSystem,
  minimumQuestionCount,
  normalizeTestPayload,
} from "./testPayload";
export * from "./backend/written";
export * from "./backend/ege37";

// Публичную поверхность backend.js сохраняем для существующих импортов.
export {
  ALL_TEST_MODES,
  TEST_SIZES,
  CONTROL_COUNTS,
  testDifficultyLabel,
  testSizeLabel,
  normalizeQuestions,
  normalizeQuizlet,
  normalizeMatch,
  normalizeWritten,
  writtenQuestionsOf,
  normalizeTestPayload,
  normalizeStoredTest,
} from "./testPayload";

const SYSTEM_OCR =
  "Ты OCR для рукописных/печатных конспектов. "
  + "Перепиши текст с фото СТРОГО как на изображении. "
  + "Не объясняй, не структурируй, не дополняй знаниями. "
  + "Не повторяй один и тот же абзац. "
  + "Если слово нечитаемо — [неразборчиво]. "
  + "Несколько фото = страницы одного конспекта по порядку. "
  + "Ответ — только транскрипт plain text.";

const OCR_PROMPT =
  "Перепиши весь видимый текст с фото ниже. Без JSON, без комментариев, без повторов.";

const SYSTEM_PROOFREAD =
  "Ты вычитчик распознанного текста. На вход — те же фото и черновой транскрипт OCR. "
  + "Сверь транскрипт с изображением и исправь ошибки распознавания: перепутанные слова, "
  + "испорченные формулы/индексы, потерянные переносы, слипшиеся строки. "
  + "Верни ТОЛЬКО исправленный текст. Ничего не добавляй и не пересказывай — только то, что на фото.";

const NOTE_EXTRAS =
  "Спецблоки пиши цитатой и ставь бейдж в конце текста: `> ... [[Определение]]`, `> ... [[Важно]]`, `> ... [[Пример]]`, `> ... [[Запомни]]`, `> ... [[Вывод]]`, `> ... [[Совет]]`. "
  + "Другие бейджи не выдумывай, картинки не вставляй. "
  + "Код пиши блоком с тройными обратными кавычками. ";

const SYSTEM_STRUCTURE =
  "Ты помощник по учёбе. На вход — уже распознанный текст конспекта. "
  + "Не выдумывай факты вне текста. Не повторяй блоки. "
  + "Верни ТОЛЬКО JSON: "
  + '{"subject":"предмет или пусто","title":"короткое название",'
  + '"text":"очищенный текст конспекта без дублей",'
  + '"retelling":"связный пересказ всего конспекта своими словами",'
  + '"summary":[{"title":"тема блока","body":"содержимое блока в Markdown"}]}. '
  + "summary — главное: полный конспект, разбитый на блоки-аккордеоны; блоков минимум 3, для большого конспекта 5–8, "
  + "каждый блок со своим title+body (не сливай весь конспект в один блок). "
  + "Названия title — по смыслу темы, без слов «раздел/подраздел» и без нумерации. "
  + "Вложенные блоки внутри — заголовками '###' (станут вложенными аккордеонами). "
  + "В body — Markdown: маркированные и нумерованные списки, таблицы '| столбец | столбец |' с разделителем '|---|---|' и строками, "
  + "вся математика в LaTeX $...$ инлайн и $$...$$ отдельной строкой. "
  + "Заголовков '##' внутри body быть не должно — только title блока. "
  + "retelling — связный пересказ 1–3 плотных абзаца, без списков и новых фактов. "
  + "summary/retelling только из text. "
  + "ВСЮ математику в text, retelling и summary пиши в LaTeX: инлайн — $...$, отдельная строка — $$...$$; без них математика не отобразится."
  + NOTE_EXTRAS;

/** Когда полный текст уже есть (PDF/файл) — ИИ не должен его переписывать и обрезать. */
const SYSTEM_STRUCTURE_META =
  "Ты помощник по учёбе. На вход — полный текст конспекта (уже извлечён). "
  + "Не выдумывай факты вне текста. Не сокращай и не переписывай исходник в ответе. "
  + "Верни ТОЛЬКО JSON БЕЗ поля text: "
  + '{"subject":"предмет или пусто","title":"короткое название",'
  + '"retelling":"связный пересказ своими словами",'
  + '"summary":[{"title":"тема блока","body":"содержимое блока в Markdown"}]}. '
  + "summary — главное: полный конспект, разбитый на блоки-аккордеоны; блоков минимум 3, для большого конспекта 5–8, "
  + "каждый блок со своим title+body (не сливай весь конспект в один блок). "
  + "Названия title — по смыслу темы, без слов «раздел/подраздел» и без нумерации. "
  + "Вложенные блоки внутри — заголовками '###' (станут вложенными аккордеонами). "
  + "В body — Markdown: маркированные и нумерованные списки, таблицы '| столбец | столбец |' с разделителем '|---|---|' и строками, "
  + "вся математика в LaTeX $...$ инлайн и $$...$$ отдельной строкой. "
  + "Заголовков '##' внутри body быть не должно — только title блока. "
  + "retelling — 1–3 плотных абзаца по всем темам. "
  + "ВСЮ математику в retelling и summary пиши в LaTeX: инлайн — $...$, отдельная строка — $$...$$; без них математика не отобразится."
  + NOTE_EXTRAS;

const SYSTEM_SUMMARY =
  "Ты составляешь структурированный конспект для чтения. На вход — пересказ и текст исходного конспекта. "
  + "Выдели главное: определения, формулы, даты, связи, выводы. "
  + "Разбей на блоки-аккордеоны (минимум 3, для большого конспекта 5–8), каждый блок — свой аккордеон, не сливай всё в один body. "
  + 'Верни ТОЛЬКО JSON: {"summary":[{"title":"тема блока","body":"содержимое в Markdown"}]}. '
  + "Названия title — по смыслу темы, без слов «раздел/подраздел» и без нумерации. "
  + "В body — маркированные и нумерованные списки, таблицы '| столбец | столбец |' с разделителем '|---|---|' и строками, "
  + "вся математика в LaTeX: инлайн $...$, отдельной строкой $$...$$; вложенные блоки внутри — заголовками '###'. "
  + "Заголовков '##' внутри body быть не должно. "
  + "Только факты из исходника, ничего не выдумывай, не повторяй одинаковые блоки, "
  + "не открывай блок словами 'Основные моменты:' — сразу содержимое."
  + NOTE_EXTRAS;

/** Разделы конспекта: [{title, body}] — содержимое рендерится как Markdown. */
export function normalizeSummary(summary) {
  if (typeof summary === "string" && summary.trim()) {
    return [{ title: "Конспект", body: summary.trim() }];
  }
  if (!Array.isArray(summary)) return [];
  return summary
    .map((s) => ({
      title: String(s?.title || "").trim() || "Раздел",
      body: String(s?.body || s?.text || "").trim(),
    }))
    .filter((s) => s.body);
}

export const SUMMARY_SIZES = {
  brief: { label: "Кратко", hint: "только ключевое, без деталей", prompt: "summary: 3–4 блока, только определения, формулы и выводы, без примеров." },
  standard: { label: "Стандарт", hint: "сбалансированный конспект", prompt: "" },
  detailed: { label: "Подробно", hint: "почти весь материал", prompt: "summary: 8–12 блоков, сохраняй примеры, условия и все важные детали исходника; сокращай только повторы." },
  full: { label: "Сохранить всё", hint: "весь текст без сокращений", prompt: "Поле summary верни пустым массивом — весь текст сохраним отдельно." },
};

function buildNoteContext(notes) {
  return notes
    .map((n) => {
      const parts = [];
      if (n.title) parts.push(`# ${n.title}`);
      if (n.retelling?.trim()) parts.push(`Пересказ:\n${n.retelling.trim()}`);
      if (n.text?.trim()) parts.push(`Текст:\n${n.text.trim()}`);
      return parts.join("\n\n");
    })
    .filter(Boolean)
    .join("\n\n---\n\n");
}

async function ocrFromPhotos(imageDataUrl, { proofread = true } = {}) {
  const photos = Array.isArray(imageDataUrl) ? imageDataUrl : [imageDataUrl];
  await assertVisionWorks(photos[0]);

  const batches = ocrBatches(photos);
  const drafts = [];
  for (const batch of batches) {
    const raw = await aiText({
      name: "ocr-note",
      system: SYSTEM_OCR,
      prompt: OCR_PROMPT,
      imageDataUrl: batch,
    });
    drafts.push(collapseRepeats(raw));
  }
  const draft = collapseRepeats(drafts.join("\n\n"));
  if (draft.length < 30) {
    throw new Error("Не удалось прочитать текст с фото — сделай кадр чётче или вставь текст вручную");
  }
  if (!proofread) return draft;

  // Второй проход: вычитка — модель сверяет транскрипт с фото и правит ошибки OCR.
  const fixed = [];
  for (let i = 0; i < batches.length; i++) {
    try {
      const text = await aiText({
        name: "ocr-proofread",
        system: SYSTEM_PROOFREAD,
        prompt: `Черновой транскрипт:\n\n${drafts[i]}`,
        imageDataUrl: batches[i],
      });
      const corrected = collapseRepeats(text);
      fixed.push(corrected.trim() ? corrected : drafts[i]);
    } catch {
      fixed.push(drafts[i]);
    }
  }
  return collapseRepeats(fixed.join("\n\n"));
}

/**
 * Структурировать уже готовый текст конспекта (фото/PDF/txt/ручной ввод).
 * @param {string} transcript
 * @param {{ keepSourceText?: boolean, size?: string }} [opts]
 *   keepSourceText — сохранить полный исходник в note.text (для PDF/файлов),
 *   ИИ заполняет только title/plan/retelling.
 *   size — объём summary из SUMMARY_SIZES; full — не сжимать исходник.
 */
export async function structureNote(transcript, opts = {}) {
  const keepSourceText = Boolean(opts.keepSourceText);
  const volume = SUMMARY_SIZES[opts.size]?.prompt || "";
  const text = collapseRepeats(String(transcript || "").trim());
  if (text.length < 20) {
    throw new Error("Слишком мало текста для анализа — добавь файл, фото или вставь текст");
  }

  // PDF/длинный текст: полный текст в JSON не просим — экономим вывод.
  // Вход и выход не режем: потолок генерации — лимит самой модели.
  const big = keepSourceText || text.length > 10000;
  const structured = await aiJSON({
    name: "structure-note",
    system: big ? SYSTEM_STRUCTURE_META : SYSTEM_STRUCTURE,
    prompt: `Собери JSON по этому транскрипту. Не добавляй ничего от себя.${volume ? `\nВажно: ${volume}` : ""}\n\n${text}`,
  });

  if (big) {
    structured.text = text;
  } else {
    const modelText = collapseRepeats(structured.text || "");
    // если модель заметно укоротила — оставляем исходник
    structured.text = modelText && modelText.length >= text.length * 0.85 ? modelText : text;
  }
  if (!structured.title) structured.title = "Конспект";
  structured.retelling = String(structured.retelling || "").trim();
  structured.summary = normalizeSummary(structured.summary);
  structured.plan = null;
  return structured;
}

/** Собрать читаемый конспект для вкладки «Конспект»: разделы-аккордеоны с таблицами и формулами. */
export async function generateSummary(note) {
  const source = buildNoteContext([note]);
  if (!source.trim()) throw new Error("Нет материала для конспекта");
  const raw = await aiJSON({
    name: "generate-summary",
    system: SYSTEM_SUMMARY,
    prompt: `Исходный материал:\n\n${source}`,
  });
  const summary = normalizeSummary(raw?.summary);
  if (!summary.length) throw new Error("Модель не вернула конспект — попробуй ещё раз");
  return summary;
}


/** Только OCR с фото (без структурирования) — для сборки с PDF/текстом. */
export const ocrNotePhotos = (images) => ocrFromPhotos(images);
/** Страницы учебника: один проход вместо двух, чтобы не жечь дневной лимит. */
export const ocrTextbookPages = (images) => ocrFromPhotos(images, { proofread: false });


export async function generateTest(noteIds, modesOrType) {
  const modes = Array.isArray(modesOrType)
    ? modesOrType
    : typeof modesOrType === "object" && modesOrType?.modes
      ? modesOrType.modes
      : ["single"];
  const size = typeof modesOrType === "object" && modesOrType?.size;
  const difficulty = ["easy", "medium", "hard"].includes(modesOrType?.difficulty)
    ? modesOrType.difficulty
    : "medium";
  const signal = modesOrType?.signal;
  const control = typeof modesOrType === "object" && (modesOrType.control === true || size === "control");
  const counts = control
    ? CONTROL_COUNTS
    : Object.prototype.hasOwnProperty.call(TEST_SIZES, size)
      ? TEST_SIZES[size]
      : DEFAULT_COUNTS;
  const selected = [...new Set(modes)]
    .filter((m) => ALL_TEST_MODES.includes(m))
    .filter((m) => !control || m !== "quizlet");
  if (!selected.length) throw new Error("Выбери хотя бы один тип заданий");

  const notes = (await Promise.all((noteIds || []).map((id) => getNote(id).catch(() => null)))).filter(Boolean);
  const text = buildNoteContext(notes);
  if (!text.trim()) throw new Error("Нет конспекта для теста");

  const raw = await aiJSON({
    name: "generate-test",
    system: buildTestSystem(selected, counts, control, difficulty),
    signal,
    prompt: `Собери JSON только по материалу ниже. Режимы: ${selected.join(", ")}.\n\nКонспект:\n${text}`,
  });

  const normalized = normalizeTestPayload(raw, selected, counts);
  if (control) normalized.quizlet = [];
  const hasChoice = normalized.questions.length > 0;
  const hasQuizlet = normalized.quizlet.length > 0;
  const hasMatch = (normalized.match?.length || 0) > 0;
  const hasWritten = Boolean(normalized.written);
  if (selected.includes("single") || selected.includes("multi")) {
    const floor = minimumQuestionCount(selected, counts);
    if (normalized.questions.length < floor) {
      throw new Error("Модель вернула слишком мало нормальных вопросов — попробуй ещё раз");
    }
  }
  if (!control && selected.includes("quizlet") && !normalized.quizlet.length) {
    throw new Error("Модель не вернула карточки квизлета — попробуй ещё раз");
  }
  if (selected.includes("match") && normalized.match.length < 2) {
    throw new Error("Модель вернула слишком мало пар для сопоставления — попробуй ещё раз");
  }
  if (selected.includes("written") && !hasWritten) {
    throw new Error("Модель не вернула письменное задание — попробуй ещё раз");
  }
  if (!hasChoice && !hasQuizlet && !hasMatch && !hasWritten) {
    throw new Error("Пустой тест — попробуй ещё раз");
  }
  return normalized;
}
