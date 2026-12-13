// Проверка рукописного решения задания 13 через vision-ИИ.
import { aiJSON } from "./ai";
import { buildSystem, hasBareLatex, normalizeVerdict } from "./mathCheckCore";

export { normalizeVerdict, shouldShowHint } from "./mathCheckCore";

const hintedText = (raw) => [
  raw?.hint,
  raw?.explain,
  ...(Array.isArray(raw?.errors) ? raw.errors.flatMap((e) => [e?.hint, e?.explain]) : []),
].filter(Boolean).join("\n");

const isTruncated = (e) => /обрезан|лимит длины/i.test(e?.message || "");

export async function checkEquationSolution({ item, imageDataUrl, eagerness = 1, manual = false, signal }) {
  const prompt = [
    manual
      ? "Ручная проверка: сообщи обо всех явных ошибках в написанных шагах, даже если решение не закончено."
      : "Автопроверка: сообщи только об уверенных явных ошибках в написанных шагах; сомнительное игнорируй.",
    `Уравнение: ${item.equation}`,
    item.interval ? `Отрезок: ${item.interval}` : "",
    `Эталон: ${item.reference}`,
    "Проверь решение на изображении.",
  ].filter(Boolean).join("\n");

  const ask = (extra = "", maxTokens = 12000) => aiJSON({
    name: "math-check",
    system: buildSystem(eagerness),
    prompt: extra ? `${prompt}\n\n${extra}` : prompt,
    imageDataUrl,
    signal,
    maxTokens,
    inlineImages: true,
  });

  let raw;
  try {
    raw = await ask();
  } catch (e) {
    if (!isTruncated(e)) throw e;
    // Ответ обрезан по лимиту длины — повторяем с коротким запросом и минимумом полей.
    console.warn("[math-check] ответ обрезан, повторяю короче");
    raw = await ask("Ответь максимально коротко: только errors, step до 6 слов, hint до 10 слов, explain оставь пустым.", 12000);
  }
  // Модель иногда пишет формулы без $...$ — один повтор с напоминанием.
  if (hasBareLatex(hintedText(raw))) {
    raw = await ask("Каждую формулу пиши внутри $...$.");
  }
  return normalizeVerdict(raw);
}
