import { useEffect, useLayoutEffect, useState } from "react";
import { EASE, DURATION } from "../theme/theme";
import { markScreenEnter } from "../../app/nav";

// Ключ (key) задаёт родитель: один переход пути = одно монтирование экрана.
// dir: "fwd" | "back".
export default function ScreenTransition({ dir, children }) {
  const [entered, setEntered] = useState(() => {
    markScreenEnter();
    return false;
  });
  // Пока экран въезжает вбок, внутренние fadeUp идут без сдвига вверх. Потом (смена вкладок и т.п.) сдвиг возвращается.
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setSettled(true), DURATION + 100);
    return () => clearTimeout(id);
  }, []);

  useLayoutEffect(() => {
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, []);

  const shift = dir === "fwd" ? 28 : -28;

  return (
    <div
      className="scrollarea"
      style={{
        flex: 1,
        overflowY: "auto",
        padding:
          "8px calc(22px + env(safe-area-inset-left)) calc(28px + env(safe-area-inset-bottom)) calc(22px + env(safe-area-inset-right))",
        // После появления снимаем transform: постоянный transformed-предок заставляет sticky-заголовки дёргаться при скролле.
        "--fade-shift": settled ? "10px" : "0px",
        transform: entered ? "none" : `translateX(${shift}px)`,
        opacity: entered ? 1 : 0,
        transition: `transform ${DURATION}ms ${EASE}, opacity 380ms ease-out, --fade-shift 240ms ease`,
      }}
    >
      {children}
    </div>
  );
}
