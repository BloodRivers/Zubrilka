import RanksTrainer from "./RanksTrainer";
import PrepositionsTheory from "./PrepositionsTheory";
import { PREPOSITION_AMBIGUOUS, PREPOSITION_CATEGORIES, PREPOSITION_CATEGORY_NAMES } from "../data/ege/russian/task-1";

const LABELS = {
  plural: "предлоги",
  singular: "предлог",
  wordPlaceholder: "в, на, для…",
  categoryPlaceholder: "временные",
  empty: "Разряды предлогов усвоены уверенно.",
  backTo: "/ege/russian",
};

export default function PrepositionsTrainer({ level }) {
  return <RanksTrainer level={level} categories={PREPOSITION_CATEGORIES} ambiguous={PREPOSITION_AMBIGUOUS} categoryNames={PREPOSITION_CATEGORY_NAMES} slug="prepositions" labels={LABELS} theory={<PrepositionsTheory />} />;
}
