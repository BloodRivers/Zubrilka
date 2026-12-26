// Реестр тренажёров ЕГЭ: id совпадает с сегментом маршрута /trainer/:id.
export const TRAINER_LIST = [
  { task: 4, id: "stress", title: "Тренажёр ударений", sub: "Орфоэпический словник ЕГЭ — выбери ударную гласную", useSubject: "russian" },
  { task: 5, id: "paronyms", title: "Паронимы", sub: "Словник ЕГЭ — выбери слово по смыслу контекста", useSubject: "russian" },
  { task: 1, id: "pronouns", title: "Разряды местоимений", sub: "Личные, возвратное, притяжательные и другие разряды — выбери уровень", useSubject: "russian" },
  { task: 1, id: "adverbs", title: "Разряды наречий", sub: "Указательные, вопросительные, относительные и другие разряды — выбери уровень", useSubject: "russian" },
  { task: 1, id: "conjunctions", title: "Разряды союзов", sub: "Сочинительные, подчинительные и другие союзы — выбери уровень", useSubject: "russian" },
  { task: 1, id: "prepositions", title: "Разряды предлогов", sub: "По структуре, производности и значению — выбери уровень", useSubject: "russian" },
  { task: 1, id: "particles", title: "Разряды частиц", sub: "Смысловые и формообразующие частицы — выбери уровень", useSubject: "russian" },
  { task: 9, id: "roots", title: "Корни", sub: "Чередующиеся корни гер/гор, бер/бир и другие — введи пропущенную букву", useSubject: "russian" },
  { task: 3, id: "speech-styles", title: "Стили речи", sub: "Определи стиль по цели, ситуации и языковым признакам", useSubject: "russian" },
  { task: 10, id: "prepri", title: "Правописание ПРЕ- и ПРИ-", sub: "Словник задания 10 — введи пропущенную приставку", useSubject: "russian" },
  { task: 15, id: "n-nn", title: "Н и НН", sub: "Н или НН в прилагательных и причастиях, теория и разбор слов", useSubject: "russian" },
  { task: 22, id: "expressive-means", title: "Средства выразительности", sub: "Задание 22: тропы и фигуры речи", useSubject: "russian" },
  { task: 1, id: "inf-task1", title: "Графы и таблицы", sub: "Задание 1 ЕГЭ — сопоставь граф и таблицу смежности", useSubject: "informatics" },
  { task: 2, id: "inf-task2", title: "Таблицы истинности", sub: "Задание 2 ЕГЭ — восстанови столбцы по фрагменту таблицы", useSubject: "informatics" },
  { task: 3, id: "inf-task3", title: "Базы данных", sub: "Задание 3 ЕГЭ — поиск и расчёты по трём таблицам", useSubject: "informatics" },
  { task: 4, id: "inf-task4", title: "Кодирование", sub: "Задание 4 ЕГЭ — кодовые слова и условие Фано", useSubject: "informatics" },
  { task: 5, id: "inf-task5", title: "Анализ алгоритмов", sub: "Задание 5 ЕГЭ — восстанови исходное число по алгоритму", useSubject: "informatics" },
  { task: 7, id: "inf-task7", title: "Кодирование информации", sub: "Задание 7 ЕГЭ — изображения, звук, параметры и передача данных", useSubject: "informatics" },
  { task: 8, id: "inf-task8", title: "Слова и алфавит", sub: "Задание 8 ЕГЭ — подсчёт слов с ограничениями и их алфавитные номера", useSubject: "informatics" },
  { task: 16, id: "inf-task16", title: "Рекурсивные функции", sub: "Задание 16 ЕГЭ — рекурсия, взаимные функции и большие значения n", useSubject: "informatics" },
  { task: 13, id: "math-equations", title: "Уравнения", sub: "Задание 13 ЕГЭ — реши на доске или пришли фото, ИИ проверит", useSubject: "math-profile" },
  { task: 15, id: "math-inequalities", title: "Неравенства", sub: "Задание 15 ЕГЭ — реши на доске или пришли фото, ИИ проверит", useSubject: "math-profile" },
];

export function trainerPath(id, level) {
  const trainer = TRAINER_LIST.find((item) => item.id === id);
  if (!trainer) return "/";
  const path = `/ege/${trainer.useSubject}/task-${trainer.task}`;
  const onlyInTask = TRAINER_LIST.filter((x) => x.useSubject === trainer.useSubject && String(x.task) === String(trainer.task)).length === 1;
  const full = trainer.useSubject === "math-profile" || onlyInTask ? path : `${path}/${trainer.id}`;
  return level ? `${full}/${level}` : full;
}
