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
import CodeEditor, { CodeBlock } from "../components/CodeEditor";
import usePython from "../hooks/usePython";
import { TRAINER_LIST } from "../data/ege/trainers";
import { sfx } from "../sfx";
import { setQuizActive } from "../nav";
import { THEORY, generateTask5, checkTask5 } from "../data/ege/informatics/task-5";

const TOTAL = 10;
const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const makeQueue = () => Array.from({ length: TOTAL }, generateTask5);

export default function InformaticsTask5Trainer() {
  const { t } = useTheme();
  const navigate = useNavigate();
  const { slug } = useParams();
  const trainer = TRAINER_LIST.find((x) => x.id === slug) || TRAINER_LIST.find((x) => x.id === "inf-task5");
  const py = usePython();
  const queueRef = useRef([]);
  const inputRef = useRef(null);
  const [tab, setTab] = useState("theory");
  const [current, setCurrent] = useState(null);
  const [code, setCode] = useState("");
  const [input, setInput] = useState("");
  const [verdict, setVerdict] = useState(null);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [solved, setSolved] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setQuizActive(tab === "train" && !done);
    return () => setQuizActive(false);
  }, [tab, done]);

  const focus = () => inputRef.current?.focus();
  const resetAttempt = () => { setVerdict(null); setInput(""); py.reset(); };
  const next = () => {
    resetAttempt();
    if (!queueRef.current.length) { setCurrent(null); setDone(true); return; }
    const task = queueRef.current.shift();
    setCurrent(task);
    setCode("");
    focus();
  };
  const start = () => {
    queueRef.current = shuffle(makeQueue());
    const task = queueRef.current.shift();
    setCurrent(task); setInput(""); setCode(""); setVerdict(null);
    setStreak(0); setBestStreak(0); setMistakes(0); setSolved(0); setDone(false); py.reset(); focus();
  };
  const randomTask = () => {
    const task = generateTask5();
    setCurrent(task); setInput(""); setCode(""); setVerdict(null); py.reset(); focus();
  };
  useEffect(() => { start(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  useEffect(() => { if (tab === "train" && current && !done) focus(); }, [tab, current, done]);

  const submit = () => {
    if (!current || done) return;
    if (verdict?.ok) { next(); return; }
    if (!/^\d+$/.test(input)) return;
    const ok = checkTask5(Number(input), current);
    if (ok) {
      sfx.correct(); setStreak((n) => n + 1); setBestStreak((n) => Math.max(n, streak + 1)); setSolved((n) => n + 1); setVerdict({ ok: true });
    } else {
      sfx.wrong(); setStreak(0); setMistakes((n) => n + 1); setVerdict({ ok: false }); inputRef.current?.select();
    }
  };
  const out = py.output || {};
  const runDisabled = py.running || py.status === "loading" || !code.trim();

  useEffect(() => {
    if (tab !== "train" || !current || done || verdict?.ok || !out.stdout || out.error) return;
    const found = out.stdout.trim().split(/\s+/).pop()?.match(/\b\d{3}\b/);
    if (!found) return;
    const value = found[0]; setInput(value);
    if (Number(value) === current.answer) {
      sfx.correct(); setStreak((n) => n + 1); setBestStreak((n) => Math.max(n, streak + 1)); setSolved((n) => n + 1); setVerdict({ ok: true });
    }
  }, [out, tab, current, done, verdict?.ok, streak]);

  const renderTop = () => <Segmented value={tab} onChange={setTab} options={[{ v: "theory", label: "Теория" }, { v: "train", label: "Тренажёр" }]} />;
  if (tab === "theory") return <div style={{ paddingTop: 4 }}>{renderTop()}<TabFade key="theory"><div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>{THEORY.map((g) => <TheoryCard key={g.title} group={g}>{g.code && <CodeBlock code={g.code} />}</TheoryCard>)}</div></TabFade></div>;

  return <div style={{ paddingTop: 4 }}>{renderTop()}<TabFade key="train">
    {done ? <TrainerDone mistakes={mistakes} total={TOTAL} secondLabel="Лучшая серия" secondValue={bestStreak} scoreLabel="заданий решено" wrongItems={[]} emptyMsg="Все задания решены верно." onRetry={start} onBack={trainer?.useSubject ? () => navigate(`/ege/${trainer.useSubject}`) : null} backLabel="Вернуться к ЕГЭ" /> : current ? (
      <div className="inf2-split" style={{ padding: "20px 16px", borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, marginTop: 12 }}>
        <div className="inf2-task">
          <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>Случайная задача</div>
          <div style={{ background: t.raised, borderRadius: 14, padding: "12px 14px", marginBottom: 14 }}>
            <div style={{ color: t.text, fontSize: 13, lineHeight: 1.55 }}>{current.intro}</div>
            <ol style={{ color: t.text, fontSize: 13, lineHeight: 1.55, margin: "8px 0", paddingLeft: 22 }}>{current.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
            {current.example && <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.5, marginTop: 8 }}><strong style={{ color: t.text }}>Пример.</strong> {current.example}</div>}
            <div style={{ color: t.text, fontSize: 13, fontWeight: 700, lineHeight: 1.5, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.border}` }}>{current.question}</div>
          </div>
          <div style={{ height: 1, background: t.border, margin: "18px 0 14px" }} />
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ color: t.sub, fontSize: 13, flex: "0 0 auto" }}>Ответ</span>
            <input ref={inputRef} value={input} maxLength={6} autoFocus inputMode="numeric" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }} onChange={(e) => { setInput(e.target.value.replace(/\D/g, "").slice(0, 6)); if (!verdict?.ok) setVerdict(null); }} disabled={verdict?.ok} style={{ flex: 1, minWidth: 0, height: 44, border: `1.5px solid ${verdict ? (verdict.ok ? t.success : t.danger) : t.border}`, borderRadius: 12, textAlign: "center", fontSize: 18, fontWeight: 700, letterSpacing: "0.14em", color: t.text, background: t.raised, fontFamily: MONO, boxSizing: "border-box" }} placeholder="Ответ" />
            <Button onClick={submit} disabled={!verdict?.ok && !input.length} style={{ width: "auto", flex: "0 0 auto", padding: "0 20px", height: 44, fontSize: 14 }}>{verdict?.ok ? "Дальше" : "Проверить"}</Button>
            <Button variant="dashed" onClick={randomTask} aria-label="Новое случайное задание" title="Новое случайное задание" style={{ width: "auto", flex: "0 0 auto", padding: "0 16px", height: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}><RefreshCw size={18} /></Button>
          </div>
          <div style={{ minHeight: 20, marginTop: 8, textAlign: "center" }}>{verdict && <span style={{ color: verdict.ok ? t.success : t.danger, fontSize: 13, fontWeight: 600 }}>{verdict.ok ? "Верно." : "Неверно. Задача останется, пока не решишь."}</span>}</div>
          <div className="inf2-desktop-hint" style={{ marginTop: 14, padding: "10px 12px", borderRadius: 12, border: `1px solid ${t.border}`, background: t.raised, color: t.sub, fontSize: 12, lineHeight: 1.5 }}>На компьютере можно написать решение на Python и проверить его прямо здесь.</div>
        </div>
        <div className="inf2-work"><CodeEditor title="Python" value={code.replaceAll("TARGET", String(current.target))} onChange={setCode} onRun={() => !runDisabled && py.run(code.replaceAll("TARGET", String(current.target)))} running={py.running || py.status === "loading"} height="100%" outputError={!!out.error}>{out.stdout && <div style={{ color: t.text }}>{out.stdout}</div>}{out.stderr && <div style={{ color: t.sub }}>{out.stderr}</div>}{out.value && <div style={{ color: t.sub }}>→ {out.value}</div>}{out.error && <div style={{ color: t.danger }}>{out.error}</div>}{py.output && !out.error && !out.stdout && !out.stderr && !out.value && <div style={{ color: t.sub }}>Программа ничего не вывела. Добавь print(...)</div>}</CodeEditor><div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>{py.status === "error" && <span style={{ color: t.danger, fontSize: 12 }}>{py.error}</span>}{py.status === "loading" && <span style={{ color: t.sub, fontSize: 12 }}>первый запуск ~10–15 с</span>}</div></div>
      </div>
    ) : null}
  </TabFade></div>;
}
