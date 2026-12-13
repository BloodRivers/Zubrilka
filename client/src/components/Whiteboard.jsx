import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { clampScale, liveSegments, snapLine, smoothStrokePoints, strokeBounds, widthRuns } from "../utils/whiteboard";
import MathText from "./MathText";

const BASE = 2.4;
const PEN_MIN = 1.2;
const PEN_MAX = 3.8;
export const ERASER_RATIO = 8;

function widthFor(event, eraser, thickness, eraserThickness, pressure = true) {
  if (eraser) return eraserThickness || BASE * ERASER_RATIO;
  if (!pressure || event.pointerType !== "pen") return thickness || BASE;
  const p = Number(event.pressure) || 0.5;
  return (PEN_MIN + p * (PEN_MAX - PEN_MIN)) * ((thickness || BASE) / BASE);
}

function touchesBounds(point, bounds, radius = 0) {
  if (!bounds) return false;
  const nearestX = Math.max(bounds.x, Math.min(point.x, bounds.x + bounds.width));
  const nearestY = Math.max(bounds.y, Math.min(point.y, bounds.y + bounds.height));
  return Math.hypot(point.x - nearestX, point.y - nearestY) <= radius;
}

function isTyping(el) {
  const tag = el?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || el?.isContentEditable;
}

// Готовые Path2D и границы штриха: при панораме и зуме их не нужно считать заново.
const strokeCache = new WeakMap();

function prepareStroke(s) {
  let entry = strokeCache.get(s);
  // Живой штрих растёт (push), ровная линия заменяет массив points.
  if (!entry || entry.points !== s.points || entry.count !== s.points.length) {
    const runs = widthRuns(smoothStrokePoints(s.points, s.smoothing), s.width).map(({ width, points }) => {
      const path = new Path2D();
      path.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length; i++) path.lineTo(points[i].x, points[i].y);
      return { width, path };
    });
    entry = { points: s.points, count: s.points.length, runs, bounds: strokeBounds(s) };
    strokeCache.set(s, entry);
  }
  return entry;
}

function drawStroke(ctx, s, theme = "light") {
  const pts = s.points;
  if (!pts.length) return;
  const rawColor = s.color || "#111111";
  const isNeutralInk = /^#(?:0{6}|0a0a0a|111111|fff|ffffff|fafafa)$/i.test(rawColor);
  const inkColor = isNeutralInk ? (theme === "dark" ? "#FAFAFA" : "#111111") : rawColor;
  ctx.globalCompositeOperation = s.eraser ? "destination-out" : "source-over";
  ctx.strokeStyle = s.eraser ? "#000" : inkColor;
  ctx.fillStyle = s.eraser ? "#000" : inkColor;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (pts.length === 1) {
    const p = pts[0];
    ctx.beginPath();
    ctx.arc(p.x, p.y, (p.w || s.width) / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Ширина меняется по нажиму пера, поэтому путь разбит на пачки по толщине.
  for (const run of prepareStroke(s).runs) {
    ctx.lineWidth = run.width;
    ctx.stroke(run.path);
  }
}

function visibleInkBounds(strokes, paper, theme) {
  const points = strokes.flatMap((s) => s.points.map((p) => ({ x: p.x, y: p.y, pad: s.width / 2 })));
  if (!points.length) return null;
  const rawMinX = Math.min(...points.map((p) => p.x - p.pad));
  const rawMinY = Math.min(...points.map((p) => p.y - p.pad));
  const rawMaxX = Math.max(...points.map((p) => p.x + p.pad));
  const rawMaxY = Math.max(...points.map((p) => p.y + p.pad));
  const rawW = Math.max(1, rawMaxX - rawMinX);
  const rawH = Math.max(1, rawMaxY - rawMinY);
  const rasterSide = 2048;
  const scale = Math.min(2, rasterSide / Math.max(rawW, rawH));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.ceil(rawW * scale) + 4);
  canvas.height = Math.max(1, Math.ceil(rawH * scale) + 4);
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const bg = ctx.getImageData(0, 0, 1, 1).data;
  ctx.setTransform(scale, 0, 0, scale, 2 - rawMinX * scale, 2 - rawMinY * scale);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const stroke of strokes) {
    drawStroke(ctx, stroke.eraser ? { ...stroke, eraser: false, color: paper } : stroke, theme);
  }
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  let minX = width, minY = height, maxX = -1, maxY = -1;
  for (let y = 0; y < height; y++) {
    for (let x = 0, i = (y * width) * 4; x < width; x++, i += 4) {
      const colorDelta = Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]);
      if (colorDelta < 48) continue;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (maxX < minX || maxY < minY) return null;
  const margin = 2 / scale;
  return {
    x: rawMinX + (minX - 2) / scale - margin,
    y: rawMinY + (minY - 2) / scale - margin,
    width: (maxX - minX + 1) / scale + margin * 2,
    height: (maxY - minY + 1) / scale + margin * 2,
  };
}

/**
 * Доска на canvas: фон, сетка и цвет из темы.
 * Штрихи хранятся в мировых координатах — так работают зум, паннинг и undo/redo.
 */
const Whiteboard = forwardRef(function Whiteboard(
  {
    onInk,
    onStrokeEnd,
    onHistory,
    onView,
    active = true,
    tool = "pen",
    color = "#111111",
    theme = "light",
    paper = "#fff",
    grid = false,
    gridStyle = "lines",
    gridColor = "rgba(0,0,0,0.08)",
    eraser = false,
    strokeThickness = BASE,
    eraserThickness = BASE * ERASER_RATIO,
    readPressure = true,
    penSmoothing = 0,
    errorBoxes = [],
    showYashchenkoPhotos = true,
    onErrorDismiss = null,
    lockSnapshot = false,
    loading = false,
  },
  ref
) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const tailRef = useRef(null); // последнее звено живого штриха
  const lastPenAt = useRef(-Infinity);
  const penCursorRef = useRef(null);
  const eraserCursorRef = useRef(null);
  const ctxRef = useRef(null);
  const snapshotBoundsRef = useRef(null);
  const dprRef = useRef(1);
  const strokesRef = useRef([]);
  const inkBoundsRef = useRef(null);
  const redoRef = useRef([]);
  const viewRef = useRef({ scale: 1, tx: 0, ty: 0 });
  const renderedViewRef = useRef({ scale: 1, tx: 0, ty: 0 });
  const drawing = useRef(null);
  const panning = useRef(null);
  const gesture = useRef(null);
  const pointers = useRef(new Map());
  const blockTouch = useRef(false);
  const sawPen = useRef(false);
  const spaceRef = useRef(false);
  const zoomAnimation = useRef(0);
  const frameRef = useRef(0);

  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const [, setVersion] = useState(0);
  const [activeError, setActiveError] = useState("");
  const [showExplain, setShowExplain] = useState(false);
  const [, forceSpace] = useState(0);
  // Новая проверка (пустой список) закрывает окно прошлой.
  useEffect(() => {
    if (!errorBoxes.length) setActiveError("");
  }, [errorBoxes]);

  const bump = () => setVersion((v) => v + 1);

  // Pointer events use viewport pixels; board view uses wrapper CSS pixels.
  // Normalize through wrapper bounds so outer CSS zoom/scale cannot skew input.
  const clientToBoard = (clientX, clientY) => {
    const wrap = wrapRef.current;
    if (!wrap) return { x: clientX, y: clientY };
    const rect = wrap.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (wrap.clientWidth / (rect.width || wrap.clientWidth || 1)),
      y: (clientY - rect.top) * (wrap.clientHeight / (rect.height || wrap.clientHeight || 1)),
    };
  };

  useEffect(() => {
    if (!eraser && eraserCursorRef.current) eraserCursorRef.current.style.visibility = "hidden";
    if ((eraser || tool === "hand") && penCursorRef.current) penCursorRef.current.style.visibility = "hidden";
  }, [eraser, tool]);

  const notifyHistory = () => {
    onHistory?.({
      canUndo: strokesRef.current.length > 0,
      canRedo: redoRef.current.length > 0,
      empty: strokesRef.current.length === 0,
    });
  };

  const clearTail = () => {
    const tail = tailRef.current;
    const ctx = tail?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, tail.width, tail.height);
  };

  const redraw = () => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
    clearTail();
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;
    const dpr = dprRef.current;
    const v = viewRef.current;
    const previous = renderedViewRef.current;
    renderedViewRef.current = { ...v };
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * v.scale, 0, 0, dpr * v.scale, dpr * v.tx, dpr * v.ty);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Штрихи за пределами экрана не рисуем.
    const left = -v.tx / v.scale;
    const top = -v.ty / v.scale;
    const right = left + canvas.width / dpr / v.scale;
    const bottom = top + canvas.height / dpr / v.scale;
    for (const s of strokesRef.current) {
      const b = prepareStroke(s).bounds;
      if (b && (b.maxX < left || b.minX > right || b.maxY < top || b.minY > bottom)) continue;
      drawStroke(ctx, s, theme);
    }
    ctx.globalCompositeOperation = "source-over";
    setView((current) => current.scale === v.scale && current.tx === v.tx && current.ty === v.ty ? current : v);
    if (previous.scale !== v.scale) onView?.({ scale: v.scale });
  };

  useEffect(() => {
    redraw();
  }, [theme]);

  // Не чаще одной перерисовки за кадр, сколько бы событий ни пришло.
  const requestRedraw = () => {
    if (!frameRef.current) frameRef.current = requestAnimationFrame(redraw);
  };

  // Границы записи считаем по точкам: чтение пикселей холста тормозило каждый отрыв пера.
  const measureInkBounds = () => {
    let box = null;
    for (const s of strokesRef.current) {
      const b = s.eraser ? null : prepareStroke(s).bounds;
      if (!b) continue;
      box = box
        ? { minX: Math.min(box.minX, b.minX), minY: Math.min(box.minY, b.minY), maxX: Math.max(box.maxX, b.maxX), maxY: Math.max(box.maxY, b.maxY) }
        : b;
    }
    inkBoundsRef.current = box;
  };

  const setup = () => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    dprRef.current = dpr;
    canvas.width = Math.max(1, Math.floor(wrap.clientWidth * dpr));
    canvas.height = Math.max(1, Math.floor(wrap.clientHeight * dpr));
    if (tailRef.current) {
      tailRef.current.width = canvas.width;
      tailRef.current.height = canvas.height;
    }
    // Без willReadFrequently: этот флаг отключает GPU-отрисовку.
    ctxRef.current = canvas.getContext("2d");
    redraw();
    onView?.({ scale: viewRef.current.scale });
  };

  useEffect(() => {
    setup();
    const wrap = wrapRef.current;
    if (!wrap || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => setup());
    ro.observe(wrap);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => {
    cancelAnimationFrame(zoomAnimation.current);
    cancelAnimationFrame(frameRef.current);
    frameRef.current = 0;
  }, []);

  const clampView = (next) => {
    const canvas = canvasRef.current;
    const bounds = inkBoundsRef.current;
    if (canvas && bounds) {
      const clampAxis = (pos, size, min, max) => {
        const margin = (size / next.scale) * 3;
        const a = size - (max + margin) * next.scale;
        const b = -(min - margin) * next.scale;
        return Math.max(Math.min(a, b), Math.min(Math.max(a, b), pos));
      };
      next = { ...next, tx: clampAxis(next.tx, canvas.clientWidth, bounds.minX, bounds.maxX), ty: clampAxis(next.ty, canvas.clientHeight, bounds.minY, bounds.maxY) };
    }
    return next;
  };

  const previewView = (next) => {
    viewRef.current = clampView(next);
    requestRedraw();
  };

  // Дорисовать отложенный кадр сразу: перед новым штрихом или в конце жеста.
  const commitView = () => {
    cancelAnimationFrame(zoomAnimation.current);
    zoomAnimation.current = 0;
    if (frameRef.current) redraw();
  };

  // Сдвиг считаем от прошлого события, масштаб берём текущий: зум во время панорамы не теряется.
  const panTo = (pan, x, y) => {
    const v = viewRef.current;
    previewView({ scale: v.scale, tx: v.tx + x - pan.x, ty: v.ty + y - pan.y });
    pan.x = x;
    pan.y = y;
  };

  const finishPan = (pan, clientX, clientY) => {
    if (pan) panTo(pan, clientX, clientY);
    commitView();
    panning.current = null;
  };

  const zoomAt = (factor, cx, cy) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const v = viewRef.current;
    const scale = clampScale(v.scale * factor);
    if (scale === v.scale) return;
    const px = cx ?? canvas.clientWidth / 2;
    const py = cy ?? canvas.clientHeight / 2;
    previewView({
      scale,
      tx: px - (px - v.tx) * (scale / v.scale),
      ty: py - (py - v.ty) * (scale / v.scale),
    });
  };

  // Колесо — зум к курсору. native listener, чтобы можно было preventDefault.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const onWheel = (e) => {
      if (!active) return;
      e.preventDefault();
      if (zoomAnimation.current) cancelAnimationFrame(zoomAnimation.current);
      zoomAnimation.current = 0;
      const point = clientToBoard(e.clientX, e.clientY);
      zoomAt(Math.exp(-e.deltaY * 0.0015), point.x, point.y);
    };
    canvas.addEventListener("wheel", onWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", onWheel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  // Пробел + Ctrl/Cmd+Z. Работают, только когда доска открыта.
  useEffect(() => {
    if (!active) return undefined;
    const down = (e) => {
      if (isTyping(e.target)) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (!spaceRef.current) {
          spaceRef.current = true;
          forceSpace((v) => v + 1);
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyZ") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.code === "KeyY") {
        e.preventDefault();
        redo();
      }
    };
    const up = (e) => {
      if (e.code === "Space") {
        spaceRef.current = false;
        forceSpace((v) => v + 1);
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const toWorld = (clientX, clientY) => {
    const point = clientToBoard(clientX, clientY);
    const v = viewRef.current;
    return { x: (point.x - v.tx) / v.scale, y: (point.y - v.ty) / v.scale };
  };

  const paintStroke = (stroke, ctx = ctxRef.current) => {
    const dpr = dprRef.current;
    const v = viewRef.current;
    ctx.setTransform(dpr * v.scale, 0, 0, dpr * v.scale, dpr * v.tx, dpr * v.ty);
    drawStroke(ctx, stroke, theme);
    ctx.globalCompositeOperation = "source-over";
  };

  // Живое письмо совпадает с итогом: после отрыва пера линия не смещается.
  const paintLive = (stroke) => {
    const { done, tail } = liveSegments(stroke.points, stroke.smoothing);
    if (done) paintStroke({ ...stroke, points: done });
    clearTail();
    const ctx = tailRef.current?.getContext("2d");
    if (tail && ctx) paintStroke({ ...stroke, points: tail }, ctx);
  };

  const animateView = (target) => {
    cancelAnimationFrame(zoomAnimation.current);
    const from = { ...viewRef.current };
    const started = performance.now();
    const duration = 220;
    const frame = (now) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - t) ** 3;
      previewView({
        scale: from.scale + (target.scale - from.scale) * eased,
        tx: from.tx + (target.tx - from.tx) * eased,
        ty: from.ty + (target.ty - from.ty) * eased,
      });
      if (t < 1) zoomAnimation.current = requestAnimationFrame(frame);
      else {
        zoomAnimation.current = 0;
        commitView();
      }
    };
    zoomAnimation.current = requestAnimationFrame(frame);
  };
  const zoomButton = (factor) => {
    const v = viewRef.current;
    const scale = clampScale(v.scale * factor);
    const canvas = canvasRef.current;
    if (!canvas || scale === v.scale) return;
    const cx = canvas.clientWidth / 2;
    const cy = canvas.clientHeight / 2;
    animateView({ scale, tx: cx - (cx - v.tx) * (scale / v.scale), ty: cy - (cy - v.ty) * (scale / v.scale) });
  };
  const zoomIn = () => zoomButton(1.2);
  const zoomOut = () => zoomButton(1 / 1.2);
  const resetZoom = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const v = viewRef.current;
    const scale = 1;
    const cx = canvas.clientWidth / 2;
    const cy = canvas.clientHeight / 2;
    animateView({ scale, tx: cx - (cx - v.tx) * (scale / v.scale), ty: cy - (cy - v.ty) * (scale / v.scale) });
  };

  const undo = () => {
    const strokes = strokesRef.current;
    if (!strokes.length) return;
    if (drawing.current) return;
    redoRef.current.push(strokes.pop());
    redraw();
    measureInkBounds();
    notifyHistory();
    bump();
  };

  const redo = () => {
    if (drawing.current) return;
    const item = redoRef.current.pop();
    if (!item) return;
    strokesRef.current.push(item);
    redraw();
    measureInkBounds();
    notifyHistory();
    bump();
  };

  const clear = () => {
    strokesRef.current = [];
    redoRef.current = [];
    drawing.current = null;
    panning.current = null;
    gesture.current = null;
    inkBoundsRef.current = null;
    redraw();
    notifyHistory();
    bump();
  };

  const abortStroke = () => {
    if (!drawing.current) return;
    const strokes = strokesRef.current;
    const idx = strokes.indexOf(drawing.current.stroke);
    if (idx >= 0) strokes.splice(idx, 1);
    drawing.current = null;
    redraw();
    notifyHistory();
  };

  const beginPan = (e) => {
    e.preventDefault();
    const point = clientToBoard(e.clientX, e.clientY);
    panning.current = { id: e.pointerId, x: point.x, y: point.y };
  };

  const beginStroke = (e) => {
    const pt = toWorld(e.clientX, e.clientY);
    const b = snapshotBoundsRef.current;
    const strokeWidth = Math.max(0.4, widthFor(e, eraser, strokeThickness, eraserThickness, readPressure));
    if (lockSnapshot && touchesBounds(pt, b, strokeWidth / 2)) return;
    e.preventDefault();
    onInk?.();
    const stroke = {
      color,
      eraser,
      width: strokeWidth,
      smoothing: eraser ? 0 : penSmoothing,
      points: [{ ...pt, w: strokeWidth }],
      start: pt,
    };
    strokesRef.current.push(stroke);
    redoRef.current = [];
    drawing.current = { id: e.pointerId, kind: e.pointerType, stroke };
    paintStroke(stroke);
    notifyHistory();
    bump();
  };

  const startGesture = () => {
    const touches = [...pointers.current.values()].filter((p) => p.type === "touch");
    if (touches.length < 2) return;
    abortStroke();
    if (panning.current) {
      const panPointer = pointers.current.get(panning.current.id);
      finishPan(panning.current, panPointer?.x ?? panning.current.x, panPointer?.y ?? panning.current.y);
    }
    blockTouch.current = true;
    const [a, b] = touches;
    const v = viewRef.current;
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    gesture.current = {
      dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      view: { ...v },
      world: { x: (cx - v.tx) / v.scale, y: (cy - v.ty) / v.scale },
    };
  };

  const moveGesture = () => {
    const g = gesture.current;
    if (!g) return;
    const touches = [...pointers.current.values()].filter((p) => p.type === "touch");
    if (touches.length < 2) return;
    const [a, b] = touches;
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    const scale = clampScale(g.view.scale * (dist / g.dist));
    previewView({
      scale,
      tx: cx - g.world.x * scale,
      ty: cy - g.world.y * scale,
    });
  };

  const down = (e) => {
    commitView();
    const point = clientToBoard(e.clientX, e.clientY);
    pointers.current.set(e.pointerId, { type: e.pointerType, x: point.x, y: point.y });
    try { canvasRef.current.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const touchCount = [...pointers.current.values()].filter((p) => p.type === "touch").length;

    if (e.pointerType === "touch" && touchCount >= 2) {
      e.preventDefault();
      if (sawPen.current && drawing.current?.kind === "pen") return;
      startGesture();
      return;
    }
    if (e.pointerType === "pen") sawPen.current = true;
    if (e.pointerType === "touch" && blockTouch.current) return;
    if (sawPen.current && e.pointerType === "touch") return; // ладонь после стилуса
    if (e.pointerType !== "touch" && e.button !== 0 && e.button !== 1) return;

    if (tool === "hand" || spaceRef.current || e.button === 1) {
      beginPan(e);
      return;
    }
    beginStroke(e);
  };

  const move = (e) => {
    let boardPoint = null;
    if (pointers.current.has(e.pointerId)) {
      const p = pointers.current.get(e.pointerId);
      boardPoint = clientToBoard(e.clientX, e.clientY);
      p.x = boardPoint.x;
      p.y = boardPoint.y;
    }

    const p = panning.current;
    const movingPan = p && p.id === e.pointerId;

    const wrapper = wrapRef.current;
    const rect = wrapper.getBoundingClientRect();
    const scaleX = wrapper.offsetWidth / rect.width || 1;
    const scaleY = wrapper.offsetHeight / rect.height || 1;
    // После отрыва пера система может прислать «мышь» из другого места: кружок её не слушает.
    if (e.pointerType === "pen") lastPenAt.current = e.timeStamp;
    const moveCursor = e.pointerType !== "touch" && !isGhostMouse(e);
    if (moveCursor && penCursorRef.current) {
      penCursorRef.current.style.left = `${e.clientX}px`;
      penCursorRef.current.style.top = `${e.clientY}px`;
      penCursorRef.current.style.width = `${strokeThickness * viewRef.current.scale / scaleX}px`;
      penCursorRef.current.style.height = `${strokeThickness * viewRef.current.scale / scaleY}px`;
      penCursorRef.current.style.visibility = !eraser && tool !== "hand" && !spaceRef.current ? "visible" : "hidden";
    }
    if (moveCursor && eraserCursorRef.current) {
      eraserCursorRef.current.style.left = `${e.clientX}px`;
      eraserCursorRef.current.style.top = `${e.clientY}px`;
      eraserCursorRef.current.style.width = `${eraserThickness * viewRef.current.scale / scaleX}px`;
      eraserCursorRef.current.style.height = `${eraserThickness * viewRef.current.scale / scaleY}px`;
      eraserCursorRef.current.style.visibility = eraser ? "visible" : "hidden";
    }

    const d = drawing.current;
    if (d && d.id === e.pointerId) {
      e.preventDefault();
      const pt = toWorld(e.clientX, e.clientY);
      const target = Math.max(0.4, widthFor(e, eraser, strokeThickness, eraserThickness, readPressure));
      if (e.shiftKey) {
        const snapped = { ...snapLine(d.stroke.start, pt), w: d.stroke.width };
        d.stroke.points = [d.stroke.start, snapped];
        requestRedraw();
      } else {
        const pts = d.stroke.points;
        const last = pts[pts.length - 1];
        const b = snapshotBoundsRef.current;
        if (lockSnapshot && touchesBounds(pt, b, d.stroke.width / 2)) {
          drawing.current = null;
          redraw();
          onStrokeEnd?.();
          measureInkBounds();
          bump();
          return;
        }
        if (Math.hypot(pt.x - last.x, pt.y - last.y) < 0.4) return;
        // Нажим сглаживаем, иначе ширина дрожит от шума пера.
        const w = d.kind === "pen" ? last.w * 0.55 + target * 0.45 : target;
        const point = { x: pt.x, y: pt.y, w };
        pts.push(point);
        d.stroke.width = Math.max(d.stroke.width, w);
        paintLive(d.stroke);
      }
      return;
    }

    if (movingPan) {
      e.preventDefault();
      const point = boardPoint || clientToBoard(e.clientX, e.clientY);
      panTo(p, point.x, point.y);
      return;
    }
    if (gesture.current) {
      e.preventDefault();
      moveGesture();
    }

  };

  const isGhostMouse = (e) => e.pointerType === "mouse" && e.timeStamp - lastPenAt.current < 500;

  const hideCursors = () => {
    if (penCursorRef.current) penCursorRef.current.style.visibility = "hidden";
    if (eraserCursorRef.current) eraserCursorRef.current.style.visibility = "hidden";
  };

  const up = (e) => {
    if (e.pointerType === "pen") lastPenAt.current = e.timeStamp;
    pointers.current.delete(e.pointerId);
    const touchLeft = [...pointers.current.values()].filter((p) => p.type === "touch").length;

    const d = drawing.current;
    if (d && d.id === e.pointerId) {
      drawing.current = null;
      try { canvasRef.current.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
      redraw();
      onStrokeEnd?.();
      measureInkBounds();
      bump();
    }
    if (panning.current?.id === e.pointerId) {
      const point = clientToBoard(e.clientX, e.clientY);
      finishPan(panning.current, point.x, point.y);
    }
    if (touchLeft < 2 && gesture.current) {
      gesture.current = null;
      commitView();
    }
    if (touchLeft === 0) blockTouch.current = false;
  };

  useImperativeHandle(ref, () => ({
    clear,
    undo,
    redo,
    zoomIn,
    zoomOut,
    resetZoom,
    isEmpty: () => strokesRef.current.length === 0,
    getStrokes: () => strokesRef.current,
    /** Восстановить сохранённое решение; история проверки начинается заново. */
    setStrokes(next) {
      strokesRef.current = (Array.isArray(next) ? next : []).filter((s) => s && Array.isArray(s.points) && s.points.length);
      redoRef.current = [];
      drawing.current = null;
      panning.current = null;
      gesture.current = null;
      inkBoundsRef.current = null;
      redraw();
      measureInkBounds();
      notifyHistory();
      bump();
    },
    /** Композит на фоне темы — иначе светлые штрихи на тёмной доске исчезнут в JPEG. */
    snapshot() {
      const strokes = strokesRef.current;
      const ink = visibleInkBounds(strokes, paper, theme);
      if (!ink) return null;
      const size = 1400;
      const pad = 56;
      const scale = (size - pad * 2) / Math.max(ink.width, ink.height, 1);
      const padWorld = pad / scale;
      const bounds = {
        x: ink.x - padWorld,
        y: ink.y - padWorld,
        width: ink.width + padWorld * 2,
        height: ink.height + padWorld * 2,
      };
      const out = document.createElement("canvas");
      out.width = Math.max(1, Math.round(bounds.width * scale));
      out.height = Math.max(1, Math.round(bounds.height * scale));
      const ctx = out.getContext("2d");
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, size, size);
      snapshotBoundsRef.current = { ...bounds, widthPx: out.width, heightPx: out.height, pad, scale };
      ctx.setTransform(scale, 0, 0, scale, (pad - bounds.x * scale), (pad - bounds.y * scale));
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const stroke of strokes) {
        // Export onto opaque background: destination-out would become transparent,
        // then scaledImageDataUrl would composite those pixels as white.
        drawStroke(ctx, stroke.eraser ? { ...stroke, eraser: false, color: paper } : stroke, theme);
      }
      ctx.globalCompositeOperation = "source-over";
      return out;
    },
    mapSnapshotBox(box) {
      const bounds = snapshotBoundsRef.current;
      if (!bounds || !box) return null;
      // Model bbox is relative to exported rectangle, including its safety margin.
      const worldX = bounds.x + (box.x * bounds.widthPx - bounds.pad) / bounds.scale;
      const worldY = bounds.y + (box.y * bounds.heightPx - bounds.pad) / bounds.scale;
      const worldWidth = box.width * bounds.widthPx / bounds.scale;
      const worldHeight = box.height * bounds.heightPx / bounds.scale;
      return { x: worldX, y: worldY, width: worldWidth, height: worldHeight };
    },
    snapshotRegion() {
      const b = snapshotBoundsRef.current;
      return b ? { x: b.x, y: b.y, width: b.width, height: b.height } : null;
    },
  }));

  const cursor = tool === "hand" || spaceRef.current ? "grab" : "none";
  const wrapperRect = wrapRef.current?.getBoundingClientRect();
  const cursorScaleX = wrapRef.current && wrapperRect?.width
    ? wrapRef.current.offsetWidth / wrapperRect.width
    : 1;
  const cursorScaleY = wrapRef.current && wrapperRect?.height
    ? wrapRef.current.offsetHeight / wrapperRect.height
    : 1;

  // Подсветки ошибок живут на доске, окно Ященко открывается по нажатию на подсветку.
  const renderError = () => {
    if (!errorBoxes.length) return null;
    const boardW = wrapRef.current?.clientWidth || window.innerWidth || 360;
    const boardH = wrapRef.current?.clientHeight || window.innerHeight || 640;
    const maxBubbleW = Math.min(420, boardW - 24);
    const pad = 4;
    const rects = errorBoxes.map((errorBox, index) => {
      const key = `${index}:${errorBox.x}:${errorBox.y}:${errorBox.width}:${errorBox.height}:${errorBox.comment || ""}`;
      const left = view.tx + errorBox.x * view.scale;
      const top = view.ty + errorBox.y * view.scale;
      const width = Math.max(1, errorBox.width * view.scale);
      const height = Math.max(1, errorBox.height * view.scale);
      // Отступ и минимум, чтобы крошечный bbox не выглядел точкой.
      return {
        errorBox,
        key,
        left: left - pad,
        top: top - pad,
        width: Math.max(12, width + pad * 2),
        height: Math.max(12, height + pad * 2),
      };
    });
    const gap = 12;
    const minBubble = Math.min(240, maxBubbleW);
    const active = rects.find((r) => r.key === activeError) || null;
    const side = active && boardW - (active.left + active.width) - gap >= minBubble ? "right"
      : active && active.left - gap >= minBubble ? "left"
        : "below";
    const actionStyle = { padding: 0, border: 0, background: "none", color: "#555", fontFamily: "inherit", fontSize: 11, textDecoration: "underline", cursor: "pointer" };

    let bubble = null;
    if (active && active.errorBox.comment) {
      const { errorBox, left, top, width } = active;
      const mood = errorBox.severity === "high" ? "insane" : errorBox.severity === "low" ? "angry" : "mad";
      const face = errorBox.face || `/images/yashchenko/yashchenko_${mood}.webp`;
      const fallback = { insane: "🤯", angry: "😠", mad: "😡" }[mood];
      const topClamped = Math.max(12, Math.min(top, boardH - 120));
      const belowLeft = Math.max(12, Math.min(left + width / 2 - 18, boardW - Math.min(maxBubbleW, 240)));
      const bubbleTop = side === "below" ? Math.min(top + active.height + gap, boardH - 120) : topClamped;
      const bubblePos = side === "right"
        ? { left: active.left + active.width + gap, top: bubbleTop }
        : side === "left"
          ? { right: boardW - active.left + gap, top: bubbleTop }
          : { left: belowLeft, top: bubbleTop };
      const bubbleW = side === "below"
        ? Math.min(maxBubbleW, boardW - belowLeft - 12)
        : Math.min(maxBubbleW, side === "right" ? boardW - active.left - active.width - gap - 12 : active.left - gap - 12);

      bubble = (
        <div style={{ position: "absolute", ...bubblePos, maxWidth: bubbleW, zIndex: 4, filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.22))" }}>
          <div style={{ position: "relative", maxHeight: Math.max(140, boardH - bubbleTop - 16), overflowY: "auto", padding: "10px 12px", borderRadius: 14, background: "#fff", border: "1px solid rgba(0,0,0,0.12)", color: "#111", fontFamily: "inherit" }}>
            <button
              type="button"
              onClick={() => setActiveError("")}
              aria-label="Закрыть комментарий"
              style={{ position: "absolute", top: 4, right: 4, width: 24, height: 24, display: "grid", placeItems: "center", padding: 0, border: 0, borderRadius: 999, background: "none", color: "#666", cursor: "pointer" }}
            >
              <X size={14} />
            </button>
            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
              <div style={{ position: "relative", width: 54, height: 54, flexShrink: 0, display: "grid", placeItems: "center", borderRadius: 10, overflow: "hidden", background: "#eee", fontSize: 30 }}>
                {showYashchenkoPhotos ? (
                  <>
                    <img
                      src={face}
                      alt="Ященко"
                      onError={(e) => { e.currentTarget.style.display = "none"; e.currentTarget.nextElementSibling.style.display = "grid"; }}
                      style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <span aria-hidden="true" style={{ display: "none", width: "100%", height: "100%", placeItems: "center" }}>{fallback}</span>
                  </>
                ) : <span aria-hidden="true" style={{ display: "grid", width: "100%", height: "100%", placeItems: "center" }}>{fallback}</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0, paddingRight: 26 }}>
                <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", color: "#888" }}>ЯЩЕНКО</div>
                <MathText
                  text={errorBox.comment}
                  color="#111"
                  style={{ marginTop: 2, fontSize: 13, lineHeight: 1.4, overflowWrap: "anywhere", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
                />
              </div>
            </div>
            {showExplain && errorBox.explain ? (
              <MathText text={errorBox.explain} color="#111" style={{ marginTop: 8, fontSize: 12, lineHeight: 1.45, overflowWrap: "anywhere" }} />
            ) : null}
            <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
              {errorBox.explain ? (
                <button type="button" onClick={() => setShowExplain((v) => !v)} style={actionStyle}>
                  {showExplain ? "Скрыть" : "Объяснить"}
                </button>
              ) : null}
              {onErrorDismiss ? (
                <button type="button" onClick={onErrorDismiss} style={actionStyle}>Это не ошибка</button>
              ) : null}
            </div>
          </div>
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              width: 12,
              height: 12,
              background: "#fff",
              transform: "rotate(45deg)",
              ...(side === "right"
                ? { left: -6, top: 14, borderLeft: "1px solid rgba(0,0,0,0.12)", borderBottom: "1px solid rgba(0,0,0,0.12)" }
                : side === "left"
                  ? { right: -6, top: 14, borderRight: "1px solid rgba(0,0,0,0.12)", borderTop: "1px solid rgba(0,0,0,0.12)" }
                  : { top: -6, left: 14, borderLeft: "1px solid rgba(0,0,0,0.12)", borderTop: "1px solid rgba(0,0,0,0.12)" }),
            }}
          />
        </div>
      );
    }

    return (
      <>
        {rects.map(({ errorBox, key, left, top, width, height }, index) => (
          <button
            key={key}
            type="button"
            onClick={() => { setActiveError(key); setShowExplain(false); }}
            aria-label={`Показать ошибку ${index + 1}`}
            aria-pressed={activeError === key}
            style={{
              position: "absolute",
              left,
              top,
              width,
              height,
              zIndex: 3,
              padding: 0,
              border: 0,
              borderRadius: 6,
              background: errorBox.severity === "high"
                ? "rgba(255, 74, 74, 0.30)"
                : errorBox.severity === "low"
                  ? "rgba(255, 225, 40, 0.34)"
                  : "rgba(255, 157, 36, 0.32)",
              boxShadow: activeError === key ? "0 0 0 2px rgba(0,0,0,0.5)" : "none",
              cursor: "pointer",
            }}
          >
            <span
              aria-hidden="true"
              style={{ position: "absolute", right: -6, top: -6, minWidth: 16, height: 16, padding: "0 3px", borderRadius: 999, background: "#d33", color: "#fff", font: "700 10px/16px system-ui", textAlign: "center", pointerEvents: "none" }}
            >
              {index + 1}
            </span>
          </button>
        ))}
        {bubble}
      </>
    );
  };

  return (
    <>
    <div
      ref={wrapRef}
      style={{ position: "relative", width: "100%", height: "100%", background: paper, overflow: "hidden" }}
    >
      <div style={{ position: "absolute", inset: 0 }}>
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          opacity: grid ? 1 : 0,
          transition: "opacity 220ms ease",
          backgroundImage: gridStyle === "dots" ? `radial-gradient(${gridColor} 1px, transparent 1px)` : `linear-gradient(${gridColor} 1px, transparent 1px), linear-gradient(90deg, ${gridColor} 1px, transparent 1px)`,
          backgroundSize: `${26 * view.scale}px ${26 * view.scale}px`,
          backgroundPosition: `${view.tx}px ${view.ty}px`,
        }}
      />
      {renderError()}
      <canvas
        ref={canvasRef}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onLostPointerCapture={up}
        onPointerLeave={(e) => { up(e); if (!isGhostMouse(e)) hideCursors(); }}
        onAuxClick={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", touchAction: "none", cursor, opacity: loading ? 0 : 1, transition: "opacity 320ms ease" }}
      />
      <canvas ref={tailRef} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} />
      {lockSnapshot && snapshotBoundsRef.current && <div className="whiteboard-checking-aabb" aria-label="Проверяемая область защищена от изменений" style={{ position: "absolute", left: view.tx + snapshotBoundsRef.current.x * view.scale, top: view.ty + snapshotBoundsRef.current.y * view.scale, width: snapshotBoundsRef.current.width * view.scale, height: snapshotBoundsRef.current.height * view.scale, boxSizing: "border-box", border: "2px dashed rgba(255, 190, 40, 0.9)", background: "rgba(255, 190, 40, 0.06)", pointerEvents: "none", zIndex: 1 }} />}
      </div>
    </div>
    {createPortal(
      <>
        <div
          ref={penCursorRef}
          aria-hidden="true"
          style={{ position: "fixed", left: 0, top: 0, width: strokeThickness * view.scale / cursorScaleX, height: strokeThickness * view.scale / cursorScaleY, boxSizing: "border-box", transform: "translate(-50%, -50%)", border: "1px solid rgba(0,0,0,0.9)", borderRadius: "50%", background: "rgba(255,255,255,0.72)", boxShadow: "0 0 0 1px rgba(255,255,255,0.7)", pointerEvents: "none", visibility: "hidden", zIndex: 10000 }}
        />
        <div
          ref={eraserCursorRef}
          aria-hidden="true"
          style={{ position: "fixed", left: 0, top: 0, width: eraserThickness * view.scale / cursorScaleX, height: eraserThickness * view.scale / cursorScaleY, transform: "translate(-50%, -50%)", border: "1px solid rgba(160,160,160,0.8)", borderRadius: "50%", background: "rgba(180,180,180,0.22)", boxShadow: "0 0 0 1px rgba(0,0,0,0.35)", pointerEvents: "none", visibility: "hidden", zIndex: 10000 }}
        />
      </>,
      document.body
    )}
    </>
  );
});

export default Whiteboard;
