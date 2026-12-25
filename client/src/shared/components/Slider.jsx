import { useRef, useState } from "react";
import { EASE } from "../theme/theme";

export default function Slider({ options, value, onChange, t, stream = true, compact = false, hideTicks = false, animateValue = true, valueWidth = 118 }) {
  const trackRef = useRef(null);
  const initIdx = Math.max(0, options.findIndex((o) => o.id === value));
  const [live, setLive] = useState(false);
  const [idx, setIdxState] = useState(initIdx);
  const idxRef = useRef(initIdx);

  const count = options.length;
  const hasTextValues = options.some((option) => !/^\s*\d+(?:[.,]\d+)?\s*(?:px|%)?\s*$/i.test(String(option.label)));
  const active = options[idx] || options[0];
  const pct = (count > 1 ? idx / (count - 1) : 0) * 100;
  const railInset = count > 1 ? 14 : 0;
  const knobLeft = `calc(${railInset}px + (100% - ${railInset * 2}px) * ${pct / 100})`;
  const wave = stream && count > 1 && idx === count - 1;

  const setIdx = (v) => {
    idxRef.current = v;
    setIdxState(v);
  };

  const posFromEvent = (e) => {
    const rect = trackRef.current.getBoundingClientRect();
    const insetPx = count > 1 ? 14 : 0;
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left - insetPx) / Math.max(1, rect.width - insetPx * 2)));
    return Math.round(frac * (count - 1));
  };

  const down = (e) => {
    e.preventDefault();
    setLive(true);
    trackRef.current.setPointerCapture(e.pointerId);
    setIdx(posFromEvent(e));
  };
  const move = (e) => {
    if (!live) return;
    setIdx(posFromEvent(e));
  };
  const up = () => {
    if (!live) return;
    setLive(false);
    onChange(options[idxRef.current].id);
  };

  return (
    <div style={{ margin: compact ? "4px 0 8px" : "14px 0 22px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: compact ? 8 : 18 }}>
        <div
          ref={trackRef}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          style={{ position: "relative", flex: 1, minWidth: 0, height: 40, cursor: "pointer", touchAction: "none" }}
        >
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: railInset,
              right: railInset,
              height: 16,
              transform: "translateY(-50%)",
              borderRadius: 999,
              background: t.raised,
              border: `1px solid ${t.border}`,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: railInset,
              width: `calc((100% - ${railInset * 2}px) * ${pct / 100})`,
              height: 16,
              transform: "translateY(-50%)",
              borderRadius: 999,
              background: t.invBg,
              overflow: "hidden",
              transition: hasTextValues ? `width ${live ? 180 : 300}ms ${EASE}` : "none",
            }}
          >
            {wave && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(90deg, transparent, rgba(59,130,246,0.95), transparent)",
                  animation: "stream 1.6s linear infinite",
                  pointerEvents: "none",
                }}
              />
            )}
          </div>
          {count > 1 && !hideTicks && options.map((o, i) => (
            <div
              key={o.id}
              style={{
                position: "absolute",
                top: "50%",
                left: `calc(${railInset}px + (100% - ${railInset * 2}px) * ${i / (count - 1)})`,
                width: 2,
                height: 8,
                transform: "translate(-50%, -50%)",
                borderRadius: 2,
                background: i <= idx ? t.inv : t.border,
                opacity: i < idx ? 0.5 : 1,
                pointerEvents: "none",
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              top: "50%",
              left: knobLeft,
              width: 28,
              height: 28,
              transform: "translate(-50%, -50%)",
              borderRadius: 999,
              background: "#fff",
              boxShadow: "0 3px 12px rgba(0,0,0,0.25)",
              border: `1px solid ${t.border}`,
              transition: hasTextValues ? `left ${live ? 180 : 300}ms ${EASE}` : "none",
              pointerEvents: "none",
            }}
          />
        </div>
        <div
          key={`value-${active.id}`}
          className={animateValue && hasTextValues ? "swap" : undefined}
          style={{
            width: valueWidth,
            flexShrink: 0,
            fontSize: 14,
            fontWeight: 700,
            textAlign: "center",
            color: wave ? "#3B82F6" : t.text,
            whiteSpace: "nowrap",
            transition: "color 200ms ease",
          }}
        >
          {active.label}
        </div>
      </div>
      {!compact && <div style={{ color: t.sub, fontSize: 12.5, marginTop: 10 }}>{active.hint}</div>}
    </div>
  );
}
