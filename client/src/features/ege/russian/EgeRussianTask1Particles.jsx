import EgeRussianTask1Base from "./EgeRussianTask1Base";
import { PARTICLE_AMBIGUOUS, PARTICLE_CATEGORIES, PARTICLE_CATEGORY_NAMES } from "../../../data/ege/russian/task-1";

const LABELS = {
  plural: "частицы",
  singular: "частица",
  wordPlaceholder: "вот, только, даже…",
  categoryPlaceholder: "указательные",
  empty: "Разряды частиц усвоены уверенно.",
  backTo: "/ege/russian",
};

export default function EgeRussianTask1Particles({ level }) {
  return <EgeRussianTask1Base level={level} categories={PARTICLE_CATEGORIES} ambiguous={PARTICLE_AMBIGUOUS} categoryNames={PARTICLE_CATEGORY_NAMES} slug="particles" labels={LABELS} />;
}
