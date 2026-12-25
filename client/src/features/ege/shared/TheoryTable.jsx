// Общие блоки экранов теории (разряды союзов, предлогов и других частей речи).
// Новый экран теории собирается из TheoryPage, Section, Table и Note без копий стилей.
import { useTheme } from "../../../shared/theme/ThemeContext";

const tableStyle = (t) => ({
  width: "100%",
  borderCollapse: "separate",
  borderSpacing: 0,
  borderRadius: 16,
  overflow: "hidden",
  border: `1px solid ${t.border}`,
  background: t.surface,
});

const thStyle = (t) => ({
  textAlign: "left",
  padding: "10px 14px",
  fontSize: 12,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.04em",
  color: t.sub,
  background: t.raised,
  borderBottom: `1px solid ${t.border}`,
});

const tdStyle = (t, last = false) => ({
  padding: "10px 14px",
  fontSize: 13,
  lineHeight: 1.6,
  color: t.text,
  borderBottom: last ? "none" : `1px solid ${t.border}`,
  verticalAlign: "top",
});

const pillStyle = (t) => ({
  display: "inline-flex",
  alignItems: "center",
  padding: "2px 8px",
  borderRadius: 999,
  border: `1px solid ${t.border}`,
  background: t.raised,
  fontSize: 12,
  fontWeight: 600,
  margin: "2px 4px 2px 0",
});

export function TheoryPage({ children }) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 18, marginTop: 16 }}>{children}</div>;
}

export function Section({ title, children }) {
  const { t } = useTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ color: t.text, fontSize: 16, fontWeight: 700 }}>{title}</div>
      {children}
    </div>
  );
}

export function Pills({ items }) {
  const { t } = useTheme();
  return (
    <div style={{ display: "flex", flexWrap: "wrap" }}>
      {items.map((item) => (
        <span key={item} style={pillStyle(t)}>
          {item}
        </span>
      ))}
    </div>
  );
}

/** categories: [{ id?, title, words: string[] }]. */
export function Table({ title, categories }) {
  const { t } = useTheme();
  return (
    <table style={tableStyle(t)}>
      <thead>
        <tr>
          <th style={thStyle(t)}>{title}</th>
          <th style={thStyle(t)}>Примеры</th>
        </tr>
      </thead>
      <tbody>
        {categories.map((category, index) => {
          const last = index === categories.length - 1;
          return (
            <tr key={category.id ?? category.title}>
              <td style={tdStyle(t, last)}>{category.title}</td>
              <td style={tdStyle(t, last)}>
                <Pills items={category.words} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function Note({ title, children }) {
  const { t } = useTheme();
  return (
    <div style={{ borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, padding: "14px 16px" }}>
      <div style={{ color: t.text, fontSize: 14, fontWeight: 700, marginBottom: 6 }}>{title}</div>
      <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.6 }}>{children}</div>
    </div>
  );
}
