import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "../../../shared/theme/ThemeContext";
import Button from "../../../shared/components/Button";
import Dropdown from "../../../shared/components/Dropdown";
import Segmented from "../../../shared/components/Segmented";
import TabFade from "../../../shared/components/TabFade";
import TheoryCard from "../shared/TheoryCard";
import { sfx } from "../../../shared/sfx";
import { setQuizActive } from "../../../app/nav";
import { THEORY, N, KINDS, VIEW, toPx, buildTable, degrees, mappings, generate, randomSeed } from "../../../data/ege/informatics/task-1";

const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const ROW_HEAD = 68;
const CELL = 44;
const COUNT_COL = 44;

const KIND_LABEL = { length: "Длина дороги", sum: "Сумма двух дорог", pair: "Неоднозначное соответствие" };
const ARIA_LABEL = { length: "Длина дороги", sum: "Сумма длин дорог", pair: "Два номера по возрастанию" };

function GraphView({ task, t }) {
  const px = (l) => toPx(task.pos[l]);
  return (
    <svg
      viewBox={`0 0 ${VIEW.w} ${VIEW.h}`}
      width="100%"
      role="img"
      aria-label="Схема дорог между пунктами"
      style={{ display: "block", maxWidth: 420, margin: "0 auto" }}
    >
      {task.edges.map(([u, v]) => {
        const [x1, y1] = px(u);
        const [x2, y2] = px(v);
        return <line key={u + v} x1={x1} y1={y1} x2={x2} y2={y2} stroke={t.sub} strokeWidth="2" strokeLinecap="round" />;
      })}
      {task.letters.map((l) => {
        const [x, y] = px(l);
        const hi = task.ask.includes(l);
        return (
          <g key={l}>
            <circle cx={x} cy={y} r="17" fill={t.raised} stroke={hi ? t.text : t.border} strokeWidth={hi ? 3 : 1.5} />
            <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fontFamily={MONO} fontSize="15" fontWeight="700" fill={t.text}>
              {l}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** Выбор буквы для номера пункта. Пустое значение снимает букву. */
function LetterSelect({ n, letters, labels, onLabel, fill = false, locked = false, wrong = false }) {
  const { t, theme } = useTheme();
  const value = labels[n] || "";
  const options = [{ v: "", label: "—" }, ...letters.map((l) => ({ v: l, label: l }))];
  if (locked) {
    return (
      <div
        style={{
          boxSizing: "border-box",
          width: fill ? "100%" : 34,
          height: 28,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: `1px solid ${wrong ? t.danger : t.border}`,
          borderRadius: 8,
          background: wrong ? t.dangerTint : value ? t.surface : "transparent",
          color: t.text,
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        {value || "—"}
      </div>
    );
  }
  return (
    <Dropdown
      t={t}
      theme={theme}
      options={options}
      value={value}
      onChange={(v) => onLabel(n, v)}
      floating
      compact
      panelWidth={104}
      maxHeight={420}
      rowStyle={{
        width: fill ? "100%" : 34,
        height: 28,
        padding: 0,
        border: `1px solid ${t.border}`,
        borderRadius: 8,
        background: value ? t.surface : "transparent",
      }}
    />
  );
}

function AdjTable({ table, t, counts, marks, stars, letters, labels, onLabel, locked, wrongNums }) {
  const numbers = Array.from({ length: N }, (_, i) => i + 1);
  const cell = { boxSizing: "border-box", padding: 0, height: 40, textAlign: "center", fontFamily: MONO, fontSize: 13 };
  const head = { ...cell, fontWeight: 700, color: t.sub, background: t.raised };
  const line = `1px solid ${t.border}`;
  const isMark = (i, j) => marks.some(([a, b]) => (i === a && j === b) || (i === b && j === a));

  return (
    <div style={{ overflowX: "auto", width: ROW_HEAD + N * CELL + (counts ? COUNT_COL : 0), maxWidth: "100%" }}>
      <table
        style={{
          width: "100%",
          boxSizing: "border-box",
          tableLayout: "fixed",
          borderCollapse: "separate",
          borderSpacing: 0,
          borderRadius: 16,
          overflow: "hidden",
          border: line,
          background: t.surface,
        }}
      >
        <thead>
          <tr>
            <th style={{ ...head, width: ROW_HEAD, borderBottom: line, borderRight: line }} />
            {numbers.map((n) => (
              <th key={n} style={{ ...head, padding: "8px 0", borderBottom: line, borderRight: n === N && !counts ? "none" : line }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "stretch", gap: 6, padding: "0 5px" }}>
                  <span style={{ textAlign: "center" }}>{n}</span>
                  <LetterSelect n={n} letters={letters} labels={labels} onLabel={onLabel} fill locked={locked} wrong={wrongNums.has(n)} />
                </div>
              </th>
            ))}
            {counts && <th style={{ ...head, width: COUNT_COL, borderBottom: line, fontSize: 11 }}>связей</th>}
          </tr>
        </thead>
        <tbody>
          {table.map((row, i) => {
            const bottom = i === N - 1 ? "none" : line;
            return (
              <tr key={i}>
                <th style={{ ...head, borderBottom: bottom, borderRight: line }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "0 8px" }}>
                    <span>{i + 1}</span>
                    <LetterSelect n={i + 1} letters={letters} labels={labels} onLabel={onLabel} locked={locked} wrong={wrongNums.has(i + 1)} />
                  </div>
                </th>
                {row.map((w, j) => (
                  <td
                    key={j}
                    style={{
                      ...cell,
                      color: isMark(i, j) ? t.success : t.text,
                      fontWeight: isMark(i, j) ? 700 : 400,
                      boxShadow: isMark(i, j) ? `inset 0 0 0 2px ${t.success}` : "none",
                      borderBottom: bottom,
                      borderRight: j === N - 1 && !counts ? "none" : line,
                    }}
                  >
                    {w ? (stars ? "*" : w) : "\u00a0"}
                  </td>
                ))}
                {counts && (
                  <td style={{ ...cell, color: t.sub, borderBottom: bottom, borderLeft: line }}>{counts[i]}</td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function EgeInformaticsTask1() {
  const { t } = useTheme();
  const inputRef = useRef(null);
  const seenRef = useRef(new Set());
  const [tab, setTab] = useState("theory");
  const [task, setTask] = useState(null);
  const [input, setInput] = useState("");
  const [verdict, setVerdict] = useState(null);
  const [hint, setHint] = useState(false);
  const [labels, setLabels] = useState({});

  const table = useMemo(() => (task ? buildTable(task) : null), [task]);
  const allMaps = useMemo(() => (task && table ? mappings(task, table) : []), [task, table]);

  useEffect(() => {
    setQuizActive(tab === "train");
    return () => setQuizActive(false);
  }, [tab]);

  const focus = () => inputRef.current?.focus();

  const newTask = () => {
    const k = KINDS[Math.floor(Math.random() * KINDS.length)];
    let seed = randomSeed();
    if (seenRef.current.size > 5000) seenRef.current.clear(); // shortcut: cap memory; rare repeat after long session
    while (seenRef.current.has(seed)) seed = randomSeed();
    seenRef.current.add(seed);
    return generate(seed, k);
  };

  const reset = () => {
    setTask(newTask());
    setInput("");
    setVerdict(null);
    setHint(false);
    setLabels({});
    focus();
  };

  useEffect(() => {
    setTask(newTask());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === "train" && task) focus();
  }, [tab, task]);

  const need = task?.kind === "pair" ? 2 : 1;
  const maxLen = task?.kind === "pair" ? 2 : 3;

  const submit = () => {
    if (!task) return;
    if (verdict?.ok) {
      reset();
      return;
    }
    if (input.length < need) return;
    if (input === String(task.answer)) {
      sfx.correct();
      setVerdict({ ok: true });
      return;
    }
    sfx.wrong();
    setVerdict({ ok: false });
    inputRef.current?.select();
  };

  const showHint = () => {
    if (hint || verdict?.ok) return;
    setHint(true);
  };

  // Буква относится к одному пункту: выбор занятой буквы снимает её с прежнего номера.
  const setLabel = (n, letter) =>
    setLabels((prev) => {
      const next = {};
      for (const [k, v] of Object.entries(prev)) if (v !== letter) next[k] = v;
      if (letter) next[n] = letter;
      else delete next[n];
      return next;
    });

  const onKey = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      submit();
    }
  };

  const topTabs = (
    <Segmented
      value={tab}
      onChange={setTab}
      options={[
        { v: "theory", label: "Теория" },
        { v: "train", label: "Тренажёр" },
      ]}
    />
  );

  if (tab === "theory") {
    return (
      <div style={{ paddingTop: 4 }}>
        {topTabs}
        <TabFade key="theory">
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            {THEORY.map((g) => (
              <TheoryCard key={g.title} group={g} />
            ))}
          </div>
        </TabFade>
      </div>
    );
  }

  const letters = task?.letters || [];
  const deg = task ? degrees(task) : null;
  const counts = table ? table.map((row) => row.filter(Boolean).length) : null;
  const ask = task ? task.ask : [];
  const range = letters.length ? `${letters[0]}–${letters[N - 1]}` : "";
  const cellOf = (a, b) => [task.numbering[a] - 1, task.numbering[b] - 1];
  const marks = task && verdict?.ok && task.kind !== "pair" ? [cellOf(ask[0], ask[1]), ...(task.kind === "sum" ? [cellOf(ask[2], ask[3])] : [])] : [];
  // После верного ответа таблица показывает правильные буквы. Берём соответствие, ближайшее к отметкам ученика.
  // Буквы ученика, которые не совпали с ним, подсвечиваются. Пустые не считаются.
  const letterIdx = (l) => letters.indexOf(l);
  let shownLabels = labels;
  if (task && verdict?.ok) {
    const agree = (p) => Object.entries(labels).filter(([n, l]) => p[letterIdx(l)] + 1 === Number(n)).length;
    let best = letters.map((l) => task.numbering[l] - 1);
    for (const p of allMaps) if (agree(p) > agree(best)) best = p;
    shownLabels = {};
    letters.forEach((l, i) => {
      shownLabels[best[i] + 1] = l;
    });
  }
  const wrongNums = new Set(
    task && verdict?.ok ? Object.entries(labels).filter(([n, l]) => shownLabels[n] !== l).map(([n]) => Number(n)) : [],
  );

  const intro =
    task?.kind === "pair"
      ? `На схеме показаны дороги между пунктами ${range}. В таблице звёздочка означает дорогу между пунктами, пустая клетка означает, что дороги нет. Номера в таблице не связаны с буквами.`
      : `На схеме показаны дороги между пунктами ${range}. В таблице указаны длины дорог, пункты в ней пронумерованы. Буквы и номера не совпадают.`;
  const question =
    task?.kind === "pair"
      ? `Какие номера в таблице могут соответствовать пунктам ${ask[0]} и ${ask[1]}?`
      : task?.kind === "sum"
        ? `Определи сумму длин дорог из ${ask[0]} в ${ask[1]} и из ${ask[2]} в ${ask[3]}.`
        : `Определи длину дороги из ${ask[0]} в ${ask[1]}.`;
  const answerNote = task?.kind === "pair" ? "Ответ — два номера по возрастанию, без пробелов и знаков препинания." : "Ответ — целое число.";

  return (
    <div style={{ paddingTop: 4 }}>
      {topTabs}
      <TabFade key="train">
        {task ? (
          <div style={{ padding: "20px 16px", borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, marginTop: 12 }}>
            <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>
              {KIND_LABEL[task.kind]}
            </div>

            <div style={{ background: t.raised, borderRadius: 14, padding: "12px 14px", marginBottom: 16 }}>
              <div style={{ color: t.text, fontSize: 13, lineHeight: 1.5 }}>{intro}</div>
              <div style={{ color: t.text, fontSize: 15, fontWeight: 700, lineHeight: 1.5, marginTop: 8 }}>{question}</div>
              <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.5, marginTop: 4 }}>{answerNote}</div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 32, alignItems: "flex-start", justifyContent: "center" }}>
              <div style={{ flex: "0 1 auto", minWidth: 0, maxWidth: "100%" }}>
                <AdjTable table={table} t={t} counts={hint ? counts : null} marks={marks} stars={!task.weighted} letters={letters} labels={shownLabels} onLabel={setLabel} locked={!!verdict?.ok} wrongNums={wrongNums} />
              </div>
              <div style={{ flex: "0 1 420px", minWidth: 0 }}>
                <GraphView task={task} t={t} />
              </div>
            </div>

            {hint && (
              <div style={{ marginTop: 14, padding: "10px 12px", borderRadius: 12, border: `1px solid ${t.border}`, background: t.raised, color: t.sub, fontSize: 12, lineHeight: 1.6 }}>
                Число дорог у пунктов на схеме: {letters.map((l) => `${l} ${deg[l]}`).join(", ")}. Найди строки таблицы с таким же числом связей.
                {task.kind === "pair" && " Если у двух пунктов одинаковые соседи, их номера можно поменять местами. Ответ от этого не меняется."}
              </div>
            )}

            <div style={{ height: 1, background: t.border, margin: "18px 0 14px" }} />

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: t.sub, fontSize: 13, flex: "0 0 auto" }}>Ответ</span>
              <input
                ref={inputRef}
                value={input}
                maxLength={maxLen}
                inputMode="numeric"
                autoFocus
                autoComplete="off"
                spellCheck={false}
                aria-label={ARIA_LABEL[task.kind]}
                onKeyDown={onKey}
                onChange={(e) => {
                  setInput(e.target.value.replace(/\D/g, "").slice(0, maxLen));
                  if (!verdict?.ok) setVerdict(null);
                }}
                disabled={verdict?.ok}
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: 44,
                  border: `1.5px solid ${verdict ? (verdict.ok ? t.success : t.danger) : t.border}`,
                  borderRadius: 12,
                  textAlign: "center",
                  fontSize: 18,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  outline: "none",
                  color: t.text,
                  background: t.raised,
                  fontFamily: MONO,
                  caretColor: t.text,
                  boxSizing: "border-box",
                }}
                placeholder={task.kind === "pair" ? "??" : "?"}
              />
              <Button
                onClick={submit}
                disabled={!verdict?.ok && input.length < need}
                style={{ width: "auto", flex: "0 0 auto", padding: "0 20px", height: 44, fontSize: 14 }}
              >
                {verdict?.ok ? "Дальше" : "Проверить"}
              </Button>
            </div>

            <div style={{ minHeight: 20, marginTop: 8, textAlign: "center" }}>
              {verdict && (
                <span className="swap" style={{ color: verdict.ok ? t.success : t.danger, fontSize: 13, fontWeight: 600 }}>
                  {verdict.ok ? "Верно." : "Неверно. Задача останется, пока не решишь."}
                </span>
              )}
            </div>

            {!hint && !verdict?.ok && (
              <div style={{ marginTop: 8, textAlign: "center" }}>
                <Button
                  variant="dashed"
                  onClick={showHint}
                  style={{ width: "auto", padding: "0 16px", height: 36, fontSize: 13 }}
                >
                  Подсказка
                </Button>
              </div>
            )}
          </div>
        ) : null}
      </TabFade>
    </div>
  );
}
