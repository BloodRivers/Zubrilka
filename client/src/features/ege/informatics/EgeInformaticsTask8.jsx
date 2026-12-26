import { useTheme } from "../../../shared/theme/ThemeContext";
import { shuffle } from "../../../shared/utils/common";
import useEgeInformatics from "./useEgeInformatics";
import { AnswerRow, DesktopHint, MONO, PythonPanel, TaskCard, TaskTrainerShell } from "./EgeInformaticsBase";
import { THEORY, checkTask8, generateTask8 } from "../../../data/ege/informatics/task-8";

const TOTAL = 10;
const OPTIONS = {
  makeQueue: () => shuffle(Array.from({ length: TOTAL }, generateTask8)),
  isComplete: (input) => /^\d+$/.test(input),
  check: (input, task) => checkTask8(Number(input), task),
  parseOutput: (stdout) => {
    const last = stdout.trim().split(/\r?\n/).filter(Boolean).pop() || "";
    return last.match(/\d+$/)?.[0] ?? null;
  },
};

const digits = (value) => value.replace(/\D/g, "").slice(0, 10);

export default function EgeInformaticsTask8() {
  const { t } = useTheme();
  const trainer = useEgeInformatics(OPTIONS);

  return (
    <TaskTrainerShell trainer={trainer} theory={THEORY} total={TOTAL} emptyMsg="Раунд пройден без ошибок.">
      {(task) => (
        <TaskCard className="code-task-split">
          <div className="code-task-condition">
            <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>{task.type}</div>
            <div style={{ background: t.raised, borderRadius: 14, padding: "14px 16px", color: t.text, fontSize: 14, lineHeight: 1.65 }}>
              <p style={{ margin: 0 }}>{task.intro}</p>
              {task.examples.length > 0 && (
                <>
                  <div style={{ color: t.sub, fontSize: 12, marginTop: 10 }}>Начало списка:</div>
                  <ol style={{ margin: "4px 0 0", paddingLeft: 26, fontFamily: MONO, fontSize: 13, lineHeight: 1.5 }}>
                    {task.examples.map((word) => <li key={word}>{word}</li>)}
                    <li style={{ color: t.sub }}>…</li>
                  </ol>
                </>
              )}
              <div style={{ marginTop: 12, paddingTop: 10, borderTop: `1px solid ${t.border}`, fontWeight: 700 }}>
                {task.question}
              </div>
            </div>
            <div style={{ marginTop: 18 }}>
              <AnswerRow trainer={trainer} sanitize={digits} inputMode="numeric" maxLength={10} onFresh={() => trainer.show(generateTask8())} />
            </div>
            <DesktopHint>На компьютере можно написать перебор на Python и проверить ответ прямо здесь.</DesktopHint>
          </div>
          <PythonPanel trainer={trainer} />
        </TaskCard>
      )}
    </TaskTrainerShell>
  );
}
