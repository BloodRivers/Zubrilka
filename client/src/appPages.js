import { lazy } from "react";

// Вкладки нижней навигации грузим сразу: ленивый экран приостанавливает первый рендер и мигает.
import Subjects from "./screens/Subjects";
import Library from "./screens/Library";
import Settings from "./screens/Settings";
import Account from "./screens/Account";

export { Subjects, Library, Settings, Account };

const pageLoaders = {
  Login: () => import("./screens/Login"),
  Trainer: () => import("./screens/Trainer"),
  UseHub: () => import("./screens/UseHub"),
  OralBank: () => import("./screens/OralBank"),
  OralTask: () => import("./screens/OralTask"),
  WrittenTrainer: () => import("./screens/WrittenTrainer"),
  SubjectHub: () => import("./screens/SubjectHub"),
  NewNote: () => import("./screens/NewNote"),
  NoteDetail: () => import("./screens/NoteDetail"),
  Quiz: () => import("./screens/Quiz"),
  Results: () => import("./screens/Results"),
  Leaderboard: () => import("./screens/Leaderboard"),
  TextbookReader: () => import("./screens/TextbookReader"),
  UserProfile: () => import("./screens/UserProfile"),
  Legal: () => import("./screens/Legal"),
  Changelog: () => import("./screens/Changelog"),
  NotFound: () => import("./screens/NotFound"),
};

export const Login = lazy(pageLoaders.Login);
export const Trainer = lazy(pageLoaders.Trainer);
export const UseHub = lazy(pageLoaders.UseHub);
export const OralBank = lazy(pageLoaders.OralBank);
export const OralTask = lazy(pageLoaders.OralTask);
export const WrittenTrainer = lazy(pageLoaders.WrittenTrainer);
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
