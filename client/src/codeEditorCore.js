// Логика редактора кода без React и DOM: подсветка, подсказки и правки текста.
// Правка: { start, end, text, selStart, selEnd } — заменить [start, end) на text,
// затем выделить [selStart, selEnd] (позиции указаны в новом тексте).

export const INDENT = "    ";

const KEYWORDS =
  "and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield";
const BUILTINS =
  "print|range|len|int|float|str|bool|list|dict|set|tuple|enumerate|zip|sum|min|max|sorted|reversed|abs|round|pow|divmod|all|any|map|filter|input|open|type|isinstance|chr|ord|bin|hex|oct|eval|format|iter|next|super|object|id|permutations|product|combinations";

const BASE_WORDS = [
  ...KEYWORDS.split("|"),
  ...BUILTINS.split("|"),
  "match", "case", "self", "math", "itertools", "sqrt", "floor", "ceil",
  "append", "extend", "split", "strip", "join", "replace", "startswith", "endswith",
  "keys", "values", "items", "lower", "upper", "count", "index", "sort",
];

const STRING = String.raw`(?:[rRbBfFuU]{1,2})?(?:"""[\s\S]*?(?:"""|(?![\s\S]))|'''[\s\S]*?(?:'''|(?![\s\S]))|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?)`;

// Порядок групп важен: он совпадает с GROUP_CLASS.
const TOKEN_RE = new RegExp(
  [
    String.raw`(#[^\n]*)`,
    `(${STRING})`,
    String.raw`(@[A-Za-z_][\w.]*)`,
    String.raw`(\b(?:0[xX][\da-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|\d[\d_]*(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)\b)`,
    String.raw`(\b(?:${KEYWORDS})\b|\b(?:match|case)\b(?=[ \t]+[^\s=.,)\]:(+\-*/%<>!&|^~]))`,
    String.raw`(\b(?:${BUILTINS})\b)`,
    String.raw`(\b(?:self|cls)\b)`,
    String.raw`((?<=\bclass[ \t]+)[A-Za-z_]\w*)`,
    String.raw`(\b[A-Za-z_]\w*(?=[ \t]*\())`,
    String.raw`([+\-*/%<>=!&|^~@]+)`,
  ].join("|"),
  "g"
);
const GROUP_CLASS = [null, "comment", "string", "func", "number", "keyword", "builtin", "special", "builtin", "func", "op"];

/** Разбивает код на токены { text, cls }. cls = null для обычного текста. Склейка text даёт исходный код. */
export function tokenize(code) {
  const tokens = [];
  const re = new RegExp(TOKEN_RE.source, "g");
  let last = 0;
  let m;
  while ((m = re.exec(code))) {
    if (m[0] === "") {
      re.lastIndex += 1;
      continue;
    }
    if (m.index > last) tokens.push({ text: code.slice(last, m.index), cls: null });
    const group = m.findIndex((part, i) => i > 0 && part !== undefined);
    tokens.push({ text: m[0], cls: GROUP_CLASS[group] });
    last = re.lastIndex;
  }
  if (last < code.length) tokens.push({ text: code.slice(last), cls: null });
  return tokens;
}

/** Делит токены по строкам: многострочная строка в кавычках сохраняет цвет на каждой строке. */
export function tokenLines(tokens) {
  const lines = [[]];
  for (const tok of tokens) {
    tok.text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, cls: tok.cls });
    });
  }
  return lines;
}

/** Курсор внутри комментария или строки в кавычках? */
export function isInLiteral(tokens, pos) {
  let offset = 0;
  for (const tok of tokens) {
    const end = offset + tok.text.length;
    if (pos <= end) {
      if (tok.cls === "comment") return pos > offset;
      if (tok.cls === "string") return pos > offset && (pos < end || !/["']$/.test(tok.text));
      return false;
    }
    offset = end;
  }
  return false;
}

export function wordBefore(value, pos) {
  return value.slice(0, pos).match(/[A-Za-z_]\w*$/)?.[0] || "";
}

/** Имена из кода (без комментариев и строк) плюс слова Python. */
export function collectSymbols(tokens) {
  const names = new Set(BASE_WORDS);
  for (const tok of tokens) {
    if (tok.cls === "comment" || tok.cls === "string" || tok.cls === "number") continue;
    for (const m of tok.text.matchAll(/[A-Za-z_]\w*/g)) names.add(m[0]);
  }
  return [...names];
}

function fuzzyScore(query, candidate) {
  const q = query.toLowerCase();
  const c = candidate.toLowerCase();
  if (q.length === 1 && !c.startsWith(q)) return -Infinity;
  let pos = 0;
  let score = c.startsWith(q) ? 80 : 0;
  for (const char of q) {
    const found = c.indexOf(char, pos);
    if (found === -1) return -Infinity;
    score += 8 - Math.min(6, found - pos);
    pos = found + 1;
  }
  return score - c.length * 0.1;
}

export function suggestSymbols(symbols, query, limit = 5) {
  if (!query) return [];
  return symbols
    .filter((name) => name !== query)
    .map((item) => ({ item, score: fuzzyScore(query, item) }))
    .filter(({ score }) => Number.isFinite(score))
    .sort((a, b) => b.score - a.score || a.item.localeCompare(b.item))
    .slice(0, limit)
    .map(({ item }) => item);
}

// ---------- Правки текста ----------

const OPENERS = { "(": ")", "[": "]", "{": "}" };
const CLOSERS = new Set([")", "]", "}"]);
const QUOTES = new Set(['"', "'"]);
const isWord = (ch) => !!ch && /\w/.test(ch);

export function lineStartOf(value, pos) {
  return pos === 0 ? 0 : value.lastIndexOf("\n", pos - 1) + 1;
}

const skipOver = (pos) => ({ start: pos, end: pos, text: "", selStart: pos + 1, selEnd: pos + 1 });

function afterStringPrefix(value, pos) {
  return /(?:^|[^\w])[rRbBfFuU]{1,2}$/.test(value.slice(lineStartOf(value, pos), pos));
}

/** Ввод одного символа: парные скобки и кавычки, перешагивание закрывающей, обёртка выделения. null — вставить как обычно. */
export function editInsertChar(value, start, end, ch) {
  const next = value[end] || "";
  const prev = value[start - 1] || "";
  const selected = start !== end;

  if (OPENERS[ch] || QUOTES.has(ch)) {
    const close = OPENERS[ch] || ch;
    if (selected) {
      const inner = value.slice(start, end);
      return { start, end, text: ch + inner + close, selStart: start + 1, selEnd: start + 1 + inner.length };
    }
    if (QUOTES.has(ch)) {
      if (next === ch) return skipOver(start);
      if (isWord(prev) && !afterStringPrefix(value, start)) return null;
      if (isWord(next)) return null;
      if (prev === ch && value[start - 2] === ch) return null;
    } else if (next && !/[\s)\]},:;]/.test(next)) {
      return null;
    }
    return { start, end, text: ch + close, selStart: start + 1, selEnd: start + 1 };
  }
  if (CLOSERS.has(ch) && !selected && next === ch) return skipOver(start);
  return null;
}

/** Backspace: удаляет пару скобок целиком, в отступе стирает до кратной 4 позиции. null — обычное удаление. */
export function editBackspace(value, start, end) {
  if (start !== end || start === 0) return null;
  const prev = value[start - 1];
  const next = value[start];
  if (next && (OPENERS[prev] === next || (QUOTES.has(prev) && prev === next))) {
    return { start: start - 1, end: start + 1, text: "", selStart: start - 1, selEnd: start - 1 };
  }
  const before = value.slice(lineStartOf(value, start), start);
  if (before && /^ +$/.test(before)) {
    const n = ((before.length - 1) % INDENT.length) + 1;
    return { start: start - n, end: start, text: "", selStart: start - n, selEnd: start - n };
  }
  return null;
}

function opensBlock(line) {
  let quote = "";
  let stop = line.length;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quote) {
      if (c === "\\") i++;
      else if (c === quote) quote = "";
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === "#") {
      stop = i;
      break;
    }
  }
  return !quote && line.slice(0, stop).trimEnd().endsWith(":");
}

/** Enter: сохраняет отступ, после «:» добавляет ещё 4 пробела, между скобками раскрывает блок. */
export function editEnter(value, start, end) {
  const before = value.slice(lineStartOf(value, start), start);
  const indent = before.match(/^[ \t]*/)[0];
  const prev = value[start - 1];
  const next = value[end];
  if (OPENERS[prev] && OPENERS[prev] === next) {
    const inner = indent + INDENT;
    const pos = start + 1 + inner.length;
    return { start, end, text: `\n${inner}\n${indent}`, selStart: pos, selEnd: pos };
  }
  const text = `\n${indent}${opensBlock(before) ? INDENT : ""}`;
  return { start, end, text, selStart: start + text.length, selEnd: start + text.length };
}

function mapLines(value, start, end, fn) {
  const blockStart = lineStartOf(value, start);
  const last = end > start && value[end - 1] === "\n" ? end - 1 : end;
  let blockEnd = value.indexOf("\n", last);
  if (blockEnd === -1) blockEnd = value.length;
  const block = value.slice(blockStart, blockEnd);
  const lines = block.split("\n");
  const mapped = fn(lines);
  const text = mapped.join("\n");
  if (text === block) return null;
  // Выделение, начатое с левого края, остаётся там и захватывает новый отступ.
  const keepStart = start !== end && start === blockStart;
  const selStart = keepStart ? blockStart : Math.max(blockStart, start + (mapped[0].length - lines[0].length));
  const selEnd = Math.max(selStart, end + (text.length - block.length));
  return { start: blockStart, end: blockEnd, text, selStart, selEnd };
}

/** Tab / Shift+Tab: отступ до следующей позиции, сдвиг выделенных строк. null — ничего не менять. */
export function editTab(value, start, end, outdent) {
  const multiline = value.slice(start, end).includes("\n");
  if (!outdent && !multiline) {
    const col = start - lineStartOf(value, start);
    const text = " ".repeat(INDENT.length - (col % INDENT.length));
    return { start, end, text, selStart: start + text.length, selEnd: start + text.length };
  }
  return mapLines(value, start, end, (lines) =>
    lines.map((line) => (outdent ? line.replace(/^(?: {1,4}|\t)/, "") : line ? INDENT + line : line))
  );
}

/** Ctrl+/: комментирует или раскомментирует строки. */
export function editToggleComment(value, start, end) {
  return mapLines(value, start, end, (lines) => {
    const filled = lines.filter((line) => line.trim());
    if (!filled.length) return lines;
    if (filled.every((line) => /^\s*#/.test(line))) return lines.map((line) => line.replace(/^(\s*)# ?/, "$1"));
    const indent = Math.min(...filled.map((line) => line.match(/^[ \t]*/)[0].length));
    return lines.map((line) => (line.trim() ? `${line.slice(0, indent)}# ${line.slice(indent)}` : line));
  });
}
