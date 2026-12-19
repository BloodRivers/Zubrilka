/**
 * Запускает все client/test/*.test.mjs в одном процессе.
 * Список тестов не поддерживается вручную: новый файл подхватывается автоматически.
 */
import { readdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const testDir = join(root, "client", "test");
const files = readdirSync(testDir)
  .filter((name) => name.endsWith(".test.mjs"))
  .sort();

let failed = 0;
for (const name of files) {
  try {
    await import(pathToFileURL(join(testDir, name)).href);
  } catch (error) {
    failed += 1;
    console.error(`\nFAIL ${name}`);
    console.error(error?.stack || error);
  }
}

if (failed) {
  console.error(`\n${failed} of ${files.length} test files failed`);
  process.exitCode = 1;
} else {
  console.log(`\n${files.length} test files passed`);
}
