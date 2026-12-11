// Проверка рукописного решения задания 13 через vision-ИИ.
import { aiJSON } from "./ai";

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

/** Привести ответ модели к строгой схеме; мусор не роняет тренажёр. */
export function normalizeVerdict(raw) {
  const verdict = String(raw?.verdict || "").toLowerCase().trim();
  const confidence = String(raw?.confidence || "").toLowerCase().trim();
  const severity = SEVERITY[String(raw?.severity || "").toLowerCase().trim()] || "medium";
  const box = Array.isArray(raw?.bbox) && raw.bbox.length === 4
    ? raw.bbox.map((n) => Number(n) / 1000)
    : null;
  const bbox = box && box.every(Number.isFinite)
    && box[0] >= 0 && box[1] >= 0 && box[2] <= 1 && box[3] <= 1
    && box[2] > box[0] && box[3] > box[1]
    ? { x: box[0], y: box[1], width: box[2] - box[0], height: box[3] - box[1] }
    : null;
  return {
    verdict: VERDICTS[verdict] || "unclear",
    confidence: CONFIDENCE[confidence] || "low",
    severity: verdict === "critical" ? severity : null,
    step: String(raw?.step || "").trim().slice(0, 300),
    hint: String(raw?.hint || "").trim().slice(0, 600),
    bbox,
  };
}

/** Показываем только уверенную критику с цитатой строки. */
export function shouldShowHint(result) {
  return result?.verdict === "critical" && result?.confidence === "high" && Boolean(result?.step);
}

const SYSTEM = [
  "Проверяй рукописное решение задания 13 ЕГЭ. Уравнение, отрезок и эталонный ответ указаны в запросе.",
  "Уравнение из запроса — эталон для условия задачи. Внимательно считывай каждый знак и символ в решении; не подменяй их догадками.",
  "Проверяй каждый написанный шаг, преобразование, ограничение, обозначение и рисунок, даже если решение не закончено. Сначала установи, верно ли это математически, затем оцени последствия ошибки.",
  "Считывай знаки неравенств буквально. Отдельно проверяй строгие и нестрогие границы (> против ≥, < против ≤), равенства, минусы и включение граничных точек; не заменяй один знак другим при пересказе. Проверяй ОДЗ логарифмов, знаменателей, корней и других функций с учётом строгих границ.",
  "Интерпретируй скобки, системы, совокупности, графические отметки и прочие обозначения по контексту и математическим соглашениям. Одна лишь форма рукописной скобки не определяет AND/OR.",
  "Для ОДЗ проверь логическую связь ограничений по смыслу задачи: необходимые ограничения должны выполняться одновременно. Совокупность означает альтернативы (OR), система — одновременное выполнение (AND); не называй запись совокупностью, если её логический смысл не подтверждён.",
  "Сверяй графики и рисунки с формулами, ограничениями и отрезком: проверяй все отмеченные области, дуги, точки и исключения. Ошибка на рисунке — такая же ошибка решения.",
  "critical ставь, если найденная ошибка нарушает решение или ответ; severity оценивай по масштабу последствий. Если все записанные шаги верны, но решения пока недостаточно — incomplete.",
  "Никогда не решай задачу за ученика и не пиши исправленное решение.",
  "Выбери verdict: correct — решение доведено до верного ответа (с учётом отрезка); incomplete — ученик ещё не дошёл до ответа, но критических ошибок в написанном нет; critical — есть ошибка, из-за которой ответ неверный; unclear — изображения нет, оно пустое или нечитаемо.",
  "Для critical в step процитируй только короткий ошибочный фрагмент, до 8 слов.",
  "Для critical верни bbox фрагмента из step: [x1,y1,x2,y2] от 0 до 1000 по полному изображению. Если место неясно — null. Иначе bbox=null.",
  "Для critical укажи severity по последствиям ошибки: high — ломает решение или итог; medium — неверный текущий шаг, но исправим локально; low — малый дефект записи без существенного влияния. Это степень ошибки, не уверенность.",
  "hint — одно короткое предложение, без решения.",
  "confidence: high — уверен в выводе; medium или low — сомневаешься.",
  "Для verdict не critical поля step и hint верни пустыми строками.",
  "Ответь только JSON: {\"verdict\":\"correct|critical|incomplete|unclear\",\"confidence\":\"high|medium|low\",\"severity\":\"high|medium|low\"|null,\"step\":\"...\",\"hint\":\"...\",\"bbox\":[x1,y1,x2,y2]|null}.",
].join(" ");

export async function checkEquationSolution({ item, imageDataUrl, eagerness = 1, manual = false, signal }) {
  const prompt = [
    manual
      ? "Режим: ручная проверка по запросу ученика. Внимательно проверь все уже написанные шаги и сообщи об обнаруженной явной математической ошибке, даже если решение не закончено."
      : "Режим: автоматическая проверка во время решения. Не требуй итогового ответа; сообщи только об уверенной явной ошибке в уже написанном шаге, включая неверное ОДР. Сомнительные фрагменты игнорируй.",
    `Уравнение: ${item.equation}`,
    item.interval ? `Отрезок: ${item.interval}` : "",
    `Эталонный ответ: ${item.reference}`,
    "",
    "Проверь решение на изображении.",
  ].filter((line) => line !== "").join("\n");

  const raw = await aiJSON({
    name: "math-check",
    system: `${SYSTEM} ${EAGERNESS_PROMPT[eagerness] || EAGERNESS_PROMPT[1]}`,
    prompt,
    imageDataUrl,
    signal,
    maxTokens: 500,
    inlineImages: true,
  });
  return normalizeVerdict(raw);
}
