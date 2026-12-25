import { Check } from "lucide-react";
import Button from "../../shared/components/Button";
import Segmented from "../../shared/components/Segmented";
import Dropdown from "../../shared/components/Dropdown";
import { Spinner } from "../../app/aiQueue";
import { aiUsedToday } from "../../api/ai/usage";
import { AI_DAILY_LIMIT } from "../../api/ai/config";
import { CONTROL_COUNTS, TEST_SIZES, writtenQuestionsOf } from "../../api/testPayload";
import { DIFFICULTIES, MODE_OPTS, SCOPES, VARIANT_OPTIONS } from "./quizConfig";
import { loadTestBundle } from "./quizBundle";

export function QuizNoTestScreen({ t, onGo }) {
  return (
    <div style={{ paddingTop: 24 }}>
      <div style={{ color: t.text, fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
        Теста пока нет
      </div>
      <div style={{ color: t.sub, fontSize: 14, lineHeight: 1.5, marginBottom: 20 }}>
        Создай тест во вкладке «Тесты» предмета: выбери конспект и типы заданий.
      </div>
      <Button
        variant="primary"
        onClick={onGo}
        style={{ width: "100%" }}
      >
        К тестам
      </Button>
    </div>
  );
}

export function QuizPickTestScreen({ t, pending, tests, onNew, onOpen, onBack }) {
  const fmtDate = (ts) => {
    try {
      const d = ts?.toDate?.() || (ts ? new Date(ts) : null);
      if (!d || Number.isNaN(d.getTime())) return "";
      return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" });
    } catch {
      return "";
    }
  };
  return (
    <div style={{ paddingTop: 8 }}>
      <div style={{ color: t.text, fontSize: 21, fontWeight: 600, lineHeight: 1.35, marginBottom: 8 }}>
        Тест по «{pending.label}»
      </div>
      <div style={{ color: t.sub, fontSize: 14, lineHeight: 1.5, marginBottom: 18 }}>
        Выбери существующий тест или создай новый.
      </div>
      <Button variant="primary" onClick={onNew} style={{ width: "100%", marginBottom: 16 }}>
        Новый тест
      </Button>
      <div style={{ marginBottom: 16 }}>
        {tests.map((test) => {
          const b = loadTestBundle(test);
          const nQ = b.questions?.length || 0;
          const nQuiz = b.quizlet?.length || 0;
          const nMatch = b.match?.length || 0;
          const hasW = writtenQuestionsOf(b.written).length > 0;
          const bits = [];
          if (nQ) bits.push(`${nQ} вопр.`);
          if (nQuiz) bits.push(`${nQuiz} карт.`);
          if (nMatch) bits.push(`${nMatch} пар`);
          if (hasW) bits.push("письм.");
          const variantsCount = Number(test.variant_count || test.variants?.length || 1);
          if (variantsCount > 1) bits.push(`${variantsCount} варианта`);
          const date = fmtDate(test.created_at);
          return (
            <button
              key={test.id}
              type="button"
              className="rowpress"
              onClick={() => onOpen(test)}
              style={{
                width: "100%",
                display: "block",
                padding: "14px 16px",
                marginBottom: 8,
                borderRadius: 16,
                border: `1px solid ${t.border}`,
                background: t.surface,
                color: t.text,
                fontSize: 15,
                fontFamily: "inherit",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <div style={{ fontWeight: 600, marginBottom: 4 }}>
                {test.title || pending.label || "Тест"}
              </div>
              <div style={{ color: t.sub, fontSize: 13 }}>
                {[date, bits.join(" · ")].filter(Boolean).join(" · ")}
              </div>
            </button>
          );
        })}
      </div>
      {tests.length > 0 && (
        <button
          type="button"
          onClick={onBack}
          style={{
            width: "100%",
            marginTop: 10,
            padding: 12,
            border: "none",
            background: "transparent",
            color: t.sub,
            fontSize: 14,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          Назад
        </button>
      )}
    </div>
  );
}

export function QuizPickVariantScreen({ t, sourceTest, count, onChoose }) {
  return (
    <div style={{ paddingTop: 16 }}>
      <div style={{ color: t.text, fontSize: 21, fontWeight: 600, marginBottom: 8 }}>
        {sourceTest.size === "control" ? "Контрольная" : "Тест"}: {sourceTest.title || "Выбери вариант"}
      </div>
      <div style={{ color: t.sub, fontSize: 14, marginBottom: 18 }}>Выбери вариант для прохождения.</div>
      {Array.from({ length: count }, (_, i) => (
        <Button key={i + 1} variant="dashed"
          onClick={() => onChoose(i + 1)} style={{ width: "100%", marginBottom: 8 }}>
          Вариант {i + 1}
        </Button>
      ))}
    </div>
  );
}

export function QuizNewTestScreen({
  t, theme, pending, control, topicNotes, subjectIds, activeIds, scope, modes, size,
  variantCount, difficulty, generating, chooseScope, toggleNote, toggleMode, setSelectedNoteIds,
  setSize, setVariantCount, setDifficulty, generate, onShowTests, hasExistingTests,
}) {
  return (
    <div style={{ paddingTop: 8 }}>
      <div style={{ color: t.text, fontSize: 21, fontWeight: 600, lineHeight: 1.35, marginBottom: 8 }}>
        Тест по «{pending.label}»
      </div>
      <div style={{ color: t.sub, fontSize: 14, lineHeight: 1.5, marginBottom: 18 }}>
        Выбери, что включить. Каждый вариант — отдельный запрос к ИИ. Сегодня: {aiUsedToday()}/{AI_DAILY_LIMIT}.
      </div>
      <div style={{ opacity: generating ? 0.6 : 1, pointerEvents: generating ? "none" : "auto" }}>
        <Segmented
          options={SCOPES}
          value={scope}
          onChange={chooseScope}
          style={{ marginBottom: 10 }}
          labelStyle={{ fontSize: 13 }}
        />
        <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.4, marginBottom: 20 }}>
          {scope === "topic" && "Обычный тест по одной теме."}
          {scope === "control" && "Несколько выбранных тем, задания сложнее и больше, без квизлета."}
          {scope === "subject" && `Все темы предмета (${subjectIds.length || activeIds.length}), задания сложнее и больше, без квизлета.`}
        </div>

        {scope === "topic" && topicNotes.length > 0 && (
          <div style={{ marginBottom: 20 }}>
            <Dropdown
              t={t}
              theme={theme}
              options={topicNotes.map((n) => ({ v: n.id, label: n.title || "Конспект" }))}
              value={activeIds[0]}
              onChange={(id) => setSelectedNoteIds([id])}
              title="Тема"
              maxLabelWidth="90%"
              placeholder="Выбери тему"
              inset={0}
              rowStyle={{
                width: "100%",
                padding: "14px 16px",
                borderRadius: 16,
                border: `1px solid ${t.border}`,
                background: t.surface,
              }}
            />
          </div>
        )}

        {scope === "control" && topicNotes.length > 0 && (
          <>
            <div style={{ color: t.sub, fontSize: 13, fontWeight: 600, marginBottom: 8 }}>
              Темы ({activeIds.length})
            </div>
            <div style={{ marginBottom: 20 }}>
              {topicNotes.map((n) => {
                const on = activeIds.includes(n.id);
                return (
                  <button key={n.id} type="button" className="rowpress" onClick={() => toggleNote(n.id)}
                    style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", marginBottom: 8, borderRadius: 14, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 14, fontFamily: "inherit", cursor: "pointer", textAlign: "left" }}>
                    <span style={{ width: 20, height: 20, borderRadius: 6, border: on ? "none" : `1.5px solid ${t.border}`, background: on ? t.invBg : "transparent", color: t.inv, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {on && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span style={{ fontWeight: 600, minWidth: 0 }}>{n.title || "Конспект"}</span>
                  </button>
                );
              })}
            </div>
          </>
        )}

        <div style={{ color: t.sub, fontSize: 13, fontWeight: 600, marginBottom: 10 }}>Что включить</div>
        <div style={{ marginBottom: 20 }}>
          {MODE_OPTS.filter((opt) => !control || opt.id !== "quizlet").map((opt) => {
            const on = modes.includes(opt.id);
            const hint = control && opt.id === "written"
              ? "Короткие ответы и развёрнутые в 1–2 предложения"
              : opt.hint;
            return (
              <button key={opt.id} type="button" className="rowpress" onClick={() => toggleMode(opt.id)}
                style={{ width: "100%", display: "flex", alignItems: "flex-start", gap: 12, padding: "14px 16px", marginBottom: 8, borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 15, fontFamily: "inherit", cursor: "pointer", textAlign: "left" }}>
                <span style={{ width: 22, height: 22, borderRadius: 6, border: on ? "none" : `1.5px solid ${t.border}`, background: on ? t.invBg : "transparent", color: t.inv, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                  {on && <Check size={14} strokeWidth={3} />}
                </span>
                <span style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
                  <span style={{ fontWeight: 600 }}>{opt.label}</span>
                  <span style={{ color: t.sub, fontSize: 13, lineHeight: 1.35 }}>{hint}</span>
                </span>
              </button>
            );
          })}
        </div>
        {control ? (
          <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.4, marginBottom: 16 }}>
            Объём: {[
              modes.includes("single") && `${CONTROL_COUNTS.single} вопросов`,
              modes.includes("multi") && `${CONTROL_COUNTS.multi} с несколькими ответами`,
              modes.includes("match") && `${CONTROL_COUNTS.match} пар`,
              modes.includes("written") && `${CONTROL_COUNTS.written} письменных`,
            ].filter(Boolean).join(", ")}.
          </div>
        ) : (
          <div style={{ marginTop: 16, marginBottom: 16 }}>
            <div style={{ color: t.sub, fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Объём теста</div>
            <Segmented
              options={Object.entries(TEST_SIZES).filter(([v]) => v !== "express").map(([v, item]) => ({ v, label: item.label }))}
              value={size}
              onChange={setSize}
            />
          </div>
        )}
        <div style={{ marginBottom: 16 }}>
          <div style={{ color: t.sub, fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Количество вариантов</div>
          <Segmented options={VARIANT_OPTIONS} value={variantCount} onChange={setVariantCount} />
        </div>
        <div style={{ marginBottom: 16 }}>
          <div style={{ color: t.sub, fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Сложность вопросов</div>
          <Segmented options={DIFFICULTIES} value={difficulty} onChange={setDifficulty} />
        </div>
      </div>
      <Button variant="primary" onClick={generate} disabled={generating || !modes.length || (control && !activeIds.length)} style={{ width: "100%" }}>
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          {generating && <Spinner size={15} />}
          {generating ? "Генерирую тест…" : "Сгенерировать тест"}
        </span>
      </Button>
      {hasExistingTests && !generating && (
        <button
          type="button"
          onClick={onShowTests}
          style={{
            width: "100%",
            marginTop: 10,
            padding: 12,
            border: "none",
            background: "transparent",
            color: t.sub,
            fontSize: 14,
            fontFamily: "inherit",
            cursor: "pointer",
          }}
        >
          К списку тестов
        </button>
      )}
    </div>
  );
}
