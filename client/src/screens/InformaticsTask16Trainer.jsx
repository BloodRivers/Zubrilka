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
import { THEORY, generateTask16, checkTask16 } from "../data/ege/informatics/task-16";

const TOTAL = 10;
const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const makeQueue = () => Array.from({ length: TOTAL }, generateTask16);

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

export default function InformaticsTask16Trainer() {
  const { t } = useTheme();
  const navigate = useNavigate();
  const { slug } = useParams();
  const trainer = TRAINER_LIST.find((item) => item.id === slug) || TRAINER_LIST.find((item) => item.id === "inf-task16");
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
  const [done, setDone] = useState(false);

  useEffect(() => {
    setQuizActive(tab === "train" && !done);
    return () => setQuizActive(false);
  }, [tab, done]);

  const focus = () => inputRef.current?.focus();
  const resetAttempt = () => {
    setVerdict(null);
    setInput("");
    setCode("");
    py.reset();
  };

  const next = () => {
    resetAttempt();
    if (!queueRef.current.length) {
      setCurrent(null);
      setDone(true);
      return;
    }
    setCurrent(queueRef.current.shift());
    focus();
  };

  const start = () => {
    queueRef.current = shuffle(makeQueue());
    setCurrent(queueRef.current.shift());
    setInput("");
    setCode("");
    setVerdict(null);
    setStreak(0);
    setBestStreak(0);
    setMistakes(0);
    setDone(false);
    py.reset();
    focus();
  };

  const randomTask = () => {
    setCurrent(generateTask16());
    setInput("");
    setCode("");
    setVerdict(null);
    py.reset();
    focus();
  };

  useEffect(() => {
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === "train" && current && !done) focus();
  }, [tab, current, done]);

  const acceptAnswer = (value) => {
    if (checkTask16(value, current)) {
      sfx.correct();
      setStreak((value) => value + 1);
      setBestStreak((best) => Math.max(best, streak + 1));
      setVerdict({ ok: true });
      return true;
    }
    return false;
  };

  const submit = () => {
    if (!current || done) return;
    if (verdict?.ok) {
      next();
      return;
    }
    if (!/^-?\d+$/.test(input.trim())) return;
    if (acceptAnswer(input.trim())) return;
    sfx.wrong();
    setStreak(0);
    setMistakes((value) => value + 1);
    setVerdict({ ok: false });
    inputRef.current?.select();
  };

  const out = py.output || {};
  const runDisabled = py.running || py.status === "loading" || !code.trim();

  useEffect(() => {
    if (tab !== "train" || !current || done || verdict?.ok || !out.stdout || out.error) return;
    const lastLine = out.stdout.trim().split(/\r?\n/).filter(Boolean).pop() || "";
    if (!/^-?\d+$/.test(lastLine)) return;
    setInput(lastLine);
    if (!acceptAnswer(lastLine)) {
      setVerdict(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [out, tab, current, done, verdict?.ok]);

  const renderTop = () => (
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
        {renderTop()}
        <TabFade key="theory">
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            {THEORY.map((group) => (
              <TheoryCard key={group.title} group={group}>{group.code && <CodeBlock code={group.code} />}</TheoryCard>
            ))}
          </div>
        </TabFade>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 4 }}>
      {renderTop()}
      <TabFade key="train">
        {done ? (
          <TrainerDone
            mistakes={mistakes}
            total={TOTAL}
            secondLabel="Лучшая серия"
            secondValue={bestStreak}
            scoreLabel="заданий решено"
            wrongItems={[]}
            emptyMsg="Все задания решены верно."
            onRetry={start}
            onBack={trainer?.useSubject ? () => navigate(`/ege/${trainer.useSubject}`) : null}
            backLabel="Вернуться к ЕГЭ"
          />
        ) : current ? (
          <div className="inf2-split" style={{ padding: "20px 16px", borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, marginTop: 12 }}>
            <div className="inf2-task">
              <div style={{ color: t.sub, fontSize: 12, marginBottom: 12, textAlign: "center" }}>Слуйчаная задача</div>
              <div style={{ margin: 0, padding: "12px 14px", borderRadius: 14, background: t.raised, color: t.text, fontSize: 13, lineHeight: 1.55, whiteSpace: "pre-line", overflowWrap: "anywhere" }}>
                {renderCondition(current.condition, t)}
                <div style={{ fontWeight: 700, lineHeight: 1.5, marginTop: 10, paddingTop: 10, borderTop: `1px solid ${t.border}` }}>{current.question}</div>
              </div>

              <div style={{ height: 1, background: t.border, margin: "18px 0 14px" }} />
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <input
                  ref={inputRef}
                  value={input}
                  maxLength={300}
                  autoFocus
                  inputMode="text"
                  autoComplete="off"
                  onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); submit(); } }}
                  onChange={(event) => {
                    setInput(event.target.value.replace(/[^\d-]/g, "").replace(/(?!^)-/g, "").slice(0, 300));
                    if (!verdict?.ok) setVerdict(null);
                  }}
                  disabled={verdict?.ok}
                  aria-label="Числовой ответ"
                  style={{ flex: 1, minWidth: 0, height: 44, border: `1.5px solid ${verdict ? (verdict.ok ? t.success : t.danger) : t.border}`, borderRadius: 12, textAlign: "center", fontSize: 18, fontWeight: 700, letterSpacing: "0.06em", color: t.text, background: t.raised, fontFamily: MONO, boxSizing: "border-box" }}
                  placeholder="Ответ"
                />
                <Button onClick={submit} disabled={!verdict?.ok && !/^-?\d+$/.test(input.trim())} style={{ width: "auto", flex: "0 0 auto", padding: "0 20px", height: 44, fontSize: 14 }}>
                  {verdict?.ok ? "Дальше" : "Проверить"}
                </Button>
                <Button variant="dashed" onClick={randomTask} aria-label="Новое случайное задание" title="Новое случайное задание" style={{ width: "auto", flex: "0 0 auto", padding: "0 16px", height: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                  <RefreshCw size={18} />
                </Button>
              </div>
              <div style={{ minHeight: 20, marginTop: 8, textAlign: "center" }}>
                {verdict && <span style={{ color: verdict.ok ? t.success : t.danger, fontSize: 13, fontWeight: 600 }}>{verdict.ok ? "Верно." : "Неверно. Задача останется, пока не решишь."}</span>}
              </div>
              <div className="inf2-desktop-hint" style={{ marginTop: 14, padding: "10px 12px", borderRadius: 12, border: `1px solid ${t.border}`, background: t.raised, color: t.sub, fontSize: 12, lineHeight: 1.5 }}>
                {current.kind === "large" || current.kind === "functions"
                  ? "Для больших n считай значения циклом: lru_cache не уменьшает глубину рекурсии."
                  : "На компьютере можно написать решение на Python и проверить ответ здесь."}
              </div>
            </div>
            <div className="inf2-work">
              <CodeEditor
                title="Python"
                value={code}
                onChange={setCode}
                onRun={() => !runDisabled && py.run(code)}
                running={py.running || py.status === "loading"}
                height="100%"
                outputError={!!out.error}
              >
                {out.stdout && <div style={{ color: t.text }}>{out.stdout}</div>}
                {out.stderr && <div style={{ color: t.sub }}>{out.stderr}</div>}
                {out.value && <div style={{ color: t.sub }}>→ {out.value}</div>}
                {out.error && <div style={{ color: t.danger }}>{out.error}</div>}
                {out.error?.includes("Превышено время выполнения") && (
                  <div style={{ color: t.sub, marginTop: 6 }}>
                    Для больших n считай значения циклом. Кэш убирает повторные вызовы, но не уменьшает глубину рекурсии; не повышай лимит через sys.setrecursionlimit.
                  </div>
                )}
                {py.output && !out.error && !out.stdout && !out.stderr && !out.value && <div style={{ color: t.sub }}>Программа ничего не вывела. Добавь print(...)</div>}
              </CodeEditor>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
                {py.status === "error" && <span style={{ color: t.danger, fontSize: 12 }}>{py.error}</span>}
                {py.status === "loading" && <span style={{ color: t.sub, fontSize: 12 }}>первый запуск ~10–15 с</span>}
              </div>
            </div>
          </div>
        ) : null}
      </TabFade>
    </div>
  );
}
