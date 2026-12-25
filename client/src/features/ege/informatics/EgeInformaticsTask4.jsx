import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useTheme } from "../../../shared/theme/ThemeContext";
import Button from "../../../shared/components/Button";
import Segmented from "../../../shared/components/Segmented";
import TabFade from "../../../shared/components/TabFade";
import TheoryCard from "../shared/TheoryCard";
import { THEORY, TASK4_KINDS, generateTask4 } from "../../../data/ege/informatics/task-4";
import { setQuizActive } from "../../../app/nav";
import { sfx } from "../../../shared/sfx";

const TITLES = { letter: "Кратчайший код одной буквы", sum: "Минимальная сумма длин кодов", word: "Кодирование слова", "fano-word": "Минимальное кодирование слова" };
const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

export default function EgeInformaticsTask4() {
  const { t } = useTheme();
  const [tab, setTab] = useState("theory");
  const [task, setTask] = useState(() => generateTask4());
  const [answer, setAnswer] = useState("");
  const [verdict, setVerdict] = useState(null);

  useEffect(() => {
    setQuizActive(tab === "train");
    return () => setQuizActive(false);
  }, [tab]);

  const next = () => {
    const kind = TASK4_KINDS[Math.floor(Math.random() * TASK4_KINDS.length)];
    setTask(generateTask4(Math.floor(Math.random() * 2 ** 31), kind));
    setAnswer("");
    setVerdict(null);
  };

  const check = () => {
    if (verdict?.ok) return next();
    const ok = answer.trim() === String(task.answer);
    setVerdict({ ok });
    (ok ? sfx.correct : sfx.wrong)();
  };

  return (
    <div style={{ paddingTop: 4 }}>
      <Segmented value={tab} onChange={setTab} options={[{ v: "theory", label: "Теория" }, { v: "train", label: "Тренажёр" }]} />
      {tab === "theory" ? (
        <TabFade key="theory"><div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>{THEORY.map((group) => <TheoryCard key={group.title} group={group} />)}</div></TabFade>
      ) : (
        <TabFade key="train">
          <section style={{ padding: "20px 16px", marginTop: 12, border: `1px solid ${t.border}`, borderRadius: 20, background: t.surface }}>
            <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>{TITLES[task.kind]}</div>
            <div style={{ background: t.raised, borderRadius: 14, padding: "12px 14px", marginBottom: 16 }}>
              <div style={{ color: t.text, fontSize: 13, lineHeight: 1.5 }}>По каналу связи передаются сообщения. Кодовые слова должны удовлетворять условию Фано. Известные коды указаны в таблице.</div>
              <div style={{ color: t.text, fontSize: 15, fontWeight: 700, lineHeight: 1.5, marginTop: 12 }}>
                {task.kind === "letter" && `Укажите кратчайший код для буквы ${task.target}. При равной длине выберите код с наименьшим числовым значением.`}
                {task.kind === "sum" && `Найдите минимальную сумму длин кодов для букв ${task.targets.join(", ")}.`}
                {(task.kind === "word" || task.kind === "fano-word") && `Какое минимальное количество двоичных знаков нужно для кодирования слова ${task.word}?`}
              </div>
              <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.5, marginTop: 4 }}>Ответ — {task.kind === "letter" ? "двоичный код" : "целое число"}.</div>
            </div>

            <div style={{ display: "flex", justifyContent: "center", margin: "0 auto 16px", maxWidth: "100%", overflowX: "auto" }}>
              <table style={{ borderCollapse: "separate", borderSpacing: 0, borderRadius: 16, overflow: "hidden", border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontFamily: MONO }}>
                <thead><tr>{["Буква", "Кодовое слово"].map((x, i) => <th key={x} style={{ boxSizing: "border-box", height: 40, minWidth: i === 0 ? 72 : 148, padding: "0 12px", textAlign: "left", fontSize: 13, fontWeight: 700, color: t.sub, background: t.raised, borderBottom: `1px solid ${t.border}`, borderRight: i === 0 ? `1px solid ${t.border}` : "none" }}>{x}</th>)}</tr></thead>
                <tbody>{task.table.map(({ letter, code }, i) => <tr key={letter}><td style={{ boxSizing: "border-box", height: 40, padding: "0 12px", borderBottom: i === task.table.length - 1 ? "none" : `1px solid ${t.border}`, borderRight: `1px solid ${t.border}` }}>{letter}</td><td style={{ boxSizing: "border-box", height: 40, padding: "0 12px", letterSpacing: "0.08em", borderBottom: i === task.table.length - 1 ? "none" : `1px solid ${t.border}` }}>{code || "—"}</td></tr>)}</tbody>
              </table>
            </div>
            <div style={{ height: 1, background: t.border, margin: "18px 0 14px" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: t.sub, fontSize: 13, flex: "0 0 auto" }}>Ответ</span>
              <input value={answer} onChange={(e) => { setAnswer(e.target.value.replace(task.kind === "letter" ? /[^01]/g : /\D/g, "")); setVerdict(null); }} onKeyDown={(e) => e.key === "Enter" && check()} disabled={verdict?.ok} aria-label="Ответ" style={{ flex: 1, minWidth: 0, height: 44, border: `1.5px solid ${verdict ? (verdict.ok ? t.success : t.danger) : t.border}`, borderRadius: 12, background: t.raised, color: t.text, textAlign: "center", fontFamily: MONO, fontSize: 18 }} />
              <Button onClick={check} disabled={!answer} style={{ width: "auto", flex: "0 0 auto", padding: "0 20px", height: 44, fontSize: 14 }}>{verdict?.ok ? "Дальше" : "Проверить"}</Button>
              <Button variant="dashed" onClick={next} aria-label="Новое случайное задание" title="Новое случайное задание" style={{ width: "auto", flex: "0 0 auto", padding: "0 16px", height: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                <RefreshCw size={18} />
              </Button>
            </div>
            {verdict && <div style={{ textAlign: "center", color: verdict.ok ? t.success : t.danger, marginTop: 10, fontSize: 13 }}>{verdict.ok ? "Верно." : "Неверно. Попробуйте ещё раз."}</div>}
          </section>
        </TabFade>
      )}
    </div>
  );
}
