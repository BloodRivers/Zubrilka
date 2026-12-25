import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { EASE } from "../theme/theme";

/** Выпадающий выбор: та же механика, что у дропдауна темы в Настройках. */
export default function Dropdown({
  t,
  theme,
  options,
  value,
  onChange,
  title,
  maxLabelWidth,
  placeholder = "Выбери",
  rowStyle,
  inset = 8,
  maxHeight = 240,
  floating = false, // панель с position: fixed, не обрезается таблицами и блоками с overflow
  panelWidth, // ширина плавающей панели, по умолчанию как у кнопки
  compact = false, // только значение по центру, без стрелки
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState(null);
  const rootRef = useRef(null);
  const panelRef = useRef(null);

  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    if (floating && rootRef.current) {
      const r = rootRef.current.getBoundingClientRect();
      const w = panelWidth || r.width;
      const est = Math.min(maxHeight, options.length * 46 + 12);
      const left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
      const below = r.bottom + 6 + est <= window.innerHeight || r.top < est + 14;
      setPos(below ? { top: r.bottom + 6, left, width: w } : { bottom: window.innerHeight - r.top + 6, left, width: w });
    }
    setOpen(true);
  };

  useEffect(() => {
    if (!open || !floating) return;
    const close = (e) => {
      if (e.type === "scroll" && panelRef.current?.contains(e.target)) return;
      setOpen(false);
    };
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open, floating]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation(); // не закрываем модалку вместе с дропдауном
      setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const current = options.find((o) => o.v === value);

  return (
    <div
      ref={rootRef}
      onClick={toggle}
      style={{ position: "relative", display: "flex", alignItems: "center", boxSizing: "border-box", ...rowStyle, justifyContent: compact ? "center" : "space-between", gap: compact ? 0 : 12, cursor: "pointer", zIndex: open ? 30 : undefined }}
    >
      {title && <span style={{ color: t.text, fontSize: 15, pointerEvents: "none", flexShrink: maxLabelWidth ? 0 : undefined }}>{title}</span>}
      <span
        style={{
          flex: 1,
          minWidth: 0,
          maxWidth: maxLabelWidth,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          textAlign: compact ? "center" : title ? "right" : "left",
          color: title ? t.sub : t.text,
          fontSize: 14,
          fontWeight: 600,
          pointerEvents: "none",
          display: "flex",
          alignItems: "center",
          justifyContent: compact ? "center" : title ? "flex-end" : "flex-start",
          gap: 8,
        }}
      >
        {current?.icon && <img src={current.icon} alt="" style={{ width: 20, height: 20, objectFit: "contain", flexShrink: 0 }} />}
        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{current?.label || placeholder}</span>
      </span>
      {!compact && (
        <ChevronDown
          size={16}
          color={t.sub}
          style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : undefined, transition: "transform 200ms ease" }}
        />
      )}

      {open && (
        <>
          <div onClick={(e) => { e.stopPropagation(); setOpen(false); }} style={{ position: "fixed", inset: 0, zIndex: 10, background: "transparent" }} />
          <div
            ref={panelRef}
            onClick={(e) => e.stopPropagation()}
            style={{
              ...(floating && pos
                ? { position: "fixed", ...pos }
                : { position: "absolute", top: "calc(100% + 6px)", left: inset, right: inset }),
              zIndex: 20,
              background: t.surface,
              border: `1px solid ${t.border}`,
              borderRadius: 16,
              padding: 6,
              boxShadow: theme === "dark" ? "0 16px 40px rgba(0,0,0,0.6)" : "0 16px 40px rgba(0,0,0,0.15)",
              animation: `modalIn 160ms ${EASE}`,
              maxHeight,
              overflowY: "auto",
            }}
          >
            {options.length === 0 && (
              <div style={{ color: t.sub, fontSize: 13, padding: "10px 12px" }}>Ничего не нашлось</div>
            )}
            {options.map((o) => {
              const active = o.v === value;
              return (
                <button
                  key={o.v}
                  type="button"
                  className="rowpress"
                  onClick={() => { onChange(o.v); setOpen(false); }}
                  style={{
                    width: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "12px 14px",
                    borderRadius: 12,
                    border: "none",
                    background: "transparent",
                    color: t.text,
                    fontSize: 15,
                    fontFamily: "inherit",
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  {o.icon && <img src={o.icon} alt="" style={{ width: 24, height: 24, objectFit: "contain", flexShrink: 0 }} />}
                  <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{o.label}</span>
                  {active && <Check size={16} color={t.invBg} strokeWidth={3} />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
