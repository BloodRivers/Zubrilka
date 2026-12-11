import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Camera,
  Check,
  Circle,
  Eraser,
  Eye,
  EyeOff,
  Grid3x3,
  GripHorizontal,
  GripVertical,
  Hand,
  Map,
  MoveDiagonal2,
  PenLine,
  Redo2,
  RefreshCw,
  SlidersHorizontal,
  Smile,
  Trash2,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useTheme } from "../theme/ThemeContext";
import BackToTop from "../components/BackToTop";
import Button from "../components/Button";
import Segmented from "../components/Segmented";
import SizeSlider from "../components/SizeSlider";
import TheoryCard from "../components/TheoryCard";
import MathText from "../components/MathText";
import MarkdownText from "../components/MarkdownText";
import Modal from "../components/Modal";
import { useAlert } from "../components/Alert";
import Switch from "../components/Switch";
import Whiteboard from "../components/Whiteboard";
import { setQuizActive } from "../nav";
import { MATH_EQUATIONS_THEORY } from "../data/math-equations";
import { MATH_EQUATION_BANK } from "../data/math-equations-bank";
import { checkEquationSolution, shouldShowHint } from "../api/mathCheck";
import { aiRemainingToday, getApiKey, onApiKeyChange } from "../api/ai";
import { downscaleImageFile, scaledImageDataUrl } from "../api/files";

const BANK = MATH_EQUATION_BANK.filter((x) => x.equation && x.equation.trim());
const INKS_DARK = [
  { c: "#FAFAFA", label: "Белый" },
  { c: "#7FB0FF", label: "Голубой" },
  { c: "#FF8A8A", label: "Розовый" },
  { c: "#78D6A0", label: "Зелёный" },
];
const INKS_LIGHT = [
  { c: "#0A0A0A", label: "Чёрный" },
  { c: "#1F5FD0", label: "Синий" },
  { c: "#D13B3B", label: "Красный" },
  { c: "#16834A", label: "Зелёный" },
];
const EAGERNESS_OPTIONS = [
  { id: 0, label: "Мягко", hint: "Только бесспорные ошибки." },
  { id: 1, label: "Обычно", hint: "Ошибки, которые сломали шаг." },
  { id: 2, label: "Строго", hint: "Придираюсь к каждой неточности." },
];
const AUTO_PAUSE = 5000;
const AUTO_COOLDOWN = 25000;
const AUTO_LIMIT = 2;
const AUTO_MIN_QUOTA = 3;
const AUTOCHECK_KEY = "zubrilka:math:autocheck";
const EAGERNESS_KEY = "zubrilka:math:eagerness";
const BARSIDE_KEY = "zubrilka:math:barside";
const BAR_SIDES = ["top", "bottom", "left", "right"];
const PHONE_UA = typeof navigator !== "undefined"
  && /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(navigator.userAgent || "");

// В разборах банка математика записана через \[…\] и \(…\), а MarkdownText понимает $-разметку.
const mdMath = (src) =>
  String(src || "")
    .replace(/\\\[|\\\]/g, () => "$$")
    .replace(/\\\(|\\\)/g, () => "$");

const randomItem = (excludeId) => {
  const pool = BANK.filter((x) => x.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)] || BANK[0] || null;
};

function useMedia(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = (e) => setMatch(e.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return match;
}

const CARD_BASE_W = 340;

/** Плавающее условие на доске: тянется за шапку, угол масштабирует всё содержимое. */
function FloatingCard({ t, initial, onClose, children }) {
  const cardRef = useRef(null);
  const [box, setBox] = useState(initial);
  const drag = useRef(null);
  const k = Math.max(0.65, Math.min(1.8, box.w / CARD_BASE_W));

  const start = (mode) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = cardRef.current.getBoundingClientRect();
    drag.current = { id: e.pointerId, mode, px: e.clientX, py: e.clientY, x: rect.left, y: rect.top, w: rect.width };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    if (d.mode === "move") {
      setBox((b) => ({ ...b, x: Math.max(0, d.x + dx), y: Math.max(0, d.y + dy) }));
    } else {
      setBox((b) => ({ ...b, w: Math.max(CARD_BASE_W * 0.65, Math.min(CARD_BASE_W * 1.8, d.w + dx)) }));
    }
  };
  const end = () => { drag.current = null; };

  return (
    <div
      ref={cardRef}
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        display: "flex",
        flexDirection: "column",
        borderRadius: 16 * k,
        background: t.surface,
        border: `1px solid ${t.border}`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        overflow: "hidden",
      }}
    >
      <div style={{ height: 28 * k, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", color: t.sub }}>
        <div
          onPointerDown={start("move")}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          aria-label="Переместить карточку"
          style={{ height: "100%", flex: 1, display: "grid", placeItems: "center", cursor: "grab", touchAction: "none" }}
        >
          <GripHorizontal size={16 * k} />
        </div>
        <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={onClose} aria-label="Закрыть условие" style={{ position: "absolute", right: 4 * k, top: 3 * k, width: 22 * k, height: 22 * k, display: "grid", placeItems: "center", padding: 0, border: 0, borderRadius: 6, background: "transparent", color: t.sub, cursor: "pointer" }}>
          <X size={15 * k} />
        </button>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
        <div style={{ width: CARD_BASE_W, zoom: k, padding: "0 14px 12px", boxSizing: "border-box" }}>{children}</div>
      </div>
      <div
        onPointerDown={start("resize")}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        aria-hidden
        style={{ position: "absolute", right: 0, bottom: 0, width: 22 * k, height: 22 * k, display: "flex", alignItems: "flex-end", justifyContent: "flex-end", padding: 3 * k, color: t.sub, cursor: "nwse-resize", touchAction: "none" }}
      >
        <MoveDiagonal2 size={14 * k} />
      </div>
    </div>
  );
}

function SettingRange({ label, value, min, max, step, onChange, t }) {
  const options = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => {
    const n = Number((min + i * step).toFixed(2));
    return { id: n, label: label === "Кривизна" ? `${n}%` : `${n} px`, hint: "" };
  });
  return (
    <div style={{ color: t.sub, fontSize: 13, marginBottom: 6 }}>
      <div>{label}</div>
      <SizeSlider options={options} value={value} onChange={onChange} t={t} stream={false} compact hideTicks animateValue={false} valueWidth={66} />
    </div>
  );
}

export default function MathEquationsTrainer() {
  const { t, theme } = useTheme();
  const { alert } = useAlert();
  const navigate = useNavigate();
  const isPhone = useMedia("(max-width: 767px)") || PHONE_UA;
  const [tab, setTab] = useState("theory");
  const [item, setItem] = useState(() => randomItem());
  const [photo, setPhoto] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [boardCheckActive, setBoardCheckActive] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [quota, setQuota] = useState(() => aiRemainingToday());
  const [hasKey, setHasKey] = useState(() => Boolean(getApiKey().trim()));
  const [autoCheck, setAutoCheck] = useState(() => localStorage.getItem(AUTOCHECK_KEY) !== "0");
  const [eagerness, setEagerness] = useState(() => {
    const v = Number(localStorage.getItem(EAGERNESS_KEY));
    return v === 0 || v === 1 || v === 2 ? v : 1;
  });
  const [inkIdx, setInkIdx] = useState(0);
  const [eraser, setEraser] = useState(false);
  const [handTool, setHandTool] = useState(false);
  const [gridOn, setGridOn] = useState(true);
  const [gridStyle, setGridStyle] = useState("lines");
  const [penThickness, setPenThickness] = useState(3);
  const [penSmoothing, setPenSmoothing] = useState(35);
  const [thicknessOpen, setThicknessOpen] = useState(false);
  const [minimapOn, setMinimapOn] = useState(false);
  const [condVisible, setCondVisible] = useState(true);
  const [yashchenkoVisible, setYashchenkoVisible] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const [boardMounted, setBoardMounted] = useState(false);
  const [boardHasInk, setBoardHasInk] = useState(false);
  const [barSide, setBarSide] = useState(() => {
    const v = localStorage.getItem(BARSIDE_KEY);
    return BAR_SIDES.includes(v) ? v : "bottom";
  });
  const [barDrag, setBarDrag] = useState(null);

  const barRef = useRef(null);
  const thicknessRef = useRef(null);
  const thicknessButtonRef = useRef(null);
  const barDragRef = useRef(null);
  const boardRef = useRef(null);
  const photoInput = useRef(null);
  const idleRef = useRef(null);
  const abortRef = useRef(null);
  const checkingRef = useRef(false);
  const autoCountRef = useRef(0);
  const lastCheckRef = useRef(0);

  useEffect(() => {
    if (!thicknessOpen) return undefined;
    const closeOutside = (e) => {
      if (thicknessRef.current?.contains(e.target) || thicknessButtonRef.current?.contains(e.target)) return;
      setThicknessOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [thicknessOpen]);

  // Зеркала состояния для таймеров и колбэков, которые читают актуальное значение.
  const itemRef = useRef(item);
  const photoRef = useRef(photo);
  const eagernessRef = useRef(eagerness);
  const autoCheckRef = useRef(autoCheck);
  const resultRef = useRef(result);
  const boardOpenRef = useRef(boardOpen);
  useEffect(() => {
    itemRef.current = item;
    photoRef.current = photo;
    eagernessRef.current = eagerness;
    autoCheckRef.current = autoCheck;
    resultRef.current = result;
    boardOpenRef.current = boardOpen;
  });

  useEffect(() => {
    setQuizActive(tab === "train");
    return () => setQuizActive(false);
  }, [tab]);

  useEffect(() => {
    localStorage.setItem(AUTOCHECK_KEY, autoCheck ? "1" : "0");
  }, [autoCheck]);

  useEffect(() => {
    localStorage.setItem(EAGERNESS_KEY, String(eagerness));
  }, [eagerness]);

  useEffect(() => {
    localStorage.setItem(BARSIDE_KEY, barSide);
  }, [barSide]);

  useEffect(() => onApiKeyChange((k) => setHasKey(Boolean(String(k || "").trim()))), []);

  useEffect(() => {
    if (!boardOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [boardOpen]);

  useEffect(() => () => {
    clearTimeout(idleRef.current);
    abortRef.current?.abort();
  }, []);

  const cancelCheck = useCallback(() => {
    clearTimeout(idleRef.current);
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (checkingRef.current) {
      checkingRef.current = false;
      setChecking(false);
    }
  }, []);

  const runCheck = useCallback(async (manual, source) => {
    const current = itemRef.current;
    if (!current) return;
    if (checkingRef.current) {
      if (!manual) return;
      abortRef.current?.abort();
      abortRef.current = null;
    }
    clearTimeout(idleRef.current);

    const fromBoard = source === "board" || (!source && !photoRef.current);
    let image = "";
    if (fromBoard) {
      if (!boardRef.current || boardRef.current.isEmpty()) {
        if (manual) setError("Сначала напиши решение на доске.");
        return;
      }
      try {
        image = await scaledImageDataUrl(boardRef.current.snapshot(), 1000);
      } catch (e) {
        setError(e?.message || "Не удалось снять доску.");
        return;
      }
    } else {
      image = photoRef.current;
      if (!image) {
        if (manual) setError("Сфотографируй решение.");
        return;
      }
    }

    const ab = new AbortController();
    abortRef.current = ab;
    checkingRef.current = true;
    lastCheckRef.current = Date.now();
    setChecking(true);
    setBoardCheckActive(fromBoard);
    setError("");
    setResult(null);
    try {
      const res = await checkEquationSolution({
        item: current,
        imageDataUrl: image,
        eagerness: eagernessRef.current,
        manual,
        signal: ab.signal,
      });
      if (ab.signal.aborted) return;
      setResult({ ...res, bbox: fromBoard ? boardRef.current?.mapSnapshotBox(res.bbox) || null : null });
      if (!manual) autoCountRef.current += 1;
    } catch (e) {
      if (e?.name === "AbortError" || ab.signal.aborted) return;
      setError(e?.message || "Не удалось проверить решение.");
    } finally {
      if (abortRef.current === ab) {
        abortRef.current = null;
        checkingRef.current = false;
        setChecking(false);
        setBoardCheckActive(false);
        setQuota(aiRemainingToday());
      }
    }
  }, []);

  const scheduleAutoCheck = useCallback(() => {
    clearTimeout(idleRef.current);
    if (!autoCheckRef.current) return;
    if (!getApiKey().trim()) return;
    if (resultRef.current?.verdict === "correct") return;
    if (autoCountRef.current >= AUTO_LIMIT) return;
    if (checkingRef.current) return;
    if (aiRemainingToday() <= AUTO_MIN_QUOTA) return;
    idleRef.current = setTimeout(() => {
      if (!boardOpenRef.current) return;
      if (!autoCheckRef.current) return;
      if (!getApiKey().trim()) return;
      if (resultRef.current?.verdict === "correct") return;
      if (autoCountRef.current >= AUTO_LIMIT) return;
      if (aiRemainingToday() <= AUTO_MIN_QUOTA) return;
      if (Date.now() - lastCheckRef.current < AUTO_COOLDOWN) return;
      runCheck(false, "board");
    }, AUTO_PAUSE);
  }, [runCheck]);

  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setResult(null);
    try {
      setPhoto(await downscaleImageFile(file, 1600));
    } catch (err) {
      setError(err?.message || "Не удалось открыть фото.");
    }
  };

  const openBoard = () => {
    setBoardMounted(true);
    // Кадр с opacity 0, затем плавное появление.
    requestAnimationFrame(() => setBoardOpen(true));
  };

  const closeBoard = () => {
    setBoardOpen(false);
    clearTimeout(idleRef.current);
  };

  const clearBoard = () => {
    cancelCheck();
    boardRef.current?.clear();
    setBoardHasInk(false);
    setResult(null);
    setError("");
  };

  const onHistory = (h) => {
    setCanUndo(h.canUndo);
    setCanRedo(h.canRedo);
    setBoardHasInk(!h.empty);
  };

  const handleStrokeEnd = () => {
    setBoardHasInk(true);
    if (boardOpenRef.current) scheduleAutoCheck();
  };

  const nextItem = useCallback(() => {
    cancelCheck();
    autoCountRef.current = 0;
    lastCheckRef.current = 0;
    setPhoto("");
    setResult(null);
    setError("");
    setShowSolution(false);
    setBoardHasInk(false);
    setItem((prev) => randomItem(prev?.id));
    boardRef.current?.clear();
    boardRef.current?.resetZoom();
  }, [cancelCheck]);

  const startBarDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = barRef.current.getBoundingClientRect();
    const pos = { x: rect.left, y: rect.top };
    barDragRef.current = { id: e.pointerId, dx: e.clientX - rect.left, dy: e.clientY - rect.top, w: rect.width, h: rect.height };
    setBarDrag(pos);
    barRef.current.setPointerCapture(e.pointerId);
  };

  const moveBarDrag = (e) => {
    const d = barDragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const pos = {
      x: Math.max(4 - d.w, Math.min(window.innerWidth - 48, e.clientX - d.dx)),
      y: Math.max(4 - d.h, Math.min(window.innerHeight - 48, e.clientY - d.dy)),
    };
    setBarDrag(pos);
  };

  const endBarDrag = (e) => {
    const d = barDragRef.current;
    if (!d || d.id !== e.pointerId) return;
    barDragRef.current = null;
    try { barRef.current.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    // Сторона — по тому, к какому краю отпустили палец, а не по центру панели.
    const dist = { top: e.clientY, bottom: window.innerHeight - e.clientY, left: e.clientX, right: window.innerWidth - e.clientX };
    setBarSide(BAR_SIDES.reduce((best, s) => (dist[s] < dist[best] ? s : best), BAR_SIDES[0]));
    setBarDrag(null);
  };

  const linkBtn = {
    border: "none",
    background: "none",
    color: t.sub,
    fontFamily: "inherit",
    fontSize: 12,
    cursor: "pointer",
    padding: 0,
  };

  const toolBtn = {
    width: 36,
    height: 36,
    padding: 0,
    borderRadius: 999,
    border: "none",
    background: "none",
    color: t.text,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  };

  const inks = theme === "dark" ? INKS_DARK : INKS_LIGHT;
  const ink = (inks[inkIdx] || inks[0]).c;
  const paper = t.bg;
  const yashchenkoMood = result?.verdict === "critical"
    ? result.severity === "high" ? "insane" : result.severity === "medium" ? "mad" : "angry"
    : "good";
  const yashchenkoFallback = { good: "🙂", angry: "😠", mad: "😡", insane: "🤯" }[yashchenkoMood];
  const gridColor = theme === "dark" ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.07)";
  const vertical = barSide === "left" || barSide === "right";

  const conditionRows = (size) => item && (
    <>
      <div style={{ color: t.sub, fontSize: 11, fontWeight: 700, letterSpacing: "0.06em" }}>УРАВНЕНИЕ №{item.id}</div>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 8 }}>
        <span style={{ color: t.sub, fontSize: size - 3, lineHeight: 1.6, flexShrink: 0 }}>а)</span>
        <MathText as="div" text={`$${item.equation}$`} style={{ flex: 1, minWidth: 0, fontSize: size, overflowX: "auto", overflowY: "hidden" }} />
      </div>
      {item.interval ? (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 8 }}>
          <span style={{ color: t.sub, fontSize: size - 3, lineHeight: 1.6, flexShrink: 0 }}>б)</span>
          <MathText as="div" text={`$${item.interval}$`} style={{ flex: 1, minWidth: 0, fontSize: size, fontWeight: 600, overflowX: "auto", overflowY: "hidden" }} />
        </div>
      ) : null}
    </>
  );

  const renderResult = () => {
    if (checking || !result) return null;
    if (shouldShowHint(result)) {
      return (
        <div style={{ padding: "14px 16px", borderRadius: 16, border: `1px solid ${t.danger}`, background: t.dangerTint }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: t.danger, fontSize: 13, fontWeight: 700 }}>
            <AlertTriangle size={15} /> Возможная ошибка
          </div>
          <div style={{ marginTop: 8, color: t.text, fontSize: 16, fontStyle: "italic" }}>«{result.step}»</div>
          <div style={{ marginTop: 6, color: t.text, fontSize: 14, lineHeight: 1.5 }}>{result.hint}</div>
          <button type="button" onClick={() => setResult(null)} style={{ ...linkBtn, marginTop: 8, textDecoration: "underline" }}>Это не ошибка</button>
        </div>
      );
    }
    if (result.verdict === "correct") {
      return <div style={{ padding: "12px 16px", borderRadius: 14, background: t.successTint, color: t.success, fontSize: 15, fontWeight: 700 }}>Верно.</div>;
    }
    if (result.verdict === "incomplete") {
      return <div style={{ padding: "12px 16px", borderRadius: 14, background: t.surface, color: t.sub, fontSize: 13 }}>Пока без критических ошибок — продолжай.</div>;
    }
    if (result.verdict === "unclear") {
      return <div style={{ padding: "12px 16px", borderRadius: 14, background: t.surface, color: t.sub, fontSize: 13 }}>Не разобрал запись. Сфотографируй чётче или пиши крупнее.</div>;
    }
    return null;
  };

  const renderTop = () => (
    <Segmented
      value={tab}
      onChange={setTab}
      options={[
        { v: "theory", label: "Теория" },
        { v: "train", label: "Тренажёр" },
      ]}
    />
  );

  const divider = (key) => (
    <span key={key} style={{ width: vertical ? 22 : 1, height: vertical ? 1 : 22, background: t.border, margin: vertical ? "2px 0" : "0 2px", flexShrink: 0 }} />
  );

  const barStyle = barDrag
    ? { left: barDrag.x, top: barDrag.y }
    : {
      top: { top: "calc(10px + env(safe-area-inset-top))", left: "50%", transform: "translateX(-50%)" },
      bottom: { bottom: "calc(10px + env(safe-area-inset-bottom))", left: "50%", transform: "translateX(-50%)" },
      left: { left: "calc(10px + env(safe-area-inset-left))", top: "50%", transform: "translateY(-50%)" },
      right: { right: "calc(10px + env(safe-area-inset-right))", top: "50%", transform: "translateY(-50%)" },
    }[barSide];

  const toolbar = (
    <div
      ref={barRef}
      onPointerMove={moveBarDrag}
      onPointerUp={endBarDrag}
      onPointerCancel={endBarDrag}
      style={{
        position: "fixed",
        ...barStyle,
        zIndex: 401,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: vertical ? "column" : "row",
        flexWrap: vertical ? "nowrap" : "wrap",
        gap: 2,
        rowGap: 4,
        width: vertical ? undefined : "max-content",
        maxWidth: vertical ? 64 : "min(1500px, calc(100vw - 96px))",
        maxHeight: vertical ? "min(900px, calc(100vh - 96px))" : undefined,
        overflowY: vertical ? "auto" : "visible",
        padding: 6,
        borderRadius: vertical ? 26 : 22,
        background: t.surface,
        border: `1px solid ${t.border}`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        opacity: barDrag ? 0.62 : 1,
        outline: barDrag ? `2px dashed ${t.accent || "#3B82F6"}` : "none",
        transition: barDrag ? "none" : "opacity 120ms ease",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", flexDirection: vertical ? "column" : "row", gap: 2 }}>
      <button
        type="button"
        onPointerDown={startBarDrag}
        aria-label="Переместить панель"
        style={{ ...toolBtn, width: 28, height: 28, cursor: "grab", color: t.sub, touchAction: "none", position: vertical ? "sticky" : undefined, top: vertical ? 0 : undefined, zIndex: vertical ? 2 : undefined, background: vertical ? t.surface : "none" }}
      >
        {vertical ? <GripHorizontal size={15} /> : <GripVertical size={15} />}
      </button>

      <button type="button" onClick={() => boardRef.current?.undo()} disabled={!canUndo} aria-label="Отменить" style={{ ...toolBtn, opacity: canUndo ? 1 : 0.35 }}>
        <Undo2 size={17} />
      </button>
      <button type="button" onClick={() => boardRef.current?.redo()} disabled={!canRedo} aria-label="Повторить" style={{ ...toolBtn, opacity: canRedo ? 1 : 0.35 }}>
        <Redo2 size={17} />
      </button>
      </div>

      {divider("d1")}

      <div style={{ display: "flex", alignItems: "center", flexDirection: vertical ? "column" : "row", gap: 2 }}>
      {inks.map(({ c, label }, i) => {
        const active = !eraser && !handTool && inkIdx === i;
        return (
          <button
            key={label}
            type="button"
            onClick={() => { setInkIdx(i); setEraser(false); setHandTool(false); }}
            aria-label={`Цвет: ${label}`}
            aria-pressed={active}
            style={{ ...toolBtn, background: active ? t.raised : "none" }}
          >
            <span style={{ width: 17, height: 17, borderRadius: 999, background: c, boxShadow: active ? `0 0 0 2px ${t.surface}, 0 0 0 4px ${c}` : "none" }} />
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => { setEraser((v) => !v); setHandTool(false); }}
        aria-label="Ластик"
        aria-pressed={!handTool && eraser}
        style={{ ...toolBtn, background: !handTool && eraser ? t.raised : "none" }}
      >
        <Eraser size={17} />
      </button>
      <button ref={thicknessButtonRef} type="button" onClick={() => setThicknessOpen((v) => !v)} aria-label="Толщина пера и ластика" aria-pressed={thicknessOpen} style={{ ...toolBtn, background: thicknessOpen ? t.raised : "none" }}>
        <Circle size={Math.max(8, Math.min(20, penThickness * 2))} strokeWidth={2.5} />
      </button>
      <button
        type="button"
        onClick={() => { setHandTool((v) => !v); setEraser(false); }}
        aria-label="Рука (панорама)"
        aria-pressed={handTool}
        style={{ ...toolBtn, background: handTool ? t.raised : "none" }}
      >
        <Hand size={17} />
      </button>
      </div>

      {divider("d2")}

      <div style={{ display: "flex", alignItems: "center", flexDirection: vertical ? "column" : "row", gap: 2 }}>
      <button
        type="button"
        onClick={() => setGridOn((v) => !v)}
        aria-label="Сетка"
        aria-pressed={gridOn}
        style={{ ...toolBtn, background: gridOn ? t.raised : "none" }}
      >
        <Grid3x3 size={17} />
      </button>
      <button
        type="button"
        onClick={() => setCondVisible((v) => !v)}
        aria-label="Условие"
        aria-pressed={condVisible}
        style={{ ...toolBtn, background: condVisible ? t.raised : "none" }}
      >
        {condVisible ? <Eye size={17} /> : <EyeOff size={17} />}
      </button>
      <button
        type="button"
        onClick={() => setYashchenkoVisible((v) => !v)}
        aria-label="Ященко-мер"
        aria-pressed={yashchenkoVisible}
        style={{ ...toolBtn, background: yashchenkoVisible ? t.raised : "none" }}
      >
        <Smile size={17} />
      </button>
      <button
        type="button"
        onClick={() => setMinimapOn((v) => !v)}
        aria-label="Мини-карта"
        aria-pressed={minimapOn}
        style={{ ...toolBtn, background: minimapOn ? t.raised : "none" }}
      >
        <Map size={17} />
      </button>
      </div>

      {divider("d3")}

      <div style={{ display: "flex", alignItems: "center", flexDirection: vertical ? "column" : "row", gap: 2 }}>
      <button type="button" onClick={() => boardRef.current?.zoomOut()} aria-label="Уменьшить" style={toolBtn}>
        <ZoomOut size={17} />
      </button>
      <button type="button" onClick={() => boardRef.current?.resetZoom()} aria-label="Сбросить масштаб" style={{ ...toolBtn, width: vertical ? 36 : 44, fontSize: 11, fontWeight: 700, color: t.sub }}>
        {zoom}%
      </button>
      <button type="button" onClick={() => boardRef.current?.zoomIn()} aria-label="Увеличить" style={toolBtn}>
        <ZoomIn size={17} />
      </button>
      </div>

      {divider("d4")}

      <div style={{ display: "flex", alignItems: "center", flexDirection: vertical ? "column" : "row", flex: "0 0 auto", gap: 2 }}>
      <button type="button" onClick={() => alert("Весь рисунок будет удалён.", { title: "Очистить доску?", danger: true, confirmLabel: "Очистить", onConfirm: clearBoard })} aria-label="Очистить доску" style={toolBtn}>
        <Trash2 size={17} />
      </button>
      <button type="button" onClick={() => setSettingsOpen(true)} aria-label="Настройки проверки" style={toolBtn}>
        <SlidersHorizontal size={17} />
      </button>
      </div>

      {divider("d5")}

      {vertical ? (
        <button
          type="button"
          className="press"
          onClick={() => runCheck(true, "board")}
          disabled={checking}
          aria-label="Проверить"
          style={{ ...toolBtn, width: 36, height: 36, background: t.invBg, color: t.inv, opacity: checking ? 0.6 : 1 }}
        >
          <Check size={18} />
        </button>
      ) : (
        <button
          type="button"
          className="press"
          onClick={() => runCheck(true, "board")}
          disabled={checking}
          style={{
            border: "none",
            borderRadius: 999,
            background: t.invBg,
            color: t.inv,
            fontFamily: "inherit",
            fontSize: 13,
            fontWeight: 700,
            padding: "9px 14px",
            cursor: checking ? "default" : "pointer",
            opacity: checking ? 0.6 : 1,
            flexShrink: 0,
          }}
        >
          {checking ? "Проверяю…" : "Проверить"}
        </button>
      )}
    </div>
  );

  const boardOverlay = boardMounted && createPortal(
    <div
      aria-hidden={!boardOpen}
      inert={boardOpen ? undefined : true}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 400,
        background: paper,
        opacity: boardOpen ? 1 : 0,
        transform: boardOpen ? "scale(1)" : "scale(1.012)",
        transformOrigin: "50% 40%",
        transition: "opacity 220ms ease, transform 220ms ease",
        pointerEvents: boardOpen ? "auto" : "none",
      }}
    >
      <Whiteboard
        ref={boardRef}
        active={boardOpen}
        tool={handTool ? "hand" : "pen"}
        color={ink}
        paper={paper}
        grid={gridOn}
        gridStyle={gridStyle}
        gridColor={gridColor}
        eraser={eraser}
        strokeThickness={penThickness}
        penSmoothing={penSmoothing}
        minimap={minimapOn}
        errorBox={boardOpen && shouldShowHint(result) ? { ...result.bbox, severity: result.severity } : null}
        lockSnapshot={boardCheckActive}
        onInk={() => {
          if (checkingRef.current) return;
          cancelCheck();
          setResult(null);
          setError("");
        }}
        onStrokeEnd={handleStrokeEnd}
        onHistory={onHistory}
        onView={({ scale }) => setZoom(Math.round(scale * 100))}
      />

      <button
        type="button"
        onClick={closeBoard}
        aria-label="Закрыть доску"
        style={{
          position: "absolute",
          top: "calc(10px + env(safe-area-inset-top))",
          right: 12,
          width: 42,
          height: 42,
          borderRadius: 999,
          border: `1px solid ${t.border}`,
          background: t.surface,
          color: t.text,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          boxShadow: "0 4px 14px rgba(0,0,0,0.14)",
        }}
      >
        <X size={20} />
      </button>

      {condVisible && (
        <FloatingCard t={t} initial={{ x: 12, y: 64, w: 340 }} onClose={() => setCondVisible(false)}>
          {conditionRows(17)}
        </FloatingCard>
      )}
      {yashchenkoVisible && (
        <FloatingCard t={t} initial={{ x: Math.max(12, Math.min(370, window.innerWidth - 252)), y: window.innerWidth < 640 ? 250 : 64, w: 240 }} onClose={() => setYashchenkoVisible(false)}>
          <div style={{ color: t.sub, fontSize: 11, fontWeight: 700, letterSpacing: "0.06em", marginBottom: 8 }}>ЯЩЕНКО-МЕР</div>
          <div style={{ position: "relative", width: "100%", minHeight: 120, display: "grid", placeItems: "center", borderRadius: 10, overflow: "hidden", background: t.raised }}>
            <img src={`/images/yashchenko/yashchenko_${yashchenkoMood}.webp`} alt={`Ященко: ${yashchenkoMood}`} onError={(e) => { e.currentTarget.style.display = "none"; e.currentTarget.nextElementSibling.style.display = "grid"; }} style={{ display: "block", width: "100%", maxHeight: 260, objectFit: "contain" }} />
            <div aria-hidden="true" style={{ display: "none", width: "100%", minHeight: 120, placeItems: "center", fontSize: 72 }}>{yashchenkoFallback}</div>
          </div>
        </FloatingCard>
      )}

      {(error || checking || result) && (
        <div
          style={{
            position: "fixed",
            left: "50%",
            bottom: barSide === "bottom" ? "calc(78px + env(safe-area-inset-bottom))" : "calc(12px + env(safe-area-inset-bottom))",
            transform: "translateX(-50%)",
            width: "calc(100% - 24px)",
            maxWidth: 460,
            maxHeight: "34vh",
            overflowY: "auto",
            zIndex: 401,
            pointerEvents: "auto",
          }}
        >
          {!checking && (error || result) && (
            <button type="button" onClick={() => { setError(""); setResult(null); }} aria-label="Закрыть результат проверки" style={{ position: "absolute", right: 8, top: 8, zIndex: 1, width: 30, height: 30, display: "grid", placeItems: "center", padding: 0, border: `1px solid ${t.border}`, borderRadius: 999, background: t.surface, color: t.sub, cursor: "pointer" }}>
              <X size={16} />
            </button>
          )}
          {error && <div style={{ padding: "12px 14px", borderRadius: 14, border: `1px solid ${t.danger}`, background: t.dangerTint, color: t.text, fontSize: 13, lineHeight: 1.5 }}>{error}</div>}
          {checking && <div style={{ padding: "10px 14px", borderRadius: 14, background: t.surface, color: t.sub, fontSize: 13 }}>Проверяю…</div>}
          {renderResult()}
        </div>
      )}

      {toolbar}
      <div ref={thicknessRef} aria-hidden={!thicknessOpen} style={{ position: "fixed", zIndex: 403, ...(barSide === "bottom" ? { left: "50%", bottom: 76, transform: `translateX(-50%) scale(${thicknessOpen ? 1 : 0.96})` } : barSide === "top" ? { left: "50%", top: 76, transform: `translateX(-50%) scale(${thicknessOpen ? 1 : 0.96})` } : barSide === "left" ? { left: 72, top: "50%", transform: `translateY(-50%) scale(${thicknessOpen ? 1 : 0.96})` } : { right: 72, top: "50%", transform: `translateY(-50%) scale(${thicknessOpen ? 1 : 0.96})` }), width: 270, padding: "12px 14px", borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, boxShadow: "0 8px 24px rgba(0,0,0,0.22)", opacity: thicknessOpen ? 1 : 0, pointerEvents: thicknessOpen ? "auto" : "none", transition: "opacity 170ms ease, transform 170ms ease" }}>
          <div style={{ color: t.text, fontSize: 13, fontWeight: 700 }}>Толщина пера и ластика</div>
          <SettingRange label="" value={penThickness} min={1} max={12} step={0.5} onChange={setPenThickness} t={t} />
      </div>
      {barDrag && BAR_SIDES.map((side) => (
        <div key={side} aria-hidden="true" style={{ position: "fixed", zIndex: 402, width: side === "left" || side === "right" ? 54 : 86, height: side === "left" || side === "right" ? 86 : 54, [side]: 10, [side === "left" || side === "right" ? "top" : "left"]: "50%", transform: side === "left" || side === "right" ? "translateY(-50%)" : "translateX(-50%)", border: `2px dashed ${t.sub}`, borderRadius: 16, background: "rgba(128,128,128,0.12)", pointerEvents: "none" }} />
      ))}
    </div>,
    document.body
  );

  if (tab === "theory") {
    return (
      <div style={{ paddingTop: 4 }}>
        {renderTop()}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
          {MATH_EQUATIONS_THEORY.map((group) => (
            <TheoryCard key={group.title} group={group} />
          ))}
        </div>
        <BackToTop />
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 4 }}>
      {renderTop()}

      {item ? (
        <div style={{ marginTop: 12, padding: "16px 16px 14px", borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface }}>
          {conditionRows(21)}
        </div>
      ) : (
        <div style={{ color: t.sub, fontSize: 14, padding: "16px 0" }}>Банк уравнений пуст — заполни math-equations-bank.js.</div>
      )}

      <input ref={photoInput} type="file" accept="image/*" capture="environment" onChange={onPhoto} style={{ display: "none" }} />

      {photo && (
        <>
          <img src={photo} alt="Твоё решение" style={{ width: "100%", borderRadius: 16, border: `1px solid ${t.border}`, marginTop: 12 }} />
          <div style={{ color: t.sub, fontSize: 12, marginTop: 6 }}>Проверь, что видно все строки.</div>
        </>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button
          type="button"
          className="press"
          onClick={() => photoInput.current?.click()}
          style={{ flex: 1, padding: "16px 10px", borderRadius: 18, border: `1px dashed ${t.border}`, background: t.raised, color: t.text, fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
        >
          <Camera size={22} color={t.sub} />
          {photo ? "Переснять" : "Сфоткать решение"}
        </button>
        <button
            type="button"
            className="press"
            onClick={openBoard}
            style={{ flex: 1, padding: "16px 10px", borderRadius: 18, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
          >
            <PenLine size={22} color={t.sub} />
            Открыть доску
        </button>
      </div>

      {!hasKey && (
        <div style={{ marginTop: 12, padding: "12px 14px", borderRadius: 14, border: `1px solid ${t.danger}`, background: t.dangerTint, color: t.text, fontSize: 13, lineHeight: 1.5 }}>
          Нет ключа Polza AI — проверка не работает.{" "}
          <button type="button" onClick={() => navigate("/settings")} style={{ ...linkBtn, color: t.text, fontWeight: 700, textDecoration: "underline" }}>
            Вставить ключ в Настройках
          </button>
        </div>
      )}

      {error && <div style={{ marginTop: 12, color: t.danger, fontSize: 13, lineHeight: 1.5 }}>{error}</div>}
      {checking && <div style={{ marginTop: 12, color: t.sub, fontSize: 13 }}>Проверяю…</div>}
      {renderResult()}

      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <Button
          onClick={() => runCheck(true)}
          disabled={checking || (!photo && !boardHasInk)}
          style={{ flex: 1, width: "auto" }}
        >
          Проверить
        </Button>
        <Button
          variant="dashed"
          onClick={nextItem}
          aria-label="Другое уравнение"
          style={{ width: "auto", padding: "16px 18px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
        >
          <RefreshCw size={18} />
        </Button>
      </div>

      <div style={{ marginTop: 14, textAlign: "center" }}>
        <button type="button" onClick={() => setShowSolution((v) => !v)} style={{ ...linkBtn, textDecoration: "underline" }}>
          {showSolution ? "Скрыть разбор" : "Показать разбор"}
        </button>
      </div>
      {showSolution && item && (
        <div style={{ marginTop: 10, padding: "14px 16px", borderRadius: 16, background: t.raised, border: `1px solid ${t.border}` }}>
          <MarkdownText text={mdMath(item.explanation)} t={t} />
        </div>
      )}

      <div style={{ marginTop: 18, color: t.sub, fontSize: 12, textAlign: "center" }}>
        ИИ-проверок осталось сегодня: {quota}
      </div>

      {boardOverlay}

      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Настройки" maxWidth={380} zIndex={600} maxHeight="80vh">
        <div style={{ borderRadius: 18, border: `1px solid ${t.border}`, background: t.raised, overflow: "hidden" }}>
          <button
            type="button"
            aria-expanded={autoCheck}
            onClick={() => setAutoCheck((v) => !v)}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "14px 16px", background: "none", border: "none", fontFamily: "inherit", textAlign: "left", cursor: "pointer" }}
          >
            <span>
              <span style={{ display: "block", color: t.text, fontSize: 15, fontWeight: 700 }}>Автопроверка</span>
              <span style={{ display: "block", color: t.sub, fontSize: 12, marginTop: 2 }}>Доска: через 5 секунд после паузы</span>
            </span>
            <Switch on={autoCheck} />
          </button>

          <div className={`accordion${autoCheck ? " open" : ""}`}>
            <div className="accordion-inner">
              <div style={{ padding: "4px 16px 4px" }}>
                <div style={{ color: t.text, fontSize: 13, fontWeight: 700 }}>Строгость проверки</div>
                <SizeSlider options={EAGERNESS_OPTIONS} value={eagerness} onChange={setEagerness} t={t} stream={false} />
              </div>
            </div>
          </div>
        </div>

        <div style={{ color: t.sub, fontSize: 12, marginTop: 12 }}>ИИ-проверок осталось сегодня: {quota}</div>
        <div style={{ marginTop: 18, borderTop: `1px solid ${t.border}`, paddingTop: 16 }}>
          <div style={{ color: t.text, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Перо</div>
          <SettingRange label="Кривизна" value={penSmoothing} min={0} max={100} step={5} onChange={setPenSmoothing} t={t} />
        </div>
        <div style={{ marginTop: 14, borderTop: `1px solid ${t.border}`, paddingTop: 16 }}>
          <div style={{ color: t.text, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Сетка</div>
          <Segmented value={gridStyle} onChange={setGridStyle} options={[{ v: "lines", label: "Линии" }, { v: "dots", label: "Точки" }]} style={{ width: "100%" }} />
        </div>
      </Modal>

    </div>
  );
}
