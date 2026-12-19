import { aiJSONStream } from "../ai";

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


