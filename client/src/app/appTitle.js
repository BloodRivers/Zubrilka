import { USE_SUBJECTS } from "../data/ege/catalog.js";
import { TRAINER_LIST } from "../data/ege/trainers.js";

export function titleFor(path) {
  if (path === "/") return "Главная";
  if (path === "/changelog") return "Что нового";
  if (path === "/account") return "Аккаунт";
  if (path === "/leaderboard") return "Лидерборд";
  if (path === "/library") return "Библиотека";
  if (path === "/settings") return "Настройки";
  if (/\/subject\/.+\/quiz/.test(path)) return "Тест";
  if (/\/subject\/.+\/new/.test(path)) return "Новый конспект";
  if (/\/subject\//.test(path)) return "Предмет";
  if (/\/note\/.+\/quiz/.test(path)) return "Тест";
  if (/\/note\//.test(path)) return "Конспект";
  if (/\/textbook\//.test(path)) return "Учебник";
  if (/\/test\//.test(path)) return "Тест";
  if (path === "/results") return "Результат";
  if (/^\/user\//.test(path)) return "Профиль";
  if (path === "/terms") return "Условия использования";
  if (path === "/privacy") return "Конфиденциальность";
  if (path === "/cookies") return "Политика cookies";
  if (path === "/ege/math-profile/task-13") return "Уравнения";
  if (path === "/ege/math-profile/task-15") return "Неравенства";
  if (/^\/trainer\//.test(path) || /^\/ege\/[^/]+\/task-\d+\//.test(path)) {
    const trainer = TRAINER_LIST.find((x) => path.endsWith(x.id) || path.includes(`/${x.id}/`) || path.startsWith(`/trainer/${x.id}/`));
    return trainer?.title || "Тренажёр";
  }
  if (/^\/ege\/english\/oral\//.test(path)) return "Устная часть";
  if (/^\/ege\/english\/written\//.test(path)) return "Электронное письмо";
  if (/^\/ege\//.test(path)) {
    const subject = USE_SUBJECTS.find((x) => path.startsWith(`/ege/${x.id}`));
    return subject?.title || "ЕГЭ";
  }
  if (path === "/login") return "";
  return "Зубрилка";
}
