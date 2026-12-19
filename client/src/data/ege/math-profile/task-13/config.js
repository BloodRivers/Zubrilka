import { MATH_EQUATION_BANK, MATH_EQUATIONS_THEORY } from "./index.js";

export const MATH_EQUATIONS_TASK = {
  taskNumber: 13,
  namespace: "equation",
  itemField: "equation",
  showInterval: true,
  legacyBoardFallback: true,
  bankFile: "client/src/data/ege/math-profile/task-13/bank.js",
  formulaSearchLabel: "формулам",
  forms: {
    one: "уравнение",
    oneGen: "уравнения",
    many: "уравнения",
    manyGen: "уравнений",
  },
  bank: MATH_EQUATION_BANK,
  theory: MATH_EQUATIONS_THEORY,
};
