import { useTheme } from "../../../shared/theme/ThemeContext";
import { shuffle } from "../../../shared/utils/common";
import useEgeInformatics from "./useEgeInformatics";
import { AnswerRow, MONO, TaskCard, TaskTrainerShell } from "./EgeInformaticsBase";
import { THEORY, generateTask7, checkTask7 } from "../../../data/ege/informatics/task-7";

const TOTAL = 10;
const OPTIONS = {
  makeQueue: () => shuffle(Array.from({ length: TOTAL }, generateTask7)),
  isComplete: (input) => /^\d+$/.test(input),
  check: (input, task) => checkTask7(Number(input), task),
};
const digits = (value) => value.replace(/\D/g, "");

function TaskQuestion({ text, color, background }) {
  const parts = String(text).split(/(2\^\d+|\d+(?:[.,]\d+)?)/g);
  return (
    <div style={{ color, fontSize: 15, lineHeight: 1.65, padding: "18px 16px", borderRadius: 14, background }}>
      {parts.map((part, index) => {
        const match = part.match(/^2\^(\d+)$/);
        if (match) return <span key={index} style={{ fontFamily: MONO, whiteSpace: "nowrap" }}>2<sup style={{ fontSize: "0.7em", lineHeight: 0, verticalAlign: "super", position: "relative", top: "-0.08em" }}>{match[1]}</sup></span>;
        return /^\d/.test(part) ? <span key={index} style={{ fontFamily: MONO }}>{part}</span> : part;
      })}
    </div>
  );
}

export default function EgeInformaticsTask7() {
  const { t } = useTheme();
  const trainer = useEgeInformatics(OPTIONS);

  return (
    <TaskTrainerShell trainer={trainer} theory={THEORY} total={TOTAL}>
      {(task) => (
        <TaskCard>
          <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>{task.type}</div>
          <TaskQuestion text={task.question} color={t.text} background={t.raised} />
          <div style={{ marginTop: 18 }}>
            <AnswerRow trainer={trainer} sanitize={digits} inputMode="numeric" onFresh={() => trainer.show(generateTask7())} />
          </div>
        </TaskCard>
      )}
    </TaskTrainerShell>
  );
}
