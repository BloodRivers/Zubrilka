import { CONJUNCTION_CATEGORIES, CONJUNCTION_NOTES } from "../../../data/ege/russian/task-1";
import { Note, Section, Table, TheoryPage } from "../shared/TheoryTable";

const catById = Object.fromEntries(CONJUNCTION_CATEGORIES.map((category) => [category.id, category]));
const rows = (ids) => ids.map((id) => catById[id]).filter(Boolean);

export default function EgeRussianTask1ConjunctionsTheory() {
  return (
    <TheoryPage>
      <Section title="1) По строению">
        <Table title="Вид" categories={rows(["simple", "compound"])} />
      </Section>

      <Section title="2) Сочинительные (по функции)">
        <Table title="Разряд" categories={rows(["connecting", "contrast", "disjunctive"])} />
      </Section>

      <Section title="3) Подчинительные (по функции)">
        <Table
          title="Разряд"
          categories={rows(["explanatory", "causal", "purposive", "temporal", "conditional", "comparative", "concessive", "result"])}
        />
      </Section>

      {CONJUNCTION_NOTES.map((note) => (
        <Note key={note.title} title={note.title}>
          {note.text}
        </Note>
      ))}
    </TheoryPage>
  );
}
