import { Suspense, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { BrowserRouter, Routes, Route, useLocation, useNavigate, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../api/firebase";
import { claimFeedbackPrompt, updateUserProfile, syncLeaderboardEntry } from "../api/firestore";
import { ThemeProvider, useTheme } from "../shared/theme/ThemeContext";
import { AlertProvider, useAlert } from "../shared/components/Alert";
import ErrorBoundary from "../shared/components/ErrorBoundary";
import TopBar from "../shared/components/TopBar";
import ScreenTransition from "../shared/components/ScreenTransition";
import BottomNav from "../shared/components/BottomNav";
import BackToTop from "../shared/components/BackToTop";
import ConsentModal from "../shared/components/ConsentModal";
import GuestBlock from "../shared/components/GuestBlock";
import { BootScreen, SplashScreen } from "../shared/components/AppBootScreens";
import { titleFor } from "./appTitle";
import { rememberTab, backOf, onScreenTitle, isQuizActive, setQuizActive, runScreenBack } from "./nav";
import { getApiKey, setApiKey } from "../api/ai/settings";
import { syncAiUsage } from "../api/ai/usage";
import { ACCOUNT_NEEDS_RELOGIN, deleteCurrentAccount } from "../features/account/accountDeletion";
import { syncPushTokenIfGranted } from "../api/push";
import UpdateBanner from "../shared/components/UpdateBanner";
import { AiQueueProvider } from "./aiQueue";
import Snow from "../shared/components/Snow";
import FeedbackPrompt from "../shared/components/FeedbackPrompt";
import { showSnowOn } from "../shared/snow";
import { DAILY_QUOTE } from "../data/quotes";
import { GhostAccordion, GhostList, GhostNote, GhostQuiz, GhostSubject } from "../shared/components/Ghost";
import { USE_SUBJECTS } from "../data/ege/catalog";
import {
  Account, Changelog, Leaderboard, Legal, Library, Login, NewNote, NoteDetail, NotFound,
  EgeEnglishOralBank, EgeEnglishOralTask, Quiz, Results, Settings, SubjectHub, Subjects, TextbookReader,
  EgeTrainerRouter, EgeHub, UserProfile, EgeEnglishTask37, prefetchAppPages,
} from "./appPages";

// Пока грузится чанк ленивого экрана, показываем тот же скелетон, что и сам экран.
// Форма совпадает, поэтому смена без скачка.
function routeFallback(pathname) {
  if (pathname === "/login") return null;
  if (/\/quiz(\/|$)/.test(pathname) || /^\/(trainer\/|ege\/[^/]+\/task-\d+)/.test(pathname)) return <GhostQuiz />;
  if (/^\/note\/[^/]+$/.test(pathname)) return <GhostNote />;
  if (/^\/subject\/[^/]+$/.test(pathname)) return <GhostSubject />;
  const egeHub = pathname.match(/^\/ege\/([^/]+)$/);
  if (egeHub) {
    const subject = USE_SUBJECTS.find((s) => s.id === egeHub[1]);
    return <GhostAccordion count={subject?.tabs ? 5 : 6} tabs={Boolean(subject?.tabs)} />;
  }
  return <div style={{ paddingTop: 16 }}><GhostList count={4} /></div>;
}

function Shell() {
  const { t, theme, snowEnabled } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { alert } = useAlert();
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [consentPending, setConsentPending] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const feedbackCheckRef = useRef(null);
  const [userName, setUserName] = useState("");
  const [nameReady, setNameReady] = useState(true);
  const [minBoot, setMinBoot] = useState(true);
  const [bootPhase, setBootPhase] = useState(0); // 0 in, 1 fading out, 2 gone

  useEffect(() => {
    const id = setTimeout(() => setMinBoot(false), 1100);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!ready) return undefined;
    return prefetchAppPages();
  }, [ready]);

  useEffect(() => {
    if (!user) {
      setUserName("");
      setNameReady(true);
      return;
    }
    let alive = true;
    setNameReady(false);
    setUserName(user.displayName || "");
    (async () => {
      try {
        const snap = await getDoc(doc(db, "users", user.uid));
        if (!alive) return;
        const stored = snap.exists() ? snap.data() : null;
        const patch = {};
        if (user.displayName && !stored?.name) patch.name = user.displayName;
        if (user.photoURL && !stored?.photo_url) patch.photo_url = user.photoURL;

        // Ключ Polza: облако ↔ устройство
        const remoteKey = (stored?.polza_key || "").trim();
        const localKey = getApiKey().trim();
        if (remoteKey && remoteKey !== localKey) {
          setApiKey(remoteKey);
        } else if (localKey && !remoteKey) {
          patch.polza_key = localKey;
        } else if (remoteKey && remoteKey === localKey) {
          // уже совпали — всё равно уведомим UI (Settings мог открыться раньше)
          setApiKey(remoteKey);
        }

        if (Object.keys(patch).length) await updateUserProfile(patch);
        setUserName(stored?.name || user.displayName || (user.email || "").split("@")[0]);
        await syncAiUsage().catch(() => {});
        await syncPushTokenIfGranted().catch(() => {});
        await syncLeaderboardEntry().catch(() => {});
      } catch {
      } finally {
        if (alive) setNameReady(true);
      }
    })();
    return () => {
      alive = false;
    };
  }, [user]);

  const bootDone = !minBoot && nameReady;
  useEffect(() => {
    if (bootPhase === 2 || bootPhase === 1) return;
    if (!bootDone) return;
    setBootPhase(1);
    const id = setTimeout(() => setBootPhase(2), 380);
    return () => clearTimeout(id);
  }, [bootPhase, bootDone]);

  const confirmLeaveQuiz = () =>
    new Promise((resolve) => {
      if (!isQuizActive()) {
        resolve(true);
        return;
      }
      alert("Прогресс будет потерян.", {
        title: "Выйти?",
        danger: true,
        confirmLabel: "Уйти",
        onConfirm: () => {
          setQuizActive(false);
          resolve(true);
        },
        onCancel: () => resolve(false),
      });
    });
  const leaveQuizRef = useRef(confirmLeaveQuiz);
  leaveQuizRef.current = confirmLeaveQuiz;
  const locRef = useRef(location);
  locRef.current = location;

  const stageRef = useRef(null);
  const backRef = useRef(null);
  const [screenTitle, setScreenTitle] = useState(null);
  useEffect(() => onScreenTitle(setScreenTitle), []);

  const screenDir = location.state?.dir || "fwd";

  const resetDragVisual = () => {
    if (stageRef.current) {
      stageRef.current.style.transition = "none";
      stageRef.current.style.transform = "";
      stageRef.current.style.boxShadow = "";
    }
    if (backRef.current) {
      backRef.current.style.transition = "none";
      backRef.current.style.opacity = 0;
    }
  };

  const snapTimer = useRef(null);
  const snapBack = () => {
    if (snapTimer.current) clearTimeout(snapTimer.current);
    if (stageRef.current) {
      stageRef.current.style.transition =
        "transform 280ms cubic-bezier(0.32,0.72,0,1), box-shadow 280ms ease-out";
      stageRef.current.style.transform = "translateX(0)";
      stageRef.current.style.boxShadow = "0 0 0 rgba(0,0,0,0)";
    }
    if (backRef.current) {
      backRef.current.style.transition = "opacity 280ms ease-out";
      backRef.current.style.opacity = 0;
    }
    snapTimer.current = setTimeout(resetDragVisual, 320);
  };

  useEffect(() => {
    if (location.pathname === "/login") return;
    let drag = null;
    const zone = Math.max(56, Math.min(120, window.innerWidth * 0.25));

    const inZone = (x) => x <= zone;

    const begin = (x) => {
      drag = { startX: x, width: window.innerWidth, active: false };
    };

    const apply = (x) => {
      if (!drag) return;
      const dx = x - drag.startX;
      if (!drag.active) {
        if (dx < 10) return;
        drag.active = true;
      }
      const eff = 1 - Math.pow(1 - Math.min(Math.max(dx, 0) / drag.width, 1), 2);
      if (stageRef.current) {
        stageRef.current.style.transition = "none";
        stageRef.current.style.transform = `translateX(${drag.width * eff}px)`;
        stageRef.current.style.boxShadow = `-${Math.round(32 * eff)}px 0 ${Math.round(64 * eff)}px rgba(0,0,0,${0.32 * eff})`;
      }
      if (backRef.current) backRef.current.style.opacity = 0.4 * eff;
    };

    const cancel = () => {
      if (!drag) return;
      drag = null;
      snapBack();
    };

    const finish = async (x) => {
      const cur = drag;
      drag = null;
      if (!cur || !cur.active) return;
      snapBack();
      if (Math.min((x - cur.startX) / cur.width, 1) < 0.42) return;
      if (!(await leaveQuizRef.current())) return;
      if (runScreenBack()) return;
      const loc = locRef.current;
      const dest = backOf(loc.pathname, loc.state);
      if (dest) navigate(dest, { replace: true });
      else navigate(-1);
    };

    const onPointerDown = (e) => {
      if (e.pointerType === "touch") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (!inZone(e.clientX)) return;
      begin(e.clientX);
    };
    const onPointerMove = (e) => {
      if (e.pointerType !== "touch") apply(e.clientX);
    };
    const onPointerUp = (e) => {
      if (e.pointerType !== "touch") finish(e.clientX);
    };
    const onTouchStart = (e) => {
      if (e.touches.length > 1) {
        drag = null;
        return;
      }
      const t = e.touches[0];
      if (t && inZone(t.clientX)) begin(t.clientX);
    };
    const onTouchMove = (e) => {
      if (!drag || !drag.active) return;
      const t = e.touches[0];
      if (!t) return;
      e.preventDefault();
      apply(t.clientX);
    };
    const onTouchEnd = (e) => {
      const t = e.changedTouches[0];
      if (t) finish(t.clientX);
    };

    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", cancel);

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", cancel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", cancel);
    };
  }, [location.pathname]);

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setReady(true); }), []);

  const isGuest = !!user?.isAnonymous;

  useEffect(() => {
    if (!user) {
      setConsentPending(false);
      return;
    }
    if (isGuest) {
      setConsentPending(false);
      return;
    }
    setConsentPending(localStorage.getItem(`zubrilka:consent:${user.uid}`) !== "1");
  }, [user, isGuest]);

  const legalPath = /^\/(terms|privacy|cookies)(\/|$)/.test(location.pathname);
  const inOralTask = /^\/ege\/english\/oral\/\d+\/[\w-]+$/.test(location.pathname);

  useEffect(() => {
    if (!user || isGuest || !bootDone || consentPending || legalPath) return;
    if (feedbackCheckRef.current === user.uid) return;
    feedbackCheckRef.current = user.uid;
    let alive = true;
    (async () => {
      try {
        const shouldShow = await claimFeedbackPrompt();
        if (alive && shouldShow) setFeedbackOpen(true);
      } catch {
        // Feedback prompt can wait until next app entry if profile is unavailable.
      }
    })();
    return () => { alive = false; };
  }, [user, isGuest, bootDone, consentPending, legalPath]);

  const acceptConsent = () => {
    if (!user) return;
    localStorage.setItem(`zubrilka:consent:${user.uid}`, "1");
    setConsentPending(false);
  };

  const declineConsent = () => {
    alert("Аккаунт и связанные данные будут удалены без возможности восстановления.", {
      title: "Удалить аккаунт",
      danger: true,
      confirmLabel: "Удалить",
      onConfirm: async () => {
        try {
          await deleteCurrentAccount();
          setConsentPending(false);
        } catch (e) {
          if (e?.code === ACCOUNT_NEEDS_RELOGIN) {
            alert(
              "Для удаления аккаунта нужен свежий вход. Выйди из аккаунта, войди снова и повтори удаление.",
              { title: "Нужно войти заново" }
            );
            return;
          }
          alert(
            e?.accountDataDeleted
              ? "Данные удалены, но удалить вход не удалось. Выйди и войди снова, затем повтори удаление."
              : "Не удалось удалить аккаунт: " + (e?.message ?? "")
          );
        }
      },
    });
  };

  useEffect(() => {
    rememberTab(location.pathname);
    resetDragVisual();
  }, [location.pathname]);

  if (!ready) return <SplashScreen t={t} title="Зубрилка" sub="Загружаем…" />;
  if (!user && location.pathname !== "/login") return <Navigate to="/login" replace />;
  if (user && location.pathname === "/login") return <Navigate to="/" replace />;

  const showBoot = !!user && bootPhase !== 2;
  return (
    <div
      style={{
        width: "100%",
        height: "100dvh",
        background: theme === "dark" ? "#000" : "#DADADA",
        fontFamily: '"SF Pro", "Segoe UI", ui-sans-serif, system-ui, sans-serif',
        overflow: "hidden",
        position: "relative",
        touchAction: "pan-y",
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          background: t.bg,
          position: "relative",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {location.pathname === "/login" && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              overflow: "hidden",
              pointerEvents: "none",
            }}
          >
            <div
              aria-hidden
              style={{
                position: "absolute",
                top: -140,
                right: -120,
                width: 340,
                height: 340,
                borderRadius: 999,
                background: `radial-gradient(circle, ${theme === "dark" ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.07)"} 0%, transparent 70%)`,
              }}
            />
            <div
              aria-hidden
              style={{
                position: "absolute",
                bottom: -160,
                left: -140,
                width: 380,
                height: 380,
                borderRadius: 999,
                background: `radial-gradient(circle, ${theme === "dark" ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"} 0%, transparent 70%)`,
              }}
            />
            <div
              aria-hidden
              style={{
                position: "absolute",
                top: 20,
                left: -62,
                width: 240,
                height: 240,
                borderRadius: 999,
                border: `1px solid ${t.border}`,
                opacity: 0.5,
              }}
            />
            <div
              aria-hidden
              style={{
                position: "absolute",
                top: 60,
                left: -22,
                width: 160,
                height: 160,
                borderRadius: 999,
                border: `1px solid ${t.border}`,
                opacity: 0.35,
              }}
            />
          </div>
        )}
        <div ref={backRef} style={{ position: "absolute", inset: 0, background: t.bg, opacity: 0, pointerEvents: "none", zIndex: 0 }} />
        <div
          ref={stageRef}
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            height: "100%",
            background: t.bg,
            touchAction: "pan-y",
            willChange: "transform",
          }}
        >
          {location.pathname !== "/login" && (
            <TopBar
              title={
                screenTitle
                || (/^\/subject\/[^/]+$/.test(location.pathname) && location.state?.subjectName)
                || titleFor(location.pathname)
              }
              right={location.pathname === "/" ? DAILY_QUOTE : undefined}
              onBack={
                /\/subject\/|\/note\/|\/textbook\/|\/test\/|\/results|\/user\/|\/trainer\/|\/ege\/|\/leaderboard|\/(terms|privacy|cookies|changelog)/.test(location.pathname)
                  ? async () => {
                      if (!(await confirmLeaveQuiz())) return;
                      if (runScreenBack()) return;
                      const dest = backOf(location.pathname, location.state);
                      if (dest) navigate(dest, { replace: true });
                      else navigate(-1);
                    }
                  : undefined
              }
            />
          )}
          <ScreenTransition key={location.pathname} dir={screenDir}>
            <Suspense fallback={routeFallback(location.pathname)}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Subjects />} />
              <Route path="/changelog" element={<Changelog />} />
              <Route path="/ege/math-profile/task-13" element={<EgeTrainerRouter slug="math-equations" />} />
              <Route path="/ege/math-profile/task-15" element={<EgeTrainerRouter slug="math-inequalities" />} />
              <Route path="/ege/:subject/:task/:slug/:level" element={<EgeTrainerRouter />} />
              <Route path="/ege/:subject/:task/:slug" element={<EgeTrainerRouter />} />
              <Route path="/ege/:subject/:task" element={<EgeTrainerRouter />} />
              <Route path="/trainer/:slug/:level" element={<EgeTrainerRouter />} />
              <Route path="/trainer/:slug" element={<EgeTrainerRouter />} />
              <Route path="/ege/:slug" element={<EgeHub />} />
              <Route path="/ege/english/oral/:task/:variant" element={<EgeEnglishOralTask />} />
              <Route path="/ege/english/oral/:task" element={<EgeEnglishOralBank />} />
              <Route path="/ege/english/written/:task/:variant" element={<EgeEnglishTask37 />} />
              <Route path="/ege/english/written/:task" element={<EgeEnglishTask37 />} />
              <Route path="/account" element={isGuest ? <GuestBlock /> : <Account />} />
              <Route path="/leaderboard" element={isGuest ? <GuestBlock /> : <Leaderboard />} />
              <Route path="/library" element={<Library />} />
              <Route path="/settings" element={<Settings isGuest={isGuest} />} />
              <Route path="/subject/:subjectId" element={<SubjectHub />} />
              <Route path="/subject/:subjectId/new" element={isGuest ? <GuestBlock /> : <NewNote />} />
              <Route path="/subject/:subjectId/quiz" element={isGuest ? <GuestBlock /> : <Quiz />} />
              <Route path="/note/:noteId" element={<NoteDetail />} />
              <Route path="/note/:noteId/quiz" element={isGuest ? <GuestBlock /> : <Quiz />} />
              <Route path="/textbook/:id" element={<TextbookReader />} />
              <Route path="/test/:testId/quiz/:mode" element={<Quiz />} />
              <Route path="/results" element={<Results />} />
              <Route path="/user/:userId" element={<UserProfile />} />
              <Route path="/terms" element={<Legal doc="terms" />} />
              <Route path="/privacy" element={<Legal doc="privacy" />} />
              <Route path="/cookies" element={<Legal doc="cookies" />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </ScreenTransition>
          {user && !legalPath && !inOralTask && <BottomNav confirmLeave={confirmLeaveQuiz} />}
          <BackToTop screenKey={location.pathname} />
          {user && !legalPath && <UpdateBanner />}
        </div>
        {snowEnabled && showSnowOn(location.pathname) && <Snow />}
        {consentPending && !legalPath && (
          <ConsentModal
            onAccept={acceptConsent}
            onDecline={declineConsent}
            readTerms={!!user && localStorage.getItem(`zubrilka:read:terms:${user.uid}`) === "1"}
            readPrivacy={!!user && localStorage.getItem(`zubrilka:read:privacy:${user.uid}`) === "1"}
            readCookies={!!user && localStorage.getItem(`zubrilka:read:cookies:${user.uid}`) === "1"}
          />
        )}
        {feedbackOpen && <FeedbackPrompt onClose={() => setFeedbackOpen(false)} />}
        {showBoot && createPortal(<BootScreen t={t} userName={userName} bootPhase={bootPhase} />, document.body)}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AlertProvider>
        <BrowserRouter>
          <AiQueueProvider>
            <ErrorBoundary>
              <Shell />
            </ErrorBoundary>
          </AiQueueProvider>
        </BrowserRouter>
      </AlertProvider>
    </ThemeProvider>
  );
}
