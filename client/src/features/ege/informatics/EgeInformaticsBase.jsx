// Общая разметка тренажёров информатики. Состояние — в hooks/useEgeInformatics.
import { RefreshCw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../../../shared/theme/ThemeContext";
import TrainerDone from "../shared/TrainerDone";
import Button from "../../../shared/components/Button";
import Segmented from "../../../shared/components/Segmented";
import TabFade from "../../../shared/components/TabFade";
import TheoryCard from "../shared/TheoryCard";
import CodeEditor, { CodeBlock } from "../../../shared/components/CodeEditor";

export const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

/** Вкладки, теория и экран итогов. children(task) рисует текущую задачу. */
export function TaskTrainerShell({ trainer, theory, total, emptyMsg = "Все задания решены верно.", children }) {
  const navigate = useNavigate();
  const { tab, setTab, done, current } = trainer;

  return (
    <div style={{ paddingTop: 4 }}>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { v: "theory", label: "Теория" },
          { v: "train", label: "Тренажёр" },
        ]}
      />
      {tab === "theory" ? (
        <TabFade key="theory">
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            {theory.map((g) => (
              <TheoryCard key={g.title} group={g}>{g.code && <CodeBlock code={g.code} />}</TheoryCard>
            ))}
          </div>
        </TabFade>
      ) : (
        <TabFade key="train">
          {done ? (
            <TrainerDone
              mistakes={trainer.mistakes}
              total={total}
              secondLabel="Лучшая серия"
              secondValue={trainer.bestStreak}
              scoreLabel="заданий решено"
              wrongItems={[]}
              emptyMsg={emptyMsg}
              onRetry={trainer.start}
              onBack={() => navigate("/ege/informatics")}
              backLabel="Вернуться к ЕГЭ"
            />
          ) : current ? children(current) : null}
        </TabFade>
      )}
    </div>
  );
}

export function TaskCard({ className, children }) {
  const { t } = useTheme();
  return (
    <div className={className} style={{ padding: "20px 16px", borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, marginTop: 12 }}>
      {children}
    </div>
  );
}

/** Поле ответа, «Проверить»/«Дальше», новое задание и вердикт. */
export function AnswerRow({ trainer, sanitize, onFresh, ...inputProps }) {
  const { t } = useTheme();
  const { verdict, input, inputRef, submit, ready } = trainer;

  return (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <input
          ref={inputRef}
          value={input}
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Ответ"
          aria-label="Ответ"
          {...inputProps}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              submit();
            }
          }}
          onChange={(e) => trainer.type(sanitize(e.target.value))}
          disabled={verdict?.ok}
          style={{
            flex: 1, minWidth: 0, height: 44, boxSizing: "border-box",
            border: `1.5px solid ${verdict ? (verdict.ok ? t.success : t.danger) : t.border}`,
            borderRadius: 12, textAlign: "center", fontSize: 18, fontWeight: 700, letterSpacing: "0.1em",
            color: t.text, background: t.raised, fontFamily: MONO, caretColor: t.text,
          }}
        />
        <Button onClick={submit} disabled={!verdict?.ok && !ready} style={{ width: "auto", flex: "0 0 auto", padding: "0 20px", height: 44, fontSize: 14 }}>
          {verdict?.ok ? "Дальше" : "Проверить"}
        </Button>
        {onFresh && (
          <Button variant="dashed" onClick={onFresh} aria-label="Новое случайное задание" title="Новое случайное задание" style={{ width: "auto", flex: "0 0 auto", padding: "0 16px", height: 44, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
            <RefreshCw size={18} />
          </Button>
        )}
      </div>
      <div style={{ minHeight: 20, marginTop: 8, textAlign: "center" }}>
        {verdict && (
          <span className="swap" style={{ color: verdict.ok ? t.success : t.danger, fontSize: 13, fontWeight: 600 }}>
            {verdict.ok ? "Верно." : "Неверно. Задача останется, пока не решишь."}
          </span>
        )}
      </div>
    </>
  );
}

export function DesktopHint({ children }) {
  const { t } = useTheme();
  return (
    <div className="code-task-hint" style={{ marginTop: 14, padding: "10px 12px", borderRadius: 12, border: `1px solid ${t.border}`, background: t.raised, color: t.sub, fontSize: 12, lineHeight: 1.5 }}>
      {children}
    </div>
  );
}

/** Редактор и вывод. transform меняет код перед показом и запуском. */
export function PythonPanel({ trainer, transform = (code) => code, errorNote }) {
  const { t } = useTheme();
  const { py, code, setCode } = trainer;
  const out = py.output;
  const shown = transform(code);
  const busy = py.running || py.status === "loading";
  const dim = { color: t.sub };

  return (
    <div className="code-task-editor">
      <CodeEditor
        title="Python"
        value={shown}
        onChange={setCode}
        onRun={() => !busy && shown.trim() && py.run(shown)}
        running={busy}
        height="100%"
        outputError={!!out?.error}
      >
        {out?.stdout && <div style={{ color: t.text }}>{out.stdout}</div>}
        {out?.stderr && <div style={dim}>{out.stderr}</div>}
        {out?.value && <div style={dim}>→ {out.value}</div>}
        {out?.error && <div style={{ color: t.danger }}>{out.error}</div>}
        {errorNote && out?.error && errorNote(out.error)}
        {out && !out.error && !out.stdout && !out.stderr && !out.value && <div style={dim}>Программа ничего не вывела. Добавь print(...)</div>}
      </CodeEditor>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
        {py.status === "error" && <span style={{ color: t.danger, fontSize: 12 }}>{py.error}</span>}
        {py.status === "loading" && <span style={{ color: t.sub, fontSize: 12 }}>первый запуск ~10–15 с</span>}
      </div>
    </div>
  );
}
