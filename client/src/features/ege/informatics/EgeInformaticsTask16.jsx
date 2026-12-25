import { useTheme } from "../../../shared/theme/ThemeContext";
import { shuffle } from "../../../shared/utils/common";
import useEgeInformatics from "./useEgeInformatics";
import { AnswerRow, DesktopHint, MONO, PythonPanel, TaskCard, TaskTrainerShell } from "./EgeInformaticsBase";
import { THEORY, generateTask16, checkTask16 } from "../../../data/ege/informatics/task-16";

const TOTAL = 10;
const INTEGER = /^-?\d+$/;
const OPTIONS = {
  makeQueue: () => shuffle(Array.from({ length: TOTAL }, generateTask16)),
  isComplete: (input) => INTEGER.test(input),
  check: (input, task) => checkTask16(input, task),
  parseOutput: (stdout) => {
    const last = stdout.trim().split(/\r?\n/).filter(Boolean).pop() || "";
    return INTEGER.test(last) ? last : null;
  },
};
// Цифры и минус только в начале.
const integer = (value) => value.replace(/[^\d-]/g, "").replace(/(?!^)-/g, "").slice(0, 300);

const renderCondition = (text, t) => {
  const codeStyle = { fontFamily: MONO, fontSize: 12, padding: "1px 4px", borderRadius: 5, border: `1px solid ${t.border}`, background: t.surface, whiteSpace: "nowrap" };
  return String(text).split("\n").flatMap((line, lineIndex) => {
    const formula = line.match(/^[FG]\(.*?(?=, если| при |;|$)/);
    const parts = formula
      ? [<code key={`${lineIndex}-f`} style={codeStyle}>{formula[0]}</code>, line.slice(formula[0].length)]
      : line.split(/([FG]\([^)]*\))/g).map((part, index) => (
        /^[FG]\(/.test(part) ? <code key={`${lineIndex}-${index}`} style={codeStyle}>{part}</code> : part
      ));
    return lineIndex ? ["\n", ...parts] : parts;
  });
};

export default function EgeInformaticsTask16() {
  const { t } = useTheme();
  const trainer = useEgeInformatics(OPTIONS);
  const timeoutNote = (error) =>
    error.includes("Превышено время выполнения") && (
      <div style={{ color: t.sub, marginTop: 6 }}>
        Для больших n считай значения циклом. Кэш убирает повторные вызовы, но не уменьшает глубину рекурсии; не повышай лимит через sys.setrecursionlimit.
      </div>
    );

  return (
    <TaskTrainerShell trainer={trainer} theory={THEORY} total={TOTAL}>
      {(task) => (
        <TaskCard className="code-task-split">
          <div className="code-task-condition">
            <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>Случайная задача</div>
            <div style={{ margin: 0, padding: "12px 14px", borderRadius: 14, background: t.raised, color: t.text, fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
              {renderCondition(task.condition, t)}
              <div style={{ fontWeight: 700, lineHeight: 1.5, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.border}` }}>{task.question}</div>
            </div>
            <div style={{ height: 1, background: t.border, margin: "18px 0 14px" }} />
            <AnswerRow trainer={trainer} sanitize={integer} maxLength={300} onFresh={() => trainer.show(generateTask16())} />
            <DesktopHint>
              {task.kind === "large" || task.kind === "functions"
                ? "Для больших n считай значения циклом: lru_cache не уменьшает глубину рекурсии."
                : "На компьютере можно написать решение на Python и проверить ответ здесь."}
            </DesktopHint>
          </div>
          <PythonPanel trainer={trainer} errorNote={timeoutNote} />
        </TaskCard>
      )}
    </TaskTrainerShell>
  );
}
