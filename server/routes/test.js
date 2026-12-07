import { callPolza, parseModelJson } from "../lib/polza.js";
import { logUsage, fbdb } from "../middleware/auth.js";

async function loadNotes(uid, ids) {
  if (!ids || !ids.length) return null;
  const snap = await fbdb.collection("notes").where("__name__", "in", ids.slice(0, 10)).get();
  return snap.docs
    .filter((d) => {
      const o = d.data().owner_id;
      const shared = Array.isArray(d.data().shared_with) ? d.data().shared_with : [];
      return o === uid || shared.includes(uid) || d.data().public === true;
    })
    .map((d) => ({ id: d.id, ...d.data() }));
}

const SYSTEM = `Ты генерируешь материалы для повторения по конспекту. `
  + `Верни ТОЛЬКО валидный JSON. Стиль: много коротких единиц. `
  + `Вопрос ≤120 символов, вариант ≤200. `
  + `Формат: {"questions":[{"kind":"single|multi","q":"...","options":["а","б","в","г","д"],"correct":0,"topic":"...","explain":"..."}],`
  + `"quizlet":[{"term":"...","definition":"...","topic":"..."}],"written":{"prompt":"..."}}. `
  + `У single и multi 3–6 вариантов. single: correct — число 0..5; multi: correct — массив из 2–3 индексов 0..5. `
  + `written: спрашивай так, чтобы ответ был максимум 4 слова (конкретные факты, термины, формулы, даты), без «объясни почему»/«перечисли». `
  + `Не копируй фразы конспекта, не делай «Вспомни пункт».`;

export function testRoute() {
  return async (req, res) => {
    const { note_ids, type, modes, size, control } = req.body || {};
    const difficulty = ["easy", "medium", "hard"].includes(req.body?.difficulty)
      ? req.body.difficulty
      : "medium";
    const isControl = control === true || size === "control";
    let selected = Array.isArray(modes) && modes.length
      ? [...new Set(modes)]
      : type === "quizlet"
        ? ["quizlet"]
        : ["single"];
    if (isControl) selected = selected.filter((m) => m !== "quizlet");
    if (!selected.length) return res.status(400).json({ error: "Укажите режимы" });

    let text;
    if (note_ids && note_ids.length) {
      const notes = await loadNotes(req.user.uid, note_ids);
      text = notes.map((n) => n.text || JSON.stringify(n.topics || [])).join("\n\n");
    } else if (req.body.text) {
      text = req.body.text;
    }
    if (!text) return res.status(400).json({ error: "Укажите note_ids или text" });

    const controlSpec = [];
    if (selected.includes("single")) controlSpec.push("12 вопросов с одним верным ответом");
    if (selected.includes("multi")) controlSpec.push("8 вопросов с несколькими верными ответами");
    if (selected.includes("match")) controlSpec.push("10 пар для сопоставления");
    if (selected.includes("written")) controlSpec.push("6 письменных заданий массивом written: часть с коротким ответом, часть — развёрнутая на 1–2 предложения");

    const { content, usage } = await callPolza({
      system: SYSTEM
        + (isControl
          ? ` Режим КОНТРОЛЬНАЯ: ${controlSpec.join(", ")}. Охвати все темы; ограничение «максимум 4 слова» не действует. Карточки quizlet не нужны.`
          : "")
        + ({
          easy: " Целевая сложность ЛЁГКАЯ: в основном узнавание, базовые факты и прямое понимание; немного простого применения. Не делай вопросы тривиальными. Сохраняй лёгкий уровень с небольшими колебаниями, без резких скачков к сложным многошаговым задачам.",
          medium: " Целевая сложность СРЕДНЯЯ: в основном понимание, сопоставление и простое применение; добавь немного более простых и более требовательных вопросов. Держи узкий диапазон вокруг среднего уровня, без тривиальных или чрезмерно сложных выбросов.",
          hard: " Целевая сложность СЛОЖНАЯ: в основном применение, выводы, связи между фактами и многошаговое рассуждение по конспекту; допускай немного вопросов среднего уровня. Не добавляй вопросы только на узнавание и не выходи за материал. Держи узкий диапазон около сложного уровня.",
        }[difficulty]),
      messages: [{ role: "user", content: `Режимы: ${selected.join(", ")}.\n\nКонспект:\n${text.slice(0, 12000)}` }],
      maxTokens: isControl ? 8000 : 2000,
    });

    await logUsage({ uid: req.user.uid, endpoint: "generate-test", usage });
    const parsed = parseModelJson(content);
    if (isControl) parsed.quizlet = [];
    res.json({ ...parsed, modes: selected, type: "mixed", size: isControl ? "control" : size || null, control: isControl, difficulty, usage });
  };
}
