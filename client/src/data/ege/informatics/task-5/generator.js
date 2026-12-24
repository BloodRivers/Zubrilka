const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (items) => items[randomInt(0, items.length - 1)];

const bin = (n) => n.toString(2);
const tern = (n) => n.toString(3);
const digitSum = (s) => [...s].reduce((sum, d) => sum + Number(d), 0);
// N перебирается до этой границы. Во всех правилах R >= N, поэтому ответы внутри неё.
const LIMIT = 2000;

// Типы из открытого банка ФИПИ. examples: два числа N для примера в условии.
export const RULES = {
  parity: [
    {
      base: 2,
      steps: ["Если N чётное, слева и справа к записи дописывают по две единицы.", "Если N нечётное, справа дописывают два нуля, а слева одну единицу."],
      apply: (n, s) => (n % 2 === 0 ? `11${s}11` : `1${s}00`),
      examples: [13, 6],
    },
    {
      base: 2,
      steps: ["Если N чётное, справа к записи дописывают два нуля, а слева единицу.", "Если N нечётное, справа дописывают сумму цифр записи в двоичном виде."],
      apply: (n, s) => (n % 2 === 0 ? `1${s}00` : s + bin(digitSum(s))),
      examples: [4, 13],
    },
    {
      base: 2,
      steps: ["Если N чётное, справа к записи дописывают ноль, а слева единицу.", "Если N нечётное, слева и справа дописывают по две единицы."],
      apply: (n, s) => (n % 2 === 0 ? `1${s}0` : `11${s}11`),
      examples: [13, 6],
    },
    {
      base: 2,
      steps: ["Если N чётное, слева к записи дописывают 10.", "Если N нечётное, слева дописывают 1, а справа 01."],
      apply: (n, s) => (n % 2 === 0 ? `10${s}` : `1${s}01`),
      examples: [4, 5],
    },
    {
      base: 2,
      steps: ["Если N чётное, справа к записи дописывают 00.", "Если N нечётное, справа дописывают 11."],
      apply: (n, s) => s + (n % 2 === 0 ? "00" : "11"),
      examples: [9, 6],
    },
    {
      base: 2,
      steps: ["Если N чётное, справа к записи дописывают 01.", "Если N нечётное, справа дописывают 10."],
      apply: (n, s) => s + (n % 2 === 0 ? "01" : "10"),
      examples: [4, 7],
    },
    {
      base: 2,
      steps: ["Если N чётное, справа к записи дописывают 10.", "Если N нечётное, справа дописывают 01."],
      apply: (n, s) => s + (n % 2 === 0 ? "10" : "01"),
      examples: [9, 12],
    },
  ],
  digitSum: [
    {
      base: 2,
      steps: ["Справа к записи дописывают остаток от деления суммы её цифр на 2.", "С новой записью ещё раз делают то же самое."],
      apply: (n, s) => {
        const first = s + (digitSum(s) % 2);
        return first + (digitSum(first) % 2);
      },
      examples: [12, 7],
    },
  ],
  divisible: [
    {
      base: 2,
      steps: ["Если N делится на 3, к записи дописывают три её последние цифры.", "Иначе остаток от деления N на 3 умножают на 3, переводят в двоичную систему и дописывают справа."],
      apply: (n, s) => s + (n % 3 === 0 ? s.slice(-3) : bin((n % 3) * 3)),
      examples: [12, 4],
    },
  ],
  replace: [
    {
      base: 2,
      steps: ["Если сумма цифр записи чётная, справа дописывают 0, затем два левых разряда заменяют на 10.", "Если сумма цифр нечётная, справа дописывают 1, затем два левых разряда заменяют на 11."],
      apply: (n, s) => (digitSum(s) % 2 === 0 ? `10${`${s}0`.slice(2)}` : `11${`${s}1`.slice(2)}`),
      examples: [6, 4],
    },
  ],
  ternary: [
    {
      base: 3,
      steps: ["Если N делится на 3, к записи дописывают две её последние цифры.", "Иначе остаток от деления N на 3 умножают на 5, переводят в троичную систему и дописывают справа."],
      apply: (n, s) => s + (n % 3 === 0 ? s.slice(-2) : tern((n % 3) * 5)),
      examples: [11, 12],
    },
    {
      base: 3,
      steps: ["Если N делится на 3, к записи слева дописывают 1, а справа 02.", "Иначе остаток от деления N на 3 умножают на 5, переводят в троичную систему и дописывают справа."],
      apply: (n, s) => (n % 3 === 0 ? `1${s}02` : s + tern((n % 3) * 5)),
      examples: [11, 12],
    },
  ],
};

export const transform = (rule, n) => parseInt(rule.apply(n, n.toString(rule.base)), rule.base);

const QUESTIONS = [
  { find: "N", dir: "min", test: (r, x) => r > x, text: (x) => `Укажите минимальное число N, после обработки которого получается R, большее ${x}.` },
  { find: "N", dir: "min", test: (r, x) => r >= x, text: (x) => `Укажите минимальное число N, после обработки которого получается R, не меньшее ${x}.` },
  { find: "N", dir: "max", test: (r, x) => r < x, text: (x) => `Укажите максимальное число N, после обработки которого получается R, меньшее ${x}.` },
  { find: "N", dir: "max", test: (r, x) => r <= x, text: (x) => `Укажите максимальное число N, после обработки которого получается R, не превышающее ${x}.` },
  { find: "R", dir: "min", test: (r, x) => r > x, text: (x) => `Укажите минимальное число R, больше ${x}, которое может получиться в результате работы алгоритма.` },
  { find: "R", dir: "max", test: (r, x) => r <= x, text: (x) => `Укажите максимальное число R, не превышающее ${x}, которое может получиться в результате работы алгоритма.` },
];

export function solve(rule, question, x) {
  const found = [];
  for (let n = 1; n <= LIMIT; n += 1) {
    const r = transform(rule, n);
    if (question.test(r, x)) found.push(question.find === "N" ? n : r);
  }
  return question.dir === "min" ? Math.min(...found) : Math.max(...found);
}

function baseTask(rules) {
  const rule = pick(rules);
  const question = pick(QUESTIONS);
  const target = transform(rule, randomInt(12, 120)) + randomInt(-3, 3);
  const name = rule.base === 2 ? "двоичную" : "троичную";
  const example = rule.examples
    .map((n) => {
      const r = transform(rule, n);
      return `число ${n} (${n.toString(rule.base)}) превращается в ${r} (${r.toString(rule.base)})`;
    })
    .join(", а ");
  return {
    answer: solve(rule, question, target),
    target,
    intro: "На вход алгоритма подаётся натуральное число N. Алгоритм строит по нему новое число R так:",
    steps: [`Строит ${name} запись числа N.`, ...rule.steps, "Переводит полученную запись в десятичную систему. Это число R."],
    example: `Например, ${example}.`,
    question: question.text(target),
  };
}

function decimalProducts(n) {
  const digits = String(n).split("").map(Number);
  const products = [digits[0] * digits[1], digits[1] * digits[2]].sort((a, b) => a - b);
  return Number(products.join(""));
}

function decimalTask() {
  const target = decimalProducts(randomInt(100, 999));
  const candidates = Array.from({ length: 900 }, (_, i) => i + 100).filter((n) => decimalProducts(n) === target);
  const mode = pick(["min", "max"]);
  return {
    answer: mode === "min" ? Math.min(...candidates) : Math.max(...candidates),
    target,
    intro: "Автомат получает на вход трёхзначное число и строит по нему новое так:",
    steps: ["Перемножает первую и вторую цифры, а также вторую и третью цифры.", "Записывает два произведения друг за другом в порядке неубывания, без разделителей."],
    example: "Например, для числа 631 произведения равны 18 и 3. Результат: 318.",
    question: `Укажите ${mode === "min" ? "наименьшее" : "наибольшее"} число, при обработке которого автомат выдаст ${target}.`,
  };
}

const variants = [...Object.values(RULES).map((rules) => () => baseTask(rules)), decimalTask];

export function generateTask5() {
  const task = pick(variants)();
  return { ...task, id: `${Date.now()}-${Math.random()}` };
}

export function checkTask5(value, task) {
  return Number.isInteger(value) && value === task.answer;
}
