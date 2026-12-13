export const MIN_SCALE = 0.35;
export const MAX_SCALE = 4;

export function clampScale(v) {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, v));
}

/** Ближайшее направление через 45° — Shift превращает штрих в ровную линию. */
export function snapLine(start, pt) {
  const dx = pt.x - start.x;
  const dy = pt.y - start.y;
  const len = Math.hypot(dx, dy);
  const step = Math.PI / 4;
  const angle = Math.round(Math.atan2(dy, dx) / step) * step;
  return { x: start.x + Math.cos(angle) * len, y: start.y + Math.sin(angle) * len };
}

/** Границы штриха в мировых координатах с учётом толщины. */
export function strokeBounds(stroke) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of stroke.points) {
    const r = (p.w || stroke.width) / 2;
    minX = Math.min(minX, p.x - r);
    minY = Math.min(minY, p.y - r);
    maxX = Math.max(maxX, p.x + r);
    maxY = Math.max(maxY, p.y + r);
  }
  return minX === Infinity ? null : { minX, minY, maxX, maxY };
}

/** Соседние звенья одной толщины склеиваются: меньше вызовов ctx.stroke(). */
export function widthRuns(points, fallback, step = 0.2) {
  const runs = [];
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const raw = ((a.w || fallback) + (b.w || fallback)) / 2;
    const width = Math.max(0.4, Math.round(raw / step) * step);
    const last = runs[runs.length - 1];
    if (last && last.width === width) last.points.push(b);
    else runs.push({ width, points: [a, b] });
  }
  return runs;
}

/**
 * Сглаженная ломаная для отрисовки штриха: серединные точки соседних отрезков,
 * смешанные с исходной точкой по силе сглаживания 0–100. Ширина `w` переходит
 * на серединную точку, чтобы нажим не терялся при сглаживании.
 */
export function smoothStrokePoints(points, smoothing) {
  if (points.length < 3 || !(smoothing > 0)) return points;
  const out = [points[0]];
  for (let i = 1; i < points.length - 1; i++) out.push(smoothPoint(points[i], points[i + 1], smoothing));
  out.push(points[points.length - 1]);
  return out;
}

function smoothPoint(p, n, smoothing) {
  const strength = Math.min(1, smoothing / 100);
  return {
    x: ((p.x + n.x) / 2) * strength + p.x * (1 - strength),
    y: ((p.y + n.y) / 2) * strength + p.y * (1 - strength),
    w: p.w,
  };
}

/**
 * Звенья для живого письма после добавления новой точки.
 * done больше не сдвинется, tail изменится со следующей точкой.
 */
export function liveSegments(points, smoothing) {
  const n = points.length;
  if (n < 2) return { done: null, tail: null };
  if (!(smoothing > 0)) return { done: [points[n - 2], points[n - 1]], tail: null };
  const at = (i) => (i === 0 ? points[0] : smoothPoint(points[i], points[i + 1], smoothing));
  return {
    done: n > 2 ? [at(n - 3), at(n - 2)] : null,
    tail: [at(n - 2), points[n - 1]],
  };
}
