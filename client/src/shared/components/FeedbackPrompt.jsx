import { useState } from "react";
import { Star } from "lucide-react";
import Modal from "./Modal";
import { useTheme } from "../theme/ThemeContext";
import { submitAnonymousFeedback } from "../../api/firestore";

export default function FeedbackPrompt({ onClose }) {
  const { t } = useTheme();
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!rating || saving) return;
    setSaving(true);
    setError("");
    try {
      await submitAnonymousFeedback(rating);
      onClose();
    } catch {
      setError("Не удалось отправить оценку. Попробуй ещё раз.");
      setSaving(false);
    }
  };

  return (
    <Modal open onClose={onClose} title="Оцени приложение" maxWidth={340}>
      <div style={{ color: t.sub, fontSize: 14, lineHeight: 1.5, marginBottom: 18 }}>
        Насколько тебе нравится Зубрилка? Ответ анонимный.
      </div>
      <div role="radiogroup" aria-label="Оценка приложения" style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 18 }}>
        {[1, 2, 3, 4, 5].map((value) => {
          const active = value <= (hovered || rating);
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={`${value} из 5`}
              onMouseEnter={() => setHovered(value)}
              onMouseLeave={() => setHovered(0)}
              onFocus={() => setHovered(value)}
              onBlur={() => setHovered(0)}
              onClick={() => setRating(value)}
              style={{ border: 0, background: "transparent", padding: 3, cursor: "pointer", color: active ? "#f5b942" : t.border }}
            >
              <Star size={32} fill={active ? "currentColor" : "none"} strokeWidth={1.8} />
            </button>
          );
        })}
      </div>
      {error && <div role="alert" style={{ color: t.danger, fontSize: 13, marginBottom: 12, textAlign: "center" }}>{error}</div>}
      <button
        className="press"
        type="button"
        disabled={!rating || saving}
        onClick={submit}
        style={{ width: "100%", padding: "13px 0", border: 0, borderRadius: 999, background: t.invBg, color: t.inv, fontSize: 15, fontWeight: 600, fontFamily: "inherit", cursor: rating && !saving ? "pointer" : "default", opacity: rating && !saving ? 1 : 0.45 }}
      >
        {saving ? "Отправляем…" : "Отправить"}
      </button>
    </Modal>
  );
}
