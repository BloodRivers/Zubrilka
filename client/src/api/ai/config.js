export const DEFAULT_MODEL = "google/gemini-3.5-flash-lite";

export const MODEL_OPTIONS = [
  { v: "deepseek/deepseek-v4.1-flash-1214", label: "DeepSeek V4.1 Flash 1214", icon: "/images/ai_models/deepseek.webp" },
  { v: "qwen/qwen4-35b-a3b", label: "Qwen4 35B A3B", icon: "/images/ai_models/qwen.webp" },
  { v: "google/gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite", icon: "/images/ai_models/google.webp" },
];

/** Максимум ИИ-запросов на человека в календарный день. */
export const AI_DAILY_LIMIT = 20;
