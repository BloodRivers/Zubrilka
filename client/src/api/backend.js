import { getNote } from "./firestore";
import { aiJSON, aiJSONStream, aiText, collapseRepeats, assertVisionWorks } from "./ai";
import { ocrBatches } from "./ocrBatches";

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

export const ALL_TEST_MODES = ["single", "multi", "quizlet", "match", "written"];
const Q_MAX = 120;
const OPT_MAX = 200;
const OPTS_MIN = 3;
const OPTS_MAX = 6;

export const TEST_SIZES = {
  express: { single: 5, multi: 3, quizlet: 5, match: 4, written: 2, label: "Экспресс", hint: "меньше вопросов — быстрее" },
  standard: { single: 10, multi: 5, quizlet: 10, match: 8, written: 3, label: "Стандарт", hint: "сбалансированный объём" },
  intense: { single: 12, multi: 6, quizlet: 12, match: 10, written: 3, label: "Интенсив", hint: "ближе к максимуму" },
  max: { single: 15, multi: 8, quizlet: 15, match: 12, written: 4, label: "Максимум", hint: "побольше вопросов на повтор" },
};
export const CONTROL_COUNTS = { single: 12, multi: 8, quizlet: 0, match: 10, written: 6, label: "Контрольная" };
const DEFAULT_COUNTS = TEST_SIZES.standard;

export function testDifficultyLabel(test) {
  return ({ easy: "Лёгкие вопросы", medium: "Средние вопросы", hard: "Сложные вопросы" })[test?.difficulty] || "";
}

export function testSizeLabel(test) {
  if (!test) return "";
  if (test.size === "control") return CONTROL_COUNTS.label;
  const matchSize = TEST_SIZES[test.size];
  if (matchSize) return matchSize.label;
  const got = {
    single: (test.questions || []).filter((q) => q.kind === "single").length,
    multi: (test.questions || []).filter((q) => q.kind === "multi").length,
    quizlet: (test.quizlet || []).length,
    match: (test.match || []).length,
  };
  for (const key of Object.keys(TEST_SIZES)) {
    const c = TEST_SIZES[key];
    if (c.single === got.single && c.multi === got.multi && c.quizlet === got.quizlet && c.match === got.match) return c.label;
  }
  return "";
}

const SYSTEM_GRADE =
  "Ты строгий, но доброжелательный преподаватель, проверяешь контрольную. "
  + "Ученику задано несколько вопросов, на каждый он написал ответ. Оцениваешь ТОЛЬКО его ответы по конспекту. "
  + "Не пересказывай конспект, не оценивай оформление и длину ответов — только содержательность. "
  + "Верни ТОЛЬКО JSON: {\"results\":[{\"s\":[\"ok\"],\"w\":[\"\"],\"grade\":5,\"comment\":\"что верно и что упущено\"}]}. "
  + "results — массив РОВНО из N элементов в том же порядке, N = число вопросов; ни одного лишнего элемента. "
  + 'Для вопроса i: s — массив ровно из Ni статусов, где Ni = число слов в ЕГО ответе, в том же порядке: '
  + '"ok" — слово верное, "part" — верное, но неполное или неточное, "bad" — неверное, искажённое или лишнее. '
  + 'w — такой же массив из Ni коротких причин (по ученику кликают на слово и читают объяснение): '
  + 'для "ok" — пустая строка "", для "part"/"bad" — 3–8 слов, например "не та эпоха", "нет единиц измерения". '
  + "Пиши вопросы по очереди, без преамбулы: ученик читает свой ответ слово за словом.";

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

function buildTestSystem(modes, counts = DEFAULT_COUNTS, control = false, difficulty = "medium") {
  const wantSingle = modes.includes("single");
  const wantMulti = modes.includes("multi");
  const wantQuizlet = modes.includes("quizlet");
  const wantMatch = modes.includes("match");
  const wantWritten = modes.includes("written");

  const parts = [];
  if (wantSingle || wantMulti) {
    parts.push(
      '"questions":[{"kind":"single|multi","q":"короткий вопрос",'
      + '"options":["а","б","в","г","д"],"correct":0,"topic":"тема","explain":"почему"}]'
    );
  }
  if (wantQuizlet) parts.push('"quizlet":[{"term":"термин","definition":"краткое определение","topic":"тема"}]');
  if (wantMatch) {
    parts.push(
      '"match":[{"left":"короткая левая часть","right":"связанная правая часть","topic":"тема"}]'
    );
  }
  if (wantWritten) parts.push('"written":[{"prompt":"задание-вопрос по конспекту"}]');
  const schema = "{" + parts.join(",") + "}";

  return (
    "Ты составляешь материалы для повторения СТРОГО по конспекту. "
    + "Верни ТОЛЬКО JSON без markdown. "
    + "Стиль: МНОГО коротких единиц, не длинные формулировки. "
    + `Вопрос ≤${Q_MAX} символов, вариант ответа ≤${OPT_MAX} символов. `
    + "Запрещено: «Вспомни пункт», Да/Нет, копипаст фраз конспекта, факты вне текста. "
    + (control ? "Режим КОНТРОЛЬНАЯ: охвати все темы конспекта, сочетай вопросы на понимание, применение и связь фактов. Целевой уровень сложности задаётся выбранной сложностью ниже. " : "")
    + ({
      easy: "Целевая сложность ЛЁГКАЯ: в основном проверка узнавания, базовых фактов и прямого понимания; допускай немного вопросов на простое применение. Не опускайся до очевидных или тривиальных вопросов. Сложность вопросов должна слегка варьироваться около лёгкого уровня: избегай резких скачков к сложным многошаговым задачам. ",
      medium: "Целевая сложность СРЕДНЯЯ: в основном проверка понимания, сопоставления и простого применения; добавляй немного более простых и немного более требовательных вопросов. Сложность должна слегка варьироваться около среднего уровня, без тривиальных и чрезмерно сложных выбросов. ",
      hard: "Целевая сложность СЛОЖНАЯ: в основном проверка применения, выводов, связей между фактами и многошагового рассуждения по конспекту; допускай немного вопросов среднего уровня. Не добавляй простые вопросы на одно лишь узнавание и не выходи за материал конспекта. Сложность должна варьироваться в узком диапазоне около сложного уровня. ",
    }[difficulty] || "")
    + (wantSingle
      ? `single: ровно ${counts.single} вопросов, kind="single", ${OPTS_MIN}–${OPTS_MAX} вариантов, correct — ЧИСЛО 0..${OPTS_MAX - 1} (один верный). `
      : "")
    + (wantMulti
      ? `multi: ровно ${counts.multi} вопросов, kind="multi", ${OPTS_MIN}–${OPTS_MAX} вариантов, correct — МАССИВ из 2–3 индексов 0..${OPTS_MAX - 1} (не все варианты). `
      : "")
    + (wantQuizlet
      ? `quizlet: ровно ${counts.quizlet} карточек термин↔краткое определение. `
      : "")
    + (wantMatch
      ? `match: ровно ${counts.match} пар для сопоставления. left и right — любые связанные фрагменты из конспекта (понятие↔смысл, причина↔следствие, дата↔событие, формула↔название и т.п.); тип пар выбирай по материалу. Пары уникальны, без дублей left/right. `
      : "")
    + (wantWritten
      ? (control
        ? `written: ровно ${counts.written} письменных заданий по конспекту. Часть — короткий ответ (1–4 слова: термин, формула, дата, факт). Часть — развёрнутый (1–2 предложения, конкретика по конспекту). Не проси эссе. Формулы и математику пиши в $...$. `
        : `written: ровно ${counts.written} заданий-вопросов по конспекту. Ответ ученика — МАКСИМУМ 4 СЛОВА, поэтому спрашивай только про конкретные факты/термины/формулы/даты («Кто автор?», «Какая формула?», «Чем различаются X и Y?»), НЕ «объясни почему», «перечисли», «сравни», «охарактеризуй». Формулы и математику пиши в $...$ — это обычный текст внутри строки JSON. `)
      : "")
    + `Формат: ${schema}`
  );
}

function parseCorrectIndex(raw, options) {
  if (typeof raw === "number" && Number.isInteger(raw) && raw >= 0 && raw < options.length) {
    return raw;
  }
  const s = String(raw ?? "").trim();
  const asNum = Number(s);
  if (Number.isInteger(asNum) && asNum >= 0 && asNum < options.length) return asNum;
  const letter = s.toUpperCase();
  const letterMap = { A: 0, B: 1, C: 2, D: 3, E: 4, F: 5, А: 0, Б: 1, В: 2, Г: 3, Д: 4, Е: 5 };
  if (letterMap[letter] != null && letterMap[letter] < options.length) return letterMap[letter];
  const byText = options.findIndex((o) => String(o).trim() === s);
  return byText >= 0 ? byText : -1;
}

function parseCorrectMulti(raw, options) {
  const arr = Array.isArray(raw) ? raw : typeof raw === "number" ? [raw] : [];
  const idxs = [...new Set(arr.map((x) => parseCorrectIndex(x, options)).filter((i) => i >= 0))].sort((a, b) => a - b);
  return idxs.length >= 2 && idxs.length < options.length ? idxs : null;
}

function clip(s, max) {
  const t = String(s || "").trim().replace(/\s+/g, " ");
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1).trimEnd()}…`;
}

function shuffleWithCorrect(options, correct) {
  const opts = [...options];
  const isMulti = Array.isArray(correct);
  const answers = isMulti ? correct.map((i) => opts[i]) : [opts[correct]];
  for (let i = opts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [opts[i], opts[j]] = [opts[j], opts[i]];
  }
  if (isMulti) {
    return { options: opts, correct: answers.map((a) => opts.indexOf(a)).sort((a, b) => a - b) };
  }
  return { options: opts, correct: opts.indexOf(answers[0]) };
}

export function normalizeQuestions(payload, modes = null, counts = DEFAULT_COUNTS) {
  const list = Array.isArray(payload) ? payload : payload?.questions;
  if (!Array.isArray(list)) return [];
  const allowSingle = !modes || modes.includes("single");
  const allowMulti = !modes || modes.includes("multi");

  const cleaned = [];
  for (const raw of list) {
    let kind = String(raw?.kind || "single").toLowerCase() === "multi" ? "multi" : "single";
    if (kind === "single" && !allowSingle && allowMulti) kind = "multi";
    if (kind === "multi" && !allowMulti && allowSingle) kind = "single";
    if (kind === "single" && !allowSingle) continue;
    if (kind === "multi" && !allowMulti) continue;

    const q = clip(raw?.q || raw?.question || "", Q_MAX);
    let options = Array.isArray(raw?.options)
      ? raw.options.map((o) => clip(o, OPT_MAX)).filter(Boolean)
      : [];
    if (options.length > OPTS_MAX) options = options.slice(0, OPTS_MAX);
    if (!q || options.length < OPTS_MIN) continue;

    if (/^вспомни пункт/i.test(q)) continue;
    const unique = new Set(options.map((o) => o.toLowerCase()));
    if (unique.size < 3) continue;

    let correct;
    if (kind === "multi") {
      correct = parseCorrectMulti(raw?.correct, options);
      if (!correct) continue;
    } else {
      correct = parseCorrectIndex(raw?.correct, options);
      if (correct < 0) continue;
    }

    const shuffled = shuffleWithCorrect(options, correct);
    cleaned.push({
      kind,
      q,
      options: shuffled.options,
      correct: shuffled.correct,
      topic: String(raw?.topic || "Общее").trim() || "Общее",
      explain: clip(raw?.explain || "", 160),
    });
  }

  const singles = cleaned.filter((q) => q.kind === "single").slice(0, counts.single);
  const multis = cleaned.filter((q) => q.kind === "multi").slice(0, counts.multi);
  const out = [];
  let si = 0;
  let mi = 0;
  while (si < singles.length || mi < multis.length) {
    if (si < singles.length) out.push(singles[si++]);
    if (si < singles.length) out.push(singles[si++]);
    if (mi < multis.length) out.push(multis[mi++]);
  }
  return out;
}

export function normalizeQuizlet(payload, counts = DEFAULT_COUNTS) {
  const list = Array.isArray(payload) ? payload : payload?.quizlet;
  if (!Array.isArray(list)) return [];
  return list
    .map((c) => ({
      term: clip(c?.term || c?.front || "", 80),
      definition: clip(c?.definition || c?.back || c?.def || "", 140),
      topic: String(c?.topic || "Общее").trim() || "Общее",
    }))
    .filter((c) => c.term && c.definition)
    .slice(0, counts.quizlet);
}

export function normalizeMatch(payload, counts = DEFAULT_COUNTS) {
  const list = Array.isArray(payload) ? payload : payload?.match;
  if (!Array.isArray(list)) return [];
  const seenL = new Set();
  const seenR = new Set();
  const out = [];
  for (const raw of list) {
    const left = clip(raw?.left || raw?.term || raw?.a || "", 60);
    const right = clip(raw?.right || raw?.definition || raw?.b || raw?.translation || "", 100);
    if (!left || !right) continue;
    const lk = left.toLowerCase();
    const rk = right.toLowerCase();
    if (seenL.has(lk) || seenR.has(rk)) continue;
    seenL.add(lk);
    seenR.add(rk);
    out.push({
      left,
      right,
      topic: String(raw?.topic || "Общее").trim() || "Общее",
    });
    if (out.length >= counts.match) break;
  }
  return out;
}

export function normalizeWritten(payload, count = 3) {
  const w = payload?.written;
  if (!w) return null;
  const list = Array.isArray(w) ? w : Array.isArray(w?.questions) ? w.questions : [w];
  const out = [];
  for (const x of list) {
    const prompt = clip(typeof x === "string" ? x : x?.prompt || "", 260);
    if (prompt) {
      out.push({ prompt });
      if (out.length >= count) break;
    }
  }
  return out.length ? { questions: out } : null;
}

export function writtenQuestionsOf(written) {
  if (!written) return [];
  if (Array.isArray(written?.questions) && written.questions.length) return written.questions;
  if (written?.prompt) return [{ prompt: written.prompt }];
  return [];
}

export function normalizeTestPayload(raw, modes, counts = DEFAULT_COUNTS) {
  const m = (modes || ALL_TEST_MODES).filter((x) => ALL_TEST_MODES.includes(x));
  return {
    type: "mixed",
    modes: m,
    questions: m.some((x) => x === "single" || x === "multi") ? normalizeQuestions(raw, m, counts) : [],
    quizlet: m.includes("quizlet") ? normalizeQuizlet(raw, counts) : [],
    match: m.includes("match") ? normalizeMatch(raw, counts) : [],
    written: m.includes("written") ? normalizeWritten(raw, counts.written) : null,
  };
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


async function analyzeFromPhotos(imageDataUrl) {
  const text = await ocrFromPhotos(imageDataUrl);
  return structureNote(text);
}

export const analyzeNote = analyzeFromPhotos;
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
    const floor = Math.max(3, Math.ceil(counts.single * 0.6));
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

export function parseWrittenBatch(text) {
  const s = String(text || "");
  const key = s.indexOf('"results"');
  if (key < 0) return [];
  const out = [];
  let i = s.indexOf("[", key);
  if (i < 0) return out;
  i++;
  while (i < s.length) {
    if (s[i] === "]") break;
    if (s[i] !== "{") { i++; continue; }
    let depth = 0;
    let inStr = false;
    let esc = false;
    let end = -1;
    for (let j = i; j < s.length; j++) {
      const c = s[j];
      if (inStr) {
        if (esc) esc = false;
        else if (c === "\\") esc = true;
        else if (c === '"') inStr = false;
        continue;
      }
      if (c === '"') inStr = true;
      else if (c === "{") depth++;
      else if (c === "}" && --depth === 0) { end = j + 1; break; }
    }
    if (end < 0) break; // объект ещё дописывается
    try {
      const o = JSON.parse(s.slice(i, end));
      out.push({
        marks: (Array.isArray(o.s) ? o.s : []).filter((v) => v === "ok" || v === "part" || v === "bad"),
        whys: Array.isArray(o.w) ? o.w.map(String) : [],
        grade: Number(o.grade) || 0,
        comment: String(o.comment || "").trim(),
      });
    } catch {
      // мусорный элемент — пропускаем, следующий разберём
    }
    i = end;
  }
  return out;
}

/** Одна проверка на всю пачку вопросов: 1 слот квоты вместо N. */
export function gradeWritten(noteText, questions, answers, onDelta) {
  const list = (questions || []).map((q, i) => {
    const words = writtenWords(answers[i]);
    return `Задание ${i + 1} (слов в ответе: ${words.length}). Вопрос: ${String(q || "").slice(0, 400)}\nОтвет: ${words.join(" ")}`;
  });
  return aiJSONStream({
    name: "grade-written",
    system: SYSTEM_GRADE,
    prompt: `${list.join("\n\n")}\n\nКонспект:\n${noteText}`,
    onDelta,
  });
}

function writtenWords(answer) {
  return String(answer || "").trim().split(/\s+/).filter(Boolean);
}


const SYSTEM_EGE37 =
  "Ты строгий эксперт ЕГЭ по английскому языку (ФИПИ). Проверяй задание 37 (личное электронное письмо) СТРОГО по критериям К1-К3. " +
  "Сначала полностью расшифруй письмо с фото (сохраняй порядок, содержание и абзацы ученика; если слово неразборчиво — [неразборчиво]). " +
  "В transcript обязательно сохраняй абзацы пустой строкой: приветствие; основной текст; вопросы по теме; прощание и подпись. Не склеивай всё письмо в один абзац. " +
  "Затем оцени строго по критериям. Верни ТОЛЬКО JSON.\n" +
  "Формат:\n" +
  "{\n" +
  "  \"transcript\": \"полный расшифрованный текст письма\",\n" +
  "  \"aspects\": [{\"id\":1-6,\"status\":\"full|partial|missing\",\"evidence\":\"короткая цитата или причина\"}],\n" +
  "  \"k2Errors\": [{\"issue\":\"одна конкретная ошибка организации\",\"evidence\":\"фрагмент/место\"}],\n" +
  "  \"k3Errors\": [{\"type\":\"lex_gram|spelling_punctuation\",\"evidence\":\"точная короткая ошибочная фраза из 1-5 слов\",\"correction\":\"как правильно\",\"issue\":\"краткое объяснение по-русски\"}],\n" +
  "  \"comments\": {\"k1\":\"краткая сводка аспектов\",\"k2\":\"краткая сводка\",\"k3\":\"краткая сводка\"}\n" +
  "}\n" +
  "Объём отдельно считает код по правилам ФИПИ. Ошибки оформляй точными фразами в k3Errors, не по одному слову.\n" +
  "Верни статусы К1 для шести аспектов строго в таком порядке: 1 ответ на первый вопрос друга; 2 ответ на второй; 3 ответ на третий; 4 заданы ровно 3 релевантных вопроса по теме; 5 благодарность и/или положительная реакция на письмо плюс надежда на дальнейший контакт; 6 неофициальный стиль обращения, заключительной фразы и подписи. Для каждого дай evidence.\n" +
  "К1: 2 — все аспекты раскрыты полно, допускается 1 неполный/неточный; 1 — не все раскрыты, но нет ни одного случая для 0; 0 — 3+ отсутствуют, ИЛИ все 6 неполны/неточны, ИЛИ 1 отсутствует и 4-5 неполны/неточны, ИЛИ 2 отсутствуют и 2-4 неполны/неточны, ИЛИ объём меньше 90 слов. Не выставляй баллы, только статусы.\n" +
  "К2: перечисли отдельными элементами конкретные ошибки логики, связок, абзацев и оформления; один дефект не дублируй. Не выставляй балл.\n" +
  "К3: перечисли каждую конкретную лексико-грамматическую и орфографическую/пунктуационную ошибку ровно один раз. evidence — точный минимальный фрагмент 1-5 слов из transcript, включающий ошибку; correction — исправленный фрагмент; issue — краткое объяснение по-русски. Не выставляй балл.\n" +
  "Объём по правилам ЕГЭ-2027: учитываются приветствие и подпись; сокращение, дефисное слово и аббревиатура — одно слово; числительное с пробелами по разрядам и число с % — по одному слову. При объёме свыше 154 слов оценивай содержание только первых 140 слов. Сам объём не оценивай и не угадывай.";

const SYSTEM_EGE37_RUBRIC =
  "Ты эксперт ЕГЭ по английскому языку (ФИПИ). Оцени задание 37 по данному скану и точной расшифровке. " +
  "Не переписывай и не исправляй расшифровку. Учитывай только переданный фрагмент первых 140 слов. Верни только JSON: " +
  "{\"aspects\":[{\"id\":1-6,\"status\":\"full|partial|missing\",\"evidence\":\"короткая цитата или причина\"}], " +
  "\"k2Errors\":[{\"issue\":\"одна конкретная ошибка организации\",\"evidence\":\"фрагмент/место\"}], " +
  "\"k3Errors\":[{\"type\":\"lex_gram|spelling_punctuation\",\"evidence\":\"точная короткая ошибочная фраза из 1-5 слов\",\"correction\":\"как правильно\",\"issue\":\"кратко по-русски\"}], " +
  "\"comments\":{\"k1\":\"кратко\",\"k2\":\"кратко\",\"k3\":\"кратко\"}}. " +
  "Не выставляй баллы. К1: шесть аспектов — три ответа, три вопроса по теме, вежливость/надежда на контакт, неофициальный стиль обращения/заключения/подписи. " +
  "К2: конкретные дефекты логики, связок, абзацев и оформления, каждый один раз. " +
  "К3: конкретные лексико-грамматические и орфографические/пунктуационные ошибки; каждая один раз. evidence — дословная ошибочная фраза 1-5 слов, correction — исправленная фраза.";

/** Count words using EGE 2027 conventions; UI transcript markup still uses whitespace tokens. */
const EGE37_WORD_PATTERN = /\[[A-Za-zА-Яа-яЁё-]+\]|(?:[A-Za-z]\.){2,}|[A-Za-z]+(?:['’][A-Za-z]+)*(?:-[A-Za-z]+(?:['’][A-Za-z]+)*)*|\d+(?:[ \t]\d{3})*(?:[.,]\d+)?(?:st|nd|rd|th)?(?:[ \t]*%)?/gi;

export function countEge37Words(text) {
  const source = String(text || "");
  return source.match(EGE37_WORD_PATTERN)?.length || 0;
}

function firstEge37Words(text, limit) {
  const source = String(text || "");
  const matches = [...source.matchAll(new RegExp(EGE37_WORD_PATTERN.source, "gi"))];
  if (matches.length <= limit) return source;
  let end = matches[limit - 1].index + matches[limit - 1][0].length;
  while (end < source.length && /[,.;:!?)}\]»”’]/.test(source[end])) end++;
  return source.slice(0, end).trimEnd();
}

function normalizedAspectStatus(value) {
  const status = String(value || "").toLowerCase();
  if (["full", "полно", "полный"].includes(status)) return "full";
  if (["partial", "incomplete", "неполно", "неполный", "неточно"].includes(status)) return "partial";
  return "missing";
}

function scoreEge37K1(aspects, wordCount) {
  if (wordCount < 90 || !Array.isArray(aspects) || aspects.length !== 6) return 0;
  const missing = aspects.filter((a) => a.status === "missing").length;
  const partial = aspects.filter((a) => a.status === "partial").length;
  if (missing >= 3 || (missing === 0 && partial === 6) || (missing === 1 && partial >= 4) || (missing === 2 && partial >= 2 && partial <= 4)) return 0;
  if (missing === 0 && partial <= 1) return 2;
  return 1;
}

function scoreEge37K2(errorCount) {
  return errorCount <= 1 ? 2 : errorCount <= 3 ? 1 : 0;
}

function scoreEge37K3(errors) {
  const lexGram = errors.filter((e) => e.type === "lex_gram").length;
  const spellingPunctuation = errors.filter((e) => e.type === "spelling_punctuation").length;
  if (lexGram >= 5 || spellingPunctuation >= 5) return 0;
  if (lexGram >= 3 || spellingPunctuation >= 3) return 1;
  return 2;
}

const SYSTEM_EGE37_TASK_IMPORT =
  "Ты читаешь фото задания 37 ЕГЭ по английскому. Перепиши задание и письмо-стимул точно по фото; не решай задание и ничего не додумывай. " +
  "Верни только JSON: {\"title\":\"короткое название варианта\",\"subject\":\"тема письма\",\"from\":\"адрес отправителя или пустая строка\",\"to\":\"адрес получателя или пустая строка\",\"writeTo\":\"имя адресата письма ученика\",\"askAbout\":\"тема, о которой ученик должен задать вопросы\",\"excerpt\":\"точный текст входящего письма со всеми вопросами\",\"taskText\":\"точные инструкции начиная с Write an email to... и до конца; не включай входящее письмо\",\"questions\":[\"вопрос 1\",\"вопрос 2\",\"вопрос 3\"]}. " +
  "Сохраняй английский текст, имена и числа. Если части нет на фото, верни пустую строку. Не выдумывай email-адреса.";

export async function parseWrittenTask37(photos) {
  const images = Array.isArray(photos) ? photos : [photos];
  if (!images.filter(Boolean).length) throw new Error("Добавь фото задания.");
  const raw = await aiJSON({
    name: "parse-ege37-task",
    system: SYSTEM_EGE37_TASK_IMPORT,
    prompt: "Распознай задание ЕГЭ-37 на фото. Оно может занимать несколько страниц; объедини их по порядку.",
    imageDataUrl: images.filter(Boolean),
  });
  const variant = {
    custom: true,
    title: String(raw?.title || raw?.subject || "Своё задание").trim(),
    subject: String(raw?.subject || "").trim(),
    from: String(raw?.from || "").trim(),
    to: String(raw?.to || "").trim(),
    writeTo: String(raw?.writeTo || "").trim(),
    askAbout: String(raw?.askAbout || "").trim(),
    excerpt: String(raw?.excerpt || "").trim(),
    taskText: String(raw?.taskText || "").trim(),
    questions: Array.isArray(raw?.questions) ? raw.questions.map((q) => String(q || "").trim()).filter(Boolean).slice(0, 3) : [],
  };
  if (!variant.writeTo || !variant.askAbout) {
    throw new Error("Не удалось распознать формулировку задания. Загрузи фото целиком и чётче.");
  }
  if (!variant.excerpt && variant.questions.length < 3) {
    throw new Error("Не распознал письмо и три вопроса друга. Загрузи фото задания целиком.");
  }
  if (!variant.subject) variant.subject = variant.title;
  const taskStart = variant.taskText.search(/\bWrite an email to\b/i);
  variant.taskText = taskStart >= 0
    ? variant.taskText.slice(taskStart).trim()
    : `Write an email to ${variant.writeTo}.`;
  if (!variant.excerpt && variant.questions.length) variant.excerpt = variant.questions.join("\n");
  return variant;
}

export async function gradeWrittenEge37({ photos, task, variant }) {
  const images = Array.isArray(photos) ? photos : [photos];
  if (!images.length) throw new Error("Добавь фото ответа для проверки.");
  const prompt =
    `Задание: ${task.task}. ${task.title}\n${variant.custom ? "" : `${task.formulation}\n`}\n` +
    `Письмо-стимул:\nFrom: ${variant.from}\nTo: ${variant.to}\nSubject: ${variant.subject}\n${variant.excerpt}\n\n` +
    `Задание ученику:\n${variant.taskText || `Write an email to ${variant.writeTo}.`}\n\n` +
    "Проверь фото ответа ученика. Расшифруй полностью, затем оцени строго по К1-К3.";
  const res = await aiJSON({
    name: "grade-ege37",
    system: SYSTEM_EGE37,
    prompt,
    imageDataUrl: images,
  });
  const transcript = String(res?.transcript || "").trim();
  const wordCount = countEge37Words(transcript);
  let analysis = res;
  let overflowRegradeFailed = false;
  if (wordCount > 154) {
    const assessedText = firstEge37Words(transcript, 140);
    try {
      analysis = await aiJSON({
        name: "grade-ege37-overflow",
        system: SYSTEM_EGE37_RUBRIC,
        prompt: `Задание ${task.task}: ${task.title}\n${task.formulation}\n\nПисьмо-стимул:\nFrom: ${variant.from}\nTo: ${variant.to}\nSubject: ${variant.subject}\n${variant.excerpt}\n\nПисьмо ученика адресовано ${variant.writeTo}; нужно ответить на вопросы друга и задать 3 вопроса о ${variant.askAbout}.\nПо локальному подсчёту ФИПИ-2027 полный ответ содержит ${wordCount} слов. Оцени только следующий точный фрагмент первых 140 слов. Используй скан, чтобы проверить написание и пунктуацию этого фрагмента; текст после фрагмента игнорируй.\n\nРасшифровка для оценки:\n${assessedText}`,
        imageDataUrl: images,
      });
    } catch (err) {
      overflowRegradeFailed = true;
      console.warn("[grade-ege37] overflow regrade failed; using first assessment", err);
    }
  }
  const oldCriteria = Array.isArray(analysis?.criteria) ? analysis.criteria : [];
  const oldScore = (key) => {
    const item = oldCriteria.find((c) => new RegExp(key, "i").test(String(c?.name || "")));
    return Math.max(0, Math.min(2, Number(item?.score) || 0));
  };
  const aspectRows = Array.isArray(analysis?.aspects) ? analysis.aspects : [];
  const aspectById = new Map(aspectRows.map((a, i) => [Number(a?.id) || i + 1, a]));
  const aspects = [1, 2, 3, 4, 5, 6].map((id) => aspectById.get(id)).filter(Boolean).map((a, i) => ({
    id: Number(a?.id) || i + 1,
    status: normalizedAspectStatus(a?.status),
    evidence: String(a?.evidence || "").trim(),
  }));
  const k2Errors = Array.isArray(analysis?.k2Errors) ? analysis.k2Errors : null;
  const k3Errors = Array.isArray(analysis?.k3Errors)
    ? analysis.k3Errors.map((e) => ({
        type: ["lex_gram", "spelling_punctuation"].includes(e?.type) ? e.type : "lex_gram",
        issue: String(e?.issue || "").trim(),
        evidence: String(e?.evidence || "").trim(),
        correction: String(e?.correction || "").trim(),
      }))
    : null;
  const comments = analysis?.comments || {};
  let k1Score = aspects.length === 6 ? scoreEge37K1(aspects, wordCount) : oldScore("К1|K1");
  if (wordCount < 90) k1Score = 0;
  let k2Score = k2Errors ? scoreEge37K2(k2Errors.length) : oldScore("К2|K2");
  let k3Score = k3Errors ? scoreEge37K3(k3Errors) : oldScore("К3|K3");
  if (k1Score === 0) { k2Score = 0; k3Score = 0; }
  const statusLabel = { full: "раскрыт", partial: "неполно/неточно", missing: "не раскрыт" };
  const aspectSummary = aspects.map((a) => `${a.id}: ${statusLabel[a.status]}${a.evidence ? ` — ${a.evidence}` : ""}`).join("; ");
  const wordComment = wordCount > 154
    ? `Слов по правилам ФИПИ: ${wordCount}; оцениваются первые 140.${overflowRegradeFailed ? " Перепроверка обрезанного текста не прошла." : ""}`
    : `Слов по правилам ФИПИ: ${wordCount}.`;
  const criteria = [
    { name: "К1. Решение коммуникативной задачи", score: k1Score, max: 2, comment: [String(comments.k1 || "").trim(), aspectSummary, wordComment].filter(Boolean).join(" ") },
    { name: "К2. Организация текста", score: k2Score, max: 2, comment: [String(comments.k2 || "").trim(), ...(k2Errors || []).map((e) => String(e?.issue || "").trim()).filter(Boolean)].filter(Boolean).join(" ") },
    { name: "К3. Языковое оформление", score: k3Score, max: 2, comment: [String(comments.k3 || "").trim(), ...(k3Errors?.length ? ["Ошибки отмечены в расшифровке."] : [])].filter(Boolean).join(" ") },
  ];
  const total = k1Score === 0 ? 0 : k1Score + k2Score + k3Score;
  return { transcript, wordCount, errors: k3Errors || [], criteria, total, maxTotal: 6 };
}
