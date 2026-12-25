import { useState } from "react";
import { DURATION } from "../theme/theme";
import { msSinceScreenEnter } from "../../app/nav";

// Плавная смена содержимого вкладки, как в задании 37.
// Ставится под переключателем (Segmented) с key = id вкладки: при смене вкладки блок перемонтируется и появляется заново.
// Пока экран въезжает вбок, сдвига вверх нет (иначе движения складываются в диагональ). При переключении вкладок сдвиг есть всегда.
// fill-mode backwards: после анимации transform не остаётся, position: fixed внутри не ломается.
export default function TabFade({ children, style }) {
  const [entering] = useState(() => msSinceScreenEnter() < DURATION + 120);
  return (
    <div style={{ "--fade-shift": entering ? "0px" : "10px", animation: "fadeUp 220ms ease backwards", ...style }}>
      {children}
    </div>
  );
}
