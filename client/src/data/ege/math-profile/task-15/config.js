import { MATH_INEQUALITIES_THEORY, MATH_INEQUALITY_BANK } from "./index.js";

export const MATH_INEQUALITIES_TASK = {
  taskNumber: 15,
  namespace: "inequality",
  itemField: "inequality",
  showInterval: false,
  legacyBoardFallback: false,
  bankFile: "client/src/data/ege/math-profile/task-15/bank.js",
  formulaSearchLabel: "приёмам решения",
  forms: {
    one: "неравенство",
    oneGen: "неравенства",
    many: "неравенства",
    manyGen: "неравенств",
  },
  bank: MATH_INEQUALITY_BANK,
  theory: MATH_INEQUALITIES_THEORY,
};
