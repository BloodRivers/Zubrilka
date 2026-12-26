import { useParams } from "react-router-dom";
import EgeRussianTask4 from "./russian/EgeRussianTask4";
import EgeRussianTask5 from "./russian/EgeRussianTask5";
import EgeRussianTask1Pronouns from "./russian/EgeRussianTask1Pronouns";
import EgeRussianTask1Adverbs from "./russian/EgeRussianTask1Adverbs";
import EgeRussianTask1Conjunctions from "./russian/EgeRussianTask1Conjunctions";
import EgeRussianTask1Prepositions from "./russian/EgeRussianTask1Prepositions";
import EgeRussianTask1Particles from "./russian/EgeRussianTask1Particles";
import EgeRussianTask9 from "./russian/EgeRussianTask9";
import EgeRussianTask3 from "./russian/EgeRussianTask3";
import EgeRussianTask10 from "./russian/EgeRussianTask10";
import EgeRussianTask15 from "./russian/EgeRussianTask15";
import EgeRussianTask22 from "./russian/EgeRussianTask22";
import EgeInformaticsTask1 from "./informatics/EgeInformaticsTask1";
import EgeInformaticsTask3 from "./informatics/EgeInformaticsTask3";
import EgeInformaticsTask4 from "./informatics/EgeInformaticsTask4";
import EgeInformaticsTask2 from "./informatics/EgeInformaticsTask2";
import EgeInformaticsTask5 from "./informatics/EgeInformaticsTask5";
import EgeInformaticsTask7 from "./informatics/EgeInformaticsTask7";
import EgeInformaticsTask8 from "./informatics/EgeInformaticsTask8";
import EgeInformaticsTask16 from "./informatics/EgeInformaticsTask16";
import EgeMathProfileTask13 from "./math-profile/EgeMathProfileTask13";
import EgeMathProfileTask15 from "./math-profile/EgeMathProfileTask15";
import NotFound from "../../app/NotFound";
import { TRAINER_LIST } from "../../data/ege/trainers";
import { EASE } from "../../shared/theme/theme";

// Тренажёры могут отдать null на первом кадре, пока собирается очередь. Обёртка даёт плавное появление.
function FadeIn({ children }) {
  return <div style={{ animation: `fadeUp 420ms ${EASE} backwards` }}>{children}</div>;
}

export default function EgeTrainerRouter(props) {
  return (
    <FadeIn>
      <TrainerView {...props} />
    </FadeIn>
  );
}

// Новый тренажёр: строка здесь, в TRAINER_LIST и в USE_TASK_GROUPS.
const VIEWS = {
  stress: EgeRussianTask4,
  paronyms: EgeRussianTask5,
  pronouns: EgeRussianTask1Pronouns,
  adverbs: EgeRussianTask1Adverbs,
  conjunctions: EgeRussianTask1Conjunctions,
  prepositions: EgeRussianTask1Prepositions,
  particles: EgeRussianTask1Particles,
  roots: EgeRussianTask9,
  "speech-styles": EgeRussianTask3,
  prepri: EgeRussianTask10,
  "n-nn": EgeRussianTask15,
  "expressive-means": EgeRussianTask22,
  "inf-task1": EgeInformaticsTask1,
  "inf-task2": EgeInformaticsTask2,
  "inf-task3": EgeInformaticsTask3,
  "inf-task4": EgeInformaticsTask4,
  "inf-task5": EgeInformaticsTask5,
  "inf-task7": EgeInformaticsTask7,
  "inf-task8": EgeInformaticsTask8,
  "inf-task16": EgeInformaticsTask16,
  "math-equations": EgeMathProfileTask13,
  "math-inequalities": EgeMathProfileTask15,
};

function TrainerView({ slug: slugProp }) {
  const params = useParams();
  let slug = slugProp || params.slug;
  const { level, subject, task } = params;
  if (!slug && subject && task) {
    const taskNum = String(task).replace(/^task-/, "");
    const match = TRAINER_LIST.find((x) => x.useSubject === subject && String(x.task) === taskNum);
    if (match) slug = match.id;
  }
  const View = Object.hasOwn(VIEWS, slug) ? VIEWS[slug] : NotFound;
  return <View level={level} />;
}
