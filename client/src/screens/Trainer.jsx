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

function TrainerView({ slug: slugProp }) {
  const params = useParams();
  let slug = slugProp || params.slug;
  const { level, subject, task } = params;
  if (!slug && subject && task) {
    const taskNum = String(task).replace(/^task-/, "");
    const match = TRAINER_LIST.find((x) => x.useSubject === subject && String(x.task) === taskNum);
    if (match) slug = match.id;
  }
  if (slug === "paronyms") return <ParonymsTrainer />;
  if (slug === "pronouns") return <PronounsTrainer level={level} />;
  if (slug === "adverbs") return <AdverbsTrainer level={level} />;
  if (slug === "conjunctions") return <ConjunctionsTrainer level={level} />;
  if (slug === "prepositions") return <PrepositionsTrainer level={level} />;
  if (slug === "particles") return <ParticlesTrainer level={level} />;
  if (slug === "roots") return <RootsTrainer />;
  if (slug === "speech-styles") return <SpeechStylesTrainer />;
  if (slug === "prepri") return <PrePriTrainer />;
  if (slug === "n-nn") return <NnTrainer />;
  if (slug === "expressive-means") return <ExpressiveMeansTheory />;
  if (slug === "inf-task1") return <InformaticsTask1Trainer />;
  if (slug === "inf-task2") return <InformaticsTask2Trainer />;
  if (slug === "inf-task4") return <InformaticsTask4Trainer />;
  if (slug === "inf-task5") return <InformaticsTask5Trainer />;
  if (slug === "inf-task7") return <InformaticsTask7Trainer />;
  if (slug === "inf-task16") return <InformaticsTask16Trainer />;
  if (slug === "math-equations") return <MathEquationsTrainer />;
  if (slug === "math-inequalities") return <MathInequalitiesTrainer />;
  return <StressTrainer />;
}
