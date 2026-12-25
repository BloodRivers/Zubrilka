import { useParams } from "react-router-dom";
import StressTrainer from "./StressTrainer";
import ParonymsTrainer from "./ParonymsTrainer";
import PronounsTrainer from "./PronounsTrainer";
import AdverbsTrainer from "./AdverbsTrainer";
import ConjunctionsTrainer from "./ConjunctionsTrainer";
import PrepositionsTrainer from "./PrepositionsTrainer";
import ParticlesTrainer from "./ParticlesTrainer";
import RootsTrainer from "./RootsTrainer";
import SpeechStylesTrainer from "./SpeechStylesTrainer";
import PrePriTrainer from "./PrePriTrainer";
import NnTrainer from "./NnTrainer";
import ExpressiveMeansTheory from "./ExpressiveMeansTheory";
import InformaticsTask1Trainer from "./InformaticsTask1Trainer";
import InformaticsTask4Trainer from "./InformaticsTask4Trainer";
import InformaticsTask2Trainer from "./InformaticsTask2Trainer";
import InformaticsTask5Trainer from "./InformaticsTask5Trainer";
import InformaticsTask7Trainer from "./InformaticsTask7Trainer";
import InformaticsTask16Trainer from "./InformaticsTask16Trainer";
import MathEquationsTrainer from "./MathEquationsTrainer";
import MathInequalitiesTrainer from "./MathInequalitiesTrainer";
import NotFound from "./NotFound";
import { TRAINER_LIST } from "../data/ege/trainers";
import { EASE } from "../theme/theme";

// Тренажёры могут отдать null на первом кадре, пока собирается очередь. Обёртка даёт плавное появление.
function FadeIn({ children }) {
  return <div style={{ animation: `fadeUp 420ms ${EASE} backwards` }}>{children}</div>;
}

export default function Trainer(props) {
  return (
    <FadeIn>
      <TrainerView {...props} />
    </FadeIn>
  );
}

// Новый тренажёр: строка здесь, в TRAINER_LIST и в USE_TASK_GROUPS.
const VIEWS = {
  stress: StressTrainer,
  paronyms: ParonymsTrainer,
  pronouns: PronounsTrainer,
  adverbs: AdverbsTrainer,
  conjunctions: ConjunctionsTrainer,
  prepositions: PrepositionsTrainer,
  particles: ParticlesTrainer,
  roots: RootsTrainer,
  "speech-styles": SpeechStylesTrainer,
  prepri: PrePriTrainer,
  "n-nn": NnTrainer,
  "expressive-means": ExpressiveMeansTheory,
  "inf-task1": InformaticsTask1Trainer,
  "inf-task2": InformaticsTask2Trainer,
  "inf-task4": InformaticsTask4Trainer,
  "inf-task5": InformaticsTask5Trainer,
  "inf-task7": InformaticsTask7Trainer,
  "inf-task16": InformaticsTask16Trainer,
  "math-equations": MathEquationsTrainer,
  "math-inequalities": MathInequalitiesTrainer,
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
