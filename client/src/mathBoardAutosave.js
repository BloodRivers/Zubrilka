export const MATH_BOARD_AUTOSAVE_KEY = "zubrilka:math:board-autosave";

export const MATH_BOARD_AUTOSAVE_OPTIONS = [
  { v: "pause", label: "После паузы" },
  { v: "minute", label: "Каждую минуту" },
  { v: "after-check", label: "После проверки" },
];

export function getMathBoardAutosaveMode() {
  try {
    const value = localStorage.getItem(MATH_BOARD_AUTOSAVE_KEY);
    return MATH_BOARD_AUTOSAVE_OPTIONS.some((option) => option.v === value) ? value : "pause";
  } catch {
    return "pause";
  }
}

export function setMathBoardAutosaveMode(value) {
  if (!MATH_BOARD_AUTOSAVE_OPTIONS.some((option) => option.v === value)) return;
  try {
    localStorage.setItem(MATH_BOARD_AUTOSAVE_KEY, value);
  } catch {
    // Keep in-memory UI usable when storage is unavailable.
  }
}
