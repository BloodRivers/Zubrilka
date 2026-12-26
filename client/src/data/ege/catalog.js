import { Binary, BookOpen, BookText, Languages, Mail, Megaphone, Sigma } from "lucide-react";

export const USE_SUBJECT_ICONS = {
  russian: BookText,
  "math-profile": Sigma,
  informatics: Binary,
  english: Languages,
};

export const USE_TASK_GROUPS = [
  { task: "1", title: "Части речи", ids: ["pronouns", "adverbs", "conjunctions", "prepositions", "particles"] },
  { task: "1", title: "Графы и таблицы", ids: ["inf-task1"] },
  { task: "2", title: "Таблицы истинности", ids: ["inf-task2"] },
  { task: "3", title: "Базы данных", ids: ["inf-task3"] },
  { task: "4", title: "Кодирование и условие Фано", ids: ["inf-task4"] },
  { task: "5", title: "Анализ алгоритмов", ids: ["inf-task5"] },
  { task: "7", title: "Кодирование информации", ids: ["inf-task7"] },
  { task: "8", title: "Слова и алфавит", ids: ["inf-task8"] },
  { task: "16", title: "Рекурсивные функции", ids: ["inf-task16"] },
  { task: "3", title: "Стили речи", ids: ["speech-styles"] },
  { task: "4", title: "Ударения", ids: ["stress"] },
  { task: "5", title: "Паронимы", ids: ["paronyms"] },
  { task: "9", title: "Корни", ids: ["roots"] },
  { task: "10", title: "Приставки ПРЕ- и ПРИ-", ids: ["prepri"] },
  { task: "13", title: "Уравнения", ids: ["math-equations"] },
  { task: "15", title: "Неравенства", ids: ["math-inequalities"] },
  { task: "15", title: "Н и НН", ids: ["n-nn"] },
  { task: "22", title: "Средства выразительности", ids: ["expressive-means"] },
];

export const USE_SUBJECTS = [
  { id: "russian", title: "Русский язык", sub: "Задания по русскому языку" },
  { id: "math-profile", title: "Математика (профиль)", sub: "Задания по профильной математике" },
  { id: "informatics", title: "Информатика", sub: "Задания по информатике" },
  {
    id: "english",
    title: "Английский язык",
    sub: "Задания по английскому языку",
    tabs: [
      { v: "written", label: "Письменная часть" },
      { v: "oral", label: "Устная часть" },
    ],
  },
];

export const ORAL_TASK_ICONS = { 1: BookOpen, 2: Megaphone };
export const WRITTEN_TASK_ICONS = { 37: Mail };
