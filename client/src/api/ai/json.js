/**
 * JSON не допускает `\` перед обычным символом, а модель пишет LaTeX прямо в
 * строках ответа: `80\%`, `$\$4,26$`, `\&`. Плюс сырые переводы строк там, где
 * просили `\n`. Из-за одного такого символа падал весь ответ — и пересказ, и
 * конспект пропадали молча. Лечим только недопустимые escape'ы; валидный JSON
 * функция не трогает (её вызывают только после неудачного JSON.parse).
 */
function repairJSONStringEscapes(json) {
  let out = "";
  let inString = false;
  let escaped = false;
  for (let i = 0; i < json.length; i++) {
    const ch = json[i];
    if (!inString) {
      if (ch === '"') inString = true;
      out += ch;
      continue;
    }
    if (escaped) {
      escaped = false;
      if ('"\\/bfnrtu'.includes(ch)) out += ch;
      else if (ch === "\n") out += "n"; // перенос строки LaTeX
      else if (ch === "\r") out += "n";
      else if (ch === "\t") out += "t";
      else out += `\\${ch}`; // \% \$ \& → \% \$ \&
      continue;
    }
    if (ch === "\\") {
      escaped = true;
      out += ch;
      continue;
    }
    if (ch === "\n") { out += "\\n"; continue; }
    if (ch === "\r") continue;
    if (ch === "\t") { out += "\\t"; continue; }
    if (ch === '"') inString = false;
    out += ch;
  }
  return out;
}

// `\nu`, `\frac`, `\times` в валидном JSON читаются как перевод строки, FF и таб.
// JSON.parse не падает, формула портится молча. Удваиваем `\` внутри $...$.
const LATEX_COMMAND = /\\+(?=(?:bar|begin|beta|big|bigg|binom|bot|boxed|bullet|forall|frac|nabla|ne|neg|neq|ni|nmid|not|notin|nu|rangle|rceil|rfloor|rho|right|rightarrow|tan|tanh|tau|text|textbf|tfrac|therefore|theta|tilde|times|to|top|triangle)(?![a-zA-Z]))/g;

function escapeLatexCommands(json) {
  return json.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, (formula) =>
    formula.replace(LATEX_COMMAND, (slashes) => (slashes.length % 2 ? `${slashes}\\` : slashes)));
}

/** Текст от `индекса` до первой парной `}` — внешний объект, не вложенный. */
function outermostObject(clean, index) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = index; i < clean.length; i++) {
    const ch = clean[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === "{") depth += 1;
    else if (ch === "}" && --depth === 0) return clean.slice(index, i + 1);
  }
  return null;
}

export function parseJSON(raw) {
  const clean = escapeLatexCommands(String(raw).trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim());
  if (!clean) throw new Error("AI вернул пустой ответ");

  // Только внешний объект и никогда вложенный блок. Раньше при битом верхнем
  // JSON парсер откатывался на первый вложившийся объект — и structureNote
  // молча получал {title, body} вместо пересказа с конспектом: вкладка
  // «Пересказ» исчезала, «Конспект» оставался пустым.
  const start = clean.indexOf("{");
  const candidates = [clean, start < 0 ? null : outermostObject(clean, start)];
  for (const base of candidates) {
    if (!base) continue;
    for (const candidate of [base, repairJSONStringEscapes(base)]) {
      let val;
      try {
        val = JSON.parse(candidate);
      } catch {
        continue;
      }
      if (val && typeof val === "object" && !Array.isArray(val)) return val;
    }
  }
  throw new Error(
    "Модель вернула невалидный JSON — попробуй ещё раз"
    + `\nОтвет начинается так: ${clean.slice(0, 200)}`
  );
}
