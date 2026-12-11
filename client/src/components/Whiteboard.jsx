import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { MoveDiagonal2 } from "lucide-react";
import { clampScale, snapLine } from "../utils/whiteboard";

const BASE = 2.4;
const PEN_MIN = 1.2;
const PEN_MAX = 3.8;
const ERASER_RATIO = 8;
const MAP_MARK = "#888888";

function widthFor(event, eraser, thickness) {
  if (eraser) return (thickness || BASE) * ERASER_RATIO;
  if (event.pointerType !== "pen") return thickness || BASE;
  const p = Number(event.pressure) || 0.5;
  return (PEN_MIN + p * (PEN_MAX - PEN_MIN)) * ((thickness || BASE) / BASE);
}

function touchesBounds(point, bounds, radius = 0) {
  if (!bounds) return false;
  const nearestX = Math.max(bounds.x, Math.min(point.x, bounds.x + bounds.side));
  const nearestY = Math.max(bounds.y, Math.min(point.y, bounds.y + bounds.side));
  return Math.hypot(point.x - nearestX, point.y - nearestY) <= radius;
}

function isTyping(el) {
  const tag = el?.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || el?.isContentEditable;
}

function drawStroke(ctx, s) {
  if (!s.points.length) return;
  const width = s.width;
  ctx.globalCompositeOperation = s.eraser ? "destination-out" : "source-over";
  ctx.strokeStyle = s.eraser ? "#000" : s.color;
  ctx.fillStyle = s.eraser ? "#000" : s.color;
  if (s.points.length === 1) {
    const p = s.points[0];
    ctx.beginPath();
    ctx.arc(p.x, p.y, width / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(s.points[0].x, s.points[0].y);
  if (s.smoothing > 0 && s.points.length > 2) {
    const strength = s.smoothing / 100;
    for (let i = 1; i < s.points.length - 1; i++) {
      const p = s.points[i];
      const n = s.points[i + 1];
      const mx = (p.x + n.x) / 2;
      const my = (p.y + n.y) / 2;
      ctx.quadraticCurveTo(p.x, p.y, mx * strength + p.x * (1 - strength), my * strength + p.y * (1 - strength));
    }
    const last = s.points[s.points.length - 1];
    ctx.lineTo(last.x, last.y);
  } else {
    for (let i = 1; i < s.points.length; i++) ctx.lineTo(s.points[i].x, s.points[i].y);
  }
  ctx.stroke();
}

function visibleInkBounds(strokes, paper) {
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
    drawStroke(ctx, stroke.eraser ? { ...stroke, eraser: false, color: paper } : stroke);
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
    paper = "#fff",
    grid = false,
    gridStyle = "lines",
    gridColor = "rgba(0,0,0,0.08)",
    eraser = false,
    strokeThickness = BASE,
    penSmoothing = 0,
    minimap = false,
    errorBox = null,
    lockSnapshot = false,
  },
  ref
) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const eraserCursorRef = useRef(null);
  const ctxRef = useRef(null);
  const snapshotBoundsRef = useRef(null);
  const dprRef = useRef(1);
  const strokesRef = useRef([]);
  const inkBoundsRef = useRef(null);
  const redoRef = useRef([]);
  const viewRef = useRef({ scale: 1, tx: 0, ty: 0 });
  const drawing = useRef(null);
  const panning = useRef(null);
  const gesture = useRef(null);
  const pointers = useRef(new Map());
  const blockTouch = useRef(false);
  const sawPen = useRef(false);
  const spaceRef = useRef(false);
  const miniRef = useRef(null);
  const miniMapRef = useRef(null);
  const miniDrag = useRef(null);
  const miniResize = useRef(null);
  const zoomAnimation = useRef(0);

  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const [version, setVersion] = useState(0);
  const [miniSize, setMiniSize] = useState({ w: 220, h: 132 });
  const [, forceSpace] = useState(0);

  const bump = () => setVersion((v) => v + 1);

  useEffect(() => {
    if (!eraser && eraserCursorRef.current) eraserCursorRef.current.style.visibility = "hidden";
  }, [eraser]);

  const notifyHistory = () => {
    onHistory?.({
      canUndo: strokesRef.current.length > 0,
      canRedo: redoRef.current.length > 0,
      empty: strokesRef.current.length === 0,
    });
  };

  const redraw = () => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;
    const dpr = dprRef.current;
    const v = viewRef.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * v.scale, 0, 0, dpr * v.scale, dpr * v.tx, dpr * v.ty);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of strokesRef.current) drawStroke(ctx, s);
    ctx.globalCompositeOperation = "source-over";
  };

  const measureInkBounds = () => {
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;
    const { width, height } = canvas;
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let minX = width, minY = height, maxX = -1, maxY = -1;
    for (let y = 0; y < height; y++) {
      for (let x = 0, i = (y * width) * 4 + 3; x < width; x++, i += 4) {
        if (pixels[i] === 0) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
    if (maxX < 0) { inkBoundsRef.current = null; }
    else {
      const v = viewRef.current;
      const dpr = dprRef.current;
      inkBoundsRef.current = {
        minX: (minX / dpr - v.tx) / v.scale,
        minY: (minY / dpr - v.ty) / v.scale,
        maxX: (maxX / dpr - v.tx) / v.scale,
        maxY: (maxY / dpr - v.ty) / v.scale,
      };
    }
  };

  const setup = () => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    dprRef.current = dpr;
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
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

  const applyView = (next) => {
    const canvas = canvasRef.current;
    const points = strokesRef.current.filter((s) => !s.eraser).flatMap((s) => s.points);
    if (canvas && points.length) {
      const bounds = points.reduce((b, p) => ({ minX: Math.min(b.minX, p.x), minY: Math.min(b.minY, p.y), maxX: Math.max(b.maxX, p.x), maxY: Math.max(b.maxY, p.y) }), { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity });
      const clampAxis = (pos, size, min, max) => {
        const margin = (size / next.scale) * 3;
        const a = size - (max + margin) * next.scale;
        const b = -(min - margin) * next.scale;
        return Math.max(Math.min(a, b), Math.min(Math.max(a, b), pos));
      };
      next = { ...next, tx: clampAxis(next.tx, canvas.clientWidth, bounds.minX, bounds.maxX), ty: clampAxis(next.ty, canvas.clientHeight, bounds.minY, bounds.maxY) };
    }
    viewRef.current = next;
    setView(next);
    redraw();
    onView?.({ scale: next.scale });
    bump();
  };

  const zoomAt = (factor, cx, cy) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const v = viewRef.current;
    const scale = clampScale(v.scale * factor);
    if (scale === v.scale) return;
    const rect = canvas.getBoundingClientRect();
    const px = cx ?? rect.width / 2;
    const py = cy ?? rect.height / 2;
    applyView({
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
      const rect = canvas.getBoundingClientRect();
      zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - rect.left, e.clientY - rect.top);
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
    const rect = canvasRef.current.getBoundingClientRect();
    const v = viewRef.current;
    return { x: (clientX - rect.left - v.tx) / v.scale, y: (clientY - rect.top - v.ty) / v.scale };
  };

  const paintStroke = (stroke) => {
    const ctx = ctxRef.current;
    const dpr = dprRef.current;
    const v = viewRef.current;
    ctx.setTransform(dpr * v.scale, 0, 0, dpr * v.scale, dpr * v.tx, dpr * v.ty);
    drawStroke(ctx, stroke);
    ctx.globalCompositeOperation = "source-over";
  };

  const animateView = (target) => {
    cancelAnimationFrame(zoomAnimation.current);
    const from = { ...viewRef.current };
    const started = performance.now();
    const duration = 220;
    const frame = (now) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - t) ** 3;
      applyView({
        scale: from.scale + (target.scale - from.scale) * eased,
        tx: from.tx + (target.tx - from.tx) * eased,
        ty: from.ty + (target.ty - from.ty) * eased,
      });
      if (t < 1) zoomAnimation.current = requestAnimationFrame(frame);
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
    panning.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, tx: viewRef.current.tx, ty: viewRef.current.ty };
  };

  const beginStroke = (e) => {
    const pt = toWorld(e.clientX, e.clientY);
    const b = snapshotBoundsRef.current;
    const strokeWidth = Math.max(0.4, widthFor(e, eraser, strokeThickness));
    if (lockSnapshot && touchesBounds(pt, b, strokeWidth / 2)) return;
    e.preventDefault();
    onInk?.();
    const stroke = {
      color,
      eraser,
      width: strokeWidth,
      smoothing: eraser ? 0 : penSmoothing,
      points: [pt],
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
    panning.current = null;
    blockTouch.current = true;
    const [a, b] = touches;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const v = viewRef.current;
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    gesture.current = {
      dist: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
      view: { ...v },
      world: { x: (cx - rect.left - v.tx) / v.scale, y: (cy - rect.top - v.ty) / v.scale },
    };
  };

  const moveGesture = () => {
    const g = gesture.current;
    if (!g) return;
    const touches = [...pointers.current.values()].filter((p) => p.type === "touch");
    if (touches.length < 2) return;
    const [a, b] = touches;
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const cx = (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const dist = Math.max(1, Math.hypot(a.x - b.x, a.y - b.y));
    const scale = clampScale(g.view.scale * (dist / g.dist));
    applyView({
      scale,
      tx: cx - rect.left - g.world.x * scale,
      ty: cy - rect.top - g.world.y * scale,
    });
  };

  const down = (e) => {
    pointers.current.set(e.pointerId, { type: e.pointerType, x: e.clientX, y: e.clientY });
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
    if (eraserCursorRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      eraserCursorRef.current.style.left = `${e.clientX - rect.left}px`;
      eraserCursorRef.current.style.top = `${e.clientY - rect.top}px`;
      eraserCursorRef.current.style.visibility = eraser ? "visible" : "hidden";
    }
    if (pointers.current.has(e.pointerId)) {
      const p = pointers.current.get(e.pointerId);
      p.x = e.clientX;
      p.y = e.clientY;
    }

    const d = drawing.current;
    if (d && d.id === e.pointerId) {
      e.preventDefault();
      const pt = toWorld(e.clientX, e.clientY);
      if (e.shiftKey) {
        const snapped = snapLine(d.stroke.start, pt);
        d.stroke.points = [d.stroke.start, snapped];
        redraw();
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
        pts.push(pt);
        paintStroke({ ...d.stroke, points: [last, pt] });
      }
      return;
    }

    const p = panning.current;
    if (p && p.id === e.pointerId) {
      e.preventDefault();
      applyView({ scale: viewRef.current.scale, tx: p.tx + e.clientX - p.sx, ty: p.ty + e.clientY - p.sy });
      return;
    }

    if (gesture.current) {
      e.preventDefault();
      moveGesture();
    }
  };

  const up = (e) => {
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
    if (panning.current?.id === e.pointerId) panning.current = null;
    if (touchLeft < 2) gesture.current = null;
    if (touchLeft === 0) blockTouch.current = false;
  };

  const miniFromEvent = (e) => {
    const m = miniMapRef.current;
    const mini = miniRef.current;
    const canvas = canvasRef.current;
    if (!m || !mini || !canvas) return;
    const rect = mini.getBoundingClientRect();
    const wx = m.x0 + (e.clientX - rect.left - m.ox) / m.k;
    const wy = m.y0 + (e.clientY - rect.top - m.oy) / m.k;
    const mainRect = canvas.getBoundingClientRect();
    const v = viewRef.current;
    applyView({ scale: v.scale, tx: mainRect.width / 2 - wx * v.scale, ty: mainRect.height / 2 - wy * v.scale });
  };

  const miniDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    miniDrag.current = e.pointerId;
    miniRef.current.setPointerCapture(e.pointerId);
    miniFromEvent(e);
  };
  const miniMove = (e) => {
    if (miniDrag.current !== e.pointerId) return;
    e.preventDefault();
    miniFromEvent(e);
  };
  const miniUp = (e) => {
    if (miniDrag.current !== e.pointerId) return;
    miniDrag.current = null;
    try { miniRef.current.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
  };

  const miniResizeDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    miniResize.current = { id: e.pointerId, x: e.clientX, y: e.clientY, ...miniSize };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const miniResizeMove = (e) => {
    const r = miniResize.current;
    if (!r || r.id !== e.pointerId) return;
    setMiniSize({ w: Math.max(120, Math.min(320, r.w - (e.clientX - r.x))), h: Math.max(84, Math.min(240, r.h - (e.clientY - r.y))) });
  };
  const miniResizeUp = (e) => {
    if (miniResize.current?.id === e.pointerId) miniResize.current = null;
  };

  // Мини-карта: контент + текущий вьюпорт.
  useEffect(() => {
    if (!minimap) return;
    const mini = miniRef.current;
    const canvas = canvasRef.current;
    if (!mini || !canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = mini.clientWidth;
    const h = mini.clientHeight;
    mini.width = Math.max(1, Math.floor(w * dpr));
    mini.height = Math.max(1, Math.floor(h * dpr));
    const ctx = mini.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, w, h);

    const v = viewRef.current;
    const mainRect = canvas.getBoundingClientRect();
    const vx0 = -v.tx / v.scale;
    const vy0 = -v.ty / v.scale;
    const vx1 = (mainRect.width - v.tx) / v.scale;
    const vy1 = (mainRect.height - v.ty) / v.scale;

    let x0 = Infinity;
    let y0 = Infinity;
    let x1 = -Infinity;
    let y1 = -Infinity;
    for (const s of strokesRef.current) {
      for (const p of s.points) {
        if (p.x < x0) x0 = p.x;
        if (p.y < y0) y0 = p.y;
        if (p.x > x1) x1 = p.x;
        if (p.y > y1) y1 = p.y;
      }
    }
    if (!Number.isFinite(x0)) { x0 = 0; y0 = 0; x1 = mainRect.width / v.scale; y1 = mainRect.height / v.scale; }
    const minW = Math.max(1000, mainRect.width / v.scale);
    const minH = Math.max(700, mainRect.height / v.scale);
    if (x1 - x0 < minW) { const mid = (x0 + x1) / 2; x0 = mid - minW / 2; x1 = mid + minW / 2; }
    if (y1 - y0 < minH) { const mid = (y0 + y1) / 2; y0 = mid - minH / 2; y1 = mid + minH / 2; }
    const pad = 7;
    const bw = Math.max(1, x1 - x0);
    const bh = Math.max(1, y1 - y0);
    const k = Math.min((w - pad * 2) / bw, (h - pad * 2) / bh);
    const ox = pad + (w - pad * 2 - bw * k) / 2;
    const oy = pad + (h - pad * 2 - bh * k) / 2;
    const X = (x) => ox + (x - x0) * k;
    const Y = (y) => oy + (y - y0) * k;
    miniMapRef.current = { x0, y0, k, ox, oy };

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const s of strokesRef.current) {
      if (!s.points.length) continue;
      ctx.strokeStyle = s.eraser ? paper : s.color;
      ctx.fillStyle = s.eraser ? paper : s.color;
      const miniWidth = s.width * k;
      ctx.lineWidth = Math.max(1, miniWidth);
      if (s.points.length === 1) {
        ctx.beginPath();
        ctx.arc(X(s.points[0].x), Y(s.points[0].y), Math.max(1, miniWidth / 2), 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(X(s.points[0].x), Y(s.points[0].y));
        for (let i = 1; i < s.points.length; i++) ctx.lineTo(X(s.points[i].x), Y(s.points[i].y));
        ctx.stroke();
      }
    }

    ctx.strokeStyle = MAP_MARK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(X(vx0), Y(vy0), Math.max(2, (vx1 - vx0) * k), Math.max(2, (vy1 - vy0) * k));
  }, [minimap, version, paper, color, miniSize]);

  useImperativeHandle(ref, () => ({
    clear,
    undo,
    redo,
    zoomIn,
    zoomOut,
    resetZoom,
    isEmpty: () => strokesRef.current.length === 0,
    /** Композит на фоне темы — иначе светлые штрихи на тёмной доске исчезнут в JPEG. */
    snapshot() {
      const strokes = strokesRef.current;
      const ink = visibleInkBounds(strokes, paper);
      if (!ink) return null;
      const side = Math.max(ink.width, ink.height, 160);
      const centerX = ink.x + ink.width / 2;
      const centerY = ink.y + ink.height / 2;
      const bounds = { x: centerX - side / 2, y: centerY - side / 2, side };
      const size = 1400;
      const out = document.createElement("canvas");
      out.width = size;
      out.height = size;
      const ctx = out.getContext("2d");
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, size, size);
      const pad = 56;
      const scale = (size - pad * 2) / side;
      snapshotBoundsRef.current = { ...bounds, size, pad, scale };
      ctx.setTransform(scale, 0, 0, scale, (pad - bounds.x * scale), (pad - bounds.y * scale));
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      for (const stroke of strokes) {
        // Export onto opaque background: destination-out would become transparent,
        // then scaledImageDataUrl would composite those pixels as white.
        drawStroke(ctx, stroke.eraser ? { ...stroke, eraser: false, color: paper } : stroke);
      }
      ctx.globalCompositeOperation = "source-over";
      return out;
    },
    mapSnapshotBox(box) {
      const bounds = snapshotBoundsRef.current;
      if (!bounds || !box) return null;
      // Model bbox is relative to exported square, including its 56px safety margin.
      const worldX = bounds.x + (box.x * bounds.size - bounds.pad) / bounds.scale;
      const worldY = bounds.y + (box.y * bounds.size - bounds.pad) / bounds.scale;
      const worldWidth = box.width * bounds.size / bounds.scale;
      const worldHeight = box.height * bounds.size / bounds.scale;
      return { x: worldX, y: worldY, width: worldWidth, height: worldHeight };
    },
    snapshotRegion() {
      const b = snapshotBoundsRef.current;
      return b ? { x: b.x, y: b.y, width: b.side, height: b.side } : null;
    },
  }));

  const cursor = tool === "hand" || spaceRef.current ? "grab" : eraser ? "cell" : "crosshair";

  return (
    <div
      ref={wrapRef}
      style={{ position: "relative", width: "100%", height: "100%", background: paper, overflow: "hidden" }}
    >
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
      {errorBox && (
        <div
          aria-label="Выделенная ошибка"
          style={{
            position: "absolute",
            left: view.tx + errorBox.x * view.scale,
            top: view.ty + errorBox.y * view.scale,
            width: errorBox.width * view.scale,
            height: errorBox.height * view.scale,
            borderRadius: 6,
            background: errorBox.severity === "high"
              ? "rgba(255, 74, 74, 0.30)"
              : errorBox.severity === "low"
                ? "rgba(255, 225, 40, 0.34)"
                : "rgba(255, 157, 36, 0.32)",
            pointerEvents: "none",
          }}
        />
      )}
      <canvas
        ref={canvasRef}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onLostPointerCapture={up}
        onPointerLeave={(e) => { up(e); if (eraserCursorRef.current) eraserCursorRef.current.style.visibility = "hidden"; }}
        onAuxClick={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        style={{ position: "absolute", inset: 0, display: "block", width: "100%", height: "100%", touchAction: "none", cursor }}
      />
      {lockSnapshot && snapshotBoundsRef.current && <div className="whiteboard-checking-aabb" aria-label="Проверяемая область защищена от изменений" style={{ position: "absolute", left: view.tx + snapshotBoundsRef.current.x * view.scale, top: view.ty + snapshotBoundsRef.current.y * view.scale, width: snapshotBoundsRef.current.side * view.scale, height: snapshotBoundsRef.current.side * view.scale, boxSizing: "border-box", border: "2px dashed rgba(255, 190, 40, 0.9)", background: "rgba(255, 190, 40, 0.06)", pointerEvents: "none", zIndex: 1 }} />}
      <div
        ref={eraserCursorRef}
        aria-hidden="true"
        style={{ position: "absolute", left: 0, top: 0, width: strokeThickness * ERASER_RATIO * view.scale, height: strokeThickness * ERASER_RATIO * view.scale, transform: "translate(-50%, -50%)", border: "1px solid rgba(160,160,160,0.8)", borderRadius: "50%", background: "rgba(180,180,180,0.22)", boxShadow: "0 0 0 1px rgba(0,0,0,0.35)", pointerEvents: "none", visibility: "hidden", zIndex: 2 }}
      />
      <div aria-hidden={!minimap} style={{ position: "absolute", right: 10, bottom: 10, width: miniSize.w, height: miniSize.h, opacity: minimap ? 1 : 0, transform: minimap ? "scale(1)" : "scale(0.94)", transformOrigin: "100% 100%", transition: "opacity 200ms ease, transform 200ms ease", pointerEvents: minimap ? "auto" : "none", zIndex: 2 }}>
        <canvas
          ref={miniRef}
          onPointerDown={miniDown}
          onPointerMove={miniMove}
          onPointerUp={miniUp}
          onPointerCancel={miniUp}
          onLostPointerCapture={miniUp}
          aria-label="Мини-карта"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            borderRadius: 12,
            border: "1px solid rgba(136,136,136,0.5)",
            background: paper,
            boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
            cursor: "crosshair",
            touchAction: "none",
          }}
        />
        <div
          onPointerDown={miniResizeDown}
          onPointerMove={miniResizeMove}
          onPointerUp={miniResizeUp}
          onPointerCancel={miniResizeUp}
          aria-label="Изменить размер миникарты"
          style={{ position: "absolute", left: 0, top: 0, width: 24, height: 24, display: "grid", placeItems: "center", color: "#888888", cursor: "nwse-resize", touchAction: "none", zIndex: 3 }}
        ><MoveDiagonal2 size={17} /></div>
      </div>
    </div>
  );
});

export default Whiteboard;
