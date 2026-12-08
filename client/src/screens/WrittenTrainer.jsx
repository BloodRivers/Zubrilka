import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTheme } from "../theme/ThemeContext";
import Segmented from "../components/Segmented";
import Modal from "../components/Modal";
import Button from "../components/Button";
import MarkedAnswer from "../components/MarkedAnswer";
import WrittenTranscript from "../components/WrittenTranscript";
import { useAlert } from "../components/Alert";
import { Plus, Shuffle, X } from "lucide-react";
import TheoryCard from "../components/TheoryCard";
import useLongPress from "../hooks/useLongPress";
import { writtenTaskByNumber } from "../useWritten";
import { setScreenTitle } from "../nav";
import { deleteWrittenResult, saveWrittenResult, listWrittenResults } from "../writtenResults";
import { downscaleImageFile } from "../api/files";
import { countEge37Words, gradeWrittenEge37, parseWrittenTask37 } from "../api/backend";
import { useAiQueue, Spinner } from "../aiQueue";

function variantTopic(v) {
  return v.subject || v.askAbout || v.title || "";
}

async function photosFingerprint(photos) {
  const source = photos.join("\n");
  if (globalThis.crypto?.subtle && typeof TextEncoder !== "undefined") {
    const bytes = new TextEncoder().encode(source);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
    return [...new Uint8Array(digest)].map((value) => value.toString(16).padStart(2, "0")).join("");
  }
  let hash = 2166136261;
  for (let i = 0; i < source.length; i++) hash = Math.imul(hash ^ source.charCodeAt(i), 16777619);
  return (hash >>> 0).toString(16);
}

function CustomVariantCard({ variant, result, onOpen, onDelete }) {
  const { t } = useTheme();
  const long = useLongPress({ onClick: onOpen, onLongPress: onDelete });
  const done = Number.isFinite(result?.total);
  return (
    <button
      type="button"
      className="rowpress"
      title="Удерживай, чтобы удалить"
      {...long}
      style={{ width: "100%", minWidth: 0, height: "100%", padding: "14px", borderRadius: 16, border: `1px solid ${t.border}`, background: t.raised, color: t.text, fontFamily: "inherit", cursor: "pointer", textAlign: "left", WebkitTouchCallout: "none", userSelect: "none" }}
    >
      <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{variant.title}</div>
      <div style={{ fontSize: 13, color: t.sub, lineHeight: 1.4, marginBottom: 10, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{variantTopic(variant)}</div>
      <div style={{ fontSize: 12, fontWeight: 700, color: done ? (result.total >= 5 ? "#2e9b57" : result.total === 0 ? t.danger : "#F5A623") : t.faint }}>
        {done ? `${result.total}/${result.maxTotal || 6}` : "Не проверено"}
      </div>
    </button>
  );
}

export default function WrittenTrainer() {
  const { t } = useTheme();
  const { alert } = useAlert();
  const navigate = useNavigate();
  const { task: taskNum, variant: variantParam } = useParams();
  const task = writtenTaskByNumber(Number(taskNum));
  const { enqueue, activeFor } = useAiQueue();
  const taskImportKey = `written-task-import:${taskNum}`;
  const importingTask = !!activeFor(taskImportKey);
  const [mainTab, setMainTab] = useState("theory");
  const [tab, setTab] = useState("task");
  const [results, setResults] = useState({});
  const customStorageKey = `use-written-${taskNum}-custom-variants`;
  const [customVariants, setCustomVariants] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(customStorageKey) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch { return []; }
  });
  const [photos, setPhotos] = useState([]);
  const [viewPhoto, setViewPhoto] = useState(null);
  const [redo, setRedo] = useState({}); // variantId -> true
  const fileRef = useRef(null);
  const taskFileRef = useRef(null);
  const checkGuard = useRef(false);

  const taskVariants = [...(task?.variants || []), ...customVariants];

  const vIdx = variantParam != null
    ? (() => {
        const byId = taskVariants.findIndex((x) => x.id === variantParam);
        if (byId >= 0) return byId;
        const n = Number(variantParam);
        return Number.isFinite(n) && n >= 1 && n <= taskVariants.length ? n - 1 : -1;
      })()
    : null;
  const v = vIdx != null && vIdx >= 0 ? (taskVariants[vIdx] || null) : null;
  const result = v ? results[v.id] : null;
  const hasResult = !!(result && (result.transcript || Number.isFinite(result.total)) && !redo[v.id]);
  const storageKey = v ? `use-written-${taskNum}-${v.id}-draft` : null;
  const checkKey = v ? `written-check:${taskNum}:${v.id}` : null;
  const checking = !!(checkKey && activeFor(checkKey));

  useEffect(() => {
    setScreenTitle(task ? `Задание ${task.task}. ${task.title}` : null);
    return () => setScreenTitle(null);
  }, [task]);

  useEffect(() => {
    let alive = true;
    listWrittenResults()
      .then((rs) => {
        if (!alive) return;
        const map = {};
        for (const r of rs) if (Number(r.task) === task?.task) map[r.variant_id] = r;
        setResults(map);
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [taskNum, task]);

  useEffect(() => {
    setTab("task");
  }, [variantParam]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(customStorageKey) || "[]");
      setCustomVariants(Array.isArray(saved) ? saved : []);
    } catch { setCustomVariants([]); }
  }, [customStorageKey]);

  useEffect(() => {
    try { localStorage.setItem(customStorageKey, JSON.stringify(customVariants)); } catch {}
  }, [customStorageKey, customVariants]);

  useEffect(() => {
    if (!storageKey) { setPhotos([]); return; }
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey) || "[]");
      setPhotos(Array.isArray(raw) ? raw : []);
    } catch { setPhotos([]); }
  }, [storageKey]);

  useEffect(() => {
    if (!storageKey) return;
    try { localStorage.setItem(storageKey, JSON.stringify(photos)); } catch {}
  }, [storageKey, photos]);

  const addPhotos = async (e) => {
    const picked = [...(e.target.files || [])];
    e.target.value = "";
    if (!picked.length) return;
    const next = [];
    for (const file of picked) {
      try { next.push(await downscaleImageFile(file, 1280)); } catch {}
    }
    if (next.length) setPhotos((prev) => [...prev, ...next]);
  };

  const importCustomTask = (e) => {
    const files = [...(e.target.files || [])];
    e.target.value = "";
    if (!files.length || importingTask) return;
    enqueue({
      key: taskImportKey,
      label: "Распознавание фото задания",
      to: `/use/english/written/${taskNum}`,
      run: async () => {
        try {
          const images = [];
          for (const file of files.slice(0, 5)) images.push(await downscaleImageFile(file, 1600));
          const parsed = await parseWrittenTask37(images);
          const variant = { ...parsed, id: `custom-${Date.now().toString(36)}` };
          setCustomVariants((prev) => [...prev, variant]);
          const url = `/use/english/written/${taskNum}/${variant.id}`;
          navigate(url);
          return url;
        } catch (err) {
          alert(err?.message || "Не удалось распознать фото задания.");
          throw err;
        }
      },
    });
  };

  const removeCustomVariant = async (target) => {
    if (!target || !task) return;
    try {
      await deleteWrittenResult(task.task, target.id);
      setCustomVariants((prev) => prev.filter((variant) => variant.id !== target.id));
      setResults((prev) => {
        const next = { ...prev };
        delete next[target.id];
        return next;
      });
      setRedo((prev) => {
        const next = { ...prev };
        delete next[target.id];
        return next;
      });
      try { localStorage.removeItem(`use-written-${taskNum}-${target.id}-draft`); } catch {}
    } catch (err) {
      alert(err?.message || "Не удалось удалить вариант.");
    }
  };

  const confirmDeleteCustomVariant = (variant) => {
    alert(`Удалить «${variant.title}» и сохранённую оценку?`, {
      title: "Удалить свой вариант",
      danger: true,
      confirmLabel: "Удалить",
      onConfirm: () => removeCustomVariant(variant),
    });
  };

  if (!task) {
    return <div style={{ color: t.sub, fontSize: 14, padding: "10px 0" }}>{"Задание не найдено."}</div>;
  }

  const box = {
    background: t.raised,
    border: `1px solid ${t.border}`,
    borderRadius: 16,
    padding: "14px 16px",
  };

  const check = async () => {
    if (!v || checking || checkGuard.current) return;
    if (!photos.length) {
      alert("Добавь фото ответа для проверки.");
      return;
    }
    const photosSnap = [...photos];
    const variant = v;
    checkGuard.current = true;
    let photoHash;
    try {
      photoHash = await photosFingerprint(photosSnap);
    } catch (e) {
      checkGuard.current = false;
      alert(e?.message || "Не удалось подготовить фото ответа.");
      return;
    }
    checkGuard.current = false;
    if (result?.photoHash === photoHash && result.transcript) {
      setRedo((prev) => ({ ...prev, [variant.id]: false }));
      setTab("answer");
      return;
    }
    setTab("answer");
    enqueue({
      key: checkKey,
      label: `Проверка: ${variant.title || `вариант ${vIdx + 1}`}`,
      to: `/use/english/written/${taskNum}/${variant.id}`,
      run: async () => {
        try {
          const res = await gradeWrittenEge37({ photos: photosSnap, task, variant });
          const rec = { task: task.task, variant_id: variant.id, photos: photosSnap.length, photoHash, ...res };
          await saveWrittenResult(rec);
          setResults((prev) => ({ ...prev, [variant.id]: { ...(prev[variant.id] || {}), ...rec } }));
          setRedo((p) => ({ ...p, [variant.id]: false }));
          return `/use/english/written/${taskNum}/${variant.id}`;
        } catch (e) {
          alert(e?.message || "Не удалось проверить ответ.");
          throw e;
        }
      },
    });
  };

  const openVariant = (i) => { const vv = taskVariants[i]; if (vv) navigate(`/use/english/written/${taskNum}/${vv.id}`); };
  const randomVariant = () => openVariant(Math.floor(Math.random() * taskVariants.length));

  // Variant list
  if (vIdx == null) {
    return (
      <div style={{ paddingBottom: 24 }}>
        <Segmented
          options={[
            { v: "theory", label: "Теория" },
            { v: "tasks", label: "Задания" },
          ]}
          value={mainTab}
          onChange={setMainTab}
          style={{ marginBottom: 14 }}
        />

        <div key={mainTab} style={{ animation: "fadeUp 220ms ease both" }}>
          {mainTab === "theory" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ ...box }}>
                <div style={{ color: t.text, fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{task.theory.title}</div>
                <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.6 }}>{task.formulation}</div>
              </div>
              {(task.theory.groups || []).map((g) => (
                <TheoryCard key={g.title} group={g} />
              ))}
            </div>
          ) : (
            <>
              <div style={{ marginBottom: 16 }}>
                <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: 0.04, marginBottom: 8 }}>ВСТРОЕННЫЕ ВАРИАНТЫ</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                  {(task.variants || []).map((vv, i) => {
                    const r = results[vv.id];
                    const done = Number.isFinite(r?.total);
                    return (
                      <button
                        key={vv.id}
                        type="button"
                        className="press"
                        onClick={() => openVariant(i)}
                        style={{ padding: "14px", borderRadius: 16, border: `1px solid ${t.border}`, background: t.raised, color: t.text, fontFamily: "inherit", cursor: "pointer", textAlign: "left", minWidth: 0 }}
                      >
                        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>{"Вариант"} {i + 1}</div>
                        <div style={{ fontSize: 13, color: t.sub, lineHeight: 1.4, marginBottom: 10, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{variantTopic(vv)}</div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: done ? (r.total >= 5 ? "#2e9b57" : r.total === 0 ? t.danger : "#F5A623") : t.faint }}>
                          {done ? `${r.total}/${r.maxTotal || 6}` : "Не проверено"}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {customVariants.length > 0 && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: 0.04, marginBottom: 8 }}>МОИ ВАРИАНТЫ</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
                    {customVariants.map((vv, i) => {
                      return (
                        <CustomVariantCard
                          key={vv.id}
                          variant={vv}
                          result={results[vv.id]}
                          onOpen={() => openVariant((task.variants || []).length + i)}
                          onDelete={() => confirmDeleteCustomVariant(vv)}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
              <Button variant="dashed" onClick={randomVariant}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, justifyContent: "center" }}><Shuffle size={16} /> {"Случайный вариант"}</span>
              </Button>
              <input ref={taskFileRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={importCustomTask} />
              <Button variant="dashed" disabled={importingTask} onClick={() => taskFileRef.current?.click()} style={{ marginTop: 10 }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
                  <Plus size={16} /> {importingTask ? "Распознаю задание…" : "Загрузить фото своего задания"}
                </span>
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  // Variant view
  if (!v) return <div style={{ color: t.sub, fontSize: 14, padding: "10px 0" }}>{"Вариант не найден."}</div>;
  return (
    <div style={{ paddingBottom: 24 }}>
      <div style={{ color: t.text, fontSize: 20, fontWeight: 800, marginBottom: 4 }}>{v.custom ? v.title : `${"Вариант"} ${vIdx + 1}`}</div>
      <div style={{ color: t.sub, fontSize: 13, marginBottom: 14, lineHeight: 1.45 }}>{variantTopic(v)}</div>

      <Segmented
        options={[
          { v: "task", label: "Задание" },
          { v: "answer", label: "Ответ" },
        ]}
        value={tab}
        onChange={setTab}
        style={{ marginBottom: 14 }}
      />

      {tab === "task" ? (
        <>
          <div style={{ ...box, marginBottom: 12 }}>
            <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: 0.04, marginBottom: 8 }}>EMAIL</div>
            <div style={{ color: t.text, fontSize: 14, lineHeight: 1.6 }}>
              {v.from && <div><span style={{ color: t.sub }}>From:</span> {v.from}</div>}
              {v.to && <div><span style={{ color: t.sub }}>To:</span> {v.to}</div>}
              {v.subject && <div style={{ marginBottom: 10 }}><span style={{ color: t.sub }}>Subject:</span> {v.subject}</div>}
              <div style={{ whiteSpace: "pre-wrap" }}>{v.excerpt}</div>
            </div>
          </div>

          <div style={{ ...box, marginBottom: 12 }}>
            <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: 0.04, marginBottom: 8 }}>{"ЗАДАНИЕ"}</div>
            <div style={{ color: t.text, fontSize: 14, lineHeight: 1.6 }}>
              {v.custom ? (
                <div style={{ whiteSpace: "pre-wrap" }}>{v.taskText}</div>
              ) : (
                <>
              <div style={{ marginBottom: 8 }}>Write an email to {v.writeTo}.</div>
              <div>In your message:</div>
              <div>{"–"} answer {v.writeTo}&apos;s questions;</div>
              <div>{"–"} ask <b>3 questions</b> about {v.askAbout}.</div>
              <div style={{ marginTop: 8 }}><b>Write 100{"–"}140 words.</b></div>
              <div>Remember the rules of email writing.</div>
                </>
              )}
            </div>
          </div>

          <Button variant="primary" onClick={() => setTab("answer")} style={{ marginTop: 6 }}>
            {hasResult ? "К ответу" : "Написать ответ"}
          </Button>
        </>
      ) : (
        <>
          {checking && !hasResult ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div style={{ ...box, display: "flex", alignItems: "center", gap: 10 }}>
                <Spinner size={18} />
                <div style={{ color: t.sub, fontSize: 14 }}>{"Проверяем ответ по критериям..."}</div>
              </div>
              <div style={{ ...box }}>
                <div style={{ height: 12, width: "35%", borderRadius: 8, background: t.border, marginBottom: 12, opacity: 0.7 }} />
                <div style={{ height: 10, width: "100%", borderRadius: 8, background: t.border, marginBottom: 8, opacity: 0.5 }} />
                <div style={{ height: 10, width: "92%", borderRadius: 8, background: t.border, marginBottom: 8, opacity: 0.5 }} />
                <div style={{ height: 10, width: "84%", borderRadius: 8, background: t.border, marginBottom: 8, opacity: 0.5 }} />
                <div style={{ height: 10, width: "70%", borderRadius: 8, background: t.border, opacity: 0.5 }} />
              </div>
              <div style={{ ...box }}>
                <div style={{ height: 12, width: "40%", borderRadius: 8, background: t.border, marginBottom: 12, opacity: 0.7 }} />
                {[1,2,3].map((i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "10px 0", borderTop: i > 1 ? `1px solid ${t.border}` : "none" }}>
                    <div style={{ height: 10, width: "55%", borderRadius: 8, background: t.border, opacity: 0.5 }} />
                    <div style={{ height: 10, width: 28, borderRadius: 8, background: t.border, opacity: 0.5 }} />
                  </div>
                ))}
              </div>
            </div>
          ) : hasResult ? (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, minmax(0, 1fr))", gap: 8, marginBottom: 12 }}>
                {[
                  { label: "Итог", value: `${result.total}/${result.maxTotal || 6}`, score: result.total, max: result.maxTotal || 6 },
                  { label: "Слова", value: Number.isFinite(result.wordCount) ? result.wordCount : countEge37Words(result.transcript) },
                  ...(result.criteria || []).slice(0, 3).map((c, i) => ({
                    label: (c.name || "").match(/К\s*[1-3]|K\s*[1-3]/i)?.[0]?.replace(/\s/g, "") || `К${i + 1}`,
                    value: `${c.score}/${c.max}`,
                    score: c.score,
                    max: c.max,
                  })),
                ].map((item) => {
                  const color = item.label === "Итог" || item.score == null ? t.text : item.score === item.max ? "#2e9b57" : item.score === 0 ? t.danger : "#F5A623";
                  return (
                    <div key={item.label} style={{ ...box, boxSizing: "border-box", height: 58, padding: "5px 6px", textAlign: "center", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                      <div style={{ color: t.sub, fontSize: 11, fontWeight: 700, marginBottom: 4 }}>{item.label}</div>
                      <div style={{ color, fontSize: 15, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{item.value}</div>
                      {item.detail && <div style={{ color: t.sub, fontSize: 11, marginTop: 3 }}>{item.detail}</div>}
                    </div>
                  );
                })}
              </div>

              {result.transcript && (
                <div style={{ ...box, marginBottom: 12 }}>
                  <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: 0.04, marginBottom: 10 }}>РАСШИФРОВКА</div>
                  {Array.isArray(result.errors) ? (
                    <WrittenTranscript text={result.transcript} errors={result.errors} />
                  ) : (() => {
                    let wordOffset = 0;
                    return result.transcript.split(/\n\s*\n/).map((paragraph, i) => {
                      const paragraphWords = paragraph.trim().split(/\s+/).filter(Boolean).length;
                      const start = wordOffset;
                      wordOffset += paragraphWords;
                      return (
                        <MarkedAnswer
                          key={i}
                          text={paragraph.trim()}
                          marks={(result.marks || []).slice(start, start + paragraphWords)}
                          whys={(result.whys || []).slice(start, start + paragraphWords)}
                          hideAllOk
                          hideHint
                          style={{ marginTop: i ? 12 : 0, lineHeight: 1.6 }}
                        />
                      );
                    });
                  })()}
                </div>
              )}

              <div style={{ ...box, marginBottom: 12 }}>
                <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: 0.04, marginBottom: 10 }}>{"КРИТЕРИИ"}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
                  {(result.criteria || []).map((c, i) => (
                    <div key={i} style={{ padding: "10px 0", borderTop: i ? `1px solid ${t.border}` : "none" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
                        <div style={{ color: t.text, fontSize: 14, fontWeight: 600, minWidth: 0 }}>{c.name}</div>
                        <div style={{ color: c.score === c.max ? "#2e9b57" : c.score === 0 ? t.danger : "#F5A623", fontSize: 14, fontWeight: 800, flexShrink: 0, fontVariantNumeric: "tabular-nums" }}>
                          {c.score}/{c.max}
                        </div>
                      </div>
                      {c.comment && <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>{c.comment}</div>}
                    </div>
                  ))}
                </div>
              </div>

              <Button variant="dashed" onClick={() => setRedo((p) => ({ ...p, [v.id]: true }))} style={{ marginTop: 6 }}>
                {"Пересдать"}
              </Button>
            </>
          ) : (
            <>
              <div style={{ ...box, marginBottom: 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                  <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: 0.04 }}>{"ВАШ ОТВЕТ"}</div>
                  <div style={{ fontSize: 13, fontWeight: 700, fontVariantNumeric: "tabular-nums", color: t.sub }}>
                    {photos.length > 0 ? `${photos.length} ${"фото"}` : ""}
                  </div>
                </div>

                <input ref={fileRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={addPhotos} />

                <div style={{ color: t.text, fontSize: 14, lineHeight: 1.6, marginBottom: 12 }}>
                  {"Напиши ответ на бумаге и прикрепи фото."}
                </div>

                {photos.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 12 }}>
                    {photos.map((src, i) => (
                      <div key={i} style={{ position: "relative" }}>
                        <button type="button" onClick={() => setViewPhoto(src)} style={{ padding: 0, border: "none", background: "none", cursor: "pointer", display: "block" }}>
                          <img src={src} alt={`Фото ${i + 1}`} style={{ width: 86, height: 86, objectFit: "cover", borderRadius: 12, border: `1px solid ${t.border}`, display: "block" }} />
                        </button>
                        <button
                          type="button"
                          aria-label={"Удалить фото"}
                          onClick={() => setPhotos((p) => p.filter((_, j) => j !== i))}
                          style={{ position: "absolute", top: -6, right: -6, width: 22, height: 22, borderRadius: 999, border: "none", background: t.invBg, color: t.inv, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 }}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  className="press"
                  onClick={() => fileRef.current?.click()}
                  style={{ width: "100%", padding: "14px 16px", borderRadius: 14, border: `1px dashed ${t.border}`, background: t.surface, color: t.text, fontSize: 14, fontWeight: 600, fontFamily: "inherit", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
                >
                  <Plus size={16} /> {"Добавить фото"}
                </button>
                <div style={{ marginTop: 8, fontSize: 12, color: t.sub, lineHeight: 1.45 }}>
                  {"Норма: 100–140 слов (допустимо 90–154)."}
                </div>
              </div>

              <Button variant="primary" onClick={check} disabled={checking || !photos.length} style={{ marginTop: 6 }}>
                {checking ? "Проверяем..." : "Проверить"}
              </Button>
            </>
          )}
        </>
      )}

      <Modal open={!!viewPhoto} onClose={() => setViewPhoto(null)} title={"Фото"} maxWidth={560}>
        {viewPhoto && <img src={viewPhoto} alt="" style={{ width: "100%", display: "block", borderRadius: 12 }} />}
      </Modal>
    </div>
  );
}
