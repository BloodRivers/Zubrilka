// Разовый перенос файлов client/src по фичам. Запуск из корня: node scripts/reorganize.mjs
// После коммита этот файл удали.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "client", "src");

// папка назначения → файлы (старый путь) или [старый путь, новое имя]
const PLAN = {
  app: ["App.jsx", "appPages.js", "appTitle.js", "nav.js", "screenCache.js", "swUpdate.js", "aiQueue.jsx", "aiQueueStore.js",
    "screens/NotFound.jsx", "screens/Legal.jsx", "screens/Changelog.jsx"],
  api: ["firebase.js"],
  shared: ["sfx.js", "snow.js"],
  "shared/utils": [["utils.js", "common"], "utils/idb.js", "utils/whiteboard.js", "fuzzy.js", "badges.js", "codeEditorCore.js"],
  "features/account": ["screens/Account.jsx", "screens/Login.jsx", "screens/Settings.jsx", "screens/UserProfile.jsx",
    "screens/Leaderboard.jsx", "accountDeletion.js", "importData.js"],
  "features/library": ["screens/Library.jsx", "screens/Subjects.jsx", "screens/SubjectHub.jsx", "screens/NewNote.jsx",
    "screens/NoteDetail.jsx", "screens/Textbooks.jsx", "screens/TextbookReader.jsx", "bookStore.js", "textbookPage.js"],
  "features/quiz": ["screens/Quiz.jsx", "screens/Results.jsx", "components/QuizPlayScreens.jsx", "components/QuizSetupScreens.jsx",
    "hooks/useQuizQueue.js", "utils/quizQueue.js", "quizBundle.js", "quizConfig.js", "quizDraft.js", "quizOutcome.js", "progress.js"],
  "features/ege": [["screens/Trainer.jsx", "EgeTrainerRouter"], ["screens/UseHub.jsx", "EgeHub"]],
  "features/ege/shared": ["components/TrainerDone.jsx", "components/TheoryCard.jsx", "components/TheoryTable.jsx"],
  "features/ege/russian": [
    // в задании 1 несколько тренажёров, поэтому у них есть уточнение
    ["screens/PronounsTrainer.jsx", "EgeRussianTask1Pronouns"],
    ["screens/AdverbsTrainer.jsx", "EgeRussianTask1Adverbs"],
    ["screens/ConjunctionsTrainer.jsx", "EgeRussianTask1Conjunctions"],
    ["screens/ConjunctionsTheory.jsx", "EgeRussianTask1ConjunctionsTheory"],
    ["screens/PrepositionsTrainer.jsx", "EgeRussianTask1Prepositions"],
    ["screens/PrepositionsTheory.jsx", "EgeRussianTask1PrepositionsTheory"],
    ["screens/ParticlesTrainer.jsx", "EgeRussianTask1Particles"],
    ["screens/RanksTrainer.jsx", "EgeRussianTask1Base"],
    ["screens/SpeechStylesTrainer.jsx", "EgeRussianTask3"],
    ["screens/StressTrainer.jsx", "EgeRussianTask4"],
    ["screens/ParonymsTrainer.jsx", "EgeRussianTask5"],
    ["screens/RootsTrainer.jsx", "EgeRussianTask9"],
    ["screens/PrePriTrainer.jsx", "EgeRussianTask10"],
    ["screens/LetterTrainer.jsx", "EgeRussianLetterBase"],
    ["screens/NnTrainer.jsx", "EgeRussianTask15"],
    ["screens/ExpressiveMeansTheory.jsx", "EgeRussianTask22"],
  ],
  "features/ege/informatics": [
    ["screens/InformaticsTask1Trainer.jsx", "EgeInformaticsTask1"],
    ["screens/InformaticsTask2Trainer.jsx", "EgeInformaticsTask2"],
    ["screens/InformaticsTask4Trainer.jsx", "EgeInformaticsTask4"],
    ["screens/InformaticsTask5Trainer.jsx", "EgeInformaticsTask5"],
    ["screens/InformaticsTask7Trainer.jsx", "EgeInformaticsTask7"],
    ["screens/InformaticsTask16Trainer.jsx", "EgeInformaticsTask16"],
    ["components/TaskTrainer.jsx", "EgeInformaticsBase"],
    ["hooks/useTaskTrainer.js", "useEgeInformatics"],
  ],
  "features/ege/math-profile": [
    ["screens/MathEquationsTrainer.jsx", "EgeMathProfileTask13"],
    ["screens/MathInequalitiesTrainer.jsx", "EgeMathProfileTask15"],
    ["screens/MathSolutionTrainer.jsx", "EgeMathProfileBase"],
    "mathBoardAutosave.js", "mathBoardStore.js",
  ],
  "features/ege/english": [
    ["screens/OralBank.jsx", "EgeEnglishOralBank"],
    ["screens/OralTask.jsx", "EgeEnglishOralTask"],
    ["screens/WrittenTrainer.jsx", "EgeEnglishTask37"],
    "useOral.js", "oralGrade.js", "oralMetrics.js", "oralResults.js", "audioStore.js", "useWritten.js", "writtenResults.js",
  ],
};
// всё остальное из этих папок переезжает целиком
const REST = { components: "shared/components", hooks: "shared/hooks", theme: "shared/theme" };

const walk = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? (name === "node_modules" ? [] : walk(path)) : [path];
});
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" });
const fail = (message) => { console.error(message); process.exit(1); };

if (git("status", "--porcelain", "--", "client").trim()) fail("Сначала закоммить изменения в client/.");

const moves = new Map();
const renames = new Map();
for (const [folder, files] of Object.entries(PLAN)) {
  for (const entry of files) {
    const [from, name] = Array.isArray(entry) ? entry : [entry];
    const old = join(src, from);
    if (!existsSync(old)) fail(`Нет файла: ${from}`);
    const file = from.split("/").pop();
    const ext = file.slice(file.lastIndexOf("."));
    const base = file.slice(0, -ext.length);
    moves.set(old, join(src, folder, name ? name + ext : file));
    // имена компонентов и хуков меняются вместе с файлами
    if (name && from !== "utils.js") renames.set(base, name);
  }
}
for (const [from, to] of Object.entries(REST)) {
  for (const old of walk(join(src, from))) {
    if (!moves.has(old)) moves.set(old, join(src, to, relative(join(src, from), old)));
  }
}
const left = walk(src).filter((path) => {
  const rel = relative(src, path).replaceAll("\\", "/");
  return !moves.has(path) && !/^(api|data|assets)\//.test(rel) && !["main.jsx", "index.css"].includes(rel);
});
if (left.length) fail(`Эти файлы не описаны в плане:\n${left.join("\n")}`);
if (new Set(moves.values()).size !== moves.size) fail("Два файла получают одно имя.");

const SUFFIXES = ["", ".js", ".jsx", ".mjs", ".json", "/index.js", "/index.jsx"];
const SPEC = /(\bfrom\s*|\bimport\s*\(?\s*|\bnew URL\(\s*)(["'])(\.{1,2}\/[^"'\n?]*)/g;
const code = [...walk(src), ...walk(join(root, "client", "test")), ...walk(join(root, "scripts"))]
  .filter((path) => /\.(m?js|jsx)$/.test(path) && path !== fileURLToPath(import.meta.url));

const edits = new Map();
for (const old of code) {
  const target = moves.get(old) || old;
  const before = readFileSync(old, "utf8");
  let text = before.replace(SPEC, (match, head, quote, spec) => {
    const found = SUFFIXES.map((suffix) => [suffix, resolve(dirname(old), spec) + suffix])
      .find(([, path]) => existsSync(path) && statSync(path).isFile());
    if (!found) return match;
    const [suffix, path] = found;
    if (!moves.has(path) && target === old) return match;
    let next = relative(dirname(target), moves.get(path) || path).replaceAll("\\", "/");
    if (suffix) next = next.slice(0, -suffix.slice(suffix.lastIndexOf(".")).length);
    if (suffix.startsWith("/")) next = next.replace(/\/index$/, "");
    return head + quote + (next.startsWith(".") ? next : `./${next}`);
  });
  if (!relative(root, old).startsWith("scripts")) {
    for (const [from, to] of renames) text = text.replace(new RegExp(`\\b${from}\\b`, "g"), to);
  }
  // этот тест собирает путь из имени, поэтому правим отдельно
  if (old.endsWith("tab-cache.test.mjs")) {
    text = text.replace("../src/screens/${name}", "../src/features/${name}")
      .replace('["Subjects.jsx", "Library.jsx", "Account.jsx"]', '["library/Subjects.jsx", "library/Library.jsx", "account/Account.jsx"]');
  }
  if (text !== before) edits.set(target, text);
}

for (const [old, next] of moves) {
  mkdirSync(dirname(next), { recursive: true });
  git("mv", relative(root, old), relative(root, next));
}
for (const [path, text] of edits) writeFileSync(path, text);
for (const dir of ["screens", "components", "hooks", "theme", "utils"]) {
  const path = join(src, dir);
  if (existsSync(path) && !readdirSync(path).length) rmdirSync(path);
}
console.log(`Перенесено файлов: ${moves.size}. Изменено файлов: ${edits.size}.`);
