import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  CircleHelp,
  Copy,
  Eraser,
  Eye,
  EyeOff,
  Grid3x3,
  GripHorizontal,
  GripVertical,
  Hand,
  LoaderCircle,
  MoveDiagonal2,
  PenLine,
  Redo2,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useTheme } from "../../../shared/theme/ThemeContext";
import { EASE, DURATION } from "../../../shared/theme/theme";
import Button from "../../../shared/components/Button";
import Segmented from "../../../shared/components/Segmented";
import TabFade from "../../../shared/components/TabFade";
import Slider from "../../../shared/components/Slider";
import TheoryCard from "../shared/TheoryCard";
import MathText from "../../../shared/components/MathText";
import MathCheckingStatus from "../../../shared/components/MathCheckingStatus";
import MarkdownText from "../../../shared/components/MarkdownText";
import Modal from "../../../shared/components/Modal";
import { useAlert } from "../../../shared/components/Alert";
import Switch from "../../../shared/components/Switch";
import Whiteboard, { ERASER_RATIO } from "../../../shared/components/Whiteboard";
import { setScreenBack, setScreenTitle } from "../../../app/nav";
import { checkEquationSolution } from "../../../api/mathCheck";
import { getMathSolvedCloud, saveMathCheckReport, saveMathSolvedCloud } from "../../../api/firestore/mathProgress";
import { aiRemainingToday } from "../../../api/ai/usage";
import { getApiKey, onApiKeyChange } from "../../../api/ai/settings";
import { downscaleImageFile, scaledImageDataUrl } from "../../../api/files";
import { fuzzyScore } from "../../../shared/utils/fuzzy";
import { auth } from "../../../api/firebase";
import { getMathBoard, listMathBoardAttempts, loadMathSolved, saveMathBoard, saveMathSolved } from "./mathBoardStore";
import { getMathBoardAutosaveMode } from "./mathBoardAutosave";

const capitalize = (value) => value.charAt(0).toUpperCase() + value.slice(1);
const buildBank = (task) => task.bank.filter((x) => x[task.itemField] && x[task.itemField].trim());
const boardIdFor = (namespace, itemId) => `${namespace}:${itemId}`;

function buildBoardFormulaSections(forms) {
  return [
  {
    title: "Тригонометрия",
    formulas: [
      String.raw`\sin^2 x+\cos^2 x=1`,
      String.raw`\operatorname{tg} x=\frac{\sin x}{\cos x},\quad \operatorname{ctg} x=\frac{\cos x}{\sin x}=\frac{1}{\operatorname{tg} x}`,
      String.raw`1+\operatorname{tg}^2 x=\frac{1}{\cos^2 x},\quad 1+\operatorname{ctg}^2 x=\frac{1}{\sin^2 x}`,
      String.raw`\sin(\alpha\pm\beta)=\sin\alpha\cos\beta\pm\cos\alpha\sin\beta`,
      String.raw`\cos(\alpha\pm\beta)=\cos\alpha\cos\beta\mp\sin\alpha\sin\beta`,
      String.raw`\operatorname{tg}(\alpha\pm\beta)=\frac{\operatorname{tg}\alpha\pm\operatorname{tg}\beta}{1\mp\operatorname{tg}\alpha\operatorname{tg}\beta}`,
      String.raw`\sin 2x=2\sin x\cos x`,
      String.raw`\cos 2x=\cos^2x-\sin^2x=1-2\sin^2x=2\cos^2x-1`,
      String.raw`\operatorname{tg} 2x=\frac{2\operatorname{tg} x}{1-\operatorname{tg}^2x}`,
      String.raw`\sin^2\frac{x}{2}=\frac{1-\cos x}{2},\quad \cos^2\frac{x}{2}=\frac{1+\cos x}{2}`,
      String.raw`\sin x=\sin\alpha\Rightarrow x=\alpha+2\pi k\ \text{или}\ x=\pi-\alpha+2\pi k`,
      String.raw`\cos x=\cos\alpha\Rightarrow x=\pm\alpha+2\pi k`,
      String.raw`\operatorname{tg} x=\operatorname{tg}\alpha\Rightarrow x=\alpha+\pi k,\quad k\in\mathbb Z`,
      String.raw`\sin\alpha\sin\beta=\frac{\cos(\alpha-\beta)-\cos(\alpha+\beta)}{2}`,
      String.raw`\cos\alpha\cos\beta=\frac{\cos(\alpha-\beta)+\cos(\alpha+\beta)}{2}`,
      String.raw`\sin\alpha\cos\beta=\frac{\sin(\alpha+\beta)+\sin(\alpha-\beta)}{2}`,
      String.raw`\sin\alpha+\sin\beta=2\sin\frac{\alpha+\beta}{2}\cos\frac{\alpha-\beta}{2}`,
      String.raw`\sin\alpha-\sin\beta=2\cos\frac{\alpha+\beta}{2}\sin\frac{\alpha-\beta}{2}`,
      String.raw`\cos\alpha+\cos\beta=2\cos\frac{\alpha+\beta}{2}\cos\frac{\alpha-\beta}{2}`,
      String.raw`\cos\alpha-\cos\beta=-2\sin\frac{\alpha+\beta}{2}\sin\frac{\alpha-\beta}{2}`,
    ],
    formulaNames: [
      "Основное тригонометрическое тождество",
      "Тангенс и котангенс через синус и косинус",
      "Тождества для тангенса и котангенса",
      "Синус суммы и разности углов",
      "Косинус суммы и разности углов",
      "Тангенс суммы и разности углов",
      "Синус двойного угла",
      "Косинус двойного угла",
      "Тангенс двойного угла",
      "Формулы половинного угла",
      `Решение ${forms.oneGen}: синус x равен синусу α`,
      `Решение ${forms.oneGen}: косинус x равен косинусу α`,
      `Решение ${forms.oneGen}: тангенс x равен тангенсу α`,
      "Произведение синусов в разность косинусов",
      "Произведение косинусов в сумму косинусов",
      "Произведение синуса и косинуса в сумму синусов",
      "Сумма синусов в произведение",
      "Разность синусов в произведение",
      "Сумма косинусов в произведение",
      "Разность косинусов в произведение",
    ],
  },
  {
    title: "Частные случаи (тригонометрия)",
    formulas: [],
    table: {
      headers: [capitalize(forms.one), "Решение"],
      rowNames: ["Нули синуса", "Нули косинуса", "Нули тангенса", "Нули котангенса"],
      rows: [
        ["\\sin x=0", "x=\\pi k"],
        ["\\cos x=0", "x=\\frac{\\pi}{2}+\\pi k"],
        ["\\operatorname{tg} x=0", "x=\\pi k"],
        ["\\operatorname{ctg} x=0", "x=\\frac{\\pi}{2}+\\pi k"],
      ],
    },
  },
  {
    title: "Формулы приведения",
    formulas: [],
    table: {
      headers: ["x", "\\sin x", "\\cos x", "\\operatorname{tg} x", "\\operatorname{ctg} x"],
      rowNames: [
        "Приведение к углу π/2 − α",
        "Приведение к углу π/2 + α",
        "Приведение к углу π − α",
        "Приведение к углу π + α",
        "Приведение к углу 3π/2 − α",
        "Приведение к углу 3π/2 + α",
        "Приведение к углу 2π − α",
        "Приведение к углу 2π + α",
      ],
      rows: [
        ["\\frac{\\pi}{2}-\\alpha", "\\cos\\alpha", "\\sin\\alpha", "\\operatorname{ctg}\\alpha", "\\operatorname{tg}\\alpha"],
        ["\\frac{\\pi}{2}+\\alpha", "\\cos\\alpha", "-\\sin\\alpha", "-\\operatorname{ctg}\\alpha", "-\\operatorname{tg}\\alpha"],
        ["\\pi-\\alpha", "\\sin\\alpha", "-\\cos\\alpha", "-\\operatorname{tg}\\alpha", "-\\operatorname{ctg}\\alpha"],
        ["\\pi+\\alpha", "-\\sin\\alpha", "-\\cos\\alpha", "\\operatorname{tg}\\alpha", "\\operatorname{ctg}\\alpha"],
        ["\\frac{3\\pi}{2}-\\alpha", "-\\cos\\alpha", "-\\sin\\alpha", "\\operatorname{ctg}\\alpha", "\\operatorname{tg}\\alpha"],
        ["\\frac{3\\pi}{2}+\\alpha", "-\\cos\\alpha", "\\sin\\alpha", "-\\operatorname{ctg}\\alpha", "-\\operatorname{tg}\\alpha"],
        ["2\\pi-\\alpha", "-\\sin\\alpha", "\\cos\\alpha", "-\\operatorname{tg}\\alpha", "-\\operatorname{ctg}\\alpha"],
        ["2\\pi+\\alpha", "\\sin\\alpha", "\\cos\\alpha", "\\operatorname{tg}\\alpha", "\\operatorname{ctg}\\alpha"],
      ],
    },
  },
  {
    title: "Таблица значений",
    formulas: [],
    table: {
      headers: ["x", "0", "\\frac{\\pi}{6}", "\\frac{\\pi}{4}", "\\frac{\\pi}{3}", "\\frac{\\pi}{2}"],
      rowNames: ["Значения синуса", "Значения косинуса", "Значения тангенса"],
      rows: [
        ["\\sin x", "0", "\\frac12", "\\frac{\\sqrt2}{2}", "\\frac{\\sqrt3}{2}", "1"],
        ["\\cos x", "1", "\\frac{\\sqrt3}{2}", "\\frac{\\sqrt2}{2}", "\\frac12", "0"],
        ["\\operatorname{tg} x", "0", "\\frac{\\sqrt3}{3}", "1", "\\sqrt3", String.raw`\text{не опр.}`],
      ],
    },
  },
  {
    title: "Степени и корни",
    formulas: [
      String.raw`a^m a^n=a^{m+n},\quad \frac{a^m}{a^n}=a^{m-n}\ (a\ne0),\quad (a^m)^n=a^{mn}`,
      String.raw`(ab)^n=a^n b^n,\quad \left(\frac{a}{b}\right)^n=\frac{a^n}{b^n}\ (b\ne0)`,
      String.raw`a^0=1\ (a\ne0),\quad a^{-n}=\frac{1}{a^n},\quad a^{\frac{m}{n}}=\sqrt[n]{a^m}`,
      String.raw`\sqrt{a^2}=|a|,\quad \sqrt{ab}=\sqrt a\sqrt b\ (a,b\ge0),\quad \sqrt{\frac{a}{b}}=\frac{\sqrt a}{\sqrt b}\ (a\ge0,b>0)`,
      String.raw`a^x=a^y\ (a>0,\ a\ne1)\Rightarrow x=y`,
    ],
    formulaNames: [
      "Умножение и деление степеней с одинаковым основанием",
      "Степень произведения и частного",
      "Нулевая и отрицательная степень, дробный показатель",
      "Свойства квадратного корня",
      "Равенство степеней с одинаковым основанием",
    ],
  },
  {
    title: "Логарифмы",
    formulas: [
      String.raw`\log_a b=c\iff a^c=b,\quad a>0,\ a\ne1,\ b>0`,
      String.raw`\log_a(xy)=\log_a x+\log_a y,\quad x,y>0`,
      String.raw`\log_a\frac{x}{y}=\log_a x-\log_a y,\quad x,y>0`,
      String.raw`\log_a(x^r)=r\log_a x,\quad x>0`,
      String.raw`\log_a b=\frac{\log_c b}{\log_c a}=\frac{1}{\log_b a}`,
      String.raw`\log_a a^x=x,\quad a^{\log_a x}=x\ (x>0)`,
      String.raw`\log_a x=\log_a y\Rightarrow x=y\quad (x,y>0)`,
    ],
    formulaNames: [
      "Определение логарифма",
      "Логарифм произведения",
      "Логарифм частного",
      "Логарифм степени",
      "Переход к новому основанию логарифма",
      "Логарифм и показательная функция",
      "Равенство логарифмов",
    ],
  },
  {
    title: `Квадратные ${forms.many} и дроби`,
    formulas: [
      String.raw`ax^2+bx+c=0\Rightarrow D=b^2-4ac,\quad x_{1,2}=\frac{-b\pm\sqrt D}{2a}`,
      String.raw`x_1+x_2=-\frac ba,\quad x_1x_2=\frac ca\quad (ax^2+bx+c=0)`,
      String.raw`\frac{A(x)}{B(x)}=0\iff A(x)=0\ \text{и}\ B(x)\ne0`,
      String.raw`\frac{A}{B}=\frac{C}{D}\Rightarrow AD=BC\quad (B\ne0,D\ne0)`,
      String.raw`\sqrt{F(x)}=G(x)\Rightarrow G(x)\ge0\ \text{и}\ F(x)=G^2(x)`,
      String.raw`\sqrt{F(x)}\ \text{определён}\iff F(x)\ge0`,
    ],
    formulaNames: [
      `Формула корней квадратного ${forms.oneGen} через дискриминант`,
      "Теорема Виета: сумма и произведение корней",
      "Когда дробь равна нулю",
      "Перемножение дробей крест-накрест",
      `Решение ${forms.oneGen} с квадратным корнем`,
      "Область определения квадратного корня",
    ],
  },
  ];
}

function buildBoardFormulaSearchTerms(forms) {
  return [
  [String.raw`\sin^2 x+\cos^2 x`, "основное тригонометрическое тождество синус косинус"],
  [String.raw`\sin 2x`, "двойной угол синус"],
  [String.raw`\cos 2x`, "двойной угол косинус"],
  [String.raw`\frac{x}{2}`, "половинный угол половина"],
  [String.raw`\sin\alpha+\sin\beta`, "сумма синусов"],
  [String.raw`\sin\alpha-\sin\beta`, "разность синусов"],
  [String.raw`\cos\alpha+\cos\beta`, "сумма косинусов"],
  [String.raw`\cos\alpha-\cos\beta`, "разность косинусов"],
  [String.raw`\log_a(xy)`, "сумма логарифмов произведение"],
  [String.raw`\log_a\frac{x}{y}`, "разность логарифмов частное"],
  [String.raw`\log_a b=\frac`, "переход к новому основанию замена основания"],
  [String.raw`D=b^2`, "дискриминант"],
  [String.raw`x_1+x_2`, "теорема виета сумма произведение корней"],
  [String.raw`\sqrt{F(x)}=G(x)`, `${forms.one} с корнем иррациональное`],
  [String.raw`\frac{A(x)}{B(x)}=0`, `дробь рациональное ${forms.one} знаменатель`],
  ];
}

// Build searchable text once. Re-scanning long explanations on every keystroke
// makes the variant picker slower as the bank grows.
const sourceSearchText = (source) => typeof source === "string" ? source : `${source?.provider || ""} ${source?.id || ""}`;
function buildBankSearchIndex(bank, itemField) {
  return bank.map((variant) => ({
    variant,
    text: `${variant.id} ${sourceSearchText(variant.source)} ${variant.type || ""} ${variant[itemField] || ""} ${variant.interval || ""} ${variant.reference || ""}`
      .toLowerCase()
      .replace(/\\(?:sin|cos|tan|cot|log|ln|sqrt|pi|frac|cdot|times|neq|leq|geq|in|mathbb|left|right)\b/g, (command) => command.slice(1))
      .replace(/[{}\\^_$=()[\],.;:+*]/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
    fuzzyText: `${variant.id} ${sourceSearchText(variant.source)} ${variant.type || ""} ${variant[itemField] || ""} ${variant.interval || ""}`
      .toLowerCase()
      .replace(/\\/g, " ")
      .replace(/[{}^_$=()[\],.;:+*]/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
  }));
}

const buildBankTypes = (bank) => [...new Set(bank.map((x) => x.type).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ru"));
const INKS_DARK = [
  { c: "#FAFAFA", label: "Белый" },
  { c: "#7FB0FF", label: "Голубой" },
  { c: "#FF8A8A", label: "Розовый" },
  { c: "#78D6A0", label: "Зелёный" },
];
const INKS_LIGHT = [
  { c: "#0A0A0A", label: "Чёрный" },
  { c: "#1F5FD0", label: "Синий" },
  { c: "#D13B3B", label: "Красный" },
  { c: "#16834A", label: "Зелёный" },
];
const EAGERNESS_OPTIONS = [
  { id: 0, label: "Мягко", hint: "Только бесспорные ошибки." },
  { id: 1, label: "Обычно", hint: "Ошибки, которые сломали шаг." },
  { id: 2, label: "Строго", hint: "Придираюсь к каждой неточности." },
];
const EAGERNESS_KEY = "zubrilka:math:eagerness";
const YASHCHENKO_PHOTOS_KEY = "zubrilka:math:yashchenko-photos";
const BARSIDE_KEY = "zubrilka:math:barside";
const VARIANT_COLUMNS_KEY = "zubrilka:math:variant-columns";
const VARIANT_MIN_CARD_WIDTH = 300;
const VARIANT_GRID_GAP = 8;
const PRESSURE_KEY = "zubrilka:math:pressure";
const SMOOTHING_KEY = "zubrilka:math:smoothing";
const BAR_SIDES = ["top", "bottom", "left", "right"];
// В разборах банка математика записана через \[…\] и \(…\), а MarkdownText понимает $-разметку.
const mdMath = (src) =>
  String(src || "")
    .replace(/\\\[|\\\]/g, () => "$$")
    .replace(/\\\(|\\\)/g, () => "$");

const chooseUnsolvedItem = (bank, solved = {}, attempted = {}, excludeId = null) => {
  const unsolved = bank.filter((x) => !solved[x.id]);
  const available = unsolved.filter((x) => x.id !== excludeId);
  const pool = available.length ? available : unsolved;
  const started = pool.filter((x) => attempted[x.id]);
  const choices = started.length ? started : pool;
  return choices[Math.floor(Math.random() * choices.length)] || null;
};

const CARD_BASE_W = 340;

/** Плавающее условие на доске: тянется за шапку, угол масштабирует всё содержимое. */
function FloatingCard({ t, initial, onClose, visible = true, children }) {
  const cardRef = useRef(null);
  const [box, setBox] = useState(initial);
  const drag = useRef(null);
  const k = Math.max(0.65, Math.min(1.8, box.w / CARD_BASE_W));

  const start = (mode) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = cardRef.current.getBoundingClientRect();
    drag.current = { id: e.pointerId, mode, px: e.clientX, py: e.clientY, x: rect.left, y: rect.top, w: rect.width };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    if (d.mode === "move") {
      setBox((b) => ({ ...b, x: Math.max(0, d.x + dx), y: Math.max(0, d.y + dy) }));
    } else {
      setBox((b) => ({ ...b, w: Math.max(CARD_BASE_W * 0.65, Math.min(CARD_BASE_W * 1.8, d.w + dx)) }));
    }
  };
  const end = () => { drag.current = null; };

  return (
    <div
      ref={cardRef}
      aria-hidden={!visible}
      inert={visible ? undefined : true}
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        display: "flex",
        flexDirection: "column",
        borderRadius: 16 * k,
        background: t.surface,
        border: `1px solid ${t.border}`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        overflow: "hidden",
        // Скрытие — плавным затуханием, карточка остаётся на месте до следующего показа.
        opacity: visible ? 1 : 0,
        transform: visible ? "none" : "translateY(-10px) scale(0.98)",
        transition: "opacity 170ms ease, transform 170ms ease",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <div style={{ height: 28 * k, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", color: t.sub }}>
        <div
          onPointerDown={start("move")}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          aria-label="Переместить карточку"
          style={{ height: "100%", flex: 1, display: "grid", placeItems: "center", cursor: "grab", touchAction: "none" }}
        >
          <GripHorizontal size={16 * k} />
        </div>
        <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={onClose} aria-label="Закрыть условие" style={{ position: "absolute", right: 4 * k, top: 3 * k, width: 22 * k, height: 22 * k, display: "grid", placeItems: "center", padding: 0, border: 0, borderRadius: 6, background: "transparent", color: t.sub, cursor: "pointer" }}>
          <X size={15 * k} />
        </button>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: "hidden" }}>
        <div style={{ width: CARD_BASE_W, zoom: k, padding: "0 14px 12px", boxSizing: "border-box" }}>{children}</div>
      </div>
      <div
        onPointerDown={start("resize")}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        aria-hidden
        style={{ position: "absolute", right: 0, bottom: 0, width: 22 * k, height: 22 * k, display: "flex", alignItems: "flex-end", justifyContent: "flex-end", padding: 3 * k, color: t.sub, cursor: "nwse-resize", touchAction: "none" }}
      >
        <MoveDiagonal2 size={14 * k} />
      </div>
    </div>
  );
}

function SettingRange({ label, value, min, max, step, onChange, t }) {
  const options = Array.from({ length: Math.round((max - min) / step) + 1 }, (_, i) => {
    const n = Number((min + i * step).toFixed(2));
    return { id: n, label: label === "Сглаживание" ? `${n}%` : `${n} px`, hint: "" };
  });
  return (
    <div style={{ color: t.sub, fontSize: 13, marginBottom: 6 }}>
      <div>{label}</div>
      <Slider options={options} value={value} onChange={onChange} t={t} stream={false} compact hideTicks animateValue={false} valueWidth={66} />
    </div>
  );
}

function BrutalMarker({ theme, style = {} }) {
  return (
    <span
      title="Гробовое задание"
      aria-label="Гробовое задание"
      style={{ width: 26, height: 26, display: "inline-grid", placeItems: "center", borderRadius: "50%", background: theme === "dark" ? "#242424" : "#E8E8E8", color: "inherit", fontSize: 16, lineHeight: 1, transform: "rotate(14deg)", ...style }}
    >
      ⚰️
    </span>
  );
}

export default function EgeMathProfileBase({ task }) {
  const { t, theme } = useTheme();
  const { alert } = useAlert();
  const navigate = useNavigate();
  const forms = task.forms;
  const bank = useMemo(() => buildBank(task), [task]);
  const bankSearchIndex = useMemo(() => buildBankSearchIndex(bank, task.itemField), [bank, task.itemField]);
  const bankTypes = useMemo(() => buildBankTypes(bank), [bank]);
  const boardFormulaSections = useMemo(() => buildBoardFormulaSections(task.forms), [task.forms]);
  const boardFormulaSearchTerms = useMemo(() => buildBoardFormulaSearchTerms(task.forms), [task.forms]);
  const [tab, setTab] = useState("theory");
  const [item, setItem] = useState(null);
  const [copiedSourceId, setCopiedSourceId] = useState("");
  const [initialSelectionReady, setInitialSelectionReady] = useState(false);
  const [photo, setPhoto] = useState("");
  const [result, setResult] = useState(null);
  const [solved, setSolved] = useState(() => loadMathSolved(auth.currentUser?.uid, task.namespace));
  const [attempted, setAttempted] = useState({});
  const [error, setError] = useState("");
  const [checking, setChecking] = useState(false);
  const [boardCheckActive, setBoardCheckActive] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [variantQuery, setVariantQuery] = useState("");
  const [variantType, setVariantType] = useState([]);
  const [variantLimit, setVariantLimit] = useState(20);
  const [variantColumns, setVariantColumns] = useState(() => {
    const saved = Number(localStorage.getItem(VARIANT_COLUMNS_KEY));
    return [1, 2, 3].includes(saved) ? saved : 1;
  });
  const [maxVariantColumns, setMaxVariantColumns] = useState(1);
  const [typeFilterOpen, setTypeFilterOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [formulasOpen, setFormulasOpen] = useState(false);
  const [formulaQuery, setFormulaQuery] = useState("");
  const [quota, setQuota] = useState(() => aiRemainingToday());
  const [hasKey, setHasKey] = useState(() => Boolean(getApiKey().trim()));
  const [showYashchenkoPhotos, setShowYashchenkoPhotos] = useState(() => localStorage.getItem(YASHCHENKO_PHOTOS_KEY) !== "0");
  const [eagerness, setEagerness] = useState(() => {
    const v = Number(localStorage.getItem(EAGERNESS_KEY));
    return v === 0 || v === 1 || v === 2 ? v : 1;
  });
  const [inkIdx, setInkIdx] = useState(0);
  const [eraser, setEraser] = useState(false);
  const [handTool, setHandTool] = useState(false);
  const [gridOn, setGridOn] = useState(true);
  const [gridStyle, setGridStyle] = useState("lines");
  const [penThickness, setPenThickness] = useState(3);
  // Ластик независим от пера, но по умолчанию сохраняет прежнее соотношение 8:1.
  const [eraserThickness, setEraserThickness] = useState(3 * ERASER_RATIO);
  const [readPressure, setReadPressure] = useState(() => localStorage.getItem(PRESSURE_KEY) !== "0");
  const [penSmoothing, setPenSmoothing] = useState(() => {
    const raw = localStorage.getItem(SMOOTHING_KEY);
    const v = Number(raw);
    return raw !== null && Number.isFinite(v) && v >= 0 && v <= 100 ? v : 65;
  });
  const [thicknessOpen, setThicknessOpen] = useState(false);
  const [condVisible, setCondVisible] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [boardOpen, setBoardOpen] = useState(false);
  const [boardMounted, setBoardMounted] = useState(false);
  const [boardLoading, setBoardLoading] = useState(false);
  const [boardHasInk, setBoardHasInk] = useState(false);
  const [barSide, setBarSide] = useState(() => {
    const v = localStorage.getItem(BARSIDE_KEY);
    return BAR_SIDES.includes(v) ? v : "bottom";
  });
  const [barDrag, setBarDrag] = useState(null);

  const barRef = useRef(null);
  const variantsLayoutRef = useRef(null);
  const thicknessRef = useRef(null);
  const thicknessButtonRef = useRef(null);
  const barDragRef = useRef(null);
  const boardRef = useRef(null);
  const boardOverlayRef = useRef(null);
  const boardItemRef = useRef(null);
  const boardLoadTokenRef = useRef(0);
  const initialSelectionRef = useRef(true);
  const saveTimerRef = useRef(null);
  const boardDirtyRef = useRef(false);
  const lastReportRef = useRef(null);
  const photoInput = useRef(null);
  const abortRef = useRef(null);
  const checkingRef = useRef(false);

  useEffect(() => {
    if (!thicknessOpen) return undefined;
    const closeOutside = (e) => {
      if (thicknessRef.current?.contains(e.target) || thicknessButtonRef.current?.contains(e.target)) return;
      if (thicknessRef.current?.contains(document.activeElement)) document.activeElement.blur();
      setThicknessOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [thicknessOpen]);

  // Зеркала состояния для таймеров и колбэков, которые читают актуальное значение.
  const itemRef = useRef(item);
  const photoRef = useRef(photo);
  const eagernessRef = useRef(eagerness);
  const resultRef = useRef(result);
  const boardOpenRef = useRef(boardOpen);
  useEffect(() => {
    itemRef.current = item;
    photoRef.current = photo;
    eagernessRef.current = eagerness;
    resultRef.current = result;
    boardOpenRef.current = boardOpen;
  });

  // «Варианты» — внутренний экран: шапка приложения становится его заголовком и кнопкой назад.
  useEffect(() => {
    if (tab !== "variants") return undefined;
    setScreenTitle("Варианты");
    setScreenBack(() => {
      setTypeFilterOpen(false);
      setTab("train");
    });
    return () => {
      setScreenTitle(null);
      setScreenBack(null);
    };
  }, [tab]);

  useEffect(() => {
    if (tab !== "variants") return undefined;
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
  }, [tab]);

  useEffect(() => {
    localStorage.setItem(EAGERNESS_KEY, String(eagerness));
  }, [eagerness]);

  useEffect(() => {
    localStorage.setItem(YASHCHENKO_PHOTOS_KEY, showYashchenkoPhotos ? "1" : "0");
  }, [showYashchenkoPhotos]);

  useEffect(() => {
    localStorage.setItem(BARSIDE_KEY, barSide);
  }, [barSide]);

  useEffect(() => {
    localStorage.setItem(VARIANT_COLUMNS_KEY, String(variantColumns));
  }, [variantColumns]);

  useEffect(() => {
    localStorage.setItem(PRESSURE_KEY, readPressure ? "1" : "0");
  }, [readPressure]);

  useEffect(() => {
    localStorage.setItem(SMOOTHING_KEY, String(penSmoothing));
  }, [penSmoothing]);

  useEffect(() => {
    const userId = auth.currentUser?.uid;
    let active = true;
    const localSolved = loadMathSolved(userId, task.namespace);
    Promise.all([
      getMathSolvedCloud(task.namespace).catch(() => ({})),
      listMathBoardAttempts(userId, task.namespace).catch(() => ({})),
    ]).then(([cloudSolved, localAttempts]) => {
      if (!active) return;
      const merged = { ...localSolved, ...cloudSolved };
      const mergedAttempts = localAttempts;
      setSolved((current) => ({ ...current, ...merged }));
      setAttempted(mergedAttempts);
      Object.keys(cloudSolved).forEach((id) => saveMathSolved(userId, id, true, task.namespace));
      Object.keys(localSolved).forEach((id) => {
        if (!cloudSolved[id]) saveMathSolvedCloud(id, task.namespace).catch((e) => console.warn("[math-solved] cloud sync failed:", e?.message || e));
      });
      if (initialSelectionRef.current) setItem(chooseUnsolvedItem(bank, merged, mergedAttempts));
      setInitialSelectionReady(true);
    }).catch((e) => {
      console.warn("[math-progress] initial load failed:", e?.message || e);
      if (active) {
        if (initialSelectionRef.current) setItem(chooseUnsolvedItem(bank, localSolved));
        setInitialSelectionReady(true);
      }
    });
    return () => { active = false; };
  }, [bank, task.namespace]);

  useEffect(() => {
    const id = item?.id;
    if (!id) return undefined;
    let active = true;
    const boardId = boardIdFor(task.namespace, id);
    getMathBoard(auth.currentUser?.uid, boardId, task.legacyBoardFallback ? id : null).catch(() => []).then((localStrokes) => {
      if (!active || itemRef.current?.id !== id) return;
      const hasDraft = Boolean(localStrokes.length);
      setAttempted((prev) => {
        const next = { ...prev };
        if (hasDraft) next[id] = true;
        else delete next[id];
        return next;
      });
    });
    return () => { active = false; };
  }, [item?.id, task.legacyBoardFallback, task.namespace]);

  useEffect(() => {
    if (tab !== "variants") return undefined;
    let active = true;
    listMathBoardAttempts(auth.currentUser?.uid, task.namespace).catch(() => ({})).then((localAttempts) => {
      if (active) setAttempted(localAttempts);
    });
    return () => { active = false; };
  }, [tab, task.namespace]);

  useEffect(() => onApiKeyChange((k) => setHasKey(Boolean(String(k || "").trim()))), []);

  useEffect(() => {
    if (!boardOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [boardOpen]);

  useEffect(() => () => {
    abortRef.current?.abort();
  }, []);

  const cancelCheck = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (checkingRef.current) {
      checkingRef.current = false;
      setChecking(false);
    }
  }, []);

  // Сохраняем только ту доску, которая реально загружена для текущего задания.
  // Иначе очистка при переходе затрёт чужой черновик.
  const persistBoardNow = useCallback(() => {
    clearTimeout(saveTimerRef.current);
    const id = itemRef.current?.id;
    if (!id || !boardRef.current || boardItemRef.current !== id) return;
    const strokes = boardRef.current.getStrokes();
    boardDirtyRef.current = false;
    saveMathBoard(auth.currentUser?.uid, boardIdFor(task.namespace, id), strokes)
      .catch((e) => console.warn("[math-board] save failed:", e?.message || e));
  }, [task.namespace]);

  const schedulePersist = useCallback(() => {
    clearTimeout(saveTimerRef.current);
    if (getMathBoardAutosaveMode() !== "pause") return;
    saveTimerRef.current = setTimeout(() => {
      const id = itemRef.current?.id;
      if (!id || !boardRef.current || boardItemRef.current !== id) return;
      saveMathBoard(auth.currentUser?.uid, boardIdFor(task.namespace, id), boardRef.current.getStrokes())
        .catch((e) => console.warn("[math-board] save failed:", e?.message || e));
    }, 600);
  }, [task.namespace]);

  useEffect(() => {
    if (!boardOpen || getMathBoardAutosaveMode() !== "minute") return undefined;
    const timer = setInterval(() => {
      if (boardDirtyRef.current) persistBoardNow();
    }, 60_000);
    return () => clearInterval(timer);
  }, [boardOpen, persistBoardNow]);

  useEffect(() => {
    const flush = () => persistBoardNow();
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      persistBoardNow();
    };
  }, [persistBoardNow]);

  const runCheck = useCallback(async (manual, source) => {
    const current = itemRef.current;
    if (!current) return;
    if (checkingRef.current) {
      if (!manual) return;
      abortRef.current?.abort();
      abortRef.current = null;
    }

    const fromBoard = source === "board" || (!source && !photoRef.current);
    let image = "";
    if (fromBoard) {
      if (!boardRef.current || boardRef.current.isEmpty()) {
        if (manual) setError("Сначала напиши решение на доске.");
        return;
      }
      try {
        image = await scaledImageDataUrl(boardRef.current.snapshot(), 1000);
      } catch (e) {
        setError(e?.message || "Не удалось снять доску.");
        return;
      }
    } else {
      image = photoRef.current;
      if (!image) {
        if (manual) setError("Сфотографируй решение.");
        return;
      }
    }

    const ab = new AbortController();
    abortRef.current = ab;
    checkingRef.current = true;
    setChecking(true);
    setBoardCheckActive(fromBoard);
    setError("");
    setResult(null);
    try {
      const canonicalItem = { ...current, equation: current[task.itemField] };
      const res = await checkEquationSolution({
        item: canonicalItem,
        imageDataUrl: image,
        eagerness: eagernessRef.current,
        manual,
        signal: ab.signal,
      });
      if (ab.signal.aborted) return;
      const errors = (res.errors || []).map((e) => ({
        ...e,
        bbox: fromBoard ? boardRef.current?.mapSnapshotBox(e.bbox) || null : null,
      }));
      setResult({
        ...res,
        errors,
        source: fromBoard ? "board" : "photo",
        bbox: errors.find((e) => e.bbox)?.bbox || null,
      });
      lastReportRef.current = { item: canonicalItem, image, result: res };
      if (res.verdict === "correct") {
        setSolved(saveMathSolved(auth.currentUser?.uid, current.id, true, task.namespace));
        saveMathSolvedCloud(current.id, task.namespace).catch((e) => console.warn("[math-solved] cloud save failed:", e?.message || e));
      }
    } catch (e) {
      if (e?.name === "AbortError" || ab.signal.aborted) return;
      setError(e?.message || "Не удалось проверить решение.");
    } finally {
      if (abortRef.current === ab) {
        abortRef.current = null;
        checkingRef.current = false;
        setChecking(false);
        setBoardCheckActive(false);
        setQuota(aiRemainingToday());
      }
      if (fromBoard && getMathBoardAutosaveMode() === "after-check") persistBoardNow();
    }
  }, [persistBoardNow, task.itemField, task.namespace]);

  // «Это не ошибка» — это и закрытие, и репорт: сохраняем картинку и ответ модели для разбора.
  const dismissCheck = useCallback(() => {
    const last = lastReportRef.current;
    setResult(null);
    if (!last) return;
    saveMathCheckReport({ item: last.item, result: last.result, imageDataUrl: last.image })
      .catch((e) => console.warn("[math-check] report failed:", e?.message || e));
  }, []);

  const onPhoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setResult(null);
    try {
      setPhoto(await downscaleImageFile(file, 1600));
    } catch (err) {
      setError(err?.message || "Не удалось открыть фото.");
    }
  };

  const openBoard = async () => {
    const id = itemRef.current?.id;
    if (!id) return;
    const loadToken = ++boardLoadTokenRef.current;
    setBoardMounted(true);
    setBoardOpen(true);
    setBoardLoading(true);
    let strokes = [];
    try {
      const boardId = boardIdFor(task.namespace, id);
      strokes = await getMathBoard(auth.currentUser?.uid, boardId, task.legacyBoardFallback ? id : null);
    } catch (e) {
      console.warn("[math-board] local load failed:", e?.message || e);
    }
    if (boardLoadTokenRef.current !== loadToken || itemRef.current?.id !== id || !boardOpenRef.current) return;
    boardRef.current?.setStrokes(strokes);
    boardItemRef.current = id;
    setBoardLoading(false);
  };

  const closeBoard = () => {
    if (document.activeElement && boardRef.current && boardOverlayRef.current?.contains(document.activeElement)) {
      document.activeElement.blur();
    }
    persistBoardNow();
    boardLoadTokenRef.current += 1;
    setBoardOpen(false);
    setBoardLoading(false);
    setResult(null);
    setError("");
  };

  const clearBoard = () => {
    cancelCheck();
    boardRef.current?.clear();
    setBoardHasInk(false);
    setResult(null);
    setError("");
  };

  const onHistory = (h) => {
    setCanUndo(h.canUndo);
    setCanRedo(h.canRedo);
    setBoardHasInk(!h.empty);
    const activeId = itemRef.current?.id;
    if (activeId && boardItemRef.current === activeId) {
      setAttempted((prev) => {
        // Тот же объект, если статус не изменился: экран не перерисовывается на каждый штрих.
        if (Boolean(prev[activeId]) === !h.empty) return prev;
        const next = { ...prev };
        if (h.empty) delete next[activeId];
        else next[activeId] = true;
        return next;
      });
    }
    if (boardOpenRef.current && activeId && boardItemRef.current === activeId) {
      boardDirtyRef.current = true;
      schedulePersist();
    }
  };

  const handleStrokeEnd = () => {
    setBoardHasInk(true);
  };

  const switchItem = useCallback((next) => {
    if (!next) return;
    initialSelectionRef.current = false;
    boardLoadTokenRef.current += 1;
    setBoardLoading(false);
    persistBoardNow();
    cancelCheck();
    setPhoto("");
    setResult(null);
    setError("");
    setShowSolution(false);
    setBoardHasInk(false);
    setItem(next);
    boardItemRef.current = null;
    boardRef.current?.clear();
    boardRef.current?.resetZoom();
  }, [cancelCheck, persistBoardNow]);

    const nextItem = useCallback(() => switchItem(chooseUnsolvedItem(bank, solved, attempted, itemRef.current?.id)), [bank, switchItem, solved, attempted]);

  const pickVariant = useCallback((variant) => {
    switchItem(variant);
    setTab("train");
  }, [switchItem]);

  const startBarDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const rect = barRef.current.getBoundingClientRect();
    const pos = { x: rect.left, y: rect.top };
    barDragRef.current = { id: e.pointerId, dx: e.clientX - rect.left, dy: e.clientY - rect.top, w: rect.width, h: rect.height };
    setBarDrag(pos);
    barRef.current.setPointerCapture(e.pointerId);
  };

  const moveBarDrag = (e) => {
    const d = barDragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const pos = {
      x: Math.max(4 - d.w, Math.min(window.innerWidth - 48, e.clientX - d.dx)),
      y: Math.max(4 - d.h, Math.min(window.innerHeight - 48, e.clientY - d.dy)),
    };
    setBarDrag(pos);
  };

  const endBarDrag = (e) => {
    const d = barDragRef.current;
    if (!d || d.id !== e.pointerId) return;
    barDragRef.current = null;
    try { barRef.current.releasePointerCapture(e.pointerId); } catch { /* ignore */ }
    // Сторона — по тому, к какому краю отпустили палец, а не по центру панели.
    const dist = { top: e.clientY, bottom: window.innerHeight - e.clientY, left: e.clientX, right: window.innerWidth - e.clientX };
    setBarSide(BAR_SIDES.reduce((best, s) => (dist[s] < dist[best] ? s : best), BAR_SIDES[0]));
    setBarDrag(null);
  };

  const linkBtn = {
    border: "none",
    background: "none",
    color: t.sub,
    fontFamily: "inherit",
    fontSize: 12,
    cursor: "pointer",
    padding: 0,
  };

  const toolBtn = {
    width: 36,
    height: 36,
    padding: 0,
    borderRadius: 999,
    border: "none",
    background: "none",
    color: t.text,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    flexShrink: 0,
  };
  const inks = theme === "dark" ? INKS_DARK : INKS_LIGHT;
  const ink = (inks[inkIdx] || inks[0]).c;
  const paper = t.bg;
  // Баблы появляются только там, где ошибку реально видно — на доске с подсветкой.
  const boardErrors = boardOpen && result?.source === "board" && result?.verdict === "critical"
    ? (result.errors || [])
        .filter((e) => e.bbox && (e.hint || e.step))
        .map((e) => {
          const mood = e.severity === "high" ? "insane" : e.severity === "low" ? "angry" : "mad";
          return {
            ...e.bbox,
            severity: e.severity,
            comment: e.hint || e.step,
            explain: e.explain || "",
            face: `/images/yashchenko/yashchenko_${mood}.webp`,
          };
        })
    : [];
  const boardBubble = boardErrors.length > 0;
  const showResultPanel = Boolean(result) && !boardBubble;
  const gridColor = theme === "dark" ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.07)";
  const vertical = barSide === "left" || barSide === "right";
  const toolGroupStyle = {
    display: "flex",
    alignItems: "center",
    flexDirection: vertical ? "column" : "row",
    flexWrap: "nowrap",
    gap: 2,
    flexShrink: 0,
  };
  const solvedCount = bank.filter((x) => solved[x.id]).length;
  const typeChip = { padding: "2px 8px", borderRadius: 999, background: t.raised, color: t.sub, fontSize: 11, fontWeight: 600 };
  const attemptColor = theme === "dark" ? "#ffd166" : "#8a5700";
  const attemptTint = theme === "dark" ? "rgba(255, 190, 40, 0.12)" : "rgba(255, 190, 40, 0.16)";
  const variantTypes = bankTypes;
  const shownVariantColumns = Math.min(variantColumns, maxVariantColumns);
  const query = variantQuery.trim().toLowerCase();
  const visibleVariants = bankSearchIndex.filter(({ variant, text, fuzzyText }) => {
    if (variantType.length && !variantType.includes(variant.type)) return false;
    if (!query) return true;
    // Fast path for normal substring searches; retain fuzzy matching for typos.
    return text.includes(query) || fuzzyScore(fuzzyText, query) >= 0;
  }).map(({ variant }) => variant);
  const formulaSearch = formulaQuery.trim().toLocaleLowerCase("ru");
  const formulaTokens = formulaSearch.split(/\s+/).filter(Boolean);
  const matchesFormulaSearch = (searchable) => {
    const text = searchable.toLocaleLowerCase("ru");
    return formulaTokens.every((token) => text.includes(token)) || fuzzyScore(text, formulaSearch) >= 0;
  };
  const filteredFormulaSections = boardFormulaSections.map((section) => {
    const sectionText = `${section.title} ${section.title === "Таблица значений" ? "синус косинус тангенс tg значения" : ""}`.toLocaleLowerCase("ru");
    const sectionMatches = formulaTokens.length > 0 && formulaTokens.every((token) => sectionText.includes(token));
    const formulas = section.formulas.map((formula, index) => ({
      equation: formula,
      name: section.formulaNames?.[index] || "Формула",
    })).filter(({ equation, name }) => {
      if (!formulaTokens.length || sectionMatches) return true;
      const aliases = boardFormulaSearchTerms
        .filter(([needle]) => equation.includes(needle))
        .map(([, terms]) => terms)
        .join(" ");
      const searchable = `${section.title} ${name} ${equation} ${aliases}`;
      return matchesFormulaSearch(searchable);
    });
    const tableRows = (section.table?.rows || []).map((row, index) => ({
      row,
      name: section.table?.rowNames?.[index] || "",
    })).filter(({ row, name }) => {
      if (!formulaTokens.length || sectionMatches) return true;
      const rowName = section.title === "Таблица значений"
        ? row[0] === "\\sin x" ? "синус" : row[0] === "\\cos x" ? "косинус" : "тангенс tg"
        : section.title === "Формулы приведения" ? "синус косинус тангенс котангенс sin cos tg ctg приведение"
          : section.title === "Частные случаи (тригонометрия)" ? "частные случаи синус косинус тангенс котангенс нули"
          : "";
      const searchable = `${section.title} ${name} ${row.join(" ")} ${rowName}`;
      return matchesFormulaSearch(searchable);
    });
    const tableMarkdown = section.table
      ? [
          `| ${section.table.headers.map((cell) => `$${cell}$`).join(" | ")} |`,
          `| ${section.table.headers.map(() => "---").join(" | ")} |`,
          ...tableRows.map(({ row }) => `| ${row.map((cell) => `$${cell}$`).join(" | ")} |`),
        ].join("\n")
      : "";
    return { ...section, formulas, tableRows, tableMarkdown };
  }).filter((section) => section.formulas.length || section.tableRows.length);

  const conditionRows = (size, showInProgress = false) => item && (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ color: t.sub, fontSize: 11, fontWeight: 700, letterSpacing: "0.06em" }}>{forms.one.toUpperCase()} №{item.id}</div>
        {item.is_brutal && <BrutalMarker theme={theme} style={{ width: 26, height: 26, fontSize: 16 }} />}
        {item.type ? <span style={typeChip}>{item.type}</span> : null}
        {solved[item.id] ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 999, background: t.successTint, color: t.success, fontSize: 11, fontWeight: 800 }}>
            <CheckCircle2 size={14} /> Решено
          </span>
        ) : showInProgress && (attempted[item.id] || boardHasInk) ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 999, background: attemptTint, color: attemptColor, fontSize: 11, fontWeight: 800 }}>
            <AlertTriangle size={12} /> Не завершено
          </span>
        ) : null}
      </div>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 8 }}>
        {task.showInterval && <span style={{ color: t.sub, fontSize: size - 3, lineHeight: 1.6, flexShrink: 0 }}>а)</span>}
        <MathText as="div" text={`$${item[task.itemField]}$`} style={{ flex: 1, minWidth: 0, fontSize: size, overflowX: "auto", overflowY: "hidden" }} />
      </div>
      {task.showInterval && item.interval ? (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 8, marginTop: 8 }}>
          <span style={{ color: t.sub, fontSize: size - 3, lineHeight: 1.6, flexShrink: 0 }}>б)</span>
          <MathText as="div" text={`$${item.interval}$`} style={{ flex: 1, minWidth: 0, fontSize: size, fontWeight: 600, overflowX: "auto", overflowY: "hidden" }} />
        </div>
      ) : null}
            {typeof item.source === "string" ? (
        <div style={{ marginTop: 10, color: t.sub, fontSize: 11, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 5 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 7px", borderRadius: 999, border: `1px solid ${t.border}`, color: t.text, fontWeight: 600 }}>
            {item.source === "Claude" ? <img src="/images/ai_models/claude.webp" alt="" style={{ width: 14, height: 14, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} /> : null}
            {item.source}
          </span>
        </div>
      ) : item.source?.provider === "ФИПИ" ? (
        <div style={{ marginTop: 10, color: t.sub, fontSize: 11, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 5 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 7px", borderRadius: 999, border: `1px solid ${t.border}`, color: t.text, fontWeight: 600 }}>
            <img src="/images/fipi-logo.svg" alt="" style={{ width: 14, height: 14, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
            ФИПИ
          </span>
          {item.source.id ? (
            <button type="button" className="source-id-chip press" title={copiedSourceId === item.source.id ? "Скопировано" : "Скопировать ID"} aria-label={copiedSourceId === item.source.id ? "ID скопирован" : "Скопировать ID задания"} onClick={(event) => { event.stopPropagation(); const id = item.source.id; navigator.clipboard?.writeText(id).then(() => { setCopiedSourceId(id); window.setTimeout(() => setCopiedSourceId(""), 1400); }).catch(() => {}); }} style={{ appearance: "none", WebkitAppearance: "none", display: "inline-flex", alignItems: "center", gap: 4, padding: "2px 7px", borderRadius: 999, border: `1px solid ${t.border}`, background: "transparent", color: t.text, font: "inherit", fontWeight: 600, lineHeight: "normal", cursor: "pointer" }}>
              {copiedSourceId === item.source.id ? <Check size={12} /> : <Copy size={12} />}{item.source.id}{copiedSourceId === item.source.id ? " · Скопировано" : ""}
            </button>
          ) : null}
        </div>
      ) : item.source?.provider ? (
        <div style={{ marginTop: 6, color: t.sub, fontSize: 11 }}>{item.source.provider}</div>
      ) : null}
    </>
  );

  const renderResult = () => {
    if (checking || !result) return null;
    if (result.verdict === "critical" && !boardBubble) {
      const errors = result.errors?.length ? result.errors : [result];
      return (
        <div style={{ padding: "14px 16px", borderRadius: 16, border: `1px solid ${t.danger}`, background: t.dangerTint }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: t.danger, fontSize: 13, fontWeight: 700 }}>
            <AlertTriangle size={15} /> Возможные ошибки
          </div>
          {errors.map((e, i) => (
            <div key={i} style={{ marginTop: i ? 10 : 8 }}>
              {e.step ? <MathText text={`«${e.step}»`} style={{ color: t.text, fontSize: 16, fontStyle: "italic" }} /> : null}
              {e.hint ? <MathText text={e.hint} style={{ marginTop: 4, color: t.text, fontSize: 14, lineHeight: 1.5 }} /> : null}
              {e.explain ? (
                <details style={{ marginTop: 6, color: t.sub, fontSize: 13 }}>
                  <summary style={{ cursor: "pointer", width: "fit-content" }}>Объяснить</summary>
                  <MathText text={e.explain} style={{ marginTop: 4, lineHeight: 1.5 }} />
                </details>
              ) : null}
            </div>
          ))}
          <button type="button" onClick={dismissCheck} style={{ ...linkBtn, marginTop: 8, textDecoration: "underline" }}>Это не ошибка</button>
        </div>
      );
    }
    if (result.verdict === "correct") {
      return (
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "12px 16px", borderRadius: 14, background: t.successTint, color: t.success, fontSize: 15, fontWeight: 700 }}>
          <CheckCircle2 size={17} /> Верно.
        </div>
      );
    }
    if (result.verdict === "incomplete") {
      return <div style={{ padding: "12px 16px", borderRadius: 14, background: t.surface, color: t.sub, fontSize: 13 }}>Пока без критических ошибок — продолжай.</div>;
    }
    if (result.verdict === "unclear") {
      return <div style={{ padding: "12px 16px", borderRadius: 14, background: t.surface, color: t.sub, fontSize: 13 }}>Не разобрал запись. Сфотографируй чётче или пиши крупнее.</div>;
    }
    return null;
  };

  const renderTop = () => (
    <Segmented
      value={tab}
      onChange={setTab}
      options={[
        { v: "theory", label: "Теория" },
        { v: "train", label: "Тренажёр" },
      ]}
    />
  );

  const divider = (key) => (
    <span key={key} style={{ width: vertical ? 22 : 1, height: vertical ? 1 : 22, background: t.border, margin: vertical ? "2px 0" : "0 2px", flexShrink: 0 }} />
  );

  const barStyle = barDrag
    ? { left: barDrag.x, top: barDrag.y }
    : {
      top: { top: "calc(10px + env(safe-area-inset-top))", left: "50%", transform: "translateX(-50%)" },
      bottom: { bottom: "calc(10px + env(safe-area-inset-bottom))", left: "50%", transform: "translateX(-50%)" },
      left: { left: "calc(10px + env(safe-area-inset-left))", top: "50%", transform: "translateY(-50%)" },
      right: { right: "calc(10px + env(safe-area-inset-right))", top: "50%", transform: "translateY(-50%)" },
    }[barSide];

  const toolbar = (
    <div
      ref={barRef}
      className="math-board-toolbar"
      onPointerMove={moveBarDrag}
      onPointerUp={endBarDrag}
      onPointerCancel={endBarDrag}
      style={{
        position: "fixed",
        ...barStyle,
        zIndex: 401,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: vertical ? "column" : "row",
        flexWrap: "nowrap",
        width: vertical ? undefined : "max-content",
        maxWidth: vertical ? 64 : "min(1500px, calc(100vw - 96px))",
        maxHeight: vertical ? "min(900px, calc(100vh - 96px))" : undefined,
        overflow: "hidden",
        boxSizing: "border-box",
        padding: 6,
        rowGap: 0,
        borderRadius: vertical ? 26 : 22,
        background: t.surface,
        border: `1px solid ${t.border}`,
        boxShadow: "0 8px 24px rgba(0,0,0,0.18)",
        opacity: barDrag ? 0.62 : 1,
        outline: barDrag ? `2px dashed ${t.accent || "#3B82F6"}` : "none",
        transition: barDrag ? "none" : "opacity 120ms ease",
      }}
    >
      <div style={{ position: vertical ? "relative" : undefined, zIndex: vertical ? 2 : undefined, flexShrink: 0, width: vertical ? undefined : 28, marginRight: vertical ? 0 : 6, height: vertical ? 44 : undefined, minHeight: vertical ? 44 : undefined, boxSizing: "border-box", display: "grid", placeItems: "center", background: vertical ? t.surface : "none" }}>
        <button
          type="button"
          onPointerDown={startBarDrag}
          aria-label="Переместить панель"
          style={{ ...toolBtn, width: 28, height: 28, cursor: "grab", color: t.sub, touchAction: "none" }}
        >
          {vertical ? <GripHorizontal size={15} /> : <GripVertical size={15} />}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-start", flexDirection: vertical ? "column" : "row", flexWrap: "nowrap", flex: "1 1 auto", minWidth: 0, minHeight: 0, maxHeight: vertical ? "calc(min(900px, calc(100vh - 96px)) - 44px)" : undefined, overflowY: vertical ? "auto" : "hidden", overflowX: vertical ? "hidden" : "auto", gap: 2, overscrollBehaviorX: "contain", WebkitOverflowScrolling: "touch", scrollbarWidth: vertical ? "none" : "thin", touchAction: vertical ? undefined : "pan-x" }}>
      <div style={toolGroupStyle}>
      <button type="button" onClick={() => boardRef.current?.undo()} disabled={!canUndo} aria-label="Отменить" style={{ ...toolBtn, opacity: canUndo ? 1 : 0.35 }}>
        <Undo2 size={17} />
      </button>
      <button type="button" onClick={() => boardRef.current?.redo()} disabled={!canRedo} aria-label="Повторить" style={{ ...toolBtn, opacity: canRedo ? 1 : 0.35 }}>
        <Redo2 size={17} />
      </button>
      </div>

      {divider("d1")}

      <div style={toolGroupStyle}>
      {inks.map(({ c, label }, i) => {
        const active = !eraser && !handTool && inkIdx === i;
        return (
          <button
            key={label}
            type="button"
            onClick={() => { setInkIdx(i); setEraser(false); setHandTool(false); }}
            aria-label={`Цвет: ${label}`}
            aria-pressed={active}
            style={{ ...toolBtn, background: active ? t.raised : "none" }}
          >
            <span style={{ width: 17, height: 17, borderRadius: 999, background: c, boxShadow: active ? `0 0 0 2px ${t.surface}, 0 0 0 4px ${c}` : "none" }} />
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => { setEraser((v) => !v); setHandTool(false); }}
        aria-label="Ластик"
        aria-pressed={!handTool && eraser}
        style={{ ...toolBtn, background: !handTool && eraser ? t.raised : "none" }}
      >
        <Eraser size={17} />
      </button>
      <button ref={thicknessButtonRef} type="button" onClick={() => setThicknessOpen((v) => !v)} aria-label="Толщина пера и ластика" aria-pressed={thicknessOpen} style={{ ...toolBtn, background: thicknessOpen ? t.raised : "none" }}>
        <Circle size={Math.max(8, Math.min(20, penThickness * 2))} strokeWidth={2.5} />
      </button>
      <button
        type="button"
        onClick={() => { setHandTool((v) => !v); setEraser(false); }}
        aria-label="Рука (панорама)"
        aria-pressed={handTool}
        style={{ ...toolBtn, background: handTool ? t.raised : "none" }}
      >
        <Hand size={17} />
      </button>
      </div>

      {divider("d2")}

      <div style={toolGroupStyle}>
      <button
        type="button"
        onClick={() => setGridOn((v) => !v)}
        aria-label="Сетка"
        aria-pressed={gridOn}
        style={{ ...toolBtn, background: gridOn ? t.raised : "none" }}
      >
        <Grid3x3 size={17} />
      </button>
      <button
        type="button"
        onClick={() => setCondVisible((v) => !v)}
        aria-label="Условие"
        aria-pressed={condVisible}
        style={{ ...toolBtn, background: condVisible ? t.raised : "none" }}
      >
        {condVisible ? <Eye size={17} /> : <EyeOff size={17} />}
      </button>
      </div>

      {divider("d3")}

      <div style={toolGroupStyle}>
      <button type="button" onClick={() => boardRef.current?.zoomOut()} aria-label="Уменьшить" style={toolBtn}>
        <ZoomOut size={17} />
      </button>
      <button type="button" onClick={() => boardRef.current?.resetZoom()} aria-label="Сбросить масштаб" style={{ ...toolBtn, width: vertical ? 36 : 44, fontSize: 11, fontWeight: 700, color: t.sub }}>
        {zoom}%
      </button>
      <button type="button" onClick={() => boardRef.current?.zoomIn()} aria-label="Увеличить" style={toolBtn}>
        <ZoomIn size={17} />
      </button>
      </div>

      {divider("d4")}

      <div style={{ ...toolGroupStyle, flex: vertical ? "0 0 auto" : undefined }}>
      <button type="button" onClick={() => alert("Весь рисунок будет удалён.", { title: "Очистить доску?", danger: true, confirmLabel: "Очистить", onConfirm: clearBoard })} aria-label="Очистить доску" style={toolBtn}>
        <Trash2 size={17} />
      </button>
      <button type="button" onClick={() => setSettingsOpen(true)} aria-label="Настройки проверки" style={toolBtn}>
        <SlidersHorizontal size={17} />
      </button>
      <button type="button" onClick={() => setFormulasOpen(true)} aria-label="Формулы" title="Формулы" style={{ ...toolBtn, fontSize: 17, fontWeight: 800 }}>
        <CircleHelp size={17} />
      </button>
      </div>

      {divider("d5")}

      {vertical ? (
        <button
          type="button"
          className="press"
          onClick={() => runCheck(true, "board")}
          disabled={checking}
          aria-label="Проверить"
          style={{ ...toolBtn, width: 36, height: 36, background: t.invBg, color: t.inv, opacity: checking ? 0.6 : 1 }}
        >
          <Check size={18} />
        </button>
      ) : (
        <button
          type="button"
          className="press"
          onClick={() => runCheck(true, "board")}
          disabled={checking}
          style={{
            border: "none",
            borderRadius: 999,
            background: t.invBg,
            color: t.inv,
            fontFamily: "inherit",
            fontSize: 13,
            fontWeight: 700,
            padding: "9px 14px",
            cursor: checking ? "default" : "pointer",
            opacity: checking ? 0.6 : 1,
            flexShrink: 0,
          }}
        >
          {checking ? "Проверяю…" : "Проверить"}
        </button>
      )}
      </div>
    </div>
  );

  const boardOverlay = boardMounted && createPortal(
    <div
      ref={boardOverlayRef}
      aria-hidden={!boardOpen}
      inert={boardOpen ? undefined : true}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 400,
        background: paper,
        opacity: boardOpen ? 1 : 0,
        transform: boardOpen ? "scale(1)" : "scale(1.012)",
        transformOrigin: "50% 40%",
        transition: "opacity 220ms ease, transform 220ms ease",
        pointerEvents: boardOpen ? "auto" : "none",
      }}
    >
      <Whiteboard
        ref={boardRef}
        active={boardOpen}
        loading={boardLoading}
        tool={handTool ? "hand" : "pen"}
        color={ink}
        theme={theme}
        paper={paper}
        grid={gridOn}
        gridStyle={gridStyle}
        gridColor={gridColor}
        eraser={eraser}
        strokeThickness={penThickness}
        eraserThickness={eraserThickness}
        readPressure={readPressure}
        penSmoothing={penSmoothing}
        errorBoxes={boardErrors}
        showYashchenkoPhotos={showYashchenkoPhotos}
        onErrorDismiss={dismissCheck}
        lockSnapshot={boardCheckActive}
        onInk={() => {
          if (checkingRef.current) return;
          cancelCheck();
          setResult(null);
          setError("");
        }}
        onStrokeEnd={handleStrokeEnd}
        onHistory={onHistory}
        onView={({ scale }) => setZoom(Math.round(scale * 100))}
      />

      <button
        type="button"
        onClick={closeBoard}
        aria-label="Закрыть доску"
        style={{
          position: "absolute",
          top: "calc(10px + env(safe-area-inset-top))",
          right: 12,
          width: 42,
          height: 42,
          borderRadius: 999,
          border: `1px solid ${t.border}`,
          background: t.surface,
          color: t.text,
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          zIndex: 501,
          boxShadow: "0 4px 14px rgba(0,0,0,0.14)",
        }}
      >
        <X size={20} />
      </button>

      <FloatingCard t={t} initial={{ x: 12, y: barSide === "top" || window.innerWidth < 420 ? 64 : 12, w: 340 }} visible={condVisible} onClose={() => setCondVisible(false)}>
        {conditionRows(17)}
      </FloatingCard>

      {boardLoading && (
        <div
          role="status"
          aria-live="polite"
          style={{ position: "absolute", inset: 0, zIndex: 500, display: "grid", placeItems: "center", background: "rgba(0,0,0,0.16)", color: t.text }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 18px", borderRadius: 16, background: t.surface, boxShadow: "0 6px 24px rgba(0,0,0,0.2)", fontSize: 14, fontWeight: 600 }}>
            <LoaderCircle size={18} style={{ animation: "spin 1s linear infinite" }} />
            Загружаем доску…
          </div>
        </div>
      )}

      {(error || checking || showResultPanel) && (
        <div
          style={{
            position: "fixed",
            left: "50%",
            bottom: barSide === "bottom" ? "calc(78px + env(safe-area-inset-bottom))" : "calc(12px + env(safe-area-inset-bottom))",
            transform: "translateX(-50%)",
            width: "calc(100% - 24px)",
            maxWidth: 460,
            maxHeight: "34vh",
            overflowY: "auto",
            zIndex: 401,
            pointerEvents: "auto",
          }}
        >
          {!checking && (error || result) && (
            <button type="button" onClick={() => { setError(""); setResult(null); }} aria-label="Закрыть результат проверки" style={{ position: "absolute", right: 8, top: 8, zIndex: 1, width: 30, height: 30, display: "grid", placeItems: "center", padding: 0, border: `1px solid ${t.border}`, borderRadius: 999, background: t.surface, color: t.sub, cursor: "pointer" }}>
              <X size={16} />
            </button>
          )}
          {error && <div style={{ padding: "12px 14px", borderRadius: 14, border: `1px solid ${t.danger}`, background: t.dangerTint, color: t.text, fontSize: 13, lineHeight: 1.5 }}>{error}</div>}
          {checking && <MathCheckingStatus taskNumber={item?.id} style={{ padding: "10px 14px", borderRadius: 14, background: t.surface, color: t.sub, fontSize: 13 }} />}
          {renderResult()}
        </div>
      )}

      {toolbar}
      <div ref={thicknessRef} aria-hidden={!thicknessOpen} style={{ position: "fixed", zIndex: 403, ...(barSide === "bottom" ? { left: "50%", bottom: 76, transform: `translateX(-50%) scale(${thicknessOpen ? 1 : 0.96})` } : barSide === "top" ? { left: "50%", top: 76, transform: `translateX(-50%) scale(${thicknessOpen ? 1 : 0.96})` } : barSide === "left" ? { left: 72, top: "50%", transform: `translateY(-50%) scale(${thicknessOpen ? 1 : 0.96})` } : { right: 72, top: "50%", transform: `translateY(-50%) scale(${thicknessOpen ? 1 : 0.96})` }), width: 270, padding: "12px 14px", borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, boxShadow: "0 8px 24px rgba(0,0,0,0.22)", opacity: thicknessOpen ? 1 : 0, pointerEvents: thicknessOpen ? "auto" : "none", transition: "opacity 170ms ease, transform 170ms ease" }}>
          <div style={{ color: t.text, fontSize: 13, fontWeight: 700 }}>Толщина пера и ластика</div>
          <SettingRange label="Перо" value={penThickness} min={1} max={12} step={0.5} onChange={setPenThickness} t={t} />
          <SettingRange label="Ластик" value={eraserThickness} min={8} max={96} step={4} onChange={setEraserThickness} t={t} />
      </div>
      {barDrag && BAR_SIDES.map((side) => (
        <div key={side} aria-hidden="true" style={{ position: "fixed", zIndex: 402, width: side === "left" || side === "right" ? 54 : 86, height: side === "left" || side === "right" ? 86 : 54, [side]: 10, [side === "left" || side === "right" ? "top" : "left"]: "50%", transform: side === "left" || side === "right" ? "translateY(-50%)" : "translateX(-50%)", border: `2px dashed ${t.sub}`, borderRadius: 16, background: "rgba(128,128,128,0.12)", pointerEvents: "none" }} />
      ))}
    </div>,
    document.body
  );

  if (tab === "variants") {
    return (
      <div ref={variantsLayoutRef} key="variants" style={{ paddingTop: 4, animation: `screenInRight ${DURATION}ms ${EASE} both` }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10 }}>
          <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.4 }}>
            Черновики доски сохраняются только на этом устройстве. Отметки «Решено» синхронизируются с аккаунтом.
          </div>
          <div style={{ color: t.sub, fontSize: 12, flexShrink: 0 }}>Решено {solvedCount} из {bank.length}</div>
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <input
            value={variantQuery}
            onChange={(e) => { setVariantQuery(e.target.value); setVariantLimit(20); }}
            placeholder="Поиск по номеру или типу"
            style={{ flex: 1, minWidth: 0, boxSizing: "border-box", padding: "14px 16px", borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontSize: 15, fontFamily: "inherit", outline: "none" }}
          />
          <button
            type="button"
            className="press"
            onClick={() => setTypeFilterOpen(true)}
            aria-label={`Фильтр по типу ${forms.oneGen}`}
            style={{ flexShrink: 0, width: 50, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 16, border: `1px solid ${variantType.length ? t.invBg : t.border}`, background: variantType.length ? t.invBg : t.surface, color: variantType.length ? t.inv : t.sub, cursor: "pointer" }}
          >
            <SlidersHorizontal size={19} />
          </button>
          {maxVariantColumns >= 2 && (
            <button
              type="button"
              className="press"
              onClick={() => setVariantColumns((current) => {
                const shown = Math.min(current, maxVariantColumns);
                return shown >= maxVariantColumns ? 1 : shown + 1;
              })}
              aria-label={`Колонки: ${shownVariantColumns}. Переключить раскладку`}
              title={`${shownVariantColumns} ${shownVariantColumns === 1 ? "колонка" : "колонки"}`}
              style={{ flexShrink: 0, width: 50, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 16, border: `1px solid ${t.border}`, background: t.surface, color: t.sub, cursor: "pointer" }}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8">
                {Array.from({ length: shownVariantColumns }, (_, index) => {
                  const gap = 2;
                  const width = (20 - gap * (shownVariantColumns - 1)) / shownVariantColumns;
                  const x = 2 + index * (width + gap);
                  return <rect key={index} x={x} y="4" width={width} height="16" rx="2" />;
                })}
              </svg>
            </button>
          )}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${shownVariantColumns}, minmax(0, 1fr))`, gap: VARIANT_GRID_GAP, marginTop: 12 }}>
          {visibleVariants.slice(0, variantLimit).map((variant) => {
            const done = Boolean(solved[variant.id]);
            const current = variant.id === item?.id;
            const inProgress = !done && (Boolean(attempted[variant.id]) || (current && boardHasInk));
            return (
              <button
                key={variant.id}
                type="button"
                className="press"
                onClick={() => pickVariant(variant)}
                style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minWidth: 0, boxSizing: "border-box", padding: "12px 14px", borderRadius: 16, border: `1px solid ${done ? t.success : inProgress ? attemptColor : current ? t.text : t.border}`, background: current ? t.raised : t.surface, color: t.text, fontFamily: "inherit", textAlign: "left", cursor: "pointer" }}
              >
                <span aria-hidden="true" style={{ position: "relative", width: 40, height: 40, flexShrink: 0, borderRadius: 12, display: "grid", placeItems: "center", background: done ? t.successTint : t.raised, color: done ? t.success : t.text, fontSize: 14, fontWeight: 700 }}>
                  {done ? <Check size={17} strokeWidth={3} /> : variant.id}
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: "inline-block", ...typeChip }}>{variant.type || capitalize(forms.one)}</span>
                  <MathText text={`$${variant[task.itemField]}$`} style={{ marginTop: 4, fontSize: 13, lineHeight: 1.4, maxHeight: 38, overflow: "hidden" }} />
                </div>
                {inProgress && <span style={{ flexShrink: 0, display: "inline-flex", alignItems: "center", gap: 4, padding: "5px 9px", borderRadius: 999, background: attemptTint, color: attemptColor, fontSize: 11, fontWeight: 800, whiteSpace: "nowrap" }}><AlertTriangle size={12} />Не завершено</span>}
                {variant.is_brutal && <BrutalMarker theme={theme} style={{ flexShrink: 0, width: 48, height: 48, fontSize: 30 }} />}
              </button>
            );
          })}
          {visibleVariants.length === 0 ? (
            <div style={{ color: t.sub, fontSize: 13, padding: "16px 4px", textAlign: "center" }}>Ничего не нашлось.</div>
          ) : null}
        </div>
        {visibleVariants.length > variantLimit ? (
          <Button
            onClick={() => setVariantLimit((limit) => limit + 20)}
            style={{ marginTop: 10, padding: "12px 14px" }}
          >
            Показать ещё {Math.min(20, visibleVariants.length - variantLimit)}
          </Button>
        ) : null}

        <Modal open={typeFilterOpen} onClose={() => setTypeFilterOpen(false)} title={`Типы ${forms.manyGen}`} maxWidth={340} maxHeight="70dvh" pad="20px 18px 16px" zIndex={600}>
          {["", ...variantTypes].map((type) => {
            const active = type ? variantType.includes(type) : variantType.length === 0;
            return (
              <button
                key={type || "all"}
                type="button"
                className="rowpress"
                role="checkbox"
                aria-checked={active}
                onClick={() => {
                  setVariantLimit(20);
                  if (!type) setVariantType([]);
                  else setVariantType((prev) => (prev.includes(type) ? prev.filter((x) => x !== type) : [...prev, type]));
                }}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, textAlign: "left", padding: "12px 14px", marginBottom: 8, borderRadius: 14, border: `1px solid ${t.border}`, background: t.raised, color: t.text, fontSize: 15, fontWeight: 600, fontFamily: "inherit", cursor: "pointer" }}
              >
                <span
                  aria-hidden="true"
                  style={{ width: 22, height: 22, flexShrink: 0, borderRadius: 6, boxSizing: "border-box", border: `2px solid ${active ? t.invBg : t.sub}`, background: active ? t.invBg : "transparent", display: "grid", placeItems: "center" }}
                >
                  {active ? <Check size={14} color={t.inv} strokeWidth={3} /> : null}
                </span>
                <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {type || "Все типы"}
                </span>
              </button>
            );
          })}
        </Modal>
      </div>
    );
  }

  if (tab === "theory") {
    return (
      <div style={{ paddingTop: 4 }}>
        {renderTop()}
        <TabFade key="theory">
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 16 }}>
          {task.theory.map((group) => (
            <TheoryCard key={group.title} group={group} />
          ))}
        </div>
        </TabFade>
      </div>
    );
  }

  if (!initialSelectionReady) {
    return (
      <div style={{ paddingTop: 4 }}>
        {renderTop()}
        <div role="status" aria-live="polite" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 9, padding: "28px 12px", color: t.sub, fontSize: 14 }}>
          <LoaderCircle size={17} style={{ animation: "spin 1s linear infinite" }} />
          Подбираем нерешённое {forms.one}…
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 4 }}>
      {renderTop()}
      <TabFade key="train">

      {item ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, width: "100%", marginTop: 12, color: t.text }}>
          <div style={{ flex: 1, minWidth: 0, padding: "16px", borderRadius: 20, border: `1px solid ${t.border}`, background: t.surface, textAlign: "left" }}>
            {conditionRows(21, true)}
          </div>
          <button type="button" className="press" onClick={() => { setVariantQuery(""); setVariantType([]); setVariantLimit(20); setTab("variants"); }} style={{ width: "100%", minHeight: 46, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "10px 14px", border: `1px solid ${t.border}`, borderRadius: 16, background: t.surface, color: t.text, font: "inherit", fontWeight: 600, cursor: "pointer" }}>
            Открыть банк вариантов
            <ChevronRight size={18} />
          </button>
        </div>
      ) : (
        <div style={{ color: t.sub, fontSize: 14, padding: "16px 0" }}>
          {bank.length && solvedCount === bank.length
            ? `Все ${forms.many} решены. Выбери вариант из списка, чтобы повторить.`
            : `Банк ${forms.manyGen} пуст — заполни ${task.bankFile}.`}
        </div>
      )}

      <input ref={photoInput} type="file" accept="image/*" capture="environment" onChange={onPhoto} style={{ display: "none" }} />

      {photo && (
        <>
          <img src={photo} alt="Твоё решение" style={{ width: "100%", borderRadius: 16, border: `1px solid ${t.border}`, marginTop: 12 }} />
          <div style={{ color: t.sub, fontSize: 12, marginTop: 6 }}>Проверь, что видно все строки.</div>
        </>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
        <button
          type="button"
          className="press"
          onClick={() => photoInput.current?.click()}
          style={{ flex: 1, padding: "16px 10px", borderRadius: 18, border: `1px dashed ${t.border}`, background: t.raised, color: t.text, fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
        >
          <Camera size={22} color={t.sub} />
          {photo ? "Переснять" : "Сфоткать решение"}
        </button>
        <button
            type="button"
            className="press"
            onClick={openBoard}
            style={{ flex: 1, padding: "16px 10px", borderRadius: 18, border: `1px solid ${t.border}`, background: t.surface, color: t.text, fontFamily: "inherit", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}
          >
            <PenLine size={22} color={t.sub} />
            Открыть доску
        </button>
      </div>

      {!hasKey && (
        <div style={{ marginTop: 12, padding: "12px 14px", borderRadius: 14, border: `1px solid ${t.danger}`, background: t.dangerTint, color: t.text, fontSize: 13, lineHeight: 1.5 }}>
          Нет ключа Polza AI — проверка не работает.{" "}
          <button type="button" onClick={() => navigate("/settings")} style={{ ...linkBtn, color: t.text, fontWeight: 700, textDecoration: "underline" }}>
            Вставить ключ в Настройках
          </button>
        </div>
      )}

      {error && <div style={{ marginTop: 12, color: t.danger, fontSize: 13, lineHeight: 1.5 }}>{error}</div>}
      {checking && <div style={{ marginTop: 12, color: t.sub, fontSize: 13 }}>Проверяю…</div>}
      {renderResult()}

      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <Button
          onClick={() => runCheck(true)}
          disabled={checking || (!photo && !boardHasInk)}
          style={{ flex: 1, width: "auto" }}
        >
          Проверить
        </Button>
        <Button
          variant="dashed"
          onClick={nextItem}
          aria-label={`Другое ${forms.one}`}
          style={{ width: "auto", padding: "16px 18px", display: "inline-flex", alignItems: "center", justifyContent: "center" }}
        >
          <RefreshCw size={18} />
        </Button>
      </div>

      <div style={{ marginTop: 14, textAlign: "center" }}>
        <button type="button" onClick={() => setShowSolution((v) => !v)} style={{ ...linkBtn, textDecoration: "underline" }}>
          {showSolution ? "Скрыть разбор" : "Показать разбор"}
        </button>
      </div>
      {showSolution && item && (
        <div style={{ marginTop: 10, padding: "14px 16px", borderRadius: 16, background: t.raised, border: `1px solid ${t.border}` }}>
          <MarkdownText text={mdMath(item.explanation)} t={t} />
        </div>
      )}

      <div style={{ marginTop: 18, color: t.sub, fontSize: 12, textAlign: "center" }}>
        ИИ-проверок осталось сегодня: {quota}
      </div>
      </TabFade>

      {boardOverlay}

      <Modal open={settingsOpen} onClose={() => setSettingsOpen(false)} title="Настройки" maxWidth={380} zIndex={600} maxHeight="80vh">
          <button
            type="button"
            aria-pressed={showYashchenkoPhotos}
            onClick={() => setShowYashchenkoPhotos((value) => !value)}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 0 12px", background: "none", border: "none", fontFamily: "inherit", textAlign: "left", cursor: "pointer" }}
          >
            <span>
              <span style={{ display: "block", color: t.text, fontSize: 15, fontWeight: 700 }}>Проверка от Ященко</span>
              <span style={{ display: "block", marginTop: 2, color: t.sub, fontSize: 12 }}>Включено — фото, выключено — эмодзи</span>
            </span>
            <Switch on={showYashchenkoPhotos} />
          </button>
          <div style={{ padding: "4px 0 0" }}>
            <div style={{ color: t.text, fontSize: 13, fontWeight: 700 }}>Строгость проверки</div>
            <Slider options={EAGERNESS_OPTIONS} value={eagerness} onChange={setEagerness} t={t} stream={false} />
          </div>
        <div style={{ color: t.sub, fontSize: 12, marginTop: 12 }}>ИИ-проверок осталось сегодня: {quota}</div>
        <div style={{ marginTop: 18, borderTop: `1px solid ${t.border}`, paddingTop: 16 }}>
          <div style={{ color: t.text, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Перо</div>
          <button
            type="button"
            aria-pressed={readPressure}
            onClick={() => setReadPressure((v) => !v)}
            style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: 0, marginBottom: 6, background: "none", border: "none", fontFamily: "inherit", textAlign: "left", cursor: "pointer" }}
          >
            <span style={{ display: "block", color: t.text, fontSize: 15, fontWeight: 700 }}>Читать силу нажатия пера</span>
            <Switch on={readPressure} />
          </button>
          <SettingRange label="Сглаживание" value={penSmoothing} min={0} max={100} step={5} onChange={setPenSmoothing} t={t} />
        </div>
        <div style={{ marginTop: 14, borderTop: `1px solid ${t.border}`, paddingTop: 16 }}>
          <div style={{ color: t.text, fontSize: 14, fontWeight: 700, marginBottom: 10 }}>Сетка</div>
          <Segmented value={gridStyle} onChange={setGridStyle} options={[{ v: "lines", label: "Линии" }, { v: "dots", label: "Точки" }]} style={{ width: "100%" }} />
        </div>
      </Modal>

      <Modal open={formulasOpen} onClose={() => setFormulasOpen(false)} title={`Формулы для задания ${task.taskNumber}`} maxWidth={620} zIndex={610} maxHeight="82dvh" pad="20px 18px" style={{ display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ color: t.sub, fontSize: 12, lineHeight: 1.45, marginBottom: 14 }}>
          Основные тождества и преобразования. В формулах общего решения k — любое целое число.
        </div>
        <input
          type="text"
          value={formulaQuery}
          onChange={(e) => setFormulaQuery(e.target.value)}
          placeholder="Название, часть слова или формула: Виета, синус…"
          aria-label={`Поиск по ${task.formulaSearchLabel}`}
          style={{ width: "100%", boxSizing: "border-box", flexShrink: 0, padding: "11px 13px", marginBottom: 12, borderRadius: 12, border: `1px solid ${t.border}`, background: t.raised, color: t.text, font: "inherit", outline: "none" }}
        />
        <div
          className="formula-list-scroll"
          style={{
            display: "grid",
            gap: 12,
            overflowY: "auto",
            minHeight: 0,
            flex: "1 1 auto",
            overscrollBehavior: "contain",
            "--formula-scrollbar-thumb": t.sub,
            "--formula-scrollbar-hover": t.text,
          }}
        >
          {filteredFormulaSections.map((section) => (
            <div key={section.title} style={{ padding: 12, borderRadius: 16, border: `1px solid ${t.border}`, background: t.raised }}>
              <div style={{ color: t.text, fontSize: 14, fontWeight: 800, marginBottom: 8 }}>{section.title}</div>
              <div style={{ display: "grid", gap: 6 }}>
                {section.formulas.map(({ equation, name }) => (
                  <div key={`${name}-${equation}`} style={{ padding: "8px 10px", borderRadius: 10, background: t.surface, overflowX: "auto" }}>
                    <div style={{ color: t.sub, fontSize: 11, fontWeight: 700, marginBottom: 4 }}>{name}</div>
                    <MathText text={`$$${equation}$$`} style={{ margin: 0, fontSize: 15 }} />
                  </div>
                ))}
              </div>
              {section.tableRows.length > 0 && <MarkdownText text={section.tableMarkdown} t={t} style={{ marginTop: 8 }} uppercaseTableHeaders={false} />}
            </div>
          ))}
          {filteredFormulaSections.length === 0 && (
            <div style={{ color: t.sub, padding: 18, textAlign: "center", fontSize: 14 }}>Ничего не найдено</div>
          )}
        </div>
      </Modal>

    </div>
  );
}
