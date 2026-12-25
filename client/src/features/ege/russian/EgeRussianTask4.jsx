import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTheme } from "../../../shared/theme/ThemeContext";
import { shuffle } from "../../../shared/utils/common";
import ProgressBar from "../../../shared/components/ProgressBar";
import TrainerDone from "../shared/TrainerDone";
import Button from "../../../shared/components/Button";
import { sfx } from "../../../shared/sfx";
import { setQuizActive } from "../../../app/nav";
import Stat from "../../../shared/components/Stat";
import { TRAINER_LIST } from "../../../data/ege/trainers";

import { WORD_BANK } from "../../../data/ege/russian/task-4/bank.js";

const VOWELS = "аеёиоуыэюя";
const TOTAL = WORD_BANK.length;


export default function EgeRussianTask4() {
  const { t } = useTheme();
  const navigate = useNavigate();
  const { slug } = useParams();
  const trainer = TRAINER_LIST.find((t) => t.id === slug) || TRAINER_LIST[0];
  const queueRef = useRef([]);
  const wrongWordsRef = useRef(new Set());
  const [current, setCurrent] = useState(null);
  const [mistakes, setMistakes] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [locked, setLocked] = useState(false);
  const [verdict, setVerdict] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    setQuizActive(!done);
    return () => setQuizActive(false);
  }, [done]);

  const next = () => {
    const q = queueRef.current;
    setLocked(false);
    setVerdict(null);
    if (q.length === 0) {
      setCurrent(null);
      setDone(true);
      return;
    }
    setCurrent(q.shift());
  };

  const start = () => {
    queueRef.current = shuffle(WORD_BANK);
    wrongWordsRef.current = new Set();
    setMistakes(0);
    setStreak(0);
    setBestStreak(0);
    setDone(false);
    next();
  };

  useEffect(() => {
    if (!queueRef.current.length) start();
  }, []);

  const answer = (idx) => {
    if (locked || done || !current) return;
    setLocked(true);
    const correct = idx === current.stressIndex;
    if (correct) {
      sfx.correct();
      const ns = streak + 1;
      setStreak(ns);
      setBestStreak((b) => Math.max(b, ns));
    } else {
      sfx.wrong();
      setStreak(0);
      setMistakes((m) => m + 1);
      wrongWordsRef.current.add(current.raw);
      const q = queueRef.current;
      const pos1 = Math.min(q.length, 3 + Math.floor(Math.random() * 3));
      const pos2 = Math.min(q.length, 6 + Math.floor(Math.random() * 4));
      q.splice(pos1, 0, current);
      q.splice(Math.min(pos2 + 1, q.length), 0, current);
    }
    setVerdict({ correct, explain: current.explain, pickedIdx: idx });
  };

  if (!current && !done) return null;

  const remaining = queueRef.current.length;
  const progress = done ? 1 : Math.min(1, Math.max(0, 1 - remaining / TOTAL));

  const letterStyle = (ch, idx) => {
    const isCorrectSpot = verdict && current.stressIndex === idx;
    let color = t.text;
    let border = "transparent";
    let bg = "transparent";
    if (isCorrectSpot) {
      bg = t.successTint;
      border = t.success;
      color = t.success;
    }
    if (verdict && !verdict.correct && idx === verdict.pickedIdx) {
      border = t.danger;
      color = t.danger;
      bg = t.dangerTint;
    }
    return { color, border, bg };
  };

  return (
    <div style={{ paddingTop: 4 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
        <Stat label="Серия" value={streak} tint={t.success} />
        <Stat label="Осталось" value={remaining} />
        <Stat label="Ошибки" value={mistakes} tint={t.danger} />
      </div>
      <ProgressBar value={progress} />

      {done ? (
        <TrainerDone
          mistakes={mistakes}
          total={`${TOTAL}/${TOTAL}`}
          secondLabel="Лучшая серия"
          secondValue={bestStreak}
          scoreLabel="все слова пройдены"
          wrongItems={[...wrongWordsRef.current].map((w) => ({ key: w, label: w.toLowerCase(), badge: "повторить" }))}
          emptyMsg="Орфоэпические нормы усвоены уверенно."
          onRetry={start}
          onBack={trainer.useSubject ? () => navigate(`/ege/${trainer.useSubject}`) : null}
          backLabel="Вернуться к ЕГЭ"
        />
      ) : (
        <div style={{ padding: "32px 20px", borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, textAlign: "center" }}>
          {!verdict && (
            <div style={{ color: t.sub, fontSize: 13, marginBottom: 18 }}>
              Нажми на гласную, на которую падает ударение
            </div>
          )}
          <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: 0, minHeight: 48, display: "flex", justifyContent: "center", alignItems: "center", flexWrap: "wrap" }}>
            {current.display.split("").map((ch, idx) => {
              const isVowel = VOWELS.includes(ch);
              const slot = {
                width: 28,
                height: 46,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 28,
                fontWeight: 700,
                lineHeight: 1,
              };
              if (!isVowel) {
                return <span key={idx} style={{ ...slot, color: t.sub }}>{ch}</span>;
              }
              const s = letterStyle(ch, idx);
              return (
                <button
                  key={idx}
                  type="button"
                  className={verdict ? undefined : "press"}
                  onClick={() => answer(idx)}
                  disabled={locked}
                  style={{
                    ...slot,
                    border: "none",
                    boxShadow: s.border === "transparent" ? undefined : `inset 0 -2.5px 0 ${s.border}`,
                    background: s.bg,
                    color: s.color,
                    fontFamily: "inherit",
                    padding: 0,
                    borderRadius: 3,
                    cursor: verdict ? "default" : "pointer",
                    transition: "background .15s, color .15s, box-shadow .15s",
                    boxSizing: "border-box",
                  }}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          {verdict && (
            <div className="swap">
              <div
                style={{
                  color: verdict.correct ? t.success : t.danger,
                  fontSize: 15,
                  fontWeight: 700,
                  marginTop: 14,
                }}
              >
                {verdict.correct ? "Верно." : "Неверно. Слово вернётся ещё дважды."}
              </div>
              <div style={{ color: t.text, fontSize: 13, lineHeight: 1.55, marginTop: 8, maxWidth: 460, marginLeft: "auto", marginRight: "auto" }}>
                {verdict.explain}
              </div>
              <div style={{ marginTop: 16 }}>
                <Button onClick={next}>Далее</Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
