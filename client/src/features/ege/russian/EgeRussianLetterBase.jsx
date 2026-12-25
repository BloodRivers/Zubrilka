// Общий тренажёр «впиши пропущенное»: корни (1 буква), ПРЕ-/ПРИ- (3 буквы).
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTheme } from "../../../shared/theme/ThemeContext";
import ProgressBar from "../../../shared/components/ProgressBar";
import TrainerDone from "../shared/TrainerDone";
import Button from "../../../shared/components/Button";
import Segmented from "../../../shared/components/Segmented";
import Stat from "../../../shared/components/Stat";
import TabFade from "../../../shared/components/TabFade";
import { TRAINER_LIST } from "../../../data/ege/trainers";
import useQuizQueue from "../../quiz/useQuizQueue";
import { setQuizActive } from "../../../app/nav";

function TheoryGroup({ group: g, t }) {
  return (
    <div style={{ borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, padding: "18px 18px 14px" }}>
      <div style={{ color: t.text, fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{g.title}</div>
      <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.5, marginBottom: 12 }}>{g.desc}</div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {g.words.map((w) => (
          <span key={w} style={{ fontSize: 13, fontWeight: 600, color: t.text, border: `1px solid ${t.border}`, background: t.raised, padding: "5px 12px", borderRadius: 999 }}>
            {w}
          </span>
        ))}
      </div>
      {g.rows?.length > 0 && (
        <div style={{ marginTop: 4, border: `1px solid ${t.border}`, borderRadius: 14, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", background: t.raised }}>
            <div style={{ padding: "9px 12px", color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: "0.04em" }}>ПРЕ-</div>
            <div style={{ padding: "9px 12px", color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", borderLeft: `1px solid ${t.border}` }}>ПРИ-</div>
          </div>
          {g.rows.map((row) => (
            <div key={row.pre} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", borderTop: `1px solid ${t.border}` }}>
              <div style={{ padding: "9px 12px" }}>
                <div style={{ color: t.text, fontSize: 14, fontWeight: 700 }}>{row.pre}</div>
                <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.4, marginTop: 2 }}>{row.preNote}</div>
              </div>
              <div style={{ padding: "9px 12px", borderLeft: `1px solid ${t.border}` }}>
                <div style={{ color: t.text, fontSize: 14, fontWeight: 700 }}>{row.pri}</div>
                <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.4, marginTop: 2 }}>{row.priNote}</div>
              </div>
            </div>
          ))}
        </div>
      )}
      {g.exceptions?.length > 0 && (
        <div style={{ marginTop: 12, padding: "11px 12px", borderRadius: 14, border: `1px solid ${t.danger}`, background: t.dangerTint }}>
          <div style={{ color: t.danger, fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", marginBottom: 8, textTransform: "uppercase" }}>
            Исключения
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {g.exceptions.map((w) => (
              <span key={w} style={{ fontSize: 13, fontWeight: 700, color: t.text, border: `1px solid ${t.danger}`, background: t.surface, padding: "4px 10px", borderRadius: 999 }}>
                {w}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * items: [{ text с «•» на месте пропуска, answer, explanation }].
 * autoSubmit: проверять сразу, когда набрано answerLength букв. Иначе ждать Enter.
 * note: { title, text } — последняя карточка теории.
 */
export default function EgeRussianLetterBase({ id, items, theory, note, hint, answerLength = 1, autoSubmit = false }) {
  const { t } = useTheme();
  const navigate = useNavigate();
  const { slug } = useParams();
  const trainer = TRAINER_LIST.find((x) => x.id === (slug || id));
  const inputRef = useRef(null);
  const [tab, setTab] = useState("theory");
  const [input, setInput] = useState("");
  const [locked, setLocked] = useState(false);
  const quiz = useQuizQueue(items, (item) => item.text.replace("•", item.answer));
  const { current, verdict, streak, bestStreak, mistakes, done, remaining, wrongItems, grade } = quiz;
  const single = answerLength === 1;

  useEffect(() => {
    setQuizActive(tab === "train" && !done);
    return () => setQuizActive(false);
  }, [tab, done]);

  const focus = () => inputRef.current?.focus();

  const next = () => {
    quiz.next();
    setLocked(false);
    setInput("");
    focus();
  };

  const start = () => {
    quiz.start();
    setInput("");
  };

  useEffect(() => {
    if (!current && !done) start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (current && !done) focus();
  }, [current, done]);

  // value передаётся явно: в onChange состояние input ещё старое.
  const submit = (value = input) => {
    if (locked || done || !current) return;
    if (value.length !== answerLength || !/^[а-яё]+$/.test(value)) return;
    setLocked(true);
    grade(value === current.answer);
    focus();
  };

  const onKey = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (verdict) next();
      else submit();
    }
  };

  if (!current && !done) return null;

  const progress = done ? 1 : Math.min(1, Math.max(0, 1 - remaining / items.length));
  const [before, after] = current ? current.text.split("•") : ["", ""];

  const top = (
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
        {top}
        <TabFade key="theory">
          <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
            {theory.map((g) => <TheoryGroup key={g.title} group={g} t={t} />)}
            <div style={{ borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, padding: "18px 18px 14px" }}>
              <div style={{ color: t.text, fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{note.title}</div>
              <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.5 }}>{note.text}</div>
            </div>
          </div>
        </TabFade>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 4 }}>
      {top}
      <TabFade key="train">
        <div style={{ display: "flex", gap: 8, marginBottom: 10, marginTop: 12 }}>
          <Stat label="Серия" value={streak} tint={t.success} />
          <Stat label="Осталось" value={remaining} />
          <Stat label="Ошибки" value={mistakes} tint={t.danger} />
        </div>
        <ProgressBar value={progress} />

        {done ? (
          <TrainerDone
            mistakes={mistakes}
            total={items.length}
            secondLabel="Лучшая серия"
            secondValue={bestStreak}
            scoreLabel="слов пройдено"
            wrongItems={wrongItems.map((w) => ({ key: w, label: w, badge: "повторить" }))}
            emptyMsg="Все слова усвоены уверенно."
            onRetry={start}
            onBack={trainer?.useSubject ? () => navigate(`/ege/${trainer.useSubject}`) : null}
            backLabel="Вернуться к ЕГЭ"
          />
        ) : (
          <div style={{ padding: "32px 20px", borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, textAlign: "center" }}>
            {!verdict && <div style={{ color: t.sub, fontSize: 13, marginBottom: 18 }}>{hint}</div>}
            <div style={{ fontSize: 32, fontWeight: 700, letterSpacing: "0.03em", minHeight: 48, color: t.text }}>
              {before}
              <span style={{ borderBottom: `2.5px solid ${t.invBg}`, padding: "0 10px", minWidth: single ? 26 : 78, display: "inline-block" }}>
                {input ? input.toUpperCase() : " "}
              </span>
              {after}
            </div>
            <div style={{ marginTop: 24 }}>
              <input
                ref={inputRef}
                value={input}
                maxLength={answerLength}
                autoFocus
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                onKeyDown={onKey}
                onChange={(e) => {
                  const v = e.target.value.slice(-answerLength).toLowerCase();
                  setInput(v);
                  if (autoSubmit && !verdict) submit(v);
                }}
                style={{
                  width: single ? 82 : 150,
                  height: 64,
                  border: `2px solid ${verdict ? (verdict.correct ? t.success : t.danger) : t.border}`,
                  borderRadius: 12,
                  textAlign: "center",
                  fontSize: single ? 36 : 28,
                  fontWeight: 700,
                  letterSpacing: single ? undefined : "0.1em",
                  outline: "none",
                  color: t.text,
                  background: t.raised,
                  fontFamily: "inherit",
                  caretColor: t.text,
                }}
              />
            </div>
            {verdict && (
              <div className="swap">
                <div style={{ color: verdict.correct ? t.success : t.danger, fontSize: 15, fontWeight: 700, marginTop: 14 }}>
                  {verdict.correct ? "Верно." : `Ошибка. Правильно: ${current.answer.toUpperCase()}.`}
                </div>
                <div style={{ color: t.text, fontSize: 13, lineHeight: 1.55, marginTop: 8, maxWidth: 460, marginLeft: "auto", marginRight: "auto" }}>
                  {current.explanation}
                </div>
                {!verdict.correct && (
                  <div style={{ color: t.sub, fontSize: 12, marginTop: 6 }}>Слово вернётся ещё дважды.</div>
                )}
                <div style={{ marginTop: 16 }}>
                  <Button onClick={next}>Далее</Button>
                </div>
              </div>
            )}
          </div>
        )}
      </TabFade>
    </div>
  );
}
