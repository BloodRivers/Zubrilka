import EgeRussianLetterBase from "./EgeRussianLetterBase";
import { PREPRI_ITEMS, PREPRI_THEORY } from "../../../data/ege/russian/task-10";

const NOTE = {
  title: "Главное правило",
  text: "ПРИ- — приближение, присоединение, неполнота, близость. ПРЕ- — очень или пере-. Сначала определи значение, потом пиши приставку.",
};

export default function EgeRussianTask10() {
  return (
    <EgeRussianLetterBase
      id="prepri"
      items={PREPRI_ITEMS}
      theory={PREPRI_THEORY}
      note={NOTE}
      hint="Введи пропущенную приставку и нажми Enter"
      answerLength={3}
      autoSubmit
    />
  );
}
