import { createContext, useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Check, List, X } from "lucide-react";
import { useTheme } from "../shared/theme/ThemeContext";
import { createAiQueue } from "./aiQueueStore";

const AiQueueContext = createContext(null);
const ACTIVE = new Set(["queued", "running", "cancelling"]);

export function Spinner({ size = 16 }) {
  const { t } = useTheme();
  return (
    <span
      style={{
        width: size, height: size, flexShrink: 0, display: "inline-block",
        borderRadius: 999, border: `2px solid ${t.border}`, borderTopColor: t.invBg,
        animation: "spin 800ms linear infinite",
      }}
    />
  );
}

/** Очередь ИИ-задач живёт выше экранов: генерация не пропадает при переходах. */
export function AiQueueProvider({ children }) {
  const [jobs, setJobs] = useState([]);
  const store = useMemo(() => createAiQueue(setJobs), []);
  const value = useMemo(() => ({
    enqueue: store.enqueue,
    activeFor: store.activeFor,
    cancel: store.cancel,
    clear: store.clear,
    jobs,
  }), [store, jobs]);

  return (
    <AiQueueContext.Provider value={value}>
      {children}
      <QueueWidget />
    </AiQueueContext.Provider>
  );
}

export function useAiQueue() {
  const ctx = useContext(AiQueueContext);
  if (!ctx) throw new Error("AiQueueProvider не подключён");
  return ctx;
}

function QueueWidget() {
  const { t, theme } = useTheme();
  const navigate = useNavigate();
  const { jobs, clear, cancel } = useAiQueue();
  const [open, setOpen] = useState(false);

  const active = jobs.filter((j) => ACTIVE.has(j.status));
  if (!jobs.length) return null;

  const statusText = (j) => {
    if (j.status === "queued") return "В очереди";
    if (j.status === "running") return j.message || "Генерирую…";
    if (j.status === "cancelling") return "Отменяю генерацию…";
    if (j.status === "cancelled") return "Генерация отменена";
    if (j.status === "error") return j.error;
    return "Готово — нажми, чтобы открыть";
  };

  return (
    <div style={{ position: "fixed", bottom: "calc(80px + env(safe-area-inset-bottom))", right: 16, zIndex: 250 }}>
      <>
        <div onClick={() => open && setOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 249, pointerEvents: open ? "auto" : "none" }} />
        <div
          style={{
            position: "absolute", bottom: 52, right: 0, width: 280, maxHeight: 320, overflowY: "auto", zIndex: 250,
            background: t.surface, border: `1px solid ${t.border}`, borderRadius: 16, padding: 6,
            boxShadow: theme === "dark" ? "0 16px 40px rgba(0,0,0,0.6)" : "0 16px 40px rgba(0,0,0,0.15)",
            opacity: open ? 1 : 0,
            transform: open ? "translateY(0) scale(1)" : "translateY(8px) scale(0.96)",
            transformOrigin: "bottom right",
            pointerEvents: open ? "auto" : "none",
            transition: "opacity 180ms ease, transform 180ms ease",
          }}
        >
            <div style={{ display: "flex", alignItems: "center", padding: "6px 10px 8px" }}>
              <span style={{ color: t.text, fontSize: 14, fontWeight: 700, flex: 1 }}>Генерация</span>
              {jobs.some((j) => !ACTIVE.has(j.status)) && (
                <button type="button" onClick={clear} style={{ border: "none", background: "transparent", color: t.sub, fontSize: 12, fontFamily: "inherit", cursor: "pointer" }}>
                  Очистить
                </button>
              )}
            </div>
            {jobs.map((j) => (
              <div key={j.id} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <button
                  type="button"
                  disabled={!j.to}
                  onClick={() => { navigate(j.to); setOpen(false); }}
                  style={{
                    flex: 1, minWidth: 0, display: "flex", alignItems: "flex-start", gap: 10,
                    padding: "10px", borderRadius: 12, border: "none", background: "transparent",
                    color: t.text, fontFamily: "inherit", textAlign: "left",
                    cursor: j.to ? "pointer" : "default", opacity: j.to ? 1 : 0.85,
                  }}
                >
                  <span style={{ marginTop: 2, color: j.status === "error" ? "#F5A623" : t.invBg }}>
                    {ACTIVE.has(j.status)
                      ? <Spinner size={15} />
                      : j.status === "error" || j.status === "cancelled" ? <X size={15} /> : <Check size={15} strokeWidth={3} />}
                  </span>
                  <span style={{ minWidth: 0, flex: 1 }}>
                    <span style={{ display: "block", fontSize: 14, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{j.label}</span>
                    <span style={{ display: "block", color: t.sub, fontSize: 12, lineHeight: 1.35 }}>{statusText(j)}</span>
                    {ACTIVE.has(j.status) && Number.isFinite(j.progress) && j.progress > 0 && (
                      <span style={{ display: "block", height: 3, marginTop: 6, borderRadius: 99, background: t.raised, overflow: "hidden" }}>
                        <span style={{ display: "block", width: `${j.progress}%`, height: "100%", background: t.invBg, borderRadius: 99, transition: "width 250ms ease" }} />
                      </span>
                    )}
                  </span>
                </button>
                {ACTIVE.has(j.status) && (
                  <button type="button" aria-label="Отменить генерацию" onClick={() => cancel(j.id)}
                    style={{ width: 34, height: 34, display: "grid", placeItems: "center", flexShrink: 0, border: "none", borderRadius: 10, background: "transparent", color: t.sub, cursor: "pointer" }}>
                    <X size={16} />
                  </button>
                )}
              </div>
            ))}
          </div>
      </>
      <button
        type="button"
        aria-label="Очередь генерации"
        onClick={() => setOpen((o) => !o)}
        style={{
          position: "relative", width: 44, height: 44, borderRadius: 14, border: `1px solid ${t.border}`,
          background: t.raised, color: t.text, display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", marginLeft: "auto",
        }}
      >
        {active.length ? <Spinner size={20} /> : <List size={21} />}
        {active.length > 0 && (
          <span
            style={{
              position: "absolute", top: -6, right: -6, minWidth: 19, height: 19, padding: "0 4px",
              borderRadius: 999, background: t.invBg, color: t.inv, fontSize: 11, fontWeight: 700,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}
          >
            {active.length}
          </span>
        )}
      </button>
    </div>
  );
}
