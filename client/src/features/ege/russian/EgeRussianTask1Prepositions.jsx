import EgeRussianTask1Base from "./EgeRussianTask1Base";
import EgeRussianTask1PrepositionsTheory from "./EgeRussianTask1PrepositionsTheory";
import { PREPOSITION_AMBIGUOUS, PREPOSITION_CATEGORIES, PREPOSITION_CATEGORY_NAMES } from "../../../data/ege/russian/task-1";

const LABELS = {
  plural: "предлоги",
  singular: "предлог",
  wordPlaceholder: "в, на, для…",
  categoryPlaceholder: "временные",
  empty: "Разряды предлогов усвоены уверенно.",
  backTo: "/ege/russian",
};

export default function EgeRussianTask1Prepositions({ level }) {
  return <EgeRussianTask1Base level={level} categories={PREPOSITION_CATEGORIES} ambiguous={PREPOSITION_AMBIGUOUS} categoryNames={PREPOSITION_CATEGORY_NAMES} slug="prepositions" labels={LABELS} theory={<EgeRussianTask1PrepositionsTheory />} />;
}
