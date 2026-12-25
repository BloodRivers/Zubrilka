import { useEffect, useState } from "react";

const COMMON_MESSAGES = [
  "Проверяю ограничения…",
  "Сверяюсь с критериями…",
  "Применяю теорему Тимофея…",
  'Использую метод «Зоркого Глаза»…',
  'Применяю теорему «Скипа»…',
  "Ищу, до чего докопаться…",
  "Перепроверяю каждый шаг…",
  "Слежу, чтобы корни не сбежали…",
  "Сверяю решение с ОДЗ…",
  "Проверяю, не затесался ли лишний корень…",
  "Зову на помощь математическую интуицию…",
  "Считаю до трёх и проверяю ещё раз…",
];

const TASK_15_MESSAGES = [
  "Выясняю интервалы…",
  'Использую метод «Миллионера»…',
  "Выкалываю точки…",
  "Расставляю точки на числовой прямой…",
  "Проверяю знаки на интервалах…",
  "Ищу, где выражение меняет знак…",
  "Сверяю ответ с методом интервалов…",
];

function pickMessage(taskNumber, previous) {
  const messages = Number(taskNumber) === 15
    ? [...COMMON_MESSAGES, ...TASK_15_MESSAGES]
    : COMMON_MESSAGES;
  const choices = messages.filter((message) => message !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

export default function MathCheckingStatus({ taskNumber, style }) {
  const [message, setMessage] = useState(() => pickMessage(taskNumber));
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    let timer;
    const interval = window.setInterval(() => {
      setVisible(false);
      timer = window.setTimeout(() => {
        setMessage((previous) => pickMessage(taskNumber, previous));
        setVisible(true);
      }, 180);
    }, 2200);
    return () => {
      window.clearInterval(interval);
      window.clearTimeout(timer);
    };
  }, [taskNumber]);

  return (
    <div style={style}>
      <span style={{ display: "inline-block", transition: "opacity 180ms ease, transform 180ms ease", opacity: visible ? 1 : 0.25, transform: visible ? "translateY(0)" : "translateY(2px)" }}>
        {message}
      </span>
    </div>
  );
}
