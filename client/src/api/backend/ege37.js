import { aiJSON } from "../ai";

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
    `Письмо-стимул:\nFrom: ${variant.from}\nSubject: ${variant.subject}\n${variant.excerpt}\n\n` +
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
        prompt: `Задание ${task.task}: ${task.title}\n${task.formulation}\n\nПисьмо-стимул:\nFrom: ${variant.from}\nSubject: ${variant.subject}\n${variant.excerpt}\n\nПисьмо ученика адресовано ${variant.writeTo}; нужно ответить на вопросы друга и задать 3 вопроса о ${variant.askAbout}.\nПо локальному подсчёту ФИПИ-2027 полный ответ содержит ${wordCount} слов. Оцени только следующий точный фрагмент первых 140 слов. Используй скан, чтобы проверить написание и пунктуацию этого фрагмента; текст после фрагмента игнорируй.\n\nРасшифровка для оценки:\n${assessedText}`,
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
