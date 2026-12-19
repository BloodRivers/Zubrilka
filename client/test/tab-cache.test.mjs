import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(`../src/screens/${name}`, import.meta.url), "utf8");

for (const name of ["Subjects.jsx", "Library.jsx", "Account.jsx"]) {
  const source = read(name);
  assert.match(source, /getCachedScreen\(/, `${name}: must read cached snapshot`);
  assert.match(source, /setCachedScreen\(/, `${name}: must store fetched snapshot`);
  assert.doesNotMatch(source, /useState\(true\)[\s\S]{0,80}loading/, `${name}: cached tab must not start in loading state`);
}
