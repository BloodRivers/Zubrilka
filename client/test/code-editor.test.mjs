// Логика редактора кода: node client/test/code-editor.test.mjs
import assert from "node:assert/strict";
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
} from "../src/shared/utils/codeEditorCore.js";

const apply = (value, edit) => value.slice(0, edit.start) + edit.text + value.slice(edit.end);
// "a|b" — курсор, "a[b]c" — выделение
function parse(marked) {
  const open = marked.indexOf("[");
  if (open !== -1) {
    const close = marked.indexOf("]");
    const value = marked.slice(0, open) + marked.slice(open + 1, close) + marked.slice(close + 1);
    return { value, start: open, end: close - 1 };
  }
  const at = marked.indexOf("|");
  return { value: marked.replace("|", ""), start: at, end: at };
}
function show(value, edit) {
  const next = apply(value, edit);
  if (edit.selStart === edit.selEnd) return next.slice(0, edit.selStart) + "|" + next.slice(edit.selStart);
  return next.slice(0, edit.selStart) + "[" + next.slice(edit.selStart, edit.selEnd) + "]" + next.slice(edit.selEnd);
}
const type = (marked, ch) => {
  const { value, start, end } = parse(marked);
  const edit = editInsertChar(value, start, end, ch);
  return edit ? show(value, edit) : null;
};
const enter = (marked) => {
  const { value, start, end } = parse(marked);
  return show(value, editEnter(value, start, end));
};
const back = (marked) => {
  const { value, start, end } = parse(marked);
  const edit = editBackspace(value, start, end);
  return edit ? show(value, edit) : null;
};
const tab = (marked, outdent = false) => {
  const { value, start, end } = parse(marked);
  const edit = editTab(value, start, end, outdent);
  return edit ? show(value, edit) : null;
};
const comment = (marked) => {
  const { value, start, end } = parse(marked);
  const edit = editToggleComment(value, start, end);
  return edit ? show(value, edit) : null;
};

// ---- Токены ----
const classes = (code) => tokenize(code).filter((t) => t.cls).map((t) => `${t.cls}:${t.text}`);
for (const code of [
  'x = """a\nb"""\nprint(x)',
  "def f(a, b):\n    return a + b  # сумма\n",
  'name = "не закрыта\nz = 1',
  "@cache\nclass Foo(Base):\n    pass",
  'print(f"{x}", r"\\d", 0x1F, 1_000, 2.5e3)',
  '"""не закрыта',
]) {
  assert.equal(tokenize(code).map((t) => t.text).join(""), code, "склейка токенов равна исходному коду");
  assert.equal(tokenLines(tokenize(code)).length, code.split("\n").length);
}
assert.deepEqual(classes("x = 5 # note"), ["op:=", "number:5", "comment:# note"]);
assert.deepEqual(classes("def foo(a):"), ["keyword:def", "func:foo"]);
assert.deepEqual(classes("class Foo(Base):"), ["keyword:class", "builtin:Foo"]);
assert.deepEqual(classes("@cache"), ["decorator:@cache"]);
assert.deepEqual(classes("self.x"), ["special:self"]);
assert.deepEqual(classes('f"a#b"'), ['string:f"a#b"']);
assert.deepEqual(classes("0x1F + 1_000 + 2.5e3"), ["number:0x1F", "op:+", "number:1_000", "op:+", "number:2.5e3"]);
// Многострочная строка красится на каждой строке
const lines = tokenLines(tokenize('s = """a\nb"""'));
assert.equal(lines[1][0].cls, "string");
// Незакрытая строка красится до конца строки, следующая строка не страдает
assert.deepEqual(classes('a = "abc\nb = 1'), ["op:=", 'string:"abc', "op:=", "number:1"]);
// match/case — ключевые слова только в инструкции match
assert.deepEqual(classes("match x:"), ["keyword:match"]);
assert.deepEqual(classes("match = 3"), ["op:=", "number:3"]);
assert.deepEqual(classes("m = match(1)"), ["op:=", "func:match", "number:1"]);

// ---- Курсор в строке или комментарии ----
{
  const code = 'x = "abc" # tail';
  const tokens = tokenize(code);
  assert.equal(isInLiteral(tokens, 6), true);
  assert.equal(isInLiteral(tokens, 9), false);
  assert.equal(isInLiteral(tokens, code.length), true);
  assert.equal(isInLiteral(tokens, 2), false);
}

// ---- Подсказки ----
assert.equal(wordBefore("a = pri", 7), "pri");
assert.equal(wordBefore("a = (", 5), "");
{
  const symbols = collectSymbols(tokenize('total = 1\nsecret = "hidden"  # skipped\ndef count_up(n): pass'));
  assert.ok(symbols.includes("total"));
  assert.ok(symbols.includes("count_up"));
  assert.ok(symbols.includes("print"));
  assert.ok(!symbols.includes("hidden"));
  assert.ok(!symbols.includes("skipped"));
  assert.equal(suggestSymbols(symbols, "tot")[0], "total");
  assert.ok(suggestSymbols(symbols, "total").includes("total"));
  assert.deepEqual(suggestSymbols(symbols, ""), []);
  assert.ok(suggestSymbols(symbols, "p").every((s) => s.toLowerCase().startsWith("p")));
  assert.ok(suggestSymbols(symbols, "pri").length <= 5);
}

// ---- Парные символы ----
assert.equal(type("x = |", "("), "x = (|)");
assert.equal(type("f(|)", ")"), "f()|");
assert.equal(type("{|}", "}"), "{}|");
assert.equal(type("x = |", '"'), 'x = "|"');
assert.equal(type('"abc|"', '"'), '"abc"|');
assert.equal(type("don|", "'"), null);
assert.equal(type("x = f|", '"'), 'x = f"|"');
assert.equal(type('""|', '"'), null);
assert.equal(type("|abc", "("), null);
assert.equal(type("a[bc]d", "("), "a([bc])d");
assert.equal(type("a[bc]d", '"'), 'a"[bc]"d');
assert.equal(type("a[bc]d", ")"), null);
assert.equal(type("x|", "y"), null);

// ---- Backspace ----
assert.equal(back("f(|)"), "f|");
assert.equal(back('x = "|"'), "x = |");
assert.equal(back("f(a|)"), null);
assert.equal(back("        |"), "    |");
assert.equal(back("      |"), "    |");
assert.equal(back(" |"), "|");
assert.equal(back("    x|"), null);
assert.equal(back("|a"), null);
assert.equal(back("a[b]c"), null);

// ---- Enter ----
assert.equal(enter("x = 1|"), "x = 1\n|");
assert.equal(enter("    x = 1|"), "    x = 1\n    |");
assert.equal(enter("if x:|"), "if x:\n    |");
assert.equal(enter("    for i in a:  |"), "    for i in a:  \n        |");
assert.equal(enter("x = 1  # ветка:|"), "x = 1  # ветка:\n|");
assert.equal(enter("if x:  # условие|"), "if x:  # условие\n    |");
assert.equal(enter('print("a:")|'), 'print("a:")\n|');
assert.equal(enter('s = "a:|'), 's = "a:\n|');
assert.equal(enter("f(|)"), "f(\n    |\n)");
assert.equal(enter("    f(|)"), "    f(\n        |\n    )");
assert.equal(enter("|x"), "\n|x");
assert.equal(enter("    x|y"), "    x\n    |y");
assert.equal(enter("a[bc]d"), "a\n|d");

// ---- Tab ----
assert.equal(tab("|"), "    |");
assert.equal(tab("ab|"), "ab  |");
assert.equal(tab("abcd|"), "abcd    |");
assert.equal(tab("a[bc]d"), "a   |d");
assert.equal(tab("a\n[b\nc]"), "a\n[    b\n    c]");
assert.equal(tab("x|", true), null);
assert.equal(tab("    x|", true), "x|");
assert.equal(tab("      x|", true), "  x|");
assert.equal(tab("\tx|", true), "x|");
assert.equal(tab("    a\n  [b\n    c]", true), "    a\n[b\nc]");
assert.equal(tab("[a\nb]\nc"), "[    a\n    b]\nc");
assert.equal(tab("[a\nb\n]c"), "[    a\n    b\n]c");
assert.equal(tab("[a\n\nb]"), "[    a\n\n    b]");

// ---- Ctrl+/ ----
assert.equal(comment("x = 1|"), "# x = 1|");
assert.equal(comment("# x = 1|"), "x = 1|");
assert.equal(comment("#x = 1|"), "x = 1|");
assert.equal(comment("[a\n    b]"), "[# a\n#     b]");
assert.equal(comment("[    a\n    b]"), "[    # a\n    # b]");
assert.equal(comment("[# a\n# b]"), "[a\nb]");
assert.equal(comment("[a\n\nb]"), "[# a\n\n# b]");
assert.equal(comment("|"), null);

// ---- Цветные скобки ----
const brackets = (code) =>
  colorBrackets(tokenize(code))
    .filter((tok) => tok.cls?.startsWith("bracket"))
    .map((tok) => `${tok.text}${tok.cls.replace("bracket", "")}`)
    .join(" ");
const code0 = "print(a[0], {1: (2)})";
assert.equal(colorBrackets(tokenize(code0)).map((tok) => tok.text).join(""), code0);
assert.equal(brackets("f(a[0])"), "(0 [1 ]1 )0");
assert.equal(brackets("((((x))))"), "(0 (1 (2 (0 )0 )2 )1 )0");
assert.equal(brackets("x = []\ny = ()"), "[0 ]0 (0 )0");
assert.equal(brackets('print("(") # )'), "(0 )0");
assert.equal(brackets("f(x]"), "(Err ]Err");
assert.equal(brackets("f(x"), "(Err");
assert.equal(brackets("x)"), ")Err");

// ---- Подсказки: полностью написанное слово остаётся в списке ----
assert.equal(suggestSymbols(["print", "pass"], "print")[0], "print");
assert.ok(!collectSymbols(tokenize("pri"), "pri").includes("pri"));
assert.ok(collectSymbols(tokenize("print"), "print").includes("print"));
assert.ok(collectSymbols(tokenize("total = 0\ntotal"), "total").includes("total"));
assert.ok(collectSymbols(tokenize("total = 0\ntot"), "tot").includes("total"));

// ---- Именованные аргументы ----
const named = (code) => argumentNames(tokenize(code), code.length);
assert.deepEqual(named("print(se"), ["sep", "end", "file", "flush"]);
assert.deepEqual(named("print(1, e"), ["sep", "end", "file", "flush"]);
assert.deepEqual(named("print(sep='', e"), ["end", "file", "flush"]);
assert.deepEqual(named('print("(", se'), ["sep", "end", "file", "flush"]);
assert.deepEqual(named("print('(' + se"), []);
assert.deepEqual(named("def f(a, b=1, *args, **kw):\n    pass\nf(1, b"), ["a", "b"]);
assert.deepEqual(named("class A:\n    def m(self, x, y):\n        pass\nA().m(x"), ["x", "y"]);
assert.deepEqual(named("print(end=se"), []);
assert.deepEqual(named("print(1, "), []);
assert.deepEqual(named("x = [se"), []);
assert.deepEqual(named("def f(se"), []);
assert.deepEqual(named("unknown(a"), []);

console.log("ok: code editor core");
