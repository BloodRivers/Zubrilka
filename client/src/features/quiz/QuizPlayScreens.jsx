import { Check, Minus, X } from "lucide-react";
import MathText from "../../shared/components/MathText";
import Button from "../../shared/components/Button";
import MarkedAnswer from "../../shared/components/MarkedAnswer";
import { EASE } from "../../shared/theme/theme";

export function QuizChoiceScreen({
  t, q, qIndex, total, picked, multiPick, setMultiPick, pickSingle, flash,
  submitMulti, lastCorrect, onNext, chrome, footer,
}) {
  const isMulti = q.kind === "multi";
  const showState = picked !== null;
  return (
    <div>
      {chrome}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
        <div style={{ color: t.sub, fontSize: 13 }}>
          Вопрос {qIndex + 1} из {total}
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 600,
            color: isMulti ? t.inv : t.sub,
            background: isMulti ? t.invBg : "transparent",
            border: isMulti ? "none" : `1px solid ${t.border}`,
            padding: "5px 10px",
            borderRadius: 999,
            flexShrink: 0,
          }}
        >
          {isMulti ? "Несколько верных" : "Один ответ"}
        </div>
      </div>
      <div style={{ color: t.text, fontSize: 20, fontWeight: 600, lineHeight: 1.5, marginBottom: 8 }}>
        <MathText text={q.q} />
      </div>
      <div style={{ color: t.sub, fontSize: 13, marginBottom: 18 }}>
        {isMulti ? "Отметь все подходящие варианты, затем нажми «Ответить»." : "Выбери ответ — при верном сразу перейдёшь дальше."}
      </div>
      {q.options.map((opt, i) => {
        const selected = isMulti ? multiPick.includes(i) : picked === i;
        const correctSet = Array.isArray(q.correct) ? q.correct.map(Number) : [Number(q.correct)];
        const isCorrect = correctSet.includes(i);
        const flashing = flash.includes(i);
        const missed = isMulti && showState && isCorrect && !selected;
        let bg = t.surface, border = t.border, color = t.text, checkC = t.text, xC = t.text;
        if (flashing) { bg = t.success; border = t.success; color = "#fff"; checkC = "#fff"; }
        else if (missed) { bg = "rgba(245,166,35,0.12)"; border = "#F5A623"; checkC = "#F5A623"; }
        else if (showState && isCorrect) { bg = t.successTint; border = t.success; checkC = t.success; }
        else if (showState && selected && !isCorrect) { border = t.danger; xC = t.danger; }
        else if (!showState && selected) { border = t.invBg; }
        return (
          <button key={i} type="button" className="press"
            onClick={() => {
              if (showState) return;
              if (isMulti) setMultiPick((prev) => prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]);
              else pickSingle(i);
            }}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", marginBottom: 10, borderRadius: 14, border: `1px solid ${border}`, background: bg, color, fontSize: 14, fontFamily: "inherit", cursor: showState ? "default" : "pointer", textAlign: "left", transition: `transform 180ms ${EASE}, opacity 180ms ease, background 200ms ease, border-color 200ms ease, color 200ms ease` }}>
            {isMulti && (
              <span
                style={{
                  width: 20,
                  height: 20,
                  borderRadius: 6,
                  border: flashing || (showState && isCorrect && selected) || (!showState && selected)
                    ? "none"
                    : showState && isCorrect
                      ? `1.5px solid #F5A623`
                      : `1.5px solid ${showState ? t.sub : t.border}`,
                  background: flashing ? "#fff" : missed ? "transparent" : showState && isCorrect ? t.success : !showState && selected ? t.invBg : "transparent",
                  color: flashing ? t.success : showState && isCorrect && !selected ? "#F5A623" : showState && isCorrect ? "#fff" : t.inv,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {flashing || (!showState && selected) ? (
                  <Check size={13} strokeWidth={3} />
                ) : showState && isCorrect ? (
                  selected ? <Check size={13} strokeWidth={3} /> : <Minus size={13} strokeWidth={3} />
                ) : null}
              </span>
            )}
            <span style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere", lineHeight: 1.45 }}>
              <MathText as="span" text={opt} style={{ fontSize: 14 }} />
            </span>
            {!isMulti && showState && isCorrect && <Check size={16} color={checkC} />}
            {!isMulti && showState && selected && !isCorrect && <X size={16} color={xC} />}
            {isMulti && showState && selected && !isCorrect && <X size={16} color={xC} />}
            {isMulti && missed && <Minus size={16} color="#F5A623" />}
          </button>
        );
      })}
      {isMulti && !showState && (
        <Button onClick={submitMulti} disabled={multiPick.length === 0} style={{ marginTop: 8 }}>Ответить</Button>
      )}
      {showState && !lastCorrect && (
        <Button onClick={onNext} style={{ marginTop: 8, width: "100%" }}>
          Дальше
        </Button>
      )}
      {showState && q.explain?.trim() && (
        <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.45, marginTop: 8 }}>
          <MathText as="span" text={q.explain.trim()} style={{ fontSize: 13 }} />
        </div>
      )}
      {footer}
    </div>
  );
}

export function QuizletScreen({ t, card, quizIdx, total, flipped, onFlip, onMark, chrome, footer }) {
  return (
    <div>
      {chrome}
      <div style={{ color: t.sub, fontSize: 13, marginBottom: 12 }}>Квизлет {quizIdx + 1} из {total}</div>
      <div className="quizlet-scene">
        <div
          role="button"
          tabIndex={0}
          className={`quizlet-card${flipped ? " is-flipped" : ""}`}
          onClick={onFlip}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onFlip();
            }
          }}
        >
          <div
            className="quizlet-face front"
            style={{ background: t.surface, border: `1px solid ${t.border}`, color: t.text }}
          >
            <div style={{ fontSize: 22, fontWeight: 700 }}><MathText text={card.term} /></div>
            <div style={{ color: t.sub, fontSize: 12, fontWeight: 500, marginTop: 14 }}>
              Термин · нажми, чтобы перевернуть
            </div>
          </div>
          <div
            className="quizlet-face back"
            style={{ background: t.surface, border: `1px solid ${t.border}`, color: t.text }}
          >
            <div style={{ fontSize: 16, fontWeight: 500 }}><MathText text={card.definition} /></div>
            <div style={{ color: t.sub, fontSize: 12, fontWeight: 500, marginTop: 14 }}>
              Определение
            </div>
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Button variant="dashed" onClick={() => onMark(false)} style={{ flex: 1 }}>Не знаю</Button>
        <Button onClick={() => onMark(true)} style={{ flex: 1 }}>Знаю</Button>
      </div>
      {footer}
    </div>
  );
}

export function MatchScreen({
  t, slice, matchRound, totalRounds, matchDone, matchWrong, matchLeftSel, matchRightSel,
  matchRightOrder, tryMatch, chrome, footer,
}) {
  const cellStyle = (state) => {
    // state: idle | selected | done | wrong
    let bg = t.surface;
    let border = t.border;
    let color = t.text;
    let opacity = 1;
    if (state === "selected") border = t.invBg;
    if (state === "done") {
      bg = t.successTint;
      color = t.text;
      border = t.success;
      opacity = 0.62;
    }
    if (state === "wrong") {
      border = t.danger;
      color = t.danger;
    }
    return {
      width: "100%",
      minHeight: 52,
      padding: "12px 10px",
      marginBottom: 8,
      borderRadius: 14,
      border: `1.5px solid ${border}`,
      background: bg,
      color,
      opacity,
      fontSize: 13,
      fontWeight: 600,
      fontFamily: "inherit",
      lineHeight: 1.35,
      textAlign: "center",
      cursor: state === "done" ? "default" : "pointer",
      transition: `transform 180ms ${EASE}, border-color 160ms ease, background 160ms ease, opacity 280ms ease`,
    };
  };

  return (
    <div>
      {chrome}
      <div style={{ color: t.sub, fontSize: 13, marginBottom: 8 }}>
        Сопоставь · раунд {matchRound + 1} из {totalRounds}
      </div>
      <div style={{ color: t.text, fontSize: 15, fontWeight: 600, marginBottom: 16, lineHeight: 1.4 }}>
        Соедини связанные пары
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div>
          {slice.map((p, i) => {
            const done = matchDone.includes(i);
            const wrong = matchWrong?.left === i;
            const selected = matchLeftSel === i;
            const state = done ? "done" : wrong ? "wrong" : selected ? "selected" : "idle";
            return (
              <button
                key={`L-${matchRound}-${i}`}
                type="button"
                className="press"
                disabled={done || Boolean(matchWrong)}
                onClick={() => tryMatch("left", i)}
                style={cellStyle(state)}
              >
                <MathText text={p.left} style={{ fontSize: 13 }} />
              </button>
            );
          })}
        </div>
        <div>
          {matchRightOrder.map((pairId, row) => {
            const p = slice[pairId];
            if (!p) return null;
            const done = matchDone.includes(pairId);
            const wrong = matchWrong?.right === pairId;
            const selected = matchRightSel === pairId;
            const state = done ? "done" : wrong ? "wrong" : selected ? "selected" : "idle";
            return (
              <button
                key={`R-${matchRound}-${pairId}`}
                type="button"
                className="press"
                disabled={done || Boolean(matchWrong)}
                onClick={() => tryMatch("right", row)}
                style={cellStyle(state)}
              >
                <MathText text={p.right} style={{ fontSize: 13 }} />
              </button>
            );
          })}
        </div>
      </div>
      {footer}
    </div>
  );
}

export function WrittenScreen({
  t, questions, controlWritten, grading, writtenAnswers, setWrittenAnswers, writtenMarks,
  writtenResult, submitWritten, onSkip, chrome, footer,
}) {
  return (
    <div>
      {chrome}
      <div style={{ color: t.sub, fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
        Письменный ответ{questions.length > 1 ? ` · ${questions.length}` : ""}
      </div>
      {!writtenResult ? (
        <>
          {questions.map((q, i) => (
            <div key={i} style={{ padding: 14, borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, marginBottom: 12 }}>
              <div style={{ color: t.text, fontSize: 16, fontWeight: 600, lineHeight: 1.5, marginBottom: 10 }}>
                <MathText text={q.prompt} />
              </div>
              {grading ? (
                <>
                  <MarkedAnswer text={writtenAnswers[i]} marks={writtenMarks[i]?.marks} whys={writtenMarks[i]?.whys} live />
                  <div style={{ color: t.sub, fontSize: 12, marginTop: 10, display: "flex", alignItems: "center", gap: 6 }}>
                    <span className="mark-spin" style={{ width: 11, height: 11, borderRadius: 999, border: `1.5px solid ${t.border}`, borderTopColor: t.text }} />
                    ИИ проверяет по конспекту…
                  </div>
                </>
              ) : (
                <textarea value={writtenAnswers[i] || ""} onChange={(e) => {
                  const next = [...writtenAnswers];
                  next[i] = e.target.value;
                  setWrittenAnswers(next);
                }} placeholder={controlWritten ? "Коротко или 1–2 предложениями" : "Коротко, максимум 4 слова…"} rows={controlWritten ? 3 : 2}
                  style={{ width: "100%", boxSizing: "border-box", padding: 12, borderRadius: 14, border: `1px solid ${t.border}`, background: t.bg, color: t.text, fontSize: 14.5, fontFamily: "inherit", lineHeight: 1.45, resize: "vertical" }} />
              )}
            </div>
          ))}
          <Button onClick={submitWritten} disabled={grading || questions.some((_, i) => !(writtenAnswers[i] || "").trim())}>
            {grading ? "Проверяю…" : "Проверить"}
          </Button>
          <button type="button" onClick={onSkip}
            style={{ display: "block", width: "100%", marginTop: 10, border: "none", background: "transparent", color: t.sub, fontSize: 14, fontFamily: "inherit", cursor: "pointer", padding: 10 }}>
            Пропустить
          </button>
        </>
      ) : (
        <div style={{ padding: 16, borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface }}>
          <div style={{ color: t.text, fontSize: 28, fontWeight: 700, marginBottom: 14 }}>{writtenResult.grade}/5</div>
          {(writtenResult.questions || []).map((r, i) => (
            <div key={i} style={{ marginBottom: 10, paddingBottom: 10, borderBottom: i < writtenResult.questions.length - 1 ? `1px solid ${t.border}` : "none" }}>
              <div style={{ color: t.text, fontSize: 14, fontWeight: 600, marginBottom: 6 }}><MathText text={r.prompt} /></div>
              <MarkedAnswer text={r.answer} marks={r.marks} whys={r.whys} style={{ marginBottom: 8 }} />
              <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.45 }}>{r.grade}/5 · {r.comment || "—"}</div>
            </div>
          ))}
        </div>
      )}
      {footer}
    </div>
  );
}
