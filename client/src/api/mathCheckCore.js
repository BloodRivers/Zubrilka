// Чистая логика проверки задания 13: промпт и разбор ответа модели.
// Без браузерных зависимостей — покрыта node-тестами.

const VERDICTS = {
  correct: "correct", верно: "correct", верное: "correct", ok: "correct",
  critical: "critical", ошибка: "critical", неверно: "critical", wrong: "critical",
  incomplete: "incomplete", незакончено: "incomplete", незавершено: "incomplete", partial: "incomplete",
  unclear: "unclear", непонятно: "unclear", unreadable: "unclear",
};

const CONFIDENCE = {
  high: "high", высокая: "high", высокий: "high",
  medium: "medium", средняя: "medium", средний: "medium",
  low: "low", низкая: "low", низкий: "low",
};
const SEVERITY = { high: "high", critical: "high", medium: "medium", moderate: "medium", low: "low", minor: "low" };

const EAGERNESS_PROMPT = {
  0: "Проверяй все шаги строго; при сомнении снижай confidence, не выдумывай ошибку.",
  1: "Проверяй все шаги и обозначения строго; оцени последствия каждой найденной ошибки.",
  2: "Проверяй придирчиво все преобразования, ОДР, обозначения и рисунки; оцени последствия каждой ошибки.",
};

const SYSTEM = [
  "Проверяй рукописное решение задания 13 ЕГЭ по уравнению и эталону из запроса; не решай за ученика.",
  "Считывай каждый символ буквально: цифры, буквы, знаки, минусы, степени, индексы, скобки; не подменяй знак при пересказе.",
  "Проверяй ОДЗ логарифмов, знаменателей и корней, строгие и нестрогие границы (> против ≥, < против ≤) и включение точек.",
  "Различай { (система) и [ (совокупность). Проверяй их смысл.",
  "Проверь все шаги, ограничения и рисунки; ошибка на рисунке — тоже ошибка. Не останавливайся на первой ошибке.",
  "verdict: correct — верный ответ; incomplete — шаги верны, но решения мало; critical — ошибка ломает ответ; unclear — нечитаемо.",
  "Для critical перечисли все ошибки в errors; иначе errors: [].",
  "В каждой ошибке: step — короткая цитата до 8 слов; severity high/medium/low по последствиям; bbox [x1,y1,x2,y2] 0..1000 вокруг всего ошибочного фрагмента (например, −√3/2 целиком), не одного символа, иначе null; hint — наводящий вопрос до 12 слов, не называй правильный ответ; explain — одно предложение без готового решения.",
  "Каждую формулу пиши внутри $...$. confidence: high|medium|low.",
  'Ответь только JSON: {"verdict":"correct|critical|incomplete|unclear","confidence":"high|medium|low","errors":[{"severity":"high|medium|low","step":"...","hint":"...","explain":"...","bbox":[x1,y1,x2,y2]|null}]}.',
].join(" ");

export function buildSystem(eagerness = 1) {
  return `${SYSTEM} ${EAGERNESS_PROMPT[eagerness] || EAGERNESS_PROMPT[1]}`;
}

const str = (v, max) => String(v || "").trim().slice(0, max);

function normalizeBox(raw) {
  if (!Array.isArray(raw) || raw.length !== 4) return null;
  const nums = raw.map(Number);
  if (!nums.every(Number.isFinite)) return null;
  // Модель иногда отдаёт доли 0..1 вместо обещанных 0..1000.
  const box = nums.every((n) => n >= 0 && n <= 1) ? nums : nums.map((n) => n / 1000);
  return box[0] >= 0 && box[1] >= 0 && box[2] <= 1 && box[3] <= 1
    && box[2] > box[0] && box[3] > box[1]
    ? { x: box[0], y: box[1], width: box[2] - box[0], height: box[3] - box[1] }
    : null;
}

function normalizeError(raw, fallbackSeverity) {
  const step = str(raw?.step, 300);
  const hint = str(raw?.hint, 600);
  if (!step && !hint) return null;
  return {
    severity: SEVERITY[String(raw?.severity || "").toLowerCase().trim()] || fallbackSeverity,
    step,
    hint,
    explain: str(raw?.explain, 900),
    bbox: normalizeBox(raw?.bbox),
  };
}

/** Голые команды LaTeX вне $...$ — модель забыла обернуть формулу. */
export function hasBareLatex(text) {
  return /\\[a-z]+/i.test(String(text || "").replace(/\$[^$]*\$/g, ""));
}

/** Привести ответ модели к строгой схеме; мусор не роняет тренажёр. */
export function normalizeVerdict(raw) {
  const verdict = VERDICTS[String(raw?.verdict || "").toLowerCase().trim()] || "unclear";
  const confidence = CONFIDENCE[String(raw?.confidence || "").toLowerCase().trim()] || "low";
  const fallbackSeverity = SEVERITY[String(raw?.severity || "").toLowerCase().trim()] || "medium";
  // Старый одиночный формат тоже принимаем: step/hint/bbox на верхнем уровне.
  const list = Array.isArray(raw?.errors)
    ? raw.errors
    : raw?.step || raw?.hint || raw?.bbox ? [raw] : [];
  const errors = list.map((e) => normalizeError(e, fallbackSeverity)).filter(Boolean);
  const primary = errors.find((e) => e.bbox) || errors[0] || null;
  return {
    verdict,
    confidence,
    severity: verdict === "critical" ? primary?.severity || fallbackSeverity : null,
    step: primary?.step || "",
    hint: primary?.hint || "",
    bbox: primary?.bbox || null,
    errors,
  };
}

/** Показываем только уверенную критику с цитатой строки. */
export function shouldShowHint(result) {
  return result?.verdict === "critical" && result?.confidence === "high"
    && Boolean(result?.errors?.some((e) => e.step) || result?.step);
}
