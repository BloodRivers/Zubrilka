import { useState } from "react";
import { useTheme } from "../theme/ThemeContext";

function locateErrors(text, errors) {
  const found = [];
  for (const [id, error] of errors.entries()) {
    const evidence = String(error?.evidence || "").trim();
    if (!evidence) continue;
    const pattern = evidence.split(/\s+/).map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");
    const match = new RegExp(pattern, "i").exec(text);
    if (!match) continue;
    const start = match.index;
    const end = start + match[0].length;
    if (found.some((item) => start < item.end && end > item.start)) continue;
    found.push({ id, start, end, error });
  }
  return found.sort((a, b) => a.start - b.start);
}

function renderParagraph(text, start, ranges, selectedId, setSelectedId, t) {
  const items = ranges.filter((range) => range.start >= start && range.end <= start + text.length);
  const children = [];
  let cursor = 0;
  for (const range of items) {
    const localStart = range.start - start;
    const localEnd = range.end - start;
    if (localStart > cursor) children.push(text.slice(cursor, localStart));
    children.push(
      <button
        key={`error-${range.id}`}
        type="button"
        aria-label={`Ошибка: ${range.error.evidence}`}
        aria-pressed={selectedId === range.id}
        onClick={() => setSelectedId(selectedId === range.id ? null : range.id)}
        style={{
          display: "inline",
          padding: 0,
          border: 0,
          borderRadius: 3,
          background: selectedId === range.id ? t.dangerTint : "transparent",
          color: "inherit",
          font: "inherit",
          textDecoration: "underline wavy",
          textDecorationColor: t.danger,
          textUnderlineOffset: 3,
          cursor: "pointer",
        }}
      >
        {text.slice(localStart, localEnd)}
      </button>,
    );
    cursor = localEnd;
  }
  if (cursor < text.length) children.push(text.slice(cursor));
  return children;
}

export default function WrittenTranscript({ text, errors = [] }) {
  const { t } = useTheme();
  const [selectedId, setSelectedId] = useState(null);
  const transcript = String(text || "").trim();
  const ranges = locateErrors(transcript, errors);
  const selected = errors[selectedId] || null;
  const unmatched = errors.filter((_, id) => !ranges.some((range) => range.id === id));
  let offset = 0;
  const paragraphs = transcript.split(/(\n\s*\n)/).map((part, index) => {
    const start = offset;
    offset += part.length;
    if (/^\n\s*\n$/.test(part)) return <div key={`space-${index}`} style={{ height: 12 }} />;
    return (
      <p key={`p-${index}`} style={{ color: t.text, fontSize: 14.5, lineHeight: 1.6, margin: 0, whiteSpace: "pre-wrap" }}>
        {renderParagraph(part, start, ranges, selectedId, setSelectedId, t)}
      </p>
    );
  });

  return (
    <div>
      <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>{paragraphs}</div>
      {selected && (
        <div style={{ marginTop: 12, padding: "10px 12px", borderRadius: 12, border: `1px solid ${t.danger}`, background: t.dangerTint, color: t.text, fontSize: 13, lineHeight: 1.5 }}>
          <div style={{ fontWeight: 700, marginBottom: selected.issue || selected.correction ? 3 : 0 }}>{selected.evidence}</div>
          {selected.correction && <div><span style={{ color: t.sub }}>Лучше:</span> <b>{selected.correction}</b></div>}
          {selected.issue && <div>{selected.issue}</div>}
        </div>
      )}
      {unmatched.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
          {unmatched.map((error, i) => (
            <div key={`${error.evidence}-${i}`} style={{ padding: "10px 12px", borderRadius: 12, border: `1px solid ${t.danger}`, background: t.dangerTint, color: t.text, fontSize: 13, lineHeight: 1.5 }}>
              <b>{error.evidence || "Ошибка"}</b>
              {error.correction && <div><span style={{ color: t.sub }}>Лучше:</span> <b>{error.correction}</b></div>}
              {error.issue && <div>{error.issue}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
