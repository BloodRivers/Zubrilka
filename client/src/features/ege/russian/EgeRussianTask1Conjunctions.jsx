import EgeRussianTask1Base from "./EgeRussianTask1Base";
import EgeRussianTask1ConjunctionsTheory from "./EgeRussianTask1ConjunctionsTheory";
import { CONJUNCTION_AMBIGUOUS, CONJUNCTION_CATEGORIES, CONJUNCTION_CATEGORY_NAMES } from "../../../data/ege/russian/task-1";

const LABELS = {
  plural: "союзы",
  singular: "союз",
  wordPlaceholder: "и, но, или…",
  categoryPlaceholder: "сочинительные",
  typedTitle: "По функции",
  typedSub: "Напиши союзы, относящиеся к указанной функции",
  hideType: true,
  empty: "Разряды союзов усвоены уверенно.",
  backTo: "/ege/russian",
};

export default function EgeRussianTask1Conjunctions({ level }) {
  return <EgeRussianTask1Base level={level} categories={CONJUNCTION_CATEGORIES} ambiguous={CONJUNCTION_AMBIGUOUS} categoryNames={CONJUNCTION_CATEGORY_NAMES} slug="conjunctions" labels={LABELS} theory={<EgeRussianTask1ConjunctionsTheory />} />;
}
