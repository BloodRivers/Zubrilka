/**
 * Чистый расчёт итогов теста: главный счёт идёт по первому доступному разделу
 * (выбор → квизлет → сопоставление → письменный ответ), а детализация
 * сохраняет все разделы для экрана результата.
 */
export function buildQuizOutcome({ bundle, answers = [], quizKnown = [], matchOk = [], written = null }) {
  const questions = bundle?.questions || [];
  const choiceScore = answers.filter((a) => a.correct).length;
  const choiceTotal = questions.length;
  const weak = [...new Set(answers.filter((a) => !a.correct).map((a) => a.topic).filter(Boolean))];
  const matchPairs = bundle?.match || [];
  const detail = {
    choice: answers,
    quizlet: (bundle?.quizlet || []).map((c, i) => ({
      term: c.term, definition: c.definition, topic: c.topic, known: Boolean(quizKnown[i]),
    })),
    match: matchPairs.map((p, i) => ({
      left: p.left,
      right: p.right,
      topic: p.topic,
      ok: matchOk.includes(i),
    })),
    written,
  };
  const quizletTotal = bundle?.quizlet?.length || 0;
  const quizletScore = quizKnown.filter(Boolean).length;
  const matchTotal = matchPairs.length;
  const matchScore = matchOk.filter((i) => i >= 0 && i < matchTotal).length;

  let score = 0;
  let total = 0;
  if (choiceTotal > 0) {
    score = choiceScore;
    total = choiceTotal;
  } else if (quizletTotal > 0) {
    score = quizletScore;
    total = quizletTotal;
  } else if (matchTotal > 0) {
    score = matchScore;
    total = matchTotal;
  } else if (written?.grade != null) {
    score = Number(written.grade) || 0;
    total = 5;
  }

  return {
    score,
    total,
    weak,
    detail,
    quizlet_score: quizletScore,
    quizlet_total: quizletTotal,
    match_score: matchScore,
    match_total: matchTotal,
  };
}
