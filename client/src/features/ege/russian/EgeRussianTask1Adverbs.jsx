import EgeRussianTask1Base from "./EgeRussianTask1Base";
import { ADVERB_AMBIGUOUS, ADVERB_CATEGORIES, ADVERB_CATEGORY_NAMES } from "../../../data/ege/russian/task-1";

const LABELS = {
  plural: "наречия",
  singular: "наречие",
  wordPlaceholder: "так, там, сюда…",
  categoryPlaceholder: "указательные",
  empty: "Разряды наречий усвоены уверенно.",
  backTo: "/ege/russian",
};

export default function EgeRussianTask1Adverbs({ level }) {
  return <EgeRussianTask1Base level={level} categories={ADVERB_CATEGORIES} ambiguous={ADVERB_AMBIGUOUS} categoryNames={ADVERB_CATEGORY_NAMES} slug="adverbs" labels={LABELS} />;
}
