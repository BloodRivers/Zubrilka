import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Box, Check, Copy, Cuboid, Highlighter, KeyRound, Lightbulb, Ligature, ListOrdered, Package, Parentheses, Play, SlidersHorizontal, Type, WrapText } from "lucide-react";
import { useTheme } from "../theme/ThemeContext";
import {
  argumentNames,
  collectSymbols,
  colorBrackets,
  editBackspace,
  editEnter,
  editInsertChar,
  editTab,
  editToggleComment,
  isInLiteral,
  suggestSymbols,
  tokenize,
  tokenLines,
  wordBefore,
} from "../utils/codeEditorCore";

const MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const PLACEHOLDER = "# Напиши решение на Python и выведи через print(...)";
// Ключи сохранены прежними (включая «warp»), чтобы не сбросить настройки пользователей.
const KEYS = {
  wrap: "zubrilka:warp-code",
  syntax: "zubrilka:syntax-highlight",
  suggestions: "zubrilka:code-suggestions",
  lineNumbers: "zubrilka:code-line-numbers",
  brackets: "zubrilka:code-color-brackets",
};
const COLORS = {
  dark: { keyword: "#C792EA", string: "#8BC98F", number: "#F0B37E", comment: "#6F6F6F", func: "#82AAFF", builtin: "#FFCB6B", decorator: "#FF79C6", op: "#89DDFF", special: "#F07178", bracket0: "#FFD700", bracket1: "#DA70D6", bracket2: "#4FC1FF", bracketErr: "#FF5370" },
  light: { keyword: "#8B3FA8", string: "#2E7D32", number: "#B35C00", comment: "#8A8A8A", func: "#1565C0", builtin: "#8C5A00", decorator: "#AD1457", op: "#00695C", special: "#C2185B", bracket0: "#B8860B", bracket1: "#A020A0", bracket2: "#0B6BCB", bracketErr: "#C62828" },
};
const BRACKET_CLASSES = new Set(["bracket0", "bracket1", "bracket2", "bracketErr"]);

/** Токены для показа: подсветка синтаксиса и цветные скобки включаются независимо. */
function displayTokens(tokens, syntax, brackets) {
  const base = brackets ? colorBrackets(tokens) : tokens;
  if (syntax) return base;
  return base.map((tok) => (tok.cls && !BRACKET_CLASSES.has(tok.cls) ? { text: tok.text, cls: null } : tok));
}
const MIRROR_PROPS = [
  "fontFamily", "fontSize", "fontWeight", "fontStyle", "fontVariantLigatures", "letterSpacing", "lineHeight", "tabSize",
  "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "boxSizing", "whiteSpace", "overflowWrap", "wordBreak",
];
const INITIAL_METRICS = { markerLeft: 14, markerTop: 12, caretLeft: 14, caretTop: 12, lineHeight: 20, width: 0, height: 0, selecting: false, line: 0, lineTop: 12, lineBox: 20, caretY: 12 };
const NEWLINE_WIDTH = 7;
const SELECTION_RADIUS = 4;
const SELECTION_COLOR = "rgba(128, 128, 128, 0.38)";
const LINE_STYLE = { minHeight: "1.55em", position: "relative" };
const GUTTER_STYLE = { position: "absolute", left: -34, top: 0, width: 24, textAlign: "right", opacity: 0.55, userSelect: "none" };
const ROW_HEIGHT = 29;
const KEYWORDS = new Set("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case".split(" "));
const TYPES = new Set("bool dict float int list set str tuple bytes bytearray complex frozenset object type".split(" "));
const BUILTINS = new Set("print range len enumerate zip sum min max sorted reversed abs round pow divmod all any map filter input open isinstance chr ord bin hex oct eval format iter next super id product permutations lru_cache Fraction".split(" "));
const METHODS = new Set("append extend split strip join replace startswith endswith keys values items lower upper count index sort".split(" "));
const MODULES = new Set("itertools math sys functools fractions".split(" "));

function suggestionKind(name, value, tokens, query) {
  if (name.endsWith("=")) return { Icon: SlidersHorizontal, label: "Аргумент", color: "special" };
  if (KEYWORDS.has(name)) return { Icon: KeyRound, label: "Ключевое слово", color: "keyword" };
  if (TYPES.has(name) || new RegExp(`\\bclass\\s+${name}\\b`).test(value)) return { Icon: Type, label: "Тип", color: "builtin" };
  if (MODULES.has(name)) return { Icon: Package, label: "Модуль", color: "builtin" };
  const memberContext = new RegExp(`\\.\\s*${query}$`).test(value);
  if (memberContext) return { Icon: Box, label: "Метод", color: "keyword" };
  const declaredVariable = new RegExp(`(?:^|\\n)\\s*${name}\\s*(?::[^=\\n]+)?(?:=|\\+=|-=|\\*=|/=|//=|%=|\\*\\*=)`).test(value)
    || new RegExp(`\\bfor\\s+${name}\\s+in\\b`).test(value);
  if (declaredVariable) return { Icon: Cuboid, label: "Переменная", color: "func" };
  if (METHODS.has(name) || new RegExp(`\\.\\s*${name}\\b`).test(value)) return { Icon: Box, label: "Метод", color: "keyword" };
  if (BUILTINS.has(name) || tokens.some((token) => token.text === name && token.cls === "func")) return { Icon: Box, label: "Функция", color: "keyword" };
  return { Icon: Cuboid, label: "Переменная", color: "func" };
}

function readFlag(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : stored === "1";
  } catch {
    return fallback;
  }
}

function useStoredFlag(key, fallback) {
  const [on, setOn] = useState(() => readFlag(key, fallback));
  const toggle = useCallback(() => {
    setOn((current) => {
      const next = !current;
      try {
        localStorage.setItem(key, next ? "1" : "0");
      } catch {
        // Приватный режим: настройка живёт до перезагрузки.
      }
      return next;
    });
  }, [key]);
  return [on, toggle];
}

function renderTokens(tokens, colors) {
  return tokens.map((tok, i) =>
    tok.cls ? (
      <span key={i} style={{ color: colors[tok.cls] }}>
        {tok.text}
      </span>
    ) : (
      tok.text
    )
  );
}

function renderSuggestion(item, query, theme) {
  const matched = new Set();
  const candidate = item.toLowerCase();
  let cursor = 0;
  for (const char of query.toLowerCase()) {
    const index = candidate.indexOf(char, cursor);
    if (index === -1) return item;
    matched.add(index);
    cursor = index + char.length;
  }

  const matchStyle = {
    color: theme === "dark" ? "#B8CCFF" : "#315F9E",
    background: theme === "dark" ? "rgba(130,170,255,0.14)" : "rgba(21,101,192,0.08)",
    borderRadius: 2,
  };
  return (
    <span>
      {item.split("").map((char, index) =>
        matched.has(index) ? <span key={index} style={matchStyle}>{char}</span> : char
      )}
    </span>
  );
}

const clamp = (n, min, max) => Math.max(min, Math.min(n, max));

/** Заменяет диапазон через execCommand: так работают Ctrl+Z и Ctrl+Y. Запасной путь — setRangeText. */
function replaceRange(el, start, end, text) {
  if (document.activeElement !== el) el.focus({ preventScroll: true });
  el.setSelectionRange(start, end);
  const done = text ? document.execCommand("insertText", false, text) : document.execCommand("delete");
  if (!done) {
    el.setRangeText(text, start, end, "end");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
}

function ToolButton({ active, title, onClick, icon: Icon, t }) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseDown={(e) => e.preventDefault()}
      title={title}
      aria-label={title}
      aria-pressed={active}
      style={{ width: 30, height: 30, border: "none", borderRadius: 8, background: active ? t.surface : "transparent", color: active ? t.text : t.sub, cursor: "pointer", display: "grid", placeItems: "center", padding: 0 }}
    >
      <Icon size={16} />
    </button>
  );
}

/**
 * Контур выделения для блока связанных строк (каждая: { left, right, top, bottom }) как SVG-путь.
 * Скругляются все повороты контура, внешние и внутренние; прямые участки остаются прямыми.
 */
function selectionPath(run, radius) {
  const pts = [];
  for (const row of run) pts.push([row.right, row.top], [row.right, row.bottom]);
  for (let i = run.length - 1; i >= 0; i--) pts.push([run[i].left, run[i].bottom], [run[i].left, run[i].top]);
  const unique = pts.filter((p, i) => {
    const q = pts[(i + pts.length - 1) % pts.length];
    return p[0] !== q[0] || p[1] !== q[1];
  });
  const poly = unique.filter((p, i) => {
    const a = unique[(i + unique.length - 1) % unique.length];
    const b = unique[(i + 1) % unique.length];
    return !((a[0] === p[0] && p[0] === b[0]) || (a[1] === p[1] && p[1] === b[1]));
  });
  const n = poly.length;
  if (n < 4) return "";
  const corners = poly.map((v, i) => {
    const p = poly[(i + n - 1) % n];
    const next = poly[(i + 1) % n];
    const dp = Math.hypot(p[0] - v[0], p[1] - v[1]);
    const dn = Math.hypot(next[0] - v[0], next[1] - v[1]);
    const r = Math.min(radius, dp / 2, dn / 2);
    return {
      v: v.join(" "),
      a: `${v[0] + ((p[0] - v[0]) * r) / dp} ${v[1] + ((p[1] - v[1]) * r) / dp}`,
      b: `${v[0] + ((next[0] - v[0]) * r) / dn} ${v[1] + ((next[1] - v[1]) * r) / dn}`,
    };
  });
  let d = `M${corners[0].b}`;
  for (let i = 1; i < n; i++) d += `L${corners[i].a}Q${corners[i].v} ${corners[i].b}`;
  return `${d}L${corners[0].a}Q${corners[0].v} ${corners[0].b}Z`;
}

export function CodeBlock({ code, style }) {
  const { t, theme, codeLigatures, setCodeLigatures } = useTheme();
  const [wrap, toggleWrap] = useStoredFlag(KEYS.wrap, false);
  const [syntax, toggleSyntax] = useStoredFlag(KEYS.syntax, true);
  const [brackets, toggleBrackets] = useStoredFlag(KEYS.brackets, true);
  const [copied, setCopied] = useState(false);
  const colors = COLORS[theme] || COLORS.dark;
  const nodes = useMemo(() => renderTokens(displayTokens(tokenize(code), syntax, brackets), colors), [code, syntax, brackets, colors]);

  useEffect(() => {
    if (!copied) return undefined;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Нет доступа к буферу обмена: кнопка просто ничего не делает.
    }
  };

  return (
    <div style={{ margin: "12px 0 4px" }}>
      <div style={{ height: 38, display: "flex", alignItems: "center", gap: 2, padding: "4px 8px", border: `1px solid ${t.border}`, borderBottom: "none", borderRadius: "14px 14px 0 0", background: t.bg }}>
        <ToolButton t={t} active={wrap} title="Перенос строк" onClick={toggleWrap} icon={WrapText} />
        <ToolButton t={t} active={syntax} title="Подсветка синтаксиса" onClick={toggleSyntax} icon={Highlighter} />
        <ToolButton t={t} active={brackets} title="Цветные скобки" onClick={toggleBrackets} icon={Parentheses} />
        <ToolButton t={t} active={codeLigatures} title="Лигатуры" onClick={() => setCodeLigatures(!codeLigatures)} icon={Ligature} />
        <span style={{ marginLeft: "auto", display: "flex" }}>
          <ToolButton t={t} active={copied} title={copied ? "Скопировано" : "Копировать код"} onClick={copy} icon={copied ? Check : Copy} />
        </span>
      </div>
      <pre
        style={{
          margin: 0,
          padding: "14px 12px",
          borderRadius: "0 0 14px 14px",
          border: `1px solid ${t.border}`,
          background: t.raised,
          color: t.text,
          fontSize: 12,
          lineHeight: 1.55,
          fontFamily: MONO,
          fontVariantLigatures: codeLigatures ? "common-ligatures" : "none",
          whiteSpace: wrap ? "pre-wrap" : "pre",
          overflowWrap: wrap ? "anywhere" : "normal",
          wordBreak: wrap ? "break-word" : "normal",
          overflowX: wrap ? "hidden" : "auto",
          ...style,
        }}
      >
        {syntax ? nodes : code}
      </pre>
    </div>
  );
}

export default function CodeEditor({ value, onChange, onRun, running = false, height = 220, title, outputError = false, children }) {
  const { t, theme, codeLigatures, setCodeLigatures } = useTheme();
  const preRef = useRef(null);
  const taRef = useRef(null);
  const splitRef = useRef(null);
  const outputRef = useRef(null);
  const resizeRef = useRef(null);
  const caretRef = useRef(null);
  const bandRef = useRef(null);
  const selSigRef = useRef("");
  const mirrorRef = useRef(null);
  const frameRef = useRef(0);
  const busyRef = useRef(false);
  const [wrap, toggleWrap] = useStoredFlag(KEYS.wrap, false);
  const [syntax, toggleSyntax] = useStoredFlag(KEYS.syntax, true);
  const [brackets, toggleBrackets] = useStoredFlag(KEYS.brackets, true);
  const [suggestionsOn, toggleSuggestions] = useStoredFlag(KEYS.suggestions, true);
  const [lineNumbers, toggleLineNumbers] = useStoredFlag(KEYS.lineNumbers, false);
  const [outputHeight, setOutputHeight] = useState(84);
  const [query, setQuery] = useState("");
  const [argNames, setArgNames] = useState([]);
  const [selPaths, setSelPaths] = useState([]);
  const [active, setActive] = useState(0);
  const [navigated, setNavigated] = useState(false);
  const [focused, setFocused] = useState(false);
  const [metrics, setMetrics] = useState(INITIAL_METRICS);
  const colors = COLORS[theme] || COLORS.dark;

  const tokens = useMemo(() => tokenize(value), [value]);
  const symbols = useMemo(() => collectSymbols(tokens, query), [tokens, query]);
  // Именованные аргументы текущего вызова стоят первыми и вставляются вместе с «=».
  const suggestions = useMemo(() => {
    if (!suggestionsOn || !query) return [];
    const named = suggestSymbols(argNames, query).map((name) => `${name}=`);
    const rest = suggestSymbols(symbols, query).filter((name) => !argNames.includes(name));
    return [...named, ...rest].slice(0, 5);
  }, [symbols, argNames, query, suggestionsOn]);
  const showPopup = focused && suggestions.length > 0;
  const activeIndex = Math.min(active, Math.max(0, suggestions.length - 1));

  const body = useMemo(() => {
    const shown = displayTokens(tokens, syntax, brackets);
    if (!lineNumbers) return renderTokens(shown, colors);
    return tokenLines(shown).map((line, i) => (
      <div key={i} style={LINE_STYLE}>
        <span style={focused && i === metrics.line ? { ...GUTTER_STYLE, color: t.text, opacity: 1, fontWeight: 700 } : { ...GUTTER_STYLE, color: t.sub }}>{i + 1}</span>
        {line.length ? renderTokens(line, colors) : "\u200b"}
      </div>
    ));
  }, [syntax, brackets, lineNumbers, tokens, colors, t.sub, t.text, focused, metrics.line]);

  // Позиция курсора считается по зеркальному блоку с теми же шрифтом, отступами и переносами.
  const measure = useCallback(() => {
    const el = taRef.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    let mirror = mirrorRef.current;
    if (!mirror) {
      mirror = document.createElement("div");
      mirror.setAttribute("aria-hidden", "true");
      mirror.style.cssText = "position:fixed;visibility:hidden;left:-9999px;top:0;overflow:hidden;";
      document.body.append(mirror);
      mirrorRef.current = mirror;
    }
    for (const key of MIRROR_PROPS) mirror.style[key] = cs[key];
    mirror.style.width = `${el.clientWidth}px`;
    const text = el.value;
    const markerAt = (index) => {
      mirror.textContent = text.slice(0, index);
      const span = document.createElement("span");
      span.textContent = text.slice(index, index + 1) || ".";
      mirror.append(span);
      return span;
    };
    const at = el.selectionStart;
    const marker = markerAt(at);
    const lh = Number.parseFloat(cs.lineHeight) || 20;
    // Inline-блок маркера короче строки: верх строки = верх маркера минус половина интерлиньяжа.
    const lead = (lh - marker.offsetHeight) / 2;
    const next = {
      markerLeft: marker.offsetLeft,
      markerTop: marker.offsetTop,
      caretLeft: marker.offsetLeft - el.scrollLeft,
      caretTop: marker.offsetTop - el.scrollTop,
      lineHeight: lh,
      width: el.clientWidth,
      height: el.clientHeight,
      selecting: el.selectionStart !== el.selectionEnd,
      line: text.slice(0, at).split("\n").length - 1,
      lineTop: marker.offsetTop - lead,
      lineBox: lh,
      caretY: marker.offsetTop - lead,
    };
    // При переносе строк подсвечивается вся строка кода целиком, а не одна визуальная строка.
    if (el.getAttribute("wrap") === "soft") {
      const start = text.lastIndexOf("\n", at - 1) + 1;
      let end = text.indexOf("\n", at);
      if (end === -1) end = text.length;
      const top = markerAt(start).offsetTop - lead;
      const bottom = markerAt(end).offsetTop - lead + lh;
      next.lineTop = top;
      next.lineBox = Math.max(lh, bottom - top);
    }
    // Выделение: по одному прямоугольнику на визуальную строку, перенос строки тоже покрыт небольшой плашкой.
    let paths = [];
    if (next.selecting) {
      mirror.textContent = text;
      const node = mirror.firstChild;
      if (node) {
        const origin = mirror.getBoundingClientRect();
        const range = document.createRange();
        const rows = new Map();
        const addRow = (r, extra) => {
          const top = r.top - origin.top - lead;
          const left = r.left - origin.left;
          const right = left + r.width + extra;
          const key = Math.round(top);
          const row = rows.get(key);
          if (row) {
            row.left = Math.min(row.left, left);
            row.right = Math.max(row.right, right);
          } else {
            rows.set(key, { left, right, top });
          }
        };
        range.setStart(node, el.selectionStart);
        range.setEnd(node, el.selectionEnd);
        for (const r of range.getClientRects()) if (r.width > 0.5) addRow(r, 0);
        for (let nl = text.indexOf("\n", el.selectionStart); nl !== -1 && nl < el.selectionEnd; nl = text.indexOf("\n", nl + 1)) {
          range.setStart(node, nl);
          range.setEnd(node, nl + 1);
          const r = range.getClientRects()[0];
          if (r) addRow({ left: r.left, top: r.top, width: 0 }, NEWLINE_WIDTH);
        }
        // Координаты округляются: соседние строки делят одну границу без щелей и наложений.
        const list = [...rows.values()]
          .sort((a, b) => a.top - b.top)
          .map((row) => ({ left: Math.round(row.left), right: Math.round(row.right), raw: row.top }));
        const touches = (upper, lower) => !!upper && !!lower && Math.abs(lower.raw - (upper.raw + lh)) < 2;
        // Строки, идущие вплотную, собираются в один блок: один контур на блок.
        const runs = [];
        list.forEach((row, i) => {
          const joined = touches(list[i - 1], row);
          const top = joined ? Math.round(list[i - 1].raw + lh) : Math.round(row.raw);
          const cell = { left: row.left, right: row.right, top, bottom: Math.round(row.raw + lh) };
          if (joined) runs[runs.length - 1].push(cell);
          else runs.push([cell]);
        });
        paths = runs.map((run) => selectionPath(run, SELECTION_RADIUS)).filter(Boolean);
      }
    }
    const sig = paths.join("|");
    if (selSigRef.current !== sig) {
      selSigRef.current = sig;
      setSelPaths(paths);
    }
    setMetrics((prev) => (Object.keys(next).every((key) => prev[key] === next[key]) ? prev : next));
    if (bandRef.current) bandRef.current.style.transform = `translateY(${-el.scrollTop}px)`;
  }, []);

  const scheduleCaret = useCallback(() => {
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(measure);
  }, [measure]);

  useEffect(() => {
    scheduleCaret();
  }, [value, wrap, lineNumbers, codeLigatures, scheduleCaret]);

  // Выделение мышью должно обновляться во время протягивания, а не только при отпускании кнопки.
  useEffect(() => {
    const el = taRef.current;
    if (!el) return undefined;
    const onUp = () => {
      document.removeEventListener("mousemove", scheduleCaret);
      document.removeEventListener("mouseup", onUp);
      scheduleCaret();
    };
    const onDown = () => {
      document.addEventListener("mousemove", scheduleCaret);
      document.addEventListener("mouseup", onUp);
    };
    el.addEventListener("mousedown", onDown);
    el.addEventListener("selectionchange", scheduleCaret);
    document.addEventListener("selectionchange", scheduleCaret);
    return () => {
      el.removeEventListener("mousedown", onDown);
      el.removeEventListener("selectionchange", scheduleCaret);
      document.removeEventListener("selectionchange", scheduleCaret);
      document.removeEventListener("mousemove", scheduleCaret);
      document.removeEventListener("mouseup", onUp);
    };
  }, [scheduleCaret]);

  useEffect(() => {
    const el = taRef.current;
    document.fonts?.ready.then(scheduleCaret);
    if (!el || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(scheduleCaret);
    observer.observe(el);
    return () => observer.disconnect();
  }, [scheduleCaret]);

  useEffect(
    () => () => {
      cancelAnimationFrame(frameRef.current);
      mirrorRef.current?.remove();
      mirrorRef.current = null;
    },
    []
  );

  // Перезапуск мигания: сразу после движения курсор не должен быть «погашен».
  useEffect(() => {
    const el = caretRef.current;
    if (!el) return undefined;
    el.style.animation = "none";
    const frame = requestAnimationFrame(() => {
      el.style.animation = "";
    });
    return () => cancelAnimationFrame(frame);
  }, [metrics.markerLeft, metrics.markerTop, focused]);

  const applyEdit = useCallback(
    (edit) => {
      const el = taRef.current;
      if (!el) return;
      busyRef.current = true;
      try {
        if (edit.start !== edit.end || edit.text) replaceRange(el, edit.start, edit.end, edit.text);
        el.setSelectionRange(edit.selStart, edit.selEnd);
      } finally {
        busyRef.current = false;
      }
      scheduleCaret();
    },
    [scheduleCaret]
  );

  // Нативный beforeinput: React-версия не даёт inputType, а он нужен для Backspace и Enter на любой клавиатуре.
  useEffect(() => {
    const el = taRef.current;
    if (!el) return undefined;
    const onBeforeInput = (e) => {
      if (busyRef.current || e.isComposing) return;
      const { value: text, selectionStart: start, selectionEnd: end } = el;
      let edit = null;
      if (e.inputType === "insertText" && e.data?.length === 1) edit = editInsertChar(text, start, end, e.data);
      else if (e.inputType === "deleteContentBackward") edit = editBackspace(text, start, end);
      else if (e.inputType === "insertLineBreak" || e.inputType === "insertParagraph") edit = editEnter(text, start, end);
      if (!edit) return;
      e.preventDefault();
      applyEdit(edit);
    };
    el.addEventListener("beforeinput", onBeforeInput);
    return () => el.removeEventListener("beforeinput", onBeforeInput);
  }, [applyEdit]);

  const handleChange = (e) => {
    const el = e.target;
    onChange(el.value);
    const pos = el.selectionStart;
    const word = wordBefore(el.value, pos);
    const fresh = tokenize(el.value);
    const typing = word && !isInLiteral(fresh, pos);
    setQuery(typing ? word : "");
    setArgNames(typing ? argumentNames(fresh, pos) : []);
    setActive(0);
    setNavigated(false);
  };

  const closePopup = () => {
    setQuery("");
    setArgNames([]);
    setActive(0);
    setNavigated(false);
  };

  const pickSuggestion = (suggestion) => {
    const el = taRef.current;
    if (!el) return;
    const end = el.selectionStart;
    const start = end - wordBefore(el.value, end).length;
    applyEdit({ start, end, text: suggestion, selStart: start + suggestion.length, selEnd: start + suggestion.length });
    closePopup();
  };

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return;
    const el = e.currentTarget;
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === "Escape") {
      closePopup();
      return;
    }
    if (mod && e.key === "Enter") {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (mod && (e.code === "Slash" || e.key === "/")) {
      e.preventDefault();
      const edit = editToggleComment(el.value, el.selectionStart, el.selectionEnd);
      if (edit) applyEdit(edit);
      return;
    }
    if (showPopup && !mod && !e.altKey) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : suggestions.length - 1;
        setActive((activeIndex + step) % suggestions.length);
        setNavigated(true);
        return;
      }
      if (e.key === "Enter" && navigated) {
        e.preventDefault();
        pickSuggestion(suggestions[activeIndex]);
        return;
      }
    }
    if (e.key === "Tab" && !mod && !e.altKey) {
      e.preventDefault();
      // Слово уже написано полностью: Tab ставит отступ, а не подтверждает подсказку.
      if (showPopup && !e.shiftKey && suggestions[activeIndex] !== query) {
        pickSuggestion(suggestions[activeIndex]);
        return;
      }
      const edit = editTab(el.value, el.selectionStart, el.selectionEnd, e.shiftKey);
      if (edit) applyEdit(edit);
    }
  };

  const onKeyUp = (e) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"].includes(e.key)) closePopup();
  };

  const syncScroll = (e) => {
    // Сдвиг полосы ставится сразу, без ожидания кадра, иначе она отстаёт от текста.
    if (bandRef.current) bandRef.current.style.transform = `translateY(${-e.target.scrollTop}px)`;
    if (preRef.current) {
      preRef.current.scrollTop = e.target.scrollTop;
      preRef.current.scrollLeft = e.target.scrollLeft;
    }
    scheduleCaret();
  };

  const startResize = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    resizeRef.current = { bottom: outputRef.current?.getBoundingClientRect().bottom ?? 0 };
  };
  const moveResize = (e) => {
    if (!resizeRef.current) return;
    const max = Math.max(48, (splitRef.current?.clientHeight || 400) - 80);
    setOutputHeight(Math.max(48, Math.min(resizeRef.current.bottom - e.clientY, max)));
  };
  const stopResize = () => {
    resizeRef.current = null;
  };

  const shared = {
    position: "absolute", inset: 0, margin: 0, padding: "12px 14px", paddingLeft: lineNumbers ? 48 : 14, border: "none",
    fontFamily: MONO, fontSize: 13, lineHeight: 1.55, tabSize: 4,
    fontVariantLigatures: codeLigatures ? "common-ligatures" : "none",
    whiteSpace: wrap ? "pre-wrap" : "pre", overflowWrap: wrap ? "anywhere" : "normal", wordBreak: wrap ? "break-word" : "normal",
  };

  const { markerLeft, caretLeft, caretTop, lineHeight, width, height: boxHeight, selecting, lineTop, lineBox, caretY } = metrics;
  const popupHeight = suggestions.length * ROW_HEIGHT + 8;
  const popupBelow = caretTop + lineHeight;
  const popupFlips = popupBelow + popupHeight > boxHeight - 4 && caretTop - popupHeight > 4;
  const popupTop = popupFlips ? caretTop - popupHeight : Math.max(8, Math.min(popupBelow, boxHeight - popupHeight - 4));
  const popupLeft = clamp(caretLeft, 8, Math.max(8, width - 170));

  const fill = height === "100%";
  const runDisabled = !onRun || running || !value.trim();
  const placeholder = (
    <span style={{ color: t.sub }}>{PLACEHOLDER}</span>
  );

  return (
    <div style={{ height: fill ? "auto" : height, minHeight: fill ? 0 : 260, flex: fill ? "1 1 0" : undefined, display: "flex", flexDirection: "column", borderRadius: 14, border: `1px solid ${t.border}`, background: t.raised, overflow: "hidden" }}>
      <div style={{ flex: "0 0 auto", height: 42, display: "flex", alignItems: "center", gap: 2, padding: "6px 8px", borderBottom: `1px solid ${t.border}`, background: t.bg }}>
        {title && <span style={{ margin: "0 6px", color: t.text, fontSize: 13, fontWeight: 700, whiteSpace: "nowrap" }}>{title}</span>}
        <ToolButton t={t} active={wrap} title="Перенос строк" onClick={toggleWrap} icon={WrapText} />
        <ToolButton t={t} active={syntax} title="Подсветка синтаксиса" onClick={toggleSyntax} icon={Highlighter} />
        <ToolButton t={t} active={brackets} title="Цветные скобки" onClick={toggleBrackets} icon={Parentheses} />
        <ToolButton t={t} active={codeLigatures} title="Лигатуры" onClick={() => setCodeLigatures(!codeLigatures)} icon={Ligature} />
        <ToolButton t={t} active={suggestionsOn} title="Подсказки" onClick={toggleSuggestions} icon={Lightbulb} />
        <ToolButton t={t} active={lineNumbers} title="Нумерация строк" onClick={toggleLineNumbers} icon={ListOrdered} />
        <button
          type="button"
          onClick={onRun}
          onMouseDown={(e) => e.preventDefault()}
          disabled={runDisabled}
          title="Запустить (Ctrl+Enter)"
          style={{ marginLeft: "auto", height: 30, border: "none", borderRadius: 8, padding: "0 10px", background: t.invBg, color: t.inv, cursor: runDisabled ? "default" : "pointer", opacity: runDisabled ? 0.55 : 1, fontFamily: "inherit", fontSize: 12, fontWeight: 700, display: "flex", alignItems: "center", gap: 5 }}
        >
          <Play size={14} fill="currentColor" />
          {running ? "…" : "Запустить"}
        </button>
      </div>
      <div ref={splitRef} style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <div style={{ position: "relative", flex: 1, minHeight: fill ? 80 : 260 }}>
          {focused && !selecting && (
            <div
              aria-hidden="true"
              ref={(node) => {
                bandRef.current = node;
                if (node && taRef.current) node.style.transform = `translateY(${-taRef.current.scrollTop}px)`;
              }}
              style={{ position: "absolute", left: 4, right: 4, top: lineTop, height: lineBox, borderRadius: 5, background: theme === "dark" ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.05)", pointerEvents: "none" }}
            />
          )}
          <pre ref={preRef} aria-hidden="true" style={{ ...shared, zIndex: 2, color: t.text, background: "transparent", overflow: "hidden", pointerEvents: "none" }}>
            {value ? body : lineNumbers ? <div style={LINE_STYLE}><span style={{ ...GUTTER_STYLE, color: t.sub }}>1</span>{placeholder}</div> : placeholder}
            {value.endsWith("\n") && !lineNumbers ? "\u200b" : null}
            {focused && selPaths.length > 0 && (
              <svg aria-hidden="true" width="1" height="1" style={{ position: "absolute", left: 0, top: 0, zIndex: -1, overflow: "visible", pointerEvents: "none" }}>
                {selPaths.map((d, i) => (
                  <path key={i} d={d} fill={SELECTION_COLOR} />
                ))}
              </svg>
            )}
            {focused && !selecting && (
              <span
                ref={caretRef}
                className="code-editor-caret"
                style={{ position: "absolute", left: markerLeft, top: caretY, height: lineHeight, background: t.text }}
              />
            )}
          </pre>
          <textarea
            ref={taRef}
            className="code-editor-scroll"
            value={value}
            onChange={handleChange}
            onKeyDown={onKeyDown}
            onKeyUp={onKeyUp}
            onSelect={scheduleCaret}
            onClick={closePopup}
            onFocus={() => {
              setFocused(true);
              scheduleCaret();
            }}
            onBlur={() => setFocused(false)}
            onScroll={syncScroll}
            wrap={wrap ? "soft" : "off"}
            spellCheck={false}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            aria-label="Код на Python"
            style={{ ...shared, zIndex: 1, "--code-scrollbar-thumb": t.sub, "--code-scrollbar-hover": t.text, color: "transparent", caretColor: "transparent", background: "transparent", resize: "none", outline: "none", overflow: "auto", WebkitTextFillColor: "transparent" }}
          />
          {showPopup && (
            <div
              role="listbox"
              style={{ position: "absolute", zIndex: 4, top: popupTop, left: popupLeft, minWidth: 150, padding: 4, borderRadius: 10, border: `1px solid ${t.border}`, background: t.surface, boxShadow: theme === "dark" ? "0 8px 22px rgba(0,0,0,.4)" : "0 8px 22px rgba(0,0,0,.15)" }}
            >
              {suggestions.map((item, i) => {
                const { Icon, label, color } = suggestionKind(item, value, tokens, query);
                return (
                <button
                  key={item}
                  type="button"
                  role="option"
                  aria-selected={i === activeIndex}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => pickSuggestion(item)}
                  style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", border: "none", borderRadius: 6, background: i === activeIndex ? t.border : "transparent", color: t.text, cursor: "pointer", textAlign: "left", padding: "6px 8px", fontFamily: MONO, fontSize: 12 }}
                  title={label}
                >
                  <Icon size={13} aria-hidden="true" style={{ flex: "0 0 auto", color: colors[color] }} />
                  {renderSuggestion(item, query, theme)}
                </button>
                );
              })}
            </div>
          )}
        </div>
        <div
          className="out-resizer"
          role="separator"
          aria-orientation="horizontal"
          onPointerDown={startResize}
          onPointerMove={moveResize}
          onPointerUp={stopResize}
          onPointerCancel={stopResize}
          style={{ flex: "0 0 auto", height: 14, display: "grid", placeItems: "center", cursor: "row-resize", touchAction: "none", userSelect: "none", color: t.sub, background: t.raised }}
        >
          <span className="out-resizer-grip" />
        </div>
        <div ref={outputRef} className="code-output-scroll" aria-live="polite" style={{ "--code-scrollbar-thumb": t.sub, "--code-scrollbar-hover": t.text, height: outputHeight, flex: "0 0 auto", padding: "10px 12px", borderTop: `1px solid ${outputError ? t.danger : t.border}`, background: t.bg, fontFamily: MONO, fontSize: 12, lineHeight: 1.5, whiteSpace: "pre-wrap", overflow: "auto" }}>
          {children}
        </div>
      </div>
    </div>
  );
}
