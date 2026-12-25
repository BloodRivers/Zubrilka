import assert from "node:assert/strict";
import { buildQuizOutcome } from "../src/features/quiz/quizOutcome.js";

const fullBundle = {
  questions: [{ q: "1" }, { q: "2" }],
  quizlet: [{ term: "a", definition: "A" }, { term: "b", definition: "B" }],
  match: [{ left: "x", right: "X" }],
};
const full = buildQuizOutcome({
  bundle: fullBundle,
  answers: [
    { correct: true, topic: "Тема A" },
    { correct: false, topic: "Тема B" },
  ],
  quizKnown: [true, false],
  matchOk: [0, 99],
  written: { grade: 4, comment: "Хорошо" },
});
assert.equal(full.score, 1, "главный счёт берётся из выбора");
assert.equal(full.total, 2);
assert.deepEqual(full.weak, ["Тема B"]);
assert.equal(full.quizlet_score, 1);
assert.equal(full.quizlet_total, 2);
assert.equal(full.match_score, 1, "индексы matchOk вне диапазона не считаются");
assert.equal(full.match_total, 1);
assert.equal(full.detail.choice.length, 2);
assert.equal(full.detail.quizlet[0].known, true);
assert.equal(full.detail.match[0].ok, true);
assert.equal(full.detail.written.grade, 4);

const quizletOnly = buildQuizOutcome({ bundle: { quizlet: fullBundle.quizlet }, quizKnown: [true, false] });
assert.equal(quizletOnly.score, 1);
assert.equal(quizletOnly.total, 2);

const matchOnly = buildQuizOutcome({ bundle: { match: fullBundle.match }, matchOk: [0] });
assert.equal(matchOnly.score, 1);
assert.equal(matchOnly.total, 1);

const writtenOnly = buildQuizOutcome({ bundle: {}, written: { grade: 3 } });
assert.equal(writtenOnly.score, 3);
assert.equal(writtenOnly.total, 5);
assert.equal(writtenOnly.quizlet_total, 0);

console.log("ok: quiz outcome");
