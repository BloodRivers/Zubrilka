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
