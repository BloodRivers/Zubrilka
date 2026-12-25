import { useTheme } from "../../../shared/theme/ThemeContext";
import { shuffle } from "../../../shared/utils/common";
import useEgeInformatics from "./useEgeInformatics";
import { AnswerRow, DesktopHint, MONO, PythonPanel, TaskCard, TaskTrainerShell } from "./EgeInformaticsBase";
import { BANK, THEORY } from "../../../data/ege/informatics/task-2";

const OPTIONS = {
  makeQueue: () => shuffle(BANK),
  isComplete: (input, task) => input.length === task.cols,
  check: (input, task) => input === task.answer,
  // Буквы из последней строки вывода.
  parseOutput: (stdout, task) => {
    const last = stdout.trim().split(/\r?\n/).filter(Boolean).pop() || "";
    const letters = last.match(/[a-zA-Z]{2,5}/)?.[0].toLowerCase();
    return letters?.length === task.cols ? letters : null;
  },
};

function Formula({ item, t }) {
  return (
    <div style={{ textAlign: "center", fontFamily: MONO, fontSize: 16, lineHeight: 1.65, color: t.text, marginBottom: 14, wordBreak: "break-word" }}>
      {item.formulas.map((f, i) => (
        <div key={i}>
          <span style={{ color: t.sub }}>{item.formulas.length > 1 ? `F${i + 1}` : "F"} = </span>
          {f}
        </div>
      ))}
    </div>
  );
}

function TruthTable({ item, t }) {
  const fCount = item.rows[0].length - item.cols;
  const headers = [];
  for (let i = 0; i < item.cols; i++) headers.push(item.labels?.[i] || "?");
  for (let k = 0; k < fCount; k++) headers.push(fCount > 1 ? `F${k + 1}` : "F");
  const lastRow = item.rows.length - 1;

  return (
    <div style={{ overflowX: "auto", margin: "12px 0" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "separate",
          borderSpacing: 0,
          borderRadius: 16,
          overflow: "hidden",
          border: `1px solid ${t.border}`,
          background: t.surface,
        }}
      >
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th
                key={i}
                style={{
                  textAlign: "center",
                  padding: "10px 14px",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  color: t.sub,
                  background: t.raised,
                  borderBottom: `1px solid ${t.border}`,
                  borderRight: i === headers.length - 1 ? "none" : `1px solid ${t.border}`,
                  fontFamily: MONO,
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {item.rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  style={{
                    padding: "10px 14px",
                    fontSize: 13,
                    textAlign: "center",
                    fontFamily: MONO,
                    color: cell === "?" ? t.sub : t.text,
                    borderBottom: ri === lastRow ? "none" : `1px solid ${t.border}`,
                    borderRight: ci === row.length - 1 ? "none" : `1px solid ${t.border}`,
                  }}
                >
                  {cell === "" ? " " : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function EgeInformaticsTask2() {
  const { t } = useTheme();
  const trainer = useEgeInformatics(OPTIONS);

  return (
    <TaskTrainerShell trainer={trainer} theory={THEORY} total={BANK.length} emptyMsg="Все задания банка решены верно.">
      {(task) => {
        const variables = [...new Set(task.formulas.join(" ").match(/[a-z]/g))].sort();
        const letters = (value) => value.toLowerCase().replace(/[^a-z]/g, "").slice(0, task.cols);
        return (
          <TaskCard className="code-task-split">
            <div className="code-task-condition">
              <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>Случайная задача</div>
              <Formula item={task} t={t} />
              <div style={{ background: t.raised, borderRadius: 14, padding: "12px 14px", marginBottom: 14 }}>
                <div style={{ color: t.text, fontSize: 13, lineHeight: 1.5 }}>
                  Определи, какой переменной ({variables.join(", ")}) соответствует каждый столбец таблицы.
                </div>
                <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.5, marginTop: 6 }}>
                  Ответ — {task.cols} {task.cols >= 5 ? "букв" : "буквы"} подряд, в порядке столбцов слева направо, без пробелов.
                  {task.labels?.some(Boolean) ? " Подписанные в шапке буквы менять нельзя." : ""}
                </div>
              </div>
              {task.note && (
                <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.5, textAlign: "center", marginBottom: 10 }}>{task.note}</div>
              )}
              <TruthTable item={task} t={t} />
              <div style={{ height: 1, background: t.border, margin: "18px 0 14px" }} />
              <AnswerRow
                trainer={trainer}
                sanitize={letters}
                maxLength={task.cols}
                placeholder={"?".repeat(task.cols)}
                aria-label="Буквы переменных по порядку столбцов"
              />
              <DesktopHint>На компьютере в этом задании есть редактор кода Python — можно написать решение и проверить его прямо здесь.</DesktopHint>
            </div>
            <PythonPanel trainer={trainer} />
          </TaskCard>
        );
      }}
    </TaskTrainerShell>
  );
}
