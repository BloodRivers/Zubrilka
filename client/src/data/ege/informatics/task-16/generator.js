const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (items) => items[randomInt(0, items.length - 1)];
const task = (kind, condition, question, answer) => ({ kind, condition, question, answer: String(answer) });

const HEADER = "Алгоритм вычисления функции F(n), где n — натуральное число, задан следующими соотношениями:\n";
const HEADER_NONNEG = "Алгоритм вычисления функции F(n), где n — целое неотрицательное число, задан следующими соотношениями:\n";
const HEADER_INT = "Алгоритм вычисления функции F(n), где n — целое число, задан следующими соотношениями:\n";
const HEADER_TWO = "Алгоритм вычисления функций F(n) и G(n), где n — целое число, задан следующими соотношениями:\n";

const smallAlternating = (n = randomInt(15, 36)) => {
  const f = new Map([[1, 1n], [2, 1n]]);
  for (let k = 3; k <= n; k += 1) {
    f.set(k, k % 2 ? 2n * f.get(k - 1) - f.get(k - 2) : f.get(k - 2) - f.get(k - 1));
  }
  return task("small",
    HEADER +
    "F(n) = 1 при n < 3;\n" +
    "F(n) = F(n − 2) − F(n − 1), если n > 2 и при этом n чётно;\n" +
    "F(n) = 2 × F(n − 1) − F(n − 2), если n > 2 и при этом n нечётно.",
    `Чему равно значение функции F(${n})?`,
    f.get(n));
};

const smallDouble = (n = randomInt(18, 30)) => {
  const f = new Map([[0, 0n], [1, 0n]]);
  for (let k = 2; k <= n; k += 1) {
    f.set(k, k % 2 ? 2n * BigInt(k) + f.get(k - 1) : 2n * f.get(k - 1));
  }
  return task("small",
    HEADER_NONNEG +
    "F(n) = 0 при n ≤ 1;\n" +
    "F(n) = 2 × n + F(n − 1), если n > 1 и при этом n нечётно;\n" +
    "F(n) = 2 × F(n − 1), если n > 1 и при этом n чётно.",
    `Чему равно значение функции F(${n})?`,
    f.get(n));
};

const smallLinear = (n = randomInt(28, 40)) => {
  const f = new Map([[1, 1n], [2, 1n]]);
  for (let k = 3; k <= n; k += 1) {
    f.set(k, k % 2 ? f.get(k - 2) + 2n * BigInt(k) - 2n : f.get(k - 1) + BigInt(k) - 1n);
  }
  return task("small",
    HEADER +
    "F(n) = 1 при n < 3;\n" +
    "F(n) = F(n − 1) + n − 1, если n > 2 и при этом n чётно;\n" +
    "F(n) = F(n − 2) + 2 × n − 2, если n > 2 и при этом n нечётно.",
    `Чему равно значение функции F(${n})?`,
    f.get(n));
};

const smallMixed = (n = 2 * randomInt(10, 14)) => {
  const f = new Map([[1, 1n]]);
  for (let k = 2; k <= n; k += 1) {
    f.set(k, k % 2 ? 2n * f.get(k - 2) : BigInt(k) + f.get(k - 1));
  }
  return task("small",
    HEADER +
    "F(n) = 1 при n = 1;\n" +
    "F(n) = n + F(n − 1), если n чётно;\n" +
    "F(n) = 2 × F(n − 2), если n > 1 и при этом n нечётно.",
    `Чему равно значение функции F(${n})?`,
    f.get(n));
};

const smallDivide = (n = 2 * randomInt(10, 15)) => {
  const f = new Map([[0, 0n], [1, 0n]]);
  for (let k = 2; k <= n; k += 1) {
    f.set(k, k % 2 ? 2n * f.get(k - 1) + 2n : BigInt(k) / 2n + f.get(k - 1));
  }
  return task("small",
    HEADER_NONNEG +
    "F(n) = 0 при n ≤ 1;\n" +
    "F(n) = 2 × F(n − 1) + 2, если n > 1 и при этом n нечётно;\n" +
    "F(n) = n / 2 + F(n − 1), если n > 1 и при этом n чётно.\n\n" +
    "Примечание. При вычислении значения F(n) используется операция целочисленного деления.",
    `Чему равно значение функции F(${n})?`,
    f.get(n));
};

const FACTORIAL_FORMS = [
  {
    multiplier: 2,
    text: (n) => `(3 × F(${n + 2}) + F(${n + 1})) / F(${n})`,
    answer: (ratio) => 3n * ratio(2) + ratio(1),
  },
  {
    multiplier: 1,
    text: (n) => `(3 × F(${n + 2}) + F(${n + 1})) / F(${n})`,
    answer: (ratio) => 3n * ratio(2) + ratio(1),
  },
  {
    multiplier: 2,
    text: (n) => `(F(${n + 2}) − F(${n + 1})) / F(${n})`,
    answer: (ratio) => ratio(2) - ratio(1),
  },
  {
    multiplier: 1,
    text: (n) => `(F(${n + 2}) / 4 + F(${n + 1})) / F(${n})`,
    answer: (ratio) => ratio(2) / 4n + ratio(1),
  },
];

const factorialQuotient = (formIndex = randomInt(0, FACTORIAL_FORMS.length - 1), n) => {
  const form = FACTORIAL_FORMS[formIndex];
  const argument = n ?? (formIndex === 3 ? 4 * randomInt(500, 1500) + 2 : randomInt(2000, 6000));
  const m = BigInt(form.multiplier);
  const ratio = (k) => {
    let product = 1n;
    for (let i = 1; i <= k; i += 1) product *= m * BigInt(argument + i);
    return product;
  };
  return task("large",
    HEADER +
    "F(n) = 1 при n = 1;\n" +
    `F(n) = ${form.multiplier === 2 ? "2 × n × F(n − 1)" : "n × F(n − 1)"}, если n > 1.`,
    `Чему равно значение выражения ${form.text(argument)}?`,
    form.answer(ratio));
};

const prefixDifference = (base = pick([1, 6, 10, 3, 7]), n = randomInt(2000, 3000), gap = randomInt(2, 4)) => {
  const fromOne = base === 1;
  let answer = 0n;
  for (let k = n - gap + 1; k <= n; k += 1) answer += BigInt(k);
  return task("large",
    HEADER +
    `F(n) = ${base} при ${fromOne ? "n = 1" : `n < ${base + 1}`};\n` +
    `F(n) = n + F(n − 1), если ${fromOne ? "n > 1" : `n ≥ ${base + 1}`}.`,
    `Чему равно значение выражения F(${n}) − F(${n - gap})?`,
    answer);
};

const tripleQuotient = (p = randomInt(300, 900), q = randomInt(300, 900)) => {
  const a = p * q;
  const b = a - 3;
  const c = a - 6;
  // F(b) = a × F(c), F(a) = (a + 3) × F(b), а p делит a
  const answer = (BigInt(a + 3) * BigInt(a)) / BigInt(p) - BigInt(q) * BigInt(a);
  return task("large",
    HEADER_INT +
    "F(n) = 1, если n < 10;\n" +
    "F(n) = (n + 3) × F(n − 3), если n ≥ 10.",
    `Чему равно значение выражения (F(${a}) / ${p} − ${q} × F(${b})) / F(${c})?`,
    answer);
};

const reverseStepSum = (boundary = 2 * randomInt(1000, 1250) + 1, start = 2 * randomInt(40, 120)) => {
  const f = new Map([[boundary, BigInt(boundary)], [boundary + 1, BigInt(boundary + 1)]]);
  for (let k = boundary - 1; k >= start - 1; k -= 1) f.set(k, 2n * BigInt(k) + f.get(k + 2));
  return task("large",
    HEADER +
    `F(n) = n при n ≥ ${boundary};\n` +
    `F(n) = n × 2 + F(n + 2), если n < ${boundary}.`,
    `Чему равно значение выражения F(${start}) − F(${start - 1})?`,
    f.get(start) - f.get(start - 1));
};

const stepTwoSum = (base = randomInt(1, 8), n = 2 * randomInt(1000, 1500), gap = pick([4, 6])) => {
  const f = new Map();
  for (let k = 1; k <= n; k += 1) f.set(k, k < 3 ? BigInt(base) : BigInt(k) + f.get(k - 2));
  return task("large",
    HEADER +
    `F(n) = ${base} при n < 3;\n` +
    "F(n) = n + F(n − 2), если n ≥ 3.",
    `Чему равно значение выражения F(${n}) − F(${n - gap})?`,
    f.get(n) - f.get(n - gap));
};

const TWO_FUNCTION_PRESETS = [
  {
    rule: "3 × G(n − 3) + 7",
    value: (g, n) => 3n * g(n - 3) + 7n,
    base: "n + 2",
    baseValue: (v) => BigInt(v + 2),
    operator: "≤",
    recursiveOperator: ">",
    threshold: 20,
    step: 3,
    min: 15000,
    max: 40000,
  },
  {
    rule: "2 × G(n) + G(n − 1)",
    value: (g, n) => 2n * g(n) + g(n - 1),
    base: "n",
    baseValue: (v) => BigInt(v),
    operator: "≤",
    recursiveOperator: ">",
    threshold: 10,
    step: 2,
    min: 15000,
    max: 40000,
  },
  {
    rule: "2 × (G(n − 3) + 8)",
    value: (g, n) => 2n * (g(n - 3) + 8n),
    base: "2 × n",
    baseValue: (v) => 2n * BigInt(v),
    operator: "<",
    recursiveOperator: "≥",
    threshold: 10,
    step: 2,
    min: 12000,
    max: 30000,
  },
];

const twoFunction = (preset, n) => {
  const argument = n ?? randomInt(preset.min, preset.max);
  const g = (value) => {
    let current = value;
    let steps = 0n;
    while (preset.operator === "≤" ? current > preset.threshold : current >= preset.threshold) {
      current -= preset.step;
      steps += 1n;
    }
    return preset.baseValue(current) + steps;
  };
  return task("functions",
    HEADER_TWO +
    `F(n) = ${preset.rule};\n` +
    `G(n) = ${preset.base}, если n ${preset.operator} ${preset.threshold};\n` +
    `G(n) = G(n − ${preset.step}) + 1, если n ${preset.recursiveOperator} ${preset.threshold}.`,
    `Чему равно значение функции F(${argument})?`,
    preset.value(g, argument));
};

export const TEMPLATES = {
  smallAlternating,
  smallDouble,
  smallLinear,
  smallMixed,
  smallDivide,
  factorialQuotient,
  prefixDifference,
  tripleQuotient,
  reverseStepSum,
  stepTwoSum,
  twoFunctionP: (n) => twoFunction(TWO_FUNCTION_PRESETS[0], n),
  twoFunctionQ: (n) => twoFunction(TWO_FUNCTION_PRESETS[1], n),
  twoFunctionR: (n) => twoFunction(TWO_FUNCTION_PRESETS[2], n),
};

const generators = Object.values(TEMPLATES);

export function generateTask16() {
  return { ...pick(generators)(), id: `${Date.now()}-${Math.random()}` };
}

export function checkTask16(value, task) {
  return /^-?\d+$/.test(String(value).trim()) && String(value).trim() === task.answer;
}
