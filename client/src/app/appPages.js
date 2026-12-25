import { lazy } from "react";

// Вкладки нижней навигации грузим сразу: ленивый экран приостанавливает первый рендер и мигает.
import Subjects from "../features/library/Subjects";
import Library from "../features/library/Library";
import Settings from "../features/account/Settings";
import Account from "../features/account/Account";

export { Subjects, Library, Settings, Account };

const pageLoaders = {
  Login: () => import("../features/account/Login"),
  EgeTrainerRouter: () => import("../features/ege/EgeTrainerRouter"),
  EgeHub: () => import("../features/ege/EgeHub"),
  EgeEnglishOralBank: () => import("../features/ege/english/EgeEnglishOralBank"),
  EgeEnglishOralTask: () => import("../features/ege/english/EgeEnglishOralTask"),
  EgeEnglishTask37: () => import("../features/ege/english/EgeEnglishTask37"),
  SubjectHub: () => import("../features/library/SubjectHub"),
  NewNote: () => import("../features/library/NewNote"),
  NoteDetail: () => import("../features/library/NoteDetail"),
  Quiz: () => import("../features/quiz/Quiz"),
  Results: () => import("../features/quiz/Results"),
  Leaderboard: () => import("../features/account/Leaderboard"),
  TextbookReader: () => import("../features/library/TextbookReader"),
  UserProfile: () => import("../features/account/UserProfile"),
  Legal: () => import("./Legal"),
  Changelog: () => import("./Changelog"),
  NotFound: () => import("./NotFound"),
};

export const Login = lazy(pageLoaders.Login);
export const EgeTrainerRouter = lazy(pageLoaders.EgeTrainerRouter);
export const EgeHub = lazy(pageLoaders.EgeHub);
export const EgeEnglishOralBank = lazy(pageLoaders.EgeEnglishOralBank);
export const EgeEnglishOralTask = lazy(pageLoaders.EgeEnglishOralTask);
export const EgeEnglishTask37 = lazy(pageLoaders.EgeEnglishTask37);
export const SubjectHub = lazy(pageLoaders.SubjectHub);
export const NewNote = lazy(pageLoaders.NewNote);
export const NoteDetail = lazy(pageLoaders.NoteDetail);
export const Quiz = lazy(pageLoaders.Quiz);
export const Results = lazy(pageLoaders.Results);
export const Leaderboard = lazy(pageLoaders.Leaderboard);
export const TextbookReader = lazy(pageLoaders.TextbookReader);
export const UserProfile = lazy(pageLoaders.UserProfile);
export const Legal = lazy(pageLoaders.Legal);
export const Changelog = lazy(pageLoaders.Changelog);
export const NotFound = lazy(pageLoaders.NotFound);

/**
 * После первой отрисовки догружаем чанки в простое: тогда офлайн-режим PWA
 * продолжает работать и для маршрутов, которые ещё не открывали.
 */
export function prefetchAppPages() {
  if (typeof window === "undefined") return () => {};
  if (navigator.connection?.saveData) return () => {};
  const run = () => {
    for (const load of Object.values(pageLoaders)) load().catch(() => {});
  };
  let idleId;
  let timer;
  if (window.requestIdleCallback) {
    idleId = window.requestIdleCallback(run, { timeout: 2500 });
  } else {
    timer = window.setTimeout(run, 1500);
  }
  return () => {
    if (idleId != null) window.cancelIdleCallback?.(idleId);
    if (timer != null) window.clearTimeout(timer);
  };
}
