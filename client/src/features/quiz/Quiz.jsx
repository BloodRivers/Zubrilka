import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { BookmarkPlus } from "lucide-react";
import { auth } from "../../api/firebase";
import { useTheme } from "../../shared/theme/ThemeContext";
import { useAlert } from "../../shared/components/Alert";
import ProgressBar from "../../shared/components/ProgressBar";
import AuthorBar from "../../shared/components/AuthorBar";
import { GhostQuiz, useGhostHold } from "../../shared/components/Ghost";
import Button from "../../shared/components/Button";
import SaveToSubjectModal from "../../shared/components/SaveToSubjectModal";
import {
  getNote, getTest, listNotes, getSubject, listResults, saveTest, saveTestResult, listTestsForNotes,
  listSubjects, copyTestToSubject, deleteTest,
} from "../../api/firestore";
import { generateTest, writtenQuestionsOf } from "../../api/backend";
import { gradeWritten, parseWrittenBatch } from "../../api/backend/written";
import { useAiQueue } from "../../app/aiQueue";
import { sfx } from "../../shared/sfx";
import { setQuizActive, setScreenTitle } from "../../app/nav";
import { clearDraft, readDraft, writeDraft } from "./quizDraft";
import { buildQuizOutcome } from "./quizOutcome";
import { MatchScreen, QuizChoiceScreen, QuizletScreen, WrittenScreen } from "./QuizPlayScreens";
import { CONTROL_MODES, MATCH_ROUND, sameSet, shuffleList } from "./quizConfig";
import { bundleFromVariant, loadTestBundle, testHasContent } from "./quizBundle";
import { QuizNewTestScreen, QuizNoTestScreen, QuizPickTestScreen, QuizPickVariantScreen } from "./QuizSetupScreens";

export default function Quiz() {
  const { noteId, testId, mode, subjectId } = useParams();
  const { t, theme } = useTheme();
  const { alert } = useAlert();
  const navigate = useNavigate();
  const location = useLocation();

  const [bundle, setBundle] = useState(null);
  const [section, setSection] = useState("choice");
  const [qIndex, setQIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [multiPick, setMultiPick] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [quizIdx, setQuizIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [quizKnown, setQuizKnown] = useState([]);
  const [writtenAnswers, setWrittenAnswers] = useState([]);
  const [writtenResult, setWrittenResult] = useState(null);
  const [writtenMarks, setWrittenMarks] = useState([]);
  const [grading, setGrading] = useState(false);
  const [loading, setLoading] = useState(true);
  const showGhost = useGhostHold(loading);
  const [phase, setPhase] = useState("ready");
  const [modes, setModes] = useState(["single"]);
  const [size, setSize] = useState("standard");
  const [variantCount, setVariantCount] = useState(1);
  const [difficulty, setDifficulty] = useState("medium");
  const [scope, setScope] = useState("topic");
  const [controlNotes, setControlNotes] = useState([]);
  const [selectedNoteIds, setSelectedNoteIds] = useState(null);
  const [controlSelectedNoteIds, setControlSelectedNoteIds] = useState([]);
  const [sourceTest, setSourceTest] = useState(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [saving, setSaving] = useState(false);
  const [existingTests, setExistingTests] = useState([]);
  const [matchRound, setMatchRound] = useState(0);
  const [matchLeftSel, setMatchLeftSel] = useState(null);
  const [matchRightSel, setMatchRightSel] = useState(null);
  const [matchDone, setMatchDone] = useState([]);
  const [matchTainted, setMatchTainted] = useState([]);
  const [matchWrong, setMatchWrong] = useState(null);
  const [matchRightOrder, setMatchRightOrder] = useState([]);
  const [flash, setFlash] = useState([]);
  const [resumed, setResumed] = useState(false);
  const forceCreate = Boolean(location.state?.create);

  const testIdRef = useRef(null);
  const variantIndexRef = useRef(1);
  const weakTopicsRef = useRef(null);
  const noteIdsRef = useRef([]);
  const titleRef = useRef("");
  const subjectIdRef = useRef(subjectId || null);
  const noteTextRef = useRef("");
  const pendingRef = useRef(null);
  const bundleRef = useRef(null);
  const answersRef = useRef([]);
  const quizKnownRef = useRef([]);
  const marksRef = useRef([]);
  const matchOkRef = useRef([]);

  const { enqueue, activeFor } = useAiQueue();
  const control = scope !== "topic";
  const pendingIds = pendingRef.current?.ids || [];
  const chosenIds = scope === "subject"
    ? controlNotes.length
      ? controlNotes.map((n) => n.id)
      : pendingIds
    : scope === "control"
      ? selectedNoteIds ?? []
      : (selectedNoteIds?.slice(0, 1).length ? selectedNoteIds.slice(0, 1) : pendingIds.slice(0, 1));
  const genKey = chosenIds.length
    ? `test:${chosenIds.join(",")}:${modes.join(",")}:${control ? "control" : size}:${variantCount}:${difficulty}`
    : null;
  const generating = Boolean(genKey && activeFor(genKey));

  useEffect(() => {
    const active = phase === "ready" && Boolean(bundle);
    setQuizActive(active);
    return () => setQuizActive(false);
  }, [phase, bundle]);

  useEffect(() => {
    if (!testId) setScreenTitle(scope === "topic" ? "Тест" : "Контрольная");
  }, [testId, scope]);


  const startBundle = (b, opts = {}) => {
    let next = b;
    noteIdsRef.current = opts.noteIds || noteIdsRef.current;
    if (opts.testId) testIdRef.current = opts.testId;
    if (opts.title) titleRef.current = opts.title;
    if (opts.subjectId) subjectIdRef.current = opts.subjectId;
    if (opts.noteText) noteTextRef.current = opts.noteText;
    variantIndexRef.current = Number(opts.variantIndex) || 1;

    let qs = next.questions || [];
    if (opts.weakTopics?.length) {
      const weak = new Set(opts.weakTopics);
      qs = qs.filter((q) => weak.has(q.topic));
      next = { ...next, questions: qs };
    }
    setBundle(next);
    bundleRef.current = next;
    if (!opts.draft) setResumed(false);

    if (qs.length) setSection("choice");
    else if (next.quizlet?.length) setSection("quizlet");
    else if (next.match?.length) setSection("match");
    else if (next.written) enterWritten();
    else {
      setPhase("new-test");
      return;
    }
    setQIndex(0);
    setQuizIdx(0);
    setPicked(null);
    setMultiPick([]);
    setFlash([]);
    setAnswers([]);
    answersRef.current = [];
    setFlipped(false);
    setQuizKnown([]);
    quizKnownRef.current = [];
    setWrittenAnswers([]);
    setWrittenResult(null);
    setMatchRound(0);
    setMatchLeftSel(null);
    setMatchRightSel(null);
    setMatchDone([]);
    setMatchTainted([]);
    setMatchWrong(null);
    matchOkRef.current = [];
    if (next.match?.length) {
      const first = next.match.slice(0, MATCH_ROUND);
      setMatchRightOrder(shuffleList(first.map((_, i) => i)));
    } else {
      setMatchRightOrder([]);
    }
    if (opts.draft) {
      const d = opts.draft;
      setSection(d.section || section);
      setQIndex(Math.min(d.qIndex || 0, Math.max(0, (next.questions || []).length - 1)));
      setQuizIdx(Math.min(d.quizIdx || 0, Math.max(0, (next.quizlet || []).length - 1)));
      answersRef.current = Array.isArray(d.answers) ? d.answers : [];
      setAnswers(answersRef.current);
      quizKnownRef.current = Array.isArray(d.quizKnown) ? d.quizKnown : [];
      setQuizKnown(quizKnownRef.current);
      setWrittenAnswers(Array.isArray(d.writtenAnswers) ? d.writtenAnswers : []);
      setWrittenResult(d.writtenResult || null);
      const marks = Array.isArray(d.writtenMarks) ? d.writtenMarks : [];
      marksRef.current = marks;
      setWrittenMarks(marks);
      matchOkRef.current = Array.isArray(d.matchOk) ? d.matchOk : [];
      setMatchRound(d.matchRound || 0);
      setMatchDone(Array.isArray(d.matchDone) ? d.matchDone : []);
      setMatchTainted(Array.isArray(d.matchTainted) ? d.matchTainted : []);
      setMatchWrong(d.matchWrong ?? null);
      if (Array.isArray(d.matchRightOrder) && d.matchRightOrder.length) setMatchRightOrder(d.matchRightOrder);
      setPicked(null);
      setMultiPick([]);
      setResumed(true);
    }
    setPhase("ready");
  };

  useEffect(() => {
    (async () => {
      try {
        if (testId) {
          const test = await getTest(testId);
          setSourceTest(test || null);
          setScreenTitle(test?.size === "control" ? "Контрольная" : "Тест");
          const results = await listResults().catch(() => []);
          const latest = results.find((r) => r.test_id === testId);
          weakTopicsRef.current = mode === "weak" ? latest?.weak_topics || null : null;
          const b = loadTestBundle(test);
          if (!testHasContent(b)) {
            const ids = test?.note_ids || [];
            if (ids.length) {
              const notes = (await Promise.all(ids.map((id) => getNote(id).catch(() => null)))).filter(Boolean);
              pendingRef.current = {
                ids,
                notes,
                label: test?.title || notes[0]?.title || "Конспект",
                subjectId: test?.subject_id || notes[0]?.subject_id || null,
              };
              subjectIdRef.current = pendingRef.current.subjectId;
              setScope(ids.length > 1 ? "control" : "topic");
              if (ids.length > 1) {
                setModes(CONTROL_MODES);
                setSize("control");
                setControlNotes(notes);
                setSelectedNoteIds([]);
              }
              setPhase("new-test");
            }
            return;
          }
          const variants = Array.isArray(test?.variants) && test.variants.length ? test.variants : [test];
          const variantCountForTest = Math.max(1, Number(test?.variant_count) || variants.length || 1);
          if (variantCountForTest > 1) {
            setPhase("pick-variant");
            return;
          }
          startBundle(b, {
            testId,
            noteIds: test?.note_ids || [],
            title: test?.title || "",
            subjectId: test?.subject_id || null,
            variantIndex: 1,
            weakTopics: weakTopicsRef.current,
            draft: readDraft(testId, mode),
          });
          if (writtenQuestionsOf(b.written).length) {
            const noteIds = test?.note_ids || [];
            const notes = (await Promise.all(noteIds.map((id) => getNote(id).catch(() => null)))).filter(Boolean);
            noteTextRef.current = notes.map((n) => n.text || n.retelling || "").join("\n\n");
          }
        } else if (subjectId) {
          const [subject, subjNotes] = await Promise.all([getSubject(subjectId), listNotes(subjectId)]);
          const ids = subjNotes.map((n) => n.id);
          titleRef.current = subject?.name || "Конспект";
          subjectIdRef.current = subjectId;
          noteTextRef.current = subjNotes.map((n) => n.text || n.retelling || "").join("\n\n");
          if (!ids.length) return;
          pendingRef.current = { ids, notes: subjNotes, label: subject?.name || "Конспект", subjectId };
          setScope("subject");
          setModes(CONTROL_MODES);
          setSize("control");
          setControlNotes(subjNotes);
          const list = (await listTestsForNotes(ids).catch(() => []))
            .filter((t) => testHasContent(loadTestBundle(t)));
          setExistingTests(list);
          setPhase(list.length ? "pick-test" : "new-test");
        } else {
          const note = await getNote(noteId);
          titleRef.current = note?.title || "";
          subjectIdRef.current = note?.subject_id || null;
          noteTextRef.current = note?.text || note?.retelling || "";
          pendingRef.current = {
            ids: [noteId],
            notes: [note],
            label: note?.title || "Конспект",
            subjectId: note?.subject_id || null,
          };
          setScope("topic");
          if (forceCreate) {
            setExistingTests([]);
            setPhase("new-test");
          } else {
            const list = (await listTestsForNotes([noteId]).catch(() => []))
              .filter((t) => testHasContent(loadTestBundle(t)));
            setExistingTests(list);
            setPhase(list.length ? "pick-test" : "no-test");
          }
        }
      } catch (e) {
        console.error("[quiz] load:", e);
      } finally {
        setLoading(false);
      }
    })();
  }, [noteId, testId, mode, subjectId, forceCreate]);

  useEffect(() => () => setScreenTitle(null), []);

  useEffect(() => {
    if (!testId || phase !== "ready" || !bundle) return;
    writeDraft(testId, mode, {
      section,
      qIndex,
      quizIdx,
      quizKnown,
      writtenAnswers,
      writtenResult,
      writtenMarks,
      matchRound,
      matchDone,
      matchTainted,
      matchWrong,
      matchOk: matchOkRef.current,
      matchRightOrder,
      answers: answersRef.current,
    });
  }, [
    testId, mode, phase, bundle, section, qIndex, quizIdx, quizKnown,
    writtenAnswers, writtenResult, writtenMarks, matchRound, matchDone,
    matchTainted, matchWrong, matchRightOrder, answers,
  ]);

  const restartQuiz = () => {
    if (!testIdRef.current || !bundleRef.current) return;
    clearDraft(testIdRef.current, mode);
    startBundle(bundleRef.current, {
      testId: testIdRef.current,
      noteIds: noteIdsRef.current,
      title: titleRef.current,
      subjectId: subjectIdRef.current,
    });
  };

  const toggleMode = (id) => {
    if (control && id === "quizlet") return;
    setModes((prev) => {
      if (prev.includes(id)) return prev.length === 1 ? prev : prev.filter((m) => m !== id);
      return [...prev, id];
    });
  };

  const chooseScope = (next) => {
    setScope(next);
    setSelectedNoteIds(next === "control" ? controlSelectedNoteIds : null);
    if (next === "topic") {
      setModes(["single"]);
      setSize("standard");
      setControlNotes([]);
      return;
    }
    setModes(CONTROL_MODES);
    setSize("control");
    const pending = pendingRef.current;
    setControlNotes((pending?.notes || []).filter(Boolean));
    if (pending?.subjectId) {
      listNotes(pending.subjectId)
        .then((list) => { if (list?.length) setControlNotes(list); })
        .catch(() => {});
    }
  };

  const toggleNote = (id) => {
    if (scope === "topic") {
      setSelectedNoteIds([id]);
      return;
    }
    const current = selectedNoteIds || [];
    const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id];
    setSelectedNoteIds(next);
    if (scope === "control") setControlSelectedNoteIds(next);
  };

  const generate = () => {
    if (generating) return;
    const pending = pendingRef.current;
    const ids = chosenIds;
    if (!ids?.length) { alert("Выбери хотя бы одну тему"); return; }
    if (!modes.length) { alert("Выбери хотя бы один тип заданий"); return; }
    enqueue({
      key: `test:${ids.join(",")}:${modes.join(",")}:${control ? "control" : size}:${variantCount}:${difficulty}`,
      label: `Тест «${pending?.label || ""}»`,
      run: async ({ signal, reportProgress }) => {
        try {
          const ensureActive = () => {
            if (signal.aborted) throw Object.assign(new Error("Генерация отменена"), { name: "AbortError" });
          };
          let notes = (pending?.notes || []).filter((n) => ids.includes(n.id));
          if (notes.length < ids.length) {
            const missing = ids.filter((id) => !notes.some((n) => n.id === id));
            const extra = await Promise.all(missing.map((id) => getNote(id).catch(() => null)));
            notes = [...notes, ...extra.filter(Boolean)];
          }
          noteTextRef.current = notes.map((n) => n.text || n.retelling || "").join("\n\n");
          const generatedVariants = [];
          for (let i = 0; i < variantCount; i++) {
            ensureActive();
            const segment = 85 / variantCount;
            const baseProgress = i * segment;
            let elapsedSeconds = 0;
            reportProgress(Math.round(baseProgress), `Вариант ${i + 1} из ${variantCount}`);
            const progressTimer = setInterval(() => {
              elapsedSeconds += 1;
              const estimate = baseProgress + Math.min(segment * 0.9, (elapsedSeconds / 30) * segment * 0.9);
              reportProgress(Math.round(estimate), `Вариант ${i + 1} из ${variantCount}`);
            }, 1000);
            let variant;
            try {
              variant = await generateTest(ids, { modes, size: control ? "control" : size, control, difficulty, signal });
            } finally {
              clearInterval(progressTimer);
            }
            ensureActive();
            if (control) variant.quizlet = [];
            if (!testHasContent(variant)) throw new Error("Пустой тест");
            generatedVariants.push(variant);
            reportProgress(Math.round(((i + 1) / variantCount) * 85), `Готово вариантов: ${i + 1} из ${variantCount}`);
          }
          const b = generatedVariants[0];
          reportProgress(92, "Сохраняю тест…");
          const saved = await saveTest({
            note_ids: ids,
            type: "mixed",
            size: control ? "control" : size,
            modes: b.modes,
            questions: b.questions,
            quizlet: b.quizlet,
            match: b.match,
            written: b.written,
            subject_id: pending?.subjectId || subjectIdRef.current,
            title: pending?.label || "",
            variants: generatedVariants,
            variant_count: generatedVariants.length,
            difficulty,
          });
          if (!saved?.id) throw new Error("Не удалось сохранить тест");
          if (signal.aborted) {
            await deleteTest(saved.id);
            ensureActive();
          }
          return `/test/${saved.id}/quiz/full`;
        } catch (err) {
          if (signal.aborted || err?.name === "AbortError") throw err;
          console.error("[quiz] generate:", err);
          alert(err?.message || "Не удалось сгенерировать тест");
          throw err;
        }
      },
    });
    const returnPath = subjectId
      ? `/subject/${subjectId}`
      : noteId
        ? `/note/${noteId}`
        : location.state?.from || "/";
    navigate(returnPath, subjectId ? { state: { tab: "tests" } } : undefined);
  };

  const finish = async (answersSnapshot, quizKnownSnapshot, writtenSnap, matchOkSnapshot) => {
    const matchOk = matchOkSnapshot || matchOkRef.current || [];
    const {
      score, total, weak, detail, quizlet_score, quizlet_total, match_score, match_total,
    } = buildQuizOutcome({
      bundle,
      answers: answersSnapshot,
      quizKnown: quizKnownSnapshot,
      matchOk,
      written: writtenSnap,
    });

    if (!testIdRef.current) {
      alert("Тест не сохранён — результат не запишется.");
    } else if (!auth.currentUser?.isAnonymous) {
      try {
        await saveTestResult({
          user_id: auth.currentUser?.uid,
          test_id: testIdRef.current,
          score,
          total,
          weak_topics: weak,
          detail,
          note_ids: noteIdsRef.current,
          title: titleRef.current,
          subject_id: subjectIdRef.current,
          quizlet_score: quizlet_total ? quizlet_score : null,
          quizlet_total: quizlet_total || null,
          match_score: match_total ? match_score : null,
          match_total: match_total || null,
          written_grade: writtenSnap?.grade ?? null,
          written_comment: writtenSnap?.comment || "",
          variant_index: variantIndexRef.current,
        });
      } catch (err) {
        console.error("[quiz] save result:", err);
        alert("Не удалось сохранить результат: " + (err?.message || "ошибка"));
      }
    }

    if (testIdRef.current) clearDraft(testIdRef.current, mode);
    setQuizActive(false);
    navigate("/results", {
      state: {
        score,
        total,
        weak,
        detail,
        quizlet_score,
        quizlet_total,
        match_score,
        match_total,
        written: writtenSnap,
        subjectId: subjectIdRef.current,
        testId: testIdRef.current,
        title: titleRef.current,
        from: location.state?.from || (noteId ? `/note/${noteId}` : undefined),
      },
    });
  };

  const beginMatchRound = (roundIdx, pairs) => {
    const slice = pairs.slice(roundIdx * MATCH_ROUND, roundIdx * MATCH_ROUND + MATCH_ROUND);
    setMatchRound(roundIdx);
    setMatchDone([]);
    setMatchLeftSel(null);
    setMatchRightSel(null);
    setMatchWrong(null);
    setMatchRightOrder(shuffleList(slice.map((_, i) => i)));
  };

  function enterWritten() {
    setSection("written");
  }

  const goAfterQuizlet = (quizKnownSnapshot) => {
    if (bundle?.match?.length) {
      matchOkRef.current = [];
      setMatchTainted([]);
      beginMatchRound(0, bundle.match);
      setSection("match");
      return;
    }
    if (bundle?.written) {
      enterWritten();
      return;
    }
    finish(answersRef.current, quizKnownSnapshot, writtenResult);
  };

  const goAfterMatch = () => {
    if (bundle?.written) {
      enterWritten();
      return;
    }
    finish(answersRef.current, quizKnownRef.current, writtenResult, matchOkRef.current);
  };

  const advanceAfterChoice = (nextAnswers) => {
    if (qIndex + 1 < (bundle?.questions || []).length) {
      setQIndex(qIndex + 1);
      setPicked(null);
      setMultiPick([]);
      return;
    }
    if (bundle?.quizlet?.length) { setSection("quizlet"); setQuizIdx(0); setFlipped(false); return; }
    if (bundle?.match?.length) {
      matchOkRef.current = [];
      setMatchTainted([]);
      beginMatchRound(0, bundle.match);
      setSection("match");
      return;
    }
    if (bundle?.written) { enterWritten(); return; }
    finish(nextAnswers, quizKnownRef.current, writtenResult);
  };

  const pickSingle = (i) => {
    if (picked !== null) return;
    const q = bundle.questions[qIndex];
    setPicked(i);
    const correct = Number(q.correct) === i;
    if (correct) { setFlash([i]); sfx.correct(); } else sfx.wrong();
    const next = [...answersRef.current, {
      kind: "single", picked: [i], topic: q.topic, correct,
      explain: q.explain || "", q: q.q, options: q.options, correctIdx: q.correct,
    }];
    answersRef.current = next;
    setAnswers(next);
    if (!correct) return;
    setTimeout(() => setFlash([]), 420);
    setTimeout(() => advanceAfterChoice(next), q.explain?.trim() ? 1400 : 900);
  };

  const submitMulti = () => {
    if (picked !== null || multiPick.length === 0) return;
    const q = bundle.questions[qIndex];
    const correct = sameSet(multiPick, q.correct);
    setPicked(multiPick[0]);
    const correctSet = Array.isArray(q.correct) ? q.correct.map(Number) : [Number(q.correct)];
    if (correct) { setFlash(correctSet); sfx.correct(); } else sfx.wrong();
    const next = [...answersRef.current, {
      kind: "multi", picked: [...multiPick].sort((a, b) => a - b), topic: q.topic, correct,
      explain: q.explain || "", q: q.q, options: q.options, correctIdx: q.correct,
    }];
    answersRef.current = next;
    setAnswers(next);
    if (!correct) return;
    setTimeout(() => setFlash([]), 420);
    setTimeout(() => advanceAfterChoice(next), q.explain?.trim() ? 1400 : 900);
  };

  const markQuizlet = (known) => {
    const next = [...quizKnownRef.current, known];
    quizKnownRef.current = next;
    setQuizKnown(next);
    if (quizIdx + 1 < bundle.quizlet.length) {
      setQuizIdx(quizIdx + 1);
      setFlipped(false);
      return;
    }
    goAfterQuizlet(next);
  };

  const tryMatch = (side, localIdx) => {
    if (matchWrong) return;
    const pairs = bundle?.match || [];
    const slice = pairs.slice(matchRound * MATCH_ROUND, matchRound * MATCH_ROUND + MATCH_ROUND);
    const pairId = side === "left" ? localIdx : matchRightOrder[localIdx];
    if (matchDone.includes(pairId)) return;

    if (side === "left") {
      if (matchLeftSel === pairId) {
        setMatchLeftSel(null);
        return;
      }
      setMatchLeftSel(pairId);
      if (matchRightSel == null) return;
      resolveMatch(pairId, matchRightSel, slice);
      return;
    }

    if (matchRightSel === pairId) {
      setMatchRightSel(null);
      return;
    }
    setMatchRightSel(pairId);
    if (matchLeftSel == null) return;
    resolveMatch(matchLeftSel, pairId, slice);
  };

  const resolveMatch = (leftId, rightId, slice) => {
    if (leftId === rightId) {
      sfx.match();
      const globalId = matchRound * MATCH_ROUND + leftId;
      const clean = !matchTainted.includes(globalId);
      if (clean) matchOkRef.current = [...matchOkRef.current, globalId];
      const nextDone = [...matchDone, leftId];
      setMatchDone(nextDone);
      setMatchLeftSel(null);
      setMatchRightSel(null);
      if (nextDone.length >= slice.length) {
        const nextRound = matchRound + 1;
        const pairs = bundle.match || [];
        if (nextRound * MATCH_ROUND < pairs.length) {
          setTimeout(() => beginMatchRound(nextRound, pairs), 420);
        } else {
          setTimeout(() => goAfterMatch(), 420);
        }
      }
      return;
    }

    const globalLeft = matchRound * MATCH_ROUND + leftId;
    const globalRight = matchRound * MATCH_ROUND + rightId;
    sfx.wrong();
    setMatchTainted((prev) => [...new Set([...prev, globalLeft, globalRight])]);
    setMatchWrong({ left: leftId, right: rightId });
    setTimeout(() => {
      setMatchWrong(null);
      setMatchLeftSel(null);
      setMatchRightSel(null);
    }, 480);
  };

  const submitWritten = async () => {
    if (grading) return;
    const questions = writtenQuestionsOf(bundle.written);
    if (!questions.length) { finish(answersRef.current, quizKnownRef.current, null, matchOkRef.current); return; }
    if (!noteTextRef.current.trim()) {
      alert("Не удалось найти исходный конспект для проверки. Открой тест из конспекта или сохрани конспект к себе и создай тест заново.");
      return;
    }
    if (questions.some((_, i) => !(writtenAnswers[i] || "").trim())) {
      alert("Заполни все письменные ответы или пропусти задание");
      return;
    }
    setGrading(true);
    setWrittenMarks([]);
    marksRef.current = [];
    try {
      const answers = questions.map((_, i) => (writtenAnswers[i] || "").trim());
      // Один запрос на всю пачку: 1 слот квоты вместо N, разбор всё равно стримится по заданиям.
      await gradeWritten(noteTextRef.current || titleRef.current, questions.map((q) => q.prompt), answers, (partial) => {
        marksRef.current = parseWrittenBatch(partial);
        setWrittenMarks(marksRef.current);
      });
      const results = questions.map((q, i) => {
        const got = marksRef.current[i] || {};
        return {
          prompt: q.prompt,
          answer: answers[i],
          grade: got.grade || 2,
          comment: got.comment || "",
          marks: got.marks || [],
          whys: got.whys || [],
        };
      });
      setGrading(false);
      const grade = Math.round((results.reduce((a, r) => a + r.grade, 0) / results.length) * 10) / 10;
      const wr = {
        questions: results,
        grade,
        comment: results.map((r, i) => `${i + 1}. ${r.comment || "—"}`).join(" "),
      };
      setWrittenResult(wr);
      setTimeout(() => finish(answersRef.current, quizKnownRef.current, wr, matchOkRef.current), 2600);
    } catch (err) {
      setGrading(false);
      alert(err?.message || "Не удалось проверить ответ");
    }
  };

  if (showGhost) return <GhostQuiz />;

  if (phase === "no-test") {
    const pending = pendingRef.current || { label: "Конспект", subjectId: subjectIdRef.current };
    return (
      <QuizNoTestScreen
        t={t}
        onGo={() => {
          if (pending.subjectId) navigate(`/subject/${pending.subjectId}`, { state: { tab: "tests" } });
          else navigate(-1);
        }}
      />
    );
  }

  if (phase === "pick-test") {
    const pending = pendingRef.current || { label: "Конспект" };
    return (
      <QuizPickTestScreen
        t={t}
        pending={pending}
        tests={existingTests}
        onNew={() => setPhase("new-test")}
        onOpen={(test) => navigate(`/test/${test.id}/quiz/run`)}
        onBack={() => navigate(-1)}
      />
    );
  }

  if (phase === "pick-variant" && sourceTest) {
    const variants = Array.isArray(sourceTest.variants) && sourceTest.variants.length
      ? sourceTest.variants
      : [sourceTest];
    const count = Math.max(1, Number(sourceTest.variant_count) || variants.length || 1);
    const chooseVariant = (index) => {
      const selected = variants[index - 1] || sourceTest;
      startBundle(bundleFromVariant(selected, sourceTest), {
        testId: sourceTest.id,
        noteIds: sourceTest.note_ids || [],
        title: sourceTest.title || "",
        subjectId: sourceTest.subject_id || null,
        variantIndex: index,
        weakTopics: weakTopicsRef.current,
      });
    };
    return (
      <QuizPickVariantScreen
        t={t}
        sourceTest={sourceTest}
        count={count}
        onChoose={chooseVariant}
      />
    );
  }

  if (phase === "new-test") {
    const pending = pendingRef.current || { label: "Конспект" };
    const topicNotes = (controlNotes.length ? controlNotes : pending.notes || []).filter(Boolean);
    const subjectIds = topicNotes.map((n) => n.id);
    const activeIds = scope === "subject"
      ? (subjectIds.length ? subjectIds : pending.ids || [])
      : scope === "topic"
        ? chosenIds
        : selectedNoteIds ?? [];
    return (
      <QuizNewTestScreen
        t={t}
        theme={theme}
        pending={pending}
        control={control}
        topicNotes={topicNotes}
        subjectIds={subjectIds}
        activeIds={activeIds}
        scope={scope}
        modes={modes}
        size={size}
        variantCount={variantCount}
        difficulty={difficulty}
        generating={generating}
        chooseScope={chooseScope}
        toggleNote={toggleNote}
        toggleMode={toggleMode}
        setSelectedNoteIds={setSelectedNoteIds}
        setSize={setSize}
        setVariantCount={setVariantCount}
        setDifficulty={setDifficulty}
        generate={generate}
        onShowTests={() => setPhase("pick-test")}
        hasExistingTests={existingTests.length > 0}
      />
    );
  }

  if (!bundle) { navigate("/"); return null; }

  const isForeign = Boolean(
    sourceTest?.owner_id && sourceTest.owner_id !== auth.currentUser?.uid
  );

  const openSaveTest = async () => {
    try {
      const list = await listSubjects();
      setSubjects(list);
      setSaveOpen(true);
    } catch (e) {
      alert(e?.message || "Не удалось загрузить предметы");
    }
  };

  const pickSubjectForTest = async (subject) => {
    if (saving || !sourceTest) return;
    setSaving(true);
    try {
      const ref = await copyTestToSubject(sourceTest, subject.id);
      setSaveOpen(false);
      navigate(`/test/${ref.id}/quiz/full`, { replace: true });
      alert(`Тест сохранён в «${subject.name}».`, { title: "Готово" });
    } catch (e) {
      alert(e?.message || "Не удалось сохранить");
    } finally {
      setSaving(false);
    }
  };

  const saveBar = isForeign ? (
    <Button variant="dashed" onClick={openSaveTest} disabled={saving} style={{ marginBottom: 14 }}>
      <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
        <BookmarkPlus size={16} />
        {saving ? "Сохраняю…" : "Сохранить тест к себе"}
      </span>
    </Button>
  ) : null;

  const authorBar = isForeign && sourceTest?.author_name ? (
    <AuthorBar
      name={sourceTest.author_name}
      photoUrl={sourceTest.author_photo_url}
      uid={sourceTest.author_uid}
      label="автор теста"
      from={testId ? `/test/${testId}/quiz/full` : undefined}
      t={t}
      navigate={navigate}
    />
  ) : null;

  const saveModal = (
    <SaveToSubjectModal
      open={saveOpen}
      onClose={() => !saving && setSaveOpen(false)}
      onPick={pickSubjectForTest}
      subjects={subjects}
      busy={saving}
      hint="Тест появится в выбранном предмете — только у тебя."
    />
  );

  const progressSegments = (() => {
    const segs = [];
    const nQ = bundle.questions?.length || 0;
    const nQuiz = bundle.quizlet?.length || 0;
    const nMatch = bundle.match?.length || 0;
    const hasW = writtenQuestionsOf(bundle.written).length > 0;

    if (nQ) {
      if (section === "choice") segs.push((qIndex + (picked !== null ? 1 : 0)) / nQ);
      else segs.push(1);
    }
    if (nQuiz) {
      if (section === "choice") segs.push(0);
      else if (section === "quizlet") segs.push((quizIdx + 0.25) / nQuiz);
      else segs.push(1);
    }
    if (nMatch) {
      const rounds = Math.max(1, Math.ceil(nMatch / MATCH_ROUND));
      if (section === "choice" || section === "quizlet") segs.push(0);
      else if (section === "match") {
        segs.push(Math.min(1, (matchRound + matchDone.length / Math.max(1, MATCH_ROUND)) / rounds));
      } else segs.push(1);
    }
    if (hasW) {
      if (section === "written") segs.push(writtenResult ? 1 : 0.15);
      else segs.push(0);
    }
    return segs;
  })();

  const resumeBar = resumed ? (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 8 }}>
      <span style={{ color: t.sub, fontSize: 12 }}>Продолжаем с того места</span>
      <button
        type="button"
        className="press"
        onClick={restartQuiz}
        style={{
          border: "none",
          background: "none",
          color: t.sub,
          fontSize: 12,
          fontFamily: "inherit",
          cursor: "pointer",
          textDecoration: "underline",
        }}
      >
        Начать заново
      </button>
    </div>
  ) : null;

  const playChrome = (
    <>
      {authorBar}
      {saveBar}
      <ProgressBar segments={progressSegments} />
      {resumeBar}
    </>
  );

  if (section === "choice") {
    const q = bundle.questions[qIndex];
    if (!q) { navigate("/"); return null; }
    const lastCorrect = answers[answers.length - 1]?.correct;
    return (
      <QuizChoiceScreen
        t={t}
        q={q}
        qIndex={qIndex}
        total={bundle.questions.length}
        picked={picked}
        multiPick={multiPick}
        setMultiPick={setMultiPick}
        pickSingle={pickSingle}
        flash={flash}
        submitMulti={submitMulti}
        lastCorrect={lastCorrect}
        onNext={() => advanceAfterChoice(answersRef.current)}
        chrome={playChrome}
        footer={saveModal}
      />
    );
  }

  if (section === "quizlet") {
    const card = bundle.quizlet[quizIdx];
    if (!card) return <GhostQuiz />;
    return (
      <QuizletScreen
        t={t}
        card={card}
        quizIdx={quizIdx}
        total={bundle.quizlet.length}
        flipped={flipped}
        onFlip={() => { setFlipped((f) => !f); sfx.flip(); }}
        onMark={markQuizlet}
        chrome={playChrome}
        footer={saveModal}
      />
    );
  }

  if (section === "match") {
    const pairs = bundle.match || [];
    const slice = pairs.slice(matchRound * MATCH_ROUND, matchRound * MATCH_ROUND + MATCH_ROUND);
    const totalRounds = Math.max(1, Math.ceil(pairs.length / MATCH_ROUND));
    return (
      <MatchScreen
        t={t}
        slice={slice}
        matchRound={matchRound}
        totalRounds={totalRounds}
        matchDone={matchDone}
        matchWrong={matchWrong}
        matchLeftSel={matchLeftSel}
        matchRightSel={matchRightSel}
        matchRightOrder={matchRightOrder}
        tryMatch={tryMatch}
        chrome={playChrome}
        footer={saveModal}
      />
    );
  }

  if (section === "written") {
    const questions = writtenQuestionsOf(bundle.written);
    const controlWritten = control || sourceTest?.size === "control";
    return (
      <WrittenScreen
        t={t}
        questions={questions}
        controlWritten={controlWritten}
        grading={grading}
        writtenAnswers={writtenAnswers}
        setWrittenAnswers={setWrittenAnswers}
        writtenMarks={writtenMarks}
        writtenResult={writtenResult}
        submitWritten={submitWritten}
        onSkip={() => finish(answersRef.current, quizKnownRef.current, null, matchOkRef.current)}
        chrome={playChrome}
        footer={saveModal}
      />
    );
  }

  return null;
}
