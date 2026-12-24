// Нормализация и лимиты тестовых заданий.
// Модуль намеренно не зависит от React, Firebase и остального приложения,
// чтобы его можно было проверять обычным node-тестом.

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
export const DEFAULT_COUNTS = TEST_SIZES.standard;

// При загрузке уже сохранённого теста лимиты генератора не должны обрезать данные.
const UNLIMITED_COUNTS = {
  single: Infinity,
  multi: Infinity,
  quizlet: Infinity,
  match: Infinity,
  written: Infinity,
};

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

export function buildTestSystem(modes, counts = DEFAULT_COUNTS, control = false, difficulty = "medium") {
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
  if (!s) return -1; // Number("") === 0: без этого пустой ответ стал бы первым вариантом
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
    // Точные дубли ломают перемешивание (indexOf) и выбор ответа.
    const unique = new Set(options.map((o) => o.toLowerCase()));
    if (unique.size < 3 || new Set(options).size < options.length) continue;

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

/** Минимальное число вопросов, которое считаем пригодным результатом генерации. */
export function minimumQuestionCount(modes = [], counts = DEFAULT_COUNTS) {
  const expected = (modes.includes("single") ? counts.single : 0)
    + (modes.includes("multi") ? counts.multi : 0);
  return Math.max(3, Math.ceil(expected * 0.6));
}

/** Загрузка сохранённого теста: валидируем и перемешиваем, но не обрезаем по лимитам генерации. */
export function normalizeStoredTest(test) {
  const modes = Array.isArray(test?.modes) && test.modes.length ? test.modes : ["single"];
  return normalizeTestPayload(
    {
      questions: test?.questions || [],
      quizlet: test?.quizlet || [],
      match: test?.match || [],
      written: test?.written || null,
    },
    modes,
    UNLIMITED_COUNTS,
  );
}
