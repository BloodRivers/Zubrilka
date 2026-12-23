import { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useTheme } from "../theme/ThemeContext";
import { shuffle } from "../utils";
import TrainerDone from "../components/TrainerDone";
import Button from "../components/Button";
import Segmented from "../components/Segmented";
import TabFade from "../components/TabFade";
import TheoryCard from "../components/TheoryCard";
import { TRAINER_LIST } from "../data/ege/trainers";
import { sfx } from "../sfx";
import { setQuizActive } from "../nav";
import { THEORY, generateTask7, checkTask7 } from "../data/ege/informatics/task-7";

const TOTAL = 10;
const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const makeQueue = () => Array.from({ length: TOTAL }, generateTask7);

function TaskQuestion({ text, color, background }) {
  const parts = String(text).split(/(2\^\d+|\d+(?:[.,]\d+)?)/g);
  return <div style={{ color, fontSize: 15, lineHeight: 1.65, padding: "18px 16px", borderRadius: 14, background }}>
    {parts.map((part, index) => {
      const match = part.match(/^2\^(\d+)$/);
      if (match) return <span key={index} style={{ fontFamily: MONO, whiteSpace: "nowrap" }}>2<sup style={{ fontSize: "0.7em", lineHeight: 0, verticalAlign: "super", position: "relative", top: "-0.08em" }}>{match[1]}</sup></span>;
      return /^\d/.test(part) ? <span key={index} style={{ fontFamily: MONO }}>{part}</span> : part;
    })}
  </div>;
}

export default function InformaticsTask7Trainer() {
  const { t } = useTheme(); const navigate = useNavigate(); const { slug } = useParams();
  const trainer = TRAINER_LIST.find((x) => x.id === slug) || TRAINER_LIST.find((x) => x.id === "inf-task7");
  const queue = useRef([]); const inputRef = useRef(null);
  const [tab, setTab] = useState("theory"); const [current, setCurrent] = useState(null); const [input, setInput] = useState("");
  const [verdict, setVerdict] = useState(null); const [streak, setStreak] = useState(0); const [best, setBest] = useState(0);
  const [mistakes, setMistakes] = useState(0); const [solved, setSolved] = useState(0); const [done, setDone] = useState(false);
  useEffect(() => { setQuizActive(tab === "train" && !done); return () => setQuizActive(false); }, [tab, done]);
  const start = () => { queue.current = shuffle(makeQueue()); setCurrent(queue.current.shift()); setInput(""); setVerdict(null); setStreak(0); setBest(0); setMistakes(0); setSolved(0); setDone(false); };
  useEffect(() => { start(); }, []);
  const next = () => { setInput(""); setVerdict(null); if (!queue.current.length) { setCurrent(null); setDone(true); } else setCurrent(queue.current.shift()); };
  const fresh = () => { setCurrent(generateTask7()); setInput(""); setVerdict(null); };
  const submit = () => {
    if (!current || done) return;
    if (verdict?.ok) return next();
    if (!/^\d+$/.test(input)) return;
    if (checkTask7(Number(input), current)) { sfx.correct(); setStreak((n) => n + 1); setBest((n) => Math.max(n, streak + 1)); setSolved((n) => n + 1); setVerdict({ ok: true }); }
    else { sfx.wrong(); setStreak(0); setMistakes((n) => n + 1); setVerdict({ ok: false }); inputRef.current?.select(); }
  };
  const top = <Segmented value={tab} onChange={setTab} options={[{ v: "theory", label: "Теория" }, { v: "train", label: "Тренажёр" }]} />;
  if (tab === "theory") return <div style={{ paddingTop: 4 }}>{top}<TabFade key="theory"><div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>{THEORY.map((g) => <TheoryCard key={g.title} group={g} />)}</div></TabFade></div>;
  return <div style={{ paddingTop: 4 }}>{top}<TabFade key="train">{done ? <TrainerDone mistakes={mistakes} total={TOTAL} secondLabel="Лучшая серия" secondValue={best} scoreLabel="заданий решено" wrongItems={[]} emptyMsg="Все задания решены верно." onRetry={start} onBack={trainer?.useSubject ? () => navigate(`/ege/${trainer.useSubject}`) : null} backLabel="Вернуться к ЕГЭ" /> : current && <div style={{ width: "100%", boxSizing: "border-box", padding: "20px 16px", borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, marginTop: 12 }}>
    <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>{current.type}</div>
    <TaskQuestion text={current.question} color={t.text} background={t.raised} />
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 18 }}><span style={{ color: t.sub, fontSize: 13, flex: "0 0 auto" }}>Ответ</span><input ref={inputRef} value={input} inputMode="numeric" aria-label="Ответ" onKeyDown={(e) => { if (e.key === "Enter") submit(); }} onChange={(e) => { setInput(e.target.value.replace(/\D/g, "")); if (!verdict?.ok) setVerdict(null); }} disabled={verdict?.ok} style={{ flex: 1, minWidth: 0, height: 44, border: `1.5px solid ${verdict ? (verdict.ok ? t.success : t.danger) : t.border}`, borderRadius: 12, textAlign: "center", fontSize: 18, fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', color: t.text, background: t.raised }} />
    <Button onClick={submit} disabled={!verdict?.ok && !input.length} style={{ width: "auto", flex: "0 0 auto", padding: "0 20px", height: 44, fontSize: 14 }}>{verdict?.ok ? "Дальше" : "Проверить"}</Button><Button variant="dashed" onClick={fresh} aria-label="Новое задание" title="Новое задание" style={{ width: "auto", flex: "0 0 auto", padding: "0 16px", height: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><RefreshCw size={18} /></Button></div>
    <div style={{ minHeight: 20, marginTop: 8, textAlign: "center", color: verdict?.ok ? t.success : t.danger, fontSize: 13 }}>{verdict && (verdict.ok ? "Верно." : "Неверно. Попробуй ещё раз.")}</div>
  </div>}</TabFade></div>;
}
