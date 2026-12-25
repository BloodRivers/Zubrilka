export const TAB_ROOTS = ["/", "/library", "/settings", "/account"];

const RETURN_KEY = "zubrilka:returnTo";
let quizActive = false;

export function setQuizActive(v) {
  quizActive = Boolean(v);
}

export function isQuizActive() {
  return quizActive;
}

export function setReturnTo(path) {
  if (path) sessionStorage.setItem(RETURN_KEY, path);
  else sessionStorage.removeItem(RETURN_KEY);
}

export function peekReturnTo() {
  return sessionStorage.getItem(RETURN_KEY);
}

export function tabOf(pathname) {
  if (pathname.startsWith("/library") || pathname.startsWith("/trainer") || pathname.startsWith("/ege") || pathname.startsWith("/user")) return "/library";
  if (pathname.startsWith("/textbook")) return "/";
  if (pathname.startsWith("/settings")) return "/settings";
  if (pathname.startsWith("/account") || pathname === "/leaderboard") return "/account";
  if (
    pathname === "/"
    || pathname === "/changelog"
    || pathname.startsWith("/subject")
    || pathname.startsWith("/note")
    || pathname.startsWith("/test")
    || pathname.startsWith("/results")
  )
    return "/";
  return null;
}

function isHub(pathname) {
  return (
    pathname === "/"
    || /^\/subject\/[^/]+$/.test(pathname)
    || /^\/ege\/[^/]+$/.test(pathname)
    || pathname === "/library"
    || pathname === "/settings"
    || pathname === "/account"
  );
}

export function rememberTab(pathname) {
  const root = tabOf(pathname);
  if (root && isHub(pathname)) sessionStorage.setItem(`zubrilka:tab:${root}`, pathname);
}

export function resumeTab(root) {
  const saved = sessionStorage.getItem(`zubrilka:tab:${root}`);
  return saved && isHub(saved) ? saved : root;
}

export function backOf(pathname, state) {
  if (state?.from) return state.from;
  if (pathname === "/changelog") return "/";
  if (pathname === "/leaderboard") return "/account";
  const ret = peekReturnTo();
  if (ret && /^\/(note|test|results)/.test(pathname)) return ret;

  // /note/:id/quiz → обратно к конспекту
  const noteQuiz = pathname.match(/^\/note\/([^/]+)\/quiz/);
  if (noteQuiz) return `/note/${noteQuiz[1]}`;

  if (/^\/trainer\//.test(pathname)) return resumeTab("/library") ?? "/library";
  const egeTask = pathname.match(/^\/ege\/([^/]+)\/task-\d+(?:\/|$)/);
  if (egeTask) return `/ege/${egeTask[1]}`;
  if (/^\/textbook\//.test(pathname)) return resumeTab("/") ?? "/";
  const writtenTask = pathname.match(/^\/ege\/english\/written\/(\d+)\/[^/]+/);
  if (writtenTask) return `/ege/english/written/${writtenTask[1]}`;
  if (/^\/ege\//.test(pathname)) return "/library";

  const sc = pathname.match(/^\/subject\/([^/]+)\//);
  if (sc) return `/subject/${sc[1]}`;
  if (/^\/subject\//.test(pathname)) return "/";
  if (/^\/(note|test|results)/.test(pathname)) return resumeTab("/");
  if (/^\/user\//.test(pathname)) return "/library";
  return null;
}

const titleListeners = new Set();
export function setScreenTitle(t) {
  for (const fn of titleListeners) fn(t);
}
export function onScreenTitle(fn) {
  titleListeners.add(fn);
  return () => titleListeners.delete(fn);
}

// Момент последнего входа на экран (ставит ScreenTransition). По нему отличаем вход от переключения вкладок.
let screenEnterAt = 0;
export function markScreenEnter() {
  screenEnterAt = performance.now();
}
export function msSinceScreenEnter() {
  return performance.now() - screenEnterAt;
}

// Экраны с внутренней навигацией могут перехватить кнопку «назад» в шапке.
let screenBack = null;
export function setScreenBack(fn) {
  screenBack = fn || null;
}
export function runScreenBack() {
  if (!screenBack) return false;
  screenBack();
  return true;
}
