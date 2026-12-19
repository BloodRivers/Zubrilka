import assert from "node:assert/strict";
import { trainerPath } from "../src/data/ege/trainers.js";

assert.equal(trainerPath("math-equations"), "/ege/math-profile/task-13");
assert.equal(trainerPath("math-inequalities"), "/ege/math-profile/task-15");
assert.equal(trainerPath("n-nn"), "/ege/russian/task-15/n-nn");
