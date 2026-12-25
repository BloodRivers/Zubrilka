import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { Download, Upload, Camera, Pencil, Check, RotateCw, ChevronRight, Trophy } from "lucide-react";
import { auth } from "../../api/firebase";
import { useTheme } from "../../shared/theme/ThemeContext";
import { useAlert } from "../../shared/components/Alert";
import { plural } from "../../shared/utils/common";
import { Bone, useGhostHold } from "../../shared/components/Ghost";
import Avatar from "../../shared/components/Avatar";
import { exportUserData, importUserData } from "../../api/firestore";
import { getUserProfile, updateUserProfile } from "../../api/firestore/profile";
import { syncLeaderboardEntry, countPublishedContent } from "../../api/firestore/library";
import { listResults } from "../../api/firestore/results";
import { weeklyStats } from "../quiz/progress";
import { downscaleImageFile } from "../../api/files";
import { ACCOUNT_NEEDS_RELOGIN, deleteCurrentAccount } from "./accountDeletion";
import { getCachedScreen, setCachedScreen } from "../../app/screenCache";

const row = (t) => ({
  padding: "14px 16px",
  borderRadius: 18,
  background: t.surface,
  border: `1px solid ${t.border}`,
  minHeight: 52,
  display: "flex",
  alignItems: "center",
});

const sectionTitle = (t, first = false) => ({
  color: t.sub,
  fontSize: 13,
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  margin: first ? "4px 0 8px 4px" : "22px 0 8px 4px",
});

function GhostAccountSimple() {
  return (
    <div aria-busy="true" aria-label="Загрузка">
      <Bone width={80} height={12} radius={6} style={{ margin: "4px 0 12px 4px" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "4px 2px 12px" }}>
        <Bone width={58} height={58} radius={999} />
        <div style={{ flex: 1 }}>
          <Bone width="55%" height={20} radius={8} />
          <Bone width="40%" height={12} radius={6} style={{ marginTop: 10 }} />
        </div>
      </div>
      <Bone width="100%" height={52} radius={18} />
      <Bone width={80} height={12} radius={6} style={{ margin: "28px 0 12px 4px" }} />
      <Bone width="100%" height={52} radius={18} />
      <Bone width={100} height={12} radius={6} style={{ margin: "28px 0 12px 4px" }} />
      <Bone width="100%" height={52} radius={18} />
      <Bone width="100%" height={52} radius={18} style={{ marginTop: 8 }} />
    </div>
  );
}

function StatsCard({ t, label, value, hint }) {
  return (
    <div
      style={{
        flex: 1,
        padding: "16px 18px",
        borderRadius: 18,
        background: t.surface,
        border: `1px solid ${t.border}`,
      }}
    >
      <div style={{ color: t.text, fontSize: 26, fontWeight: 700, letterSpacing: "-0.02em" }}>{value}</div>
      <div style={{ color: t.sub, fontSize: 13, marginTop: 2 }}>{hint}</div>
      <div style={{ color: t.text, fontSize: 14, fontWeight: 600, marginTop: 4 }}>{label}</div>
    </div>
  );
}

function Spinner({ color }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-6.2-8.55">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
      </path>
    </svg>
  );
}

const NAME_MAX = 30;
const NAME_DEBOUNCE_MS = 1200;
const NAME_STATUS_HIDE_MS = 2500;

export default function Account() {
  const { t } = useTheme();
  const { alert } = useAlert();
  const navigate = useNavigate();
  const cacheKey = `account:${auth.currentUser?.uid || "guest"}`;
  const cached = getCachedScreen(cacheKey);
  const [name, setName] = useState(() => cached?.profile?.name || auth.currentUser?.displayName || "");
  const [profile, setProfile] = useState(() => cached?.profile ?? null);
  const [ready, setReady] = useState(Boolean(cached));
  const [stats, setStats] = useState(() => cached?.stats ?? null);
  const [weekly, setWeekly] = useState(() => cached?.weekly ?? { tests: 0, accuracy: 0 });
  const [photoBusy, setPhotoBusy] = useState(false);
  const [importBusy, setImportBusy] = useState(false);
  const showGhost = useGhostHold(!ready);
  const fileRef = useRef(null);
  const importRef = useRef(null);
  // idle | dirty | saving | saved | error | empty
  const [nameStatus, setNameStatus] = useState("idle");
  const nameRef = useRef(name);
  const savedNameRef = useRef(cached?.profile?.name || "");
  const touchedRef = useRef(false);
  const saveSeq = useRef(0);
  const nameTimer = useRef(null);
  const statusTimer = useRef(null);
  const mounted = useRef(true);
  const commitRef = useRef(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(statusTimer.current);
      const v = nameRef.current.trim();
      // Не теряем правку, если человек ушёл с экрана до сохранения.
      if (touchedRef.current && v && v !== savedNameRef.current) commitRef.current?.();
      clearTimeout(nameTimer.current);
    };
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await getUserProfile().catch(() => null);
        if (!active) return;
        if (me) {
          savedNameRef.current = me.name || "";
          setProfile(me);
          if (!touchedRef.current) {
            const loaded = me.name || auth.currentUser?.displayName || "";
            setName(loaded);
            nameRef.current = loaded;
          }
        } else if (!getCachedScreen(cacheKey)) {
          setProfile({});
          if (!touchedRef.current) {
            const fallback = auth.currentUser?.displayName || "";
            setName(fallback);
            nameRef.current = fallback;
          }
        }
        const [st, results] = await Promise.all([
          countPublishedContent().catch(() => null),
          listResults().catch(() => []),
        ]);
        if (!active) return;
        if (st !== null) setStats(st);
        if (Array.isArray(results)) setWeekly(weeklyStats(results));
      } catch {
        if (active && !getCachedScreen(cacheKey)) setProfile({});
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    setCachedScreen(cacheKey, { profile, stats, weekly });
  }, [ready, profile, stats, weekly, cacheKey]);

  const flashNameStatus = (status) => {
    clearTimeout(statusTimer.current);
    setNameStatus(status);
    statusTimer.current = setTimeout(() => setNameStatus("idle"), NAME_STATUS_HIDE_MS);
  };

  const commitName = async () => {
    clearTimeout(nameTimer.current);
    nameTimer.current = null;
    if (!touchedRef.current) return;
    const v = nameRef.current.trim().slice(0, NAME_MAX);

    if (!v) {
      const back = savedNameRef.current || auth.currentUser?.displayName || "";
      touchedRef.current = false;
      if (!mounted.current) return;
      setName(back);
      nameRef.current = back;
      flashNameStatus("empty");
      return;
    }

    if (v === savedNameRef.current) {
      touchedRef.current = false;
      if (!mounted.current) return;
      setName(v);
      nameRef.current = v;
      setNameStatus((s) => (s === "saved" ? s : "idle"));
      return;
    }

    const seq = ++saveSeq.current;
    if (mounted.current) setNameStatus("saving");
    try {
      await updateUserProfile({ name: v });
      savedNameRef.current = v;
      syncLeaderboardEntry().catch(() => {});
      if (!mounted.current) return;
      setProfile((p) => ({ ...p, name: v }));
      if (seq !== saveSeq.current) return;
      if (nameRef.current.trim() === v) {
        touchedRef.current = false;
        setName(v);
        nameRef.current = v;
        flashNameStatus("saved");
      } else {
        setNameStatus("dirty");
      }
    } catch (err) {
      if (!mounted.current) {
        alert("Не удалось сохранить имя: " + (err?.message ?? ""));
        return;
      }
      if (seq === saveSeq.current) setNameStatus("error");
    }
  };
  commitRef.current = commitName;

  const onNameChange = (e) => {
    const v = e.target.value;
    setName(v);
    nameRef.current = v;
    touchedRef.current = true;
    clearTimeout(statusTimer.current);
    setNameStatus("dirty");
    clearTimeout(nameTimer.current);
    nameTimer.current = setTimeout(() => commitRef.current?.(), NAME_DEBOUNCE_MS);
  };

  const pickPhoto = () => fileRef.current?.click();

  const onPhotoFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (photoBusy) return;
    setPhotoBusy(true);
    try {
      const dataUrl = await downscaleImageFile(file, 128);
      await updateUserProfile({ photo_url: dataUrl });
      await syncLeaderboardEntry().catch(() => {});
      setProfile((p) => ({ ...p, photo_url: dataUrl }));
    } catch (err) {
      alert("Не удалось загрузить фото: " + (err?.message ?? ""));
    } finally {
      setPhotoBusy(false);
    }
  };

  const exportData = async () => {
    try {
      const data = await exportUserData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `zubrilka-export-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      alert("Не удалось выгрузить данные: " + (err?.message ?? ""));
    }
  };

  const pickImport = () => importRef.current?.click();

  const onImportFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || importBusy) return;
    alert("Предметы, конспекты и тесты из файла будут добавлены к текущим. Продолжить?", {
      title: "Импорт данных",
      confirmLabel: "Импортировать",
      onConfirm: async () => {
        setImportBusy(true);
        try {
          const data = JSON.parse(await file.text());
          const counts = await importUserData(data);
          alert(
            `Восстановлено: ${counts.subjects} предметов, ${counts.notes} конспектов, ${counts.tests} тестов, ${counts.results} результатов.`,
            { title: "Готово" }
          );
        } catch (err) {
          alert("Не удалось импортировать: " + (err?.message ?? ""));
        } finally {
          setImportBusy(false);
        }
      },
    });
  };

  const confirmDelete = () =>
    alert("Аккаунт, предметы, конспекты, тесты и результаты будут удалены без возможности восстановления.", {
      title: "Удалить аккаунт",
      danger: true,
      confirmLabel: "Удалить",
      onConfirm: async () => {
        try {
          await deleteCurrentAccount();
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

  const confirmExit = () =>
    alert("Ты вернёшься на экран входа.", {
      title: "Выйти из аккаунта?",
      confirmLabel: "Выйти",
      danger: true,
      onConfirm: async () => {
        try {
          await signOut(auth);
        } catch (err) {
          alert(err?.message || "Не получилось выйти. Попробуй ещё раз.");
        }
      },
    });

  if (showGhost) return <GhostAccountSimple />;

  const displayName = name || auth.currentUser?.displayName || (auth.currentUser?.email || "").split("@")[0];

  const nameIsBad = nameStatus === "error" || nameStatus === "empty";
  const nameBorder = nameIsBad ? t.danger : nameStatus === "saved" ? t.success : t.border;
  const nameStatusText =
    {
      dirty: "Изменения не сохранены",
      saving: "Сохраняю…",
      saved: "Имя сохранено",
      error: "Не удалось сохранить.",
      empty: "Имя не может быть пустым",
    }[nameStatus] || "";

  return (
    <div>
      <div style={sectionTitle(t, true)}>Профиль</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, padding: "2px 2px 12px" }}>
        <button
          type="button"
          className="press"
          onClick={photoBusy ? undefined : pickPhoto}
          aria-label="Сменить фото профиля"
          disabled={photoBusy}
          style={{
            position: "relative",
            border: "none",
            background: "none",
            cursor: photoBusy ? "default" : "pointer",
            padding: 0,
            width: 58,
            height: 58,
            flexShrink: 0,
            opacity: photoBusy ? 0.6 : 1,
          }}
        >
          <Avatar name={displayName} src={auth.currentUser?.photoURL || profile?.photo_url} size={58} />
          <span
            style={{
              position: "absolute",
              right: -2,
              bottom: -2,
              width: 24,
              height: 24,
              borderRadius: 999,
              background: t.invBg,
              color: t.inv,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 0 0 2px ${t.bg}`,
            }}
          >
            <Camera size={13} />
          </span>
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              ...row(t),
              minHeight: 40,
              padding: "0 10px",
              gap: 8,
              borderColor: nameBorder,
              transition: "border-color 200ms",
            }}
          >
            <input
              value={name}
              onChange={onNameChange}
              onBlur={commitName}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              maxLength={NAME_MAX}
              enterKeyHint="done"
              autoComplete="nickname"
              placeholder="Как тебя зовут"
              aria-label="Имя"
              style={{
                flex: 1,
                minWidth: 0,
                border: "none",
                outline: "none",
                background: "transparent",
                color: t.text,
                fontSize: 17,
                fontWeight: 700,
                fontFamily: "inherit",
              }}
            />
            <span style={{ width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              {nameStatus === "saving" ? (
                <Spinner color={t.sub} />
              ) : nameStatus === "saved" ? (
                <Check size={16} color={t.success} />
              ) : nameStatus === "error" ? (
                <button
                  type="button"
                  className="press"
                  aria-label="Повторить сохранение имени"
                  title="Не удалось сохранить. Нажми, чтобы повторить"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={commitName}
                  style={{ border: "none", background: "none", padding: 0, display: "flex", cursor: "pointer" }}
                >
                  <RotateCw size={15} color={t.danger} />
                </button>
              ) : (
                <Pencil size={14} color={t.sub} />
              )}
            </span>
          </div>
          <span
            role="status"
            aria-live="polite"
            style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}
          >
            {nameStatusText}
          </span>
          <div style={{ color: t.sub, fontSize: 13, marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {auth.currentUser?.email || ""}
          </div>
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" onChange={onPhotoFile} style={{ display: "none" }} />
      <div style={sectionTitle(t)}>Статистика</div>
      <div style={{ display: "flex", gap: 10 }}>
        <StatsCard t={t} label="конспектов" value={stats?.notes ?? 0} hint="опубликовано" />
        <StatsCard t={t} label="тестов" value={stats?.tests ?? 0} hint="опубликовано" />
      </div>
      <div
        style={{
          ...row(t),
          marginTop: 8,
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 4,
        }}
      >
        <div style={{ color: t.text, fontSize: 15, fontWeight: 600 }}>За 7 дней</div>
        <div style={{ color: t.sub, fontSize: 13 }}>
          {weekly.tests} {plural(weekly.tests, ["тест", "теста", "тестов"])} · {weekly.accuracy}% точности · серия {profile?.streak?.days || 0} дн.
        </div>
      </div>
      <button
        className="rowpress"
        onClick={() => navigate("/leaderboard")}
        style={{
          width: "100%",
          marginTop: 8,
          ...row(t),
          color: t.text,
          fontSize: 15,
          fontFamily: "inherit",
          cursor: "pointer",
          textAlign: "left",
          justifyContent: "space-between",
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Trophy size={16} color={t.sub} />
          Лидерборд
        </span>
        <ChevronRight size={16} color={t.sub} />
      </button>

      <div style={sectionTitle(t)}>Данные</div>
      <button
        className="rowpress"
        onClick={exportData}
        style={{
          width: "100%",
          ...row(t),
          color: t.text,
          fontSize: 15,
          fontFamily: "inherit",
          cursor: "pointer",
          textAlign: "left",
          justifyContent: "space-between",
        }}
      >
        Экспорт данных
        <Upload size={16} color={t.sub} />
      </button>
      <input
        ref={importRef}
        type="file"
        accept="application/json,.json"
        onChange={onImportFile}
        style={{ display: "none" }}
      />
      <button
        className="rowpress"
        onClick={pickImport}
        disabled={importBusy}
        style={{
          width: "100%",
          marginTop: 8,
          ...row(t),
          color: t.text,
          fontSize: 15,
          fontFamily: "inherit",
          cursor: importBusy ? "default" : "pointer",
          opacity: importBusy ? 0.6 : 1,
          textAlign: "left",
          justifyContent: "space-between",
        }}
      >
        Импорт данных
        <Download size={16} color={t.sub} />
      </button>

      <div style={sectionTitle(t)}>Опасная зона</div>
      <button
        className="rowpress"
        onClick={confirmExit}
        style={{
          width: "100%",
          ...row(t),
          color: t.text,
          fontSize: 15,
          fontFamily: "inherit",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        Выйти из аккаунта
      </button>
      <button
        className="rowpress"
        onClick={confirmDelete}
        style={{
          width: "100%",
          marginTop: 8,
          ...row(t),
          color: t.danger,
          fontSize: 15,
          fontFamily: "inherit",
          cursor: "pointer",
          textAlign: "left",
        }}
      >
        Удалить аккаунт
      </button>
    </div>
  );
}
