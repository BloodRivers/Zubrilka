// Общая логика тренажёров информатики: очередь, проверка, серия, автопроверка вывода Python.
import { useEffect, useRef, useState } from "react";
import usePython from "../../../shared/hooks/usePython";
import { sfx } from "../../../shared/sfx";
import { setQuizActive } from "../../../app/nav";

/**
 * makeQueue() — список задач на раунд.
 * isComplete(input, task) — можно ли проверять ответ.
 * check(input, task) — верен ли ответ.
 * parseOutput(stdout, task) — ответ из вывода Python или null.
 */
export default function useEgeInformatics({ makeQueue, isComplete, check, parseOutput }) {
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

  /** Показать задачу с чистым ответом и кодом. */
  const show = (task) => {
    setCurrent(task);
    setInput("");
    setCode("");
    setVerdict(null);
    py.reset();
    focus();
  };

  const start = () => {
    queueRef.current = makeQueue();
    setStreak(0);
    setBestStreak(0);
    setMistakes(0);
    setDone(false);
    show(queueRef.current.shift());
  };

  const next = () => {
    const task = queueRef.current.shift();
    show(task || null);
    if (!task) setDone(true);
  };

  useEffect(() => {
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (tab === "train" && current && !done) focus();
  }, [tab, current, done]);

  const accept = () => {
    sfx.correct();
    setStreak(streak + 1);
    setBestStreak(Math.max(bestStreak, streak + 1));
    setVerdict({ ok: true });
  };

  const submit = () => {
    if (!current || done) return;
    if (verdict?.ok) {
      next();
      return;
    }
    if (!isComplete(input, current)) return;
    if (check(input, current)) {
      accept();
      return;
    }
    sfx.wrong();
    setStreak(0);
    setMistakes((m) => m + 1);
    setVerdict({ ok: false });
    inputRef.current?.select();
  };

  const type = (value) => {
    setInput(value);
    if (!verdict?.ok) setVerdict(null);
  };

  // Верный вывод программы засчитывается сам. Неверный не считается ошибкой.
  useEffect(() => {
    const out = py.output;
    if (!parseOutput || tab !== "train" || !current || done || verdict?.ok) return;
    if (!out?.stdout || out.error) return;
    const value = parseOutput(out.stdout, current);
    if (value == null) return;
    setInput(value);
    if (check(value, current)) accept();
    else setVerdict(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [py.output, tab, current, done, verdict?.ok]);

  return {
    py, inputRef, tab, setTab, current, code, setCode, input, type, verdict,
    bestStreak, mistakes, done, start, submit, show,
    ready: current ? isComplete(input, current) : false,
  };
}
