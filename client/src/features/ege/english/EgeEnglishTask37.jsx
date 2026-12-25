import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTheme } from "../../../shared/theme/ThemeContext";
import Segmented from "../../../shared/components/Segmented";
import Modal from "../../../shared/components/Modal";
import Button from "../../../shared/components/Button";
import MarkedAnswer from "../../../shared/components/MarkedAnswer";
import WrittenTranscript from "../../../shared/components/WrittenTranscript";
import { useAlert } from "../../../shared/components/Alert";
import { Camera, Check, ChevronRight, FileText, Plus, RefreshCw, SlidersHorizontal, X } from "lucide-react";
import TheoryCard from "../shared/TheoryCard";
import useLongPress from "../../../shared/hooks/useLongPress";
import { writtenTaskByNumber } from "./useWritten";
import { setScreenBack, setScreenTitle } from "../../../app/nav";
import { deleteWrittenResult, saveWrittenResult, listWrittenResults } from "./writtenResults";
import { downscaleImageFile } from "../../../api/files";
import { countEge37Words, gradeWrittenEge37, parseWrittenTask37 } from "../../../api/backend/ege37";
import { useAiQueue, Spinner } from "../../../app/aiQueue";
import { fuzzyScore } from "../../../shared/utils/fuzzy";

function variantTopic(v) {
  return v.subject || v.askAbout || v.title || "";
}

const VARIANT_MIN_CARD_WIDTH = 300;
const VARIANT_GRID_GAP = 8;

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

function VariantPickerCard({ variant, index, result, onOpen, onDelete, custom = false }) {
  const { t } = useTheme();
  const long = useLongPress({ onClick: onOpen, onLongPress: onDelete });
  const done = Number.isFinite(result?.total);
  const passed = done && result.total >= 5;
  return (
    <button
      type="button"
      className="press"
      title={custom ? "Удерживай, чтобы удалить" : undefined}
      {...long}
      style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minWidth: 0, boxSizing: "border-box", padding: "12px 14px", borderRadius: 16, border: `1px solid ${done ? t.success : t.border}`, background: t.surface, color: t.text, fontFamily: "inherit", cursor: "pointer", textAlign: "left", WebkitTouchCallout: custom ? "none" : undefined, userSelect: custom ? "none" : undefined }}
    >
      <span aria-hidden="true" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 12, display: "grid", placeItems: "center", background: passed ? t.successTint : t.raised, color: passed ? t.success : t.text, fontSize: 14, fontWeight: 700 }}>{passed ? <Check size={17} strokeWidth={3} /> : custom ? <FileText size={17} /> : index}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "block", fontSize: 14, fontWeight: 700, marginBottom: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{variantTopic(variant)}</span>
        <span style={{ display: "-webkit-box", color: t.sub, fontSize: 12, lineHeight: 1.4, overflow: "hidden", WebkitBoxOrient: "vertical", WebkitLineClamp: 2 }}>{variant.excerpt || variant.taskText || ""}</span>
      </span>
      {done && <span style={{ flexShrink: 0, color: result.total >= 5 ? t.success : t.sub, fontSize: 12, fontWeight: 700 }}>{result.total}/{result.maxTotal || 6}</span>}
    </button>
  );
}

export default function EgeEnglishTask37() {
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
  const [featuredVariantId, setFeaturedVariantId] = useState(null);
  const [showVariantPicker, setShowVariantPicker] = useState(false);
  const [variantQuery, setVariantQuery] = useState("");
  const [variantKind, setVariantKind] = useState("all");
  const [variantColumns, setVariantColumns] = useState(() => {
    const saved = Number(localStorage.getItem("use-written-variant-columns"));
    return [1, 2, 3].includes(saved) ? saved : 1;
  });
  const [maxVariantColumns, setMaxVariantColumns] = useState(1);
  const [variantFilterOpen, setVariantFilterOpen] = useState(false);
  const [results, setResults] = useState({});
  const [resultsLoaded, setResultsLoaded] = useState(false);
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
  const variantsLayoutRef = useRef(null);
  const checkGuard = useRef(false);

  const taskVariants = [...(task?.variants || []), ...customVariants];

  useEffect(() => {
    if (variantParam != null || !taskVariants.length || !resultsLoaded) return;
    const unsolved = taskVariants.filter((variant) => !Number.isFinite(results[variant.id]?.total));
    const pool = unsolved.length ? unsolved : taskVariants;
    setFeaturedVariantId((current) => taskVariants.some((variant) => variant.id === current)
      ? current
      : pool[Math.floor(Math.random() * pool.length)].id);
  }, [variantParam, taskNum, customVariants.length, task?.variants, resultsLoaded, results]);

  const routeVIdx = variantParam != null
    ? (() => {
        const byId = taskVariants.findIndex((x) => String(x.id) === variantParam);
        if (byId >= 0) return byId;
        const n = Number(variantParam);
        return Number.isFinite(n) && n >= 1 && n <= taskVariants.length ? n - 1 : -1;
      })()
    : null;
  const vIdx = routeVIdx ?? taskVariants.findIndex((variant) => variant.id === featuredVariantId);
  const v = vIdx >= 0 ? (taskVariants[vIdx] || null) : null;
  const result = v ? results[v.id] : null;
  const hasResult = !!(result && (result.transcript || Number.isFinite(result.total)) && !redo[v.id]);
  const storageKey = v ? `use-written-${taskNum}-${v.id}-draft` : null;
  const checkKey = v ? `written-check:${taskNum}:${v.id}` : null;
  const checking = !!(checkKey && activeFor(checkKey));

  const query = variantQuery.trim().toLocaleLowerCase();
  const matchesVariant = (variant) => {
    if (!query) return true;
    const searchable = [variant.id, variant.fipiNumber, variant.title, variant.subject, variant.askAbout, variant.excerpt, ...(variant.questions || [])]
      .filter(Boolean).join(" ").toLocaleLowerCase();
    return searchable.includes(query) || fuzzyScore(searchable, query) >= 0;
  };
  const visibleBuiltInVariants = variantKind === "custom" ? [] : (task?.variants || []).filter(matchesVariant);
  const visibleCustomVariants = variantKind === "built-in" ? [] : customVariants.filter(matchesVariant);
  const shownVariantColumns = Math.min(variantColumns, maxVariantColumns);

  useEffect(() => {
    if (!showVariantPicker) return undefined;
    const element = variantsLayoutRef.current;
    if (!element) return undefined;
    const measure = () => {
      const width = element.clientWidth;
      const columns = Math.max(1, Math.min(3, Math.floor((width + VARIANT_GRID_GAP) / (VARIANT_MIN_CARD_WIDTH + VARIANT_GRID_GAP))));
      setMaxVariantColumns(columns);
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, [showVariantPicker]);

  useEffect(() => {
    localStorage.setItem("use-written-variant-columns", String(variantColumns));
  }, [variantColumns]);

  useEffect(() => {
    setScreenTitle(showVariantPicker ? "Варианты" : task ? `Задание ${task.task}. ${task.title}` : null);
    return () => setScreenTitle(null);
  }, [task, showVariantPicker]);

  useEffect(() => {
    if (!showVariantPicker) return undefined;
    setScreenBack(() => {
      setVariantFilterOpen(false);
      setShowVariantPicker(false);
    });
    return () => setScreenBack(null);
  }, [showVariantPicker]);

  useEffect(() => {
    let alive = true;
    setResultsLoaded(false);
    listWrittenResults()
      .then((rs) => {
        if (!alive) return;
        const map = {};
        for (const r of rs) if (Number(r.task) === task?.task) map[r.variant_id] = r;
        setResults(map);
        setResultsLoaded(true);
      })
      .catch(() => { if (alive) setResultsLoaded(true); });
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
      to: `/ege/english/written/${taskNum}`,
      run: async () => {
        try {
          const images = [];
          for (const file of files.slice(0, 5)) images.push(await downscaleImageFile(file, 1600));
          const parsed = await parseWrittenTask37(images);
          const variant = { ...parsed, id: `custom-${Date.now().toString(36)}` };
          setCustomVariants((prev) => [...prev, variant]);
          const url = `/ege/english/written/${taskNum}/${variant.id}`;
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
      to: `/ege/english/written/${taskNum}/${variant.id}`,
      run: async () => {
        try {
          const res = await gradeWrittenEge37({ photos: photosSnap, task, variant });
          const rec = { task: task.task, variant_id: variant.id, photos: photosSnap.length, photoHash, ...res };
          await saveWrittenResult(rec);
          setResults((prev) => ({ ...prev, [variant.id]: { ...(prev[variant.id] || {}), ...rec } }));
          setRedo((p) => ({ ...p, [variant.id]: false }));
          return `/ege/english/written/${taskNum}/${variant.id}`;
        } catch (e) {
          alert(e?.message || "Не удалось проверить ответ.");
          throw e;
        }
      },
    });
  };

  const chooseRandomFeaturedVariant = () => {
    const unsolved = taskVariants.filter((variant) => !Number.isFinite(results[variant.id]?.total));
    if (!unsolved.length) return;
    const choices = unsolved.filter((variant) => variant.id !== featuredVariantId);
    const pool = choices.length ? choices : unsolved;
    setFeaturedVariantId(pool[Math.floor(Math.random() * pool.length)].id);
    setShowVariantPicker(false);
  };

  if (variantParam == null && mainTab === "tasks" && !showVariantPicker) {
    return (
      <div style={{ paddingTop: 4, paddingBottom: 24 }}>
        <Segmented
          options={[
            { v: "theory", label: "Теория" },
            { v: "tasks", label: "Тренажёр" },
          ]}
          value={mainTab}
          onChange={setMainTab}
          style={{ marginBottom: 14 }}
        />
        <div key={showVariantPicker ? "variants" : mainTab} style={{ animation: showVariantPicker ? "screenInRight 220ms ease both" : "fadeUp 220ms ease both" }}>
        {v && (
          <>
          <div style={{ ...box, background: t.surface, display: "block", width: "100%", color: t.text, textAlign: "left" }}>
            <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: 0.04, marginBottom: 8 }}>ВАРИАНТ {vIdx + 1}</div>
            {v.from && <div style={{ color: t.text, fontSize: 14, marginBottom: 8 }}><span style={{ color: t.sub }}>From:</span> <b>{v.from}</b></div>}
            {v.subject && <div style={{ color: t.text, fontSize: 14, marginBottom: 8 }}><span style={{ color: t.sub }}>Subject:</span> <b>{v.subject}</b></div>}
            <div style={{ color: t.text, fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{v.excerpt}</div>
            {v.source === "ФИПИ" && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 10, padding: "2px 7px", borderRadius: 999, border: `1px solid ${t.border}`, color: t.text, fontSize: 11, fontWeight: 600 }}>
                <img src="/images/fipi-logo.svg" alt="" style={{ width: 14, height: 14, borderRadius: "50%", objectFit: "cover" }} />
                ФИПИ
              </span>
            )}
          </div>
          <button type="button" className="press" onClick={() => setShowVariantPicker(true)} style={{ width: "100%", minHeight: 46, marginTop: 8, padding: "10px 14px", borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, color: t.text, font: "inherit", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
            Открыть банк вариантов
            <ChevronRight size={18} />
          </button>
          </>
        )}
        <input ref={fileRef} type="file" accept="image/*" capture="environment" multiple style={{ display: "none" }} onChange={addPhotos} />
        <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
          <button
            type="button"
            className="press"
            onClick={() => fileRef.current?.click()}
            style={{ flex: 1, padding: "16px 10px", borderRadius: 18, border: `1px dashed ${t.border}`, background: t.raised, color: t.text, fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
          >
            <Camera size={22} color={t.sub} />
            {photos.length ? "Переснять / добавить" : "Сфоткать ответ"}
          </button>
        </div>
        {photos.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
            {photos.map((src, i) => <img key={i} src={src} alt={`Фото ${i + 1}`} style={{ width: 72, height: 72, objectFit: "cover", borderRadius: 12, border: `1px solid ${t.border}` }} />)}
          </div>
        )}
        <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
          <Button onClick={check} disabled={checking || !photos.length} style={{ flex: 1, width: "auto" }}>
            {checking ? "Проверяю…" : "Проверить"}
          </Button>
          <Button
            variant="dashed"
            onClick={chooseRandomFeaturedVariant}
            disabled={!resultsLoaded || !taskVariants.some((variant) => !Number.isFinite(results[variant.id]?.total))}
            aria-label="Случайный вариант"
            title="Случайный вариант"
            style={{ width: "auto", padding: "16px 18px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
          >
            <RefreshCw size={18} />
          </Button>
        </div>
        {result && Number.isFinite(result.total) && (
          <div style={{ marginTop: 16 }}>
            <div style={{ ...box, background: t.surface, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 12 }}>
                <div>
                  <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, marginBottom: 4 }}>РАЗБОР</div>
                  <div style={{ color: result.total >= 5 ? t.success : result.total >= 3 ? "#F5A623" : result.total >= 1 ? t.danger : "#7f1d1d", fontSize: 20, fontWeight: 800 }}>{result.total}/{result.maxTotal || 6}</div>
                </div>
                <div style={{ color: t.sub, fontSize: 13, textAlign: "right" }}>
                  Слов<br /><b style={{ color: t.text, fontSize: 16 }}>{Number.isFinite(result.wordCount) ? result.wordCount : countEge37Words(result.transcript)}</b>
                </div>
              </div>
              {result.transcript && (Array.isArray(result.errors)
                ? <WrittenTranscript text={result.transcript} errors={result.errors} />
                : <div style={{ color: t.text, fontSize: 14, lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{result.transcript}</div>)}
            </div>
            {(result.criteria || []).map((criterion, index) => (
              <div key={index} style={{ ...box, background: t.surface, marginBottom: 8 }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "baseline" }}>
                  <div style={{ color: t.text, fontSize: 14, fontWeight: 600 }}>{criterion.name}</div>
                  <div style={{ color: criterion.score === criterion.max ? t.success : criterion.score === 0 ? t.danger : "#F5A623", fontSize: 14, fontWeight: 800, flexShrink: 0 }}>{criterion.score}/{criterion.max}</div>
                </div>
                {criterion.comment && <div style={{ color: t.sub, fontSize: 13, lineHeight: 1.5, marginTop: 4 }}>{criterion.comment}</div>}
              </div>
            ))}
          </div>
        )}
        </div>
      </div>
    );
  }

  // Variant list
  if (variantParam == null) {
    return (
      <div style={{ paddingTop: 4, paddingBottom: 24 }}>
        {!showVariantPicker && <Segmented
          options={[
            { v: "theory", label: "Теория" },
            { v: "tasks", label: "Тренажёр" },
          ]}
          value={mainTab}
          onChange={setMainTab}
          style={{ marginBottom: 14 }}
        />}

        <div ref={showVariantPicker ? variantsLayoutRef : undefined} key={showVariantPicker ? "variants" : mainTab} style={{ animation: showVariantPicker ? "screenInRight 220ms ease both" : "fadeUp 220ms ease both" }}>
          {mainTab === "theory" ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {(task.theory.groups || []).map((g) => (
                <TheoryCard key={g.title} group={g} />
              ))}
            </div>
          ) : (
            <>
              <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.4, marginBottom: 10 }}>
                Проверено {(task.variants || []).filter((vv) => Number.isFinite(results[vv.id]?.total)).length} из {(task.variants || []).length}
                {customVariants.length > 0 ? ` · Свои: ${customVariants.length}` : ""}
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
                <input
                  value={variantQuery}
                  onChange={(e) => setVariantQuery(e.target.value)}
                  placeholder="Поиск по теме, тексту или номеру"
                  style={{ flex: 1, minWidth: 0, boxSizing: "border-box", padding: "14px 16px", borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 15, fontFamily: "inherit", outline: "none" }}
                />
                <button
                  type="button"
                  className="press"
                  onClick={() => setVariantFilterOpen(true)}
                  aria-label="Фильтр вариантов"
                  style={{ flexShrink: 0, width: 50, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 16, border: `1px solid ${variantKind !== "all" ? t.invBg : t.border}`, background: variantKind !== "all" ? t.invBg : t.surface, color: variantKind !== "all" ? t.inv : t.sub, cursor: "pointer" }}
                >
                  <SlidersHorizontal size={19} />
                </button>
                {maxVariantColumns >= 2 && <button
                  type="button"
                  className="press"
                  onClick={() => setVariantColumns((current) => current >= maxVariantColumns ? 1 : current + 1)}
                  aria-label={`Колонки: ${shownVariantColumns}. Переключить раскладку`}
                  title={`${shownVariantColumns} ${shownVariantColumns === 1 ? "колонка" : "колонки"}`}
                  style={{ flexShrink: 0, width: 50, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, color: t.sub, cursor: "pointer" }}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8">
                    {Array.from({ length: shownVariantColumns }, (_, index) => {
                      const gap = 2;
                      const width = (20 - gap * (shownVariantColumns - 1)) / shownVariantColumns;
                      return <rect key={index} x={2 + index * (width + gap)} y="4" width={width} height="16" rx="2" />;
                    })}
                  </svg>
                </button>}
              </div>
              <div style={{ marginBottom: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: `repeat(${shownVariantColumns}, minmax(0, 1fr))`, gap: 8 }}>
                  {visibleBuiltInVariants.map((vv) => {
                    const i = (task.variants || []).findIndex((variant) => variant.id === vv.id);
                    return (
                      <VariantPickerCard
                        key={vv.id}
                        variant={vv}
                        index={i + 1}
                        result={results[vv.id]}
                        onOpen={() => { setFeaturedVariantId(vv.id); setShowVariantPicker(false); }}
                      />
                    );
                  })}
                </div>
              </div>

              {variantKind !== "built-in" && (
                <div style={{ marginBottom: 16 }}>
                  <div style={{ color: t.sub, fontSize: 12, fontWeight: 700, letterSpacing: 0.04, marginBottom: 8 }}>МОИ ВАРИАНТЫ</div>
                  <div style={{ display: "grid", gridTemplateColumns: `repeat(${shownVariantColumns}, minmax(0, 1fr))`, gap: 8 }}>
                    {visibleCustomVariants.map((vv, i) => {
                      return (
                        <VariantPickerCard
                          key={vv.id}
                          variant={vv}
                          index={(task.variants || []).length + i + 1}
                          result={results[vv.id]}
                          onOpen={() => { setFeaturedVariantId(vv.id); setShowVariantPicker(false); }}
                          onDelete={() => confirmDeleteCustomVariant(vv)}
                          custom
                        />
                      );
                    })}
                    <input ref={taskFileRef} type="file" accept="image/*" multiple style={{ display: "none" }} onChange={importCustomTask} />
                    <button
                      type="button"
                      className="press"
                      disabled={importingTask}
                      onClick={() => taskFileRef.current?.click()}
                      style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minWidth: 0, boxSizing: "border-box", padding: "12px 14px", borderRadius: 16, border: `1px dashed ${t.border}`, background: t.surface, color: t.text, fontFamily: "inherit", cursor: importingTask ? "default" : "pointer", textAlign: "left", opacity: importingTask ? 0.65 : 1 }}
                    >
                      <span aria-hidden="true" style={{ width: 40, height: 40, flexShrink: 0, borderRadius: 12, display: "grid", placeItems: "center", background: t.raised, color: t.sub }}>
                        <Plus size={19} />
                      </span>
                      <span style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: "block", fontSize: 14, fontWeight: 700, marginBottom: 3 }}>{importingTask ? "Распознаю задание…" : "Загрузить фото своего задания"}</span>
                        <span style={{ display: "block", color: t.sub, fontSize: 12, lineHeight: 1.4 }}>Добавить свой вариант</span>
                      </span>
                    </button>
                  </div>
                </div>
              )}
              {visibleBuiltInVariants.length === 0 && visibleCustomVariants.length === 0 && (
                <div style={{ color: t.sub, fontSize: 13, padding: "16px 4px", textAlign: "center" }}>Ничего не найдено.</div>
              )}
              <Modal open={variantFilterOpen} onClose={() => setVariantFilterOpen(false)} title="Типы вариантов" maxWidth={340} maxHeight="70dvh" pad="20px 18px 16px" zIndex={600}>
                {[
                  { id: "all", label: "Все варианты" },
                  { id: "built-in", label: "Встроенные" },
                  { id: "custom", label: "Свои варианты" },
                ].map((option) => {
                  const active = variantKind === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      className="rowpress"
                      role="radio"
                      aria-checked={active}
                      onClick={() => { setVariantKind(option.id); setVariantFilterOpen(false); }}
                      style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, textAlign: "left", padding: "12px 14px", marginBottom: 8, borderRadius: 14, border: `1px solid ${t.border}`, background: t.raised, color: t.text, fontSize: 15, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
                    >
                      <span aria-hidden="true" style={{ width: 22, height: 22, flexShrink: 0, borderRadius: 999, boxSizing: "border-box", border: `2px solid ${active ? t.invBg : t.sub}`, background: active ? t.invBg : "transparent", display: "grid", placeItems: "center" }} />
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </Modal>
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
              {v.from && <div style={{ marginBottom: 8 }}><span style={{ color: t.sub }}>From:</span> <b>{v.from}</b></div>}
              {v.subject && <div style={{ marginBottom: 10 }}><span style={{ color: t.sub }}>Subject:</span> <b>{v.subject}</b></div>}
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
