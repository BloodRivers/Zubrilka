export const MODE_OPTS = [
  { id: "single", label: "Один верный ответ", hint: "По вопросу несколько вариантов, верен только один" },
  { id: "multi", label: "Несколько ответов", hint: "Верных вариантов несколько, выбрать надо все" },
  { id: "quizlet", label: "Квизлет", hint: "Карточки термин ↔ определение" },
  { id: "match", label: "Сопоставление", hint: "Найди пары: понятие и смысл, дату и событие" },
  { id: "written", label: "Письменный ответ", hint: "Короткий ответ: напиши термин, формулу или дату" },
];

export const CONTROL_MODES = ["single", "multi", "match", "written"];

export const SCOPES = [
  { v: "topic", label: "По теме" },
  { v: "control", label: "Контрольная" },
  { v: "subject", label: "Весь предмет" },
];

export const DIFFICULTIES = [
  { v: "easy", label: "Лёгкие" },
  { v: "medium", label: "Средние" },
  { v: "hard", label: "Сложные" },
];

export const VARIANT_OPTIONS = [1, 2, 3, 4].map((count) => ({ v: count, label: String(count) }));
export const MATCH_ROUND = 4;

export function shuffleList(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sameSet(a, b) {
  const aa = [...(a || [])].map(Number).sort((x, y) => x - y);
  const bb = [...(b || [])].map(Number).sort((x, y) => x - y);
  return aa.length === bb.length && aa.every((v, i) => v === bb[i]);
}
