import { Download } from "lucide-react";
import { useTheme } from "../../../shared/theme/ThemeContext";
import Button from "../../../shared/components/Button";
import useEgeInformatics from "./useEgeInformatics";
import { AnswerRow, TaskCard, TaskTrainerShell } from "./EgeInformaticsBase";
import { THEORY, generateTask3, checkTask3, toSheets, makeXlsx } from "../../../data/ege/informatics/task-3";

const TOTAL = 5;
const OPTIONS = {
  makeQueue: () => Array.from({ length: TOTAL }, generateTask3),
  isComplete: (input) => /^\d+$/.test(input),
  check: (input, task) => checkTask3(Number(input), task),
};
const digits = (value) => value.replace(/\D/g, "").slice(0, 9);

function download(db) {
  const url = URL.createObjectURL(makeXlsx(toSheets(db)));
  const a = document.createElement("a");
  a.href = url;
  a.download = "task-3.xlsx";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function EgeInformaticsTask3() {
  const { t } = useTheme();
  const trainer = useEgeInformatics(OPTIONS);

  return (
    <TaskTrainerShell trainer={trainer} theory={THEORY} total={TOTAL}>
      {(task) => (
        <TaskCard>
          <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>Случайная задача</div>
          <div style={{ background: t.raised, borderRadius: 14, padding: "12px 14px", marginBottom: 14 }}>
            <div style={{ color: t.text, fontSize: 13, lineHeight: 1.55 }}>
              В файле база данных о поставках и продажах конфет и печенья в июне 2025 г. В ней три таблицы: «Движение товаров», «Товар» и «Магазин».
            </div>
            <div style={{ color: t.text, fontSize: 13, fontWeight: 700, lineHeight: 1.5, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.border}` }}>{task.question}</div>
          </div>
          <Button variant="dashed" onClick={() => download(task.db)} style={{ height: 44, padding: "0 16px", fontSize: 14, marginBottom: 14, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            <Download size={18} />
            Скачать файл .xlsx
          </Button>
          <AnswerRow trainer={trainer} sanitize={digits} inputMode="numeric" maxLength={9} onFresh={() => trainer.show(generateTask3())} />
        </TaskCard>
      )}
    </TaskTrainerShell>
  );
}
