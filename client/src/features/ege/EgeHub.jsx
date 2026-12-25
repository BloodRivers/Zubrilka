import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTheme } from "../../shared/theme/ThemeContext";
import ListRow from "../../shared/components/ListRow";
import Accordion from "../../shared/components/Accordion";
import Segmented from "../../shared/components/Segmented";
import { Brain } from "lucide-react";
import { TRAINER_LIST, trainerPath } from "../../data/ege/trainers";
import { ORAL_TASK_ICONS, USE_SUBJECTS, USE_TASK_GROUPS, WRITTEN_TASK_ICONS } from "../../data/ege/catalog";
import { ORAL_TASKS } from "./english/useOral";
import { WRITTEN_TASKS } from "./english/useWritten";

export default function EgeHub() {
  const { t } = useTheme();
  const navigate = useNavigate();
  const { slug } = useParams();
  const [openGroup, setOpenGroup] = useState(null);
  const subject = USE_SUBJECTS.find((s) => s.id === slug);
  const [tab, setTab] = useState(subject?.tabs?.[0]?.v ?? null);
  const list = TRAINER_LIST.filter((x) => x.useSubject === slug);
  const groups = USE_TASK_GROUPS.map((group) => ({
    ...group,
    items: list.filter((x) => group.ids.includes(x.id)),
  })).filter((group) => group.items.length > 0);

  return (
    <div>
      {subject ? (
        subject.tabs ? (
          <>
            <Segmented options={subject.tabs} value={tab} onChange={setTab} style={{ marginBottom: 12 }} />
            {tab === "oral" ? (
              ORAL_TASKS.map((taskRow, i) => {
                const Icon = ORAL_TASK_ICONS[taskRow.task] || Brain;
                const key = `oral-${taskRow.task}`;
                return (
                  <Accordion
                    key={key}
                    idx={i}
                    title={`Задание ${taskRow.task}: ${taskRow.title}`}
                    open={openGroup === key}
                    onToggle={() => setOpenGroup(openGroup === key ? null : key)}
                  >
                    <ListRow idx={i} animate={false} borderless icon={<Icon size={20} color={t.text} strokeWidth={2} />} title={taskRow.title} sub={taskRow.sub} onClick={() => navigate(`/ege/english/oral/${taskRow.task}`, { state: { from: "/ege/english" } })} />
                  </Accordion>
                );
              })
            ) : (
              WRITTEN_TASKS.map((taskRow, i) => {
                const Icon = WRITTEN_TASK_ICONS[taskRow.task] || Brain;
                const key = `written-${taskRow.task}`;
                return (
                  <Accordion
                    key={key}
                    idx={i}
                    title={`Задание ${taskRow.task}: ${taskRow.title}`}
                    open={openGroup === key}
                    onToggle={() => setOpenGroup(openGroup === key ? null : key)}
                  >
                    <ListRow idx={i} animate={false} borderless icon={<Icon size={20} color={t.text} strokeWidth={2} />} title={taskRow.title} sub={taskRow.sub} onClick={() => navigate(`/ege/english/written/${taskRow.task}`, { state: { from: "/ege/english" } })} />
                  </Accordion>
                );
              })
            )}
          </>
        ) : (
          groups.map((group, groupIndex) => (
            <Accordion
              key={group.task}
              idx={groupIndex}
              title={`Задание ${group.task}: ${group.title}`}
              open={openGroup === groupIndex}
              onToggle={() => setOpenGroup(openGroup === groupIndex ? null : groupIndex)}
            >
              {group.items.map((x, i) => (
                <ListRow
                  key={x.id}
                  idx={i}
                  animate={false}
                  borderless={i === group.items.length - 1}
                  icon={<Brain size={20} color={t.text} strokeWidth={2} />}
                  title={x.title}
                  sub={x.sub}
                  onClick={() => navigate(trainerPath(x.id), { state: { from: `/ege/${slug}` } })}
                />
              ))}
            </Accordion>
          ))
        )
      ) : (
        <div style={{ color: t.sub, fontSize: 14, padding: "10px 0" }}>Предмет не найден.</div>
      )}
    </div>
  );
}
