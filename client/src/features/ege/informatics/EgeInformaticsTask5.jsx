import { useTheme } from "../../../shared/theme/ThemeContext";
import { shuffle } from "../../../shared/utils/common";
import useEgeInformatics from "./useEgeInformatics";
import { AnswerRow, DesktopHint, PythonPanel, TaskCard, TaskTrainerShell } from "./EgeInformaticsBase";
import { THEORY, generateTask5, checkTask5 } from "../../../data/ege/informatics/task-5";

const TOTAL = 10;
const OPTIONS = {
  makeQueue: () => shuffle(Array.from({ length: TOTAL }, generateTask5)),
  isComplete: (input) => /^\d+$/.test(input),
  check: (input, task) => checkTask5(Number(input), task),
  // Последнее число из вывода (поле вмещает 6 цифр).
  parseOutput: (stdout) => stdout.trim().match(/\b\d{1,6}$/)?.[0] ?? null,
};
const digits = (value) => value.replace(/\D/g, "").slice(0, 6);

export default function EgeInformaticsTask5() {
  const { t } = useTheme();
  const trainer = useEgeInformatics(OPTIONS);

  return (
    <TaskTrainerShell trainer={trainer} theory={THEORY} total={TOTAL}>
      {(task) => (
        <TaskCard className="code-task-split">
          <div className="code-task-condition">
            <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>Случайная задача</div>
            <div style={{ background: t.raised, borderRadius: 14, padding: "12px 14px", marginBottom: 14 }}>
              <div style={{ color: t.text, fontSize: 13, lineHeight: 1.55 }}>{task.intro}</div>
              <ol style={{ color: t.text, fontSize: 13, lineHeight: 1.55, margin: "8px 0", paddingLeft: 22 }}>
                {task.steps.map((step, index) => <li key={index}>{step}</li>)}
              </ol>
              {task.example && <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.5, marginTop: 8 }}><strong style={{ color: t.text }}>Пример.</strong> {task.example}</div>}
              <div style={{ color: t.text, fontSize: 13, fontWeight: 700, lineHeight: 1.5, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.border}` }}>{task.question}</div>
            </div>
            <div style={{ height: 1, background: t.border, margin: "18px 0 14px" }} />
            <AnswerRow trainer={trainer} sanitize={digits} inputMode="numeric" maxLength={6} onFresh={() => trainer.show(generateTask5())} />
            <DesktopHint>На компьютере можно написать решение на Python и проверить его прямо здесь.</DesktopHint>
          </div>
          <PythonPanel trainer={trainer} transform={(code) => code.replaceAll("TARGET", String(task.target))} />
        </TaskCard>
      )}
    </TaskTrainerShell>
  );
}
