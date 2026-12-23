const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (items) => items[randomInt(0, items.length - 1)];

function toBase(n, base) {
  if (n === 0) return "0";
  let result = "";
  while (n > 0) {
    result = String(n % base) + result;
    n = Math.floor(n / base);
  }
  return result;
}

function decimalProducts(n) {
  const digits = String(n).split("").map(Number);
  const products = [digits[0] * digits[1], digits[1] * digits[2]].sort((a, b) => a - b);
  return Number(products.join(""));
}

const variants = [
  () => {
    const appendEven = pick(["0", "1", "10", "11"]);
    const appendOdd = pick(["0", "1", "10", "11"]);
    const transform = (n) => {
      const binary = n.toString(2);
      const result = binary + (n % 2 === 0 ? appendEven : appendOdd);
      return parseInt(result, 2);
    };
    const source = randomInt(1, 200);
    const result = transform(source);
    const candidates = Array.from({ length: 200 }, (_, i) => i + 1).filter((n) => transform(n) === result);
    const mode = pick(["min", "max"]);
    const answer = mode === "min" ? Math.min(...candidates) : Math.max(...candidates);
    return {
      answer,
      target: result,
      intro: "На вход алгоритма подаётся натуральное число N. Алгоритм строит по нему новое число:",
      steps: [`Переводит N в двоичную запись.`, `Если N чётное, справа дописывает «${appendEven}», иначе — «${appendOdd}».`, "Переводит полученную запись обратно в десятичную систему."],
      example: `Для N = 6 алгоритм получает результат ${transform(6)}.`,
      question: `Укажите ${mode === "min" ? "наименьшее" : "наибольшее"} N, при котором результат равен ${result}.`,
      starter: `def transform(n):\n    binary = bin(n)[2:]\n    if n % 2 == 0:\n        binary += '${appendEven}'\n    else:\n        binary += '${appendOdd}'\n    return int(binary, 2)\n\nfor n in range(1, 201):\n    if transform(n) == TARGET:\n        print(n)`,
    };
  },
  () => {
    const evenSuffix = pick(["0", "00", "10", "11"]);
    const oddSuffix = pick(["1", "01", "10"]);
    const transform = (n) => {
      const binary = n.toString(2);
      return parseInt(binary + (binary.split("").reduce((sum, digit) => sum + Number(digit), 0) % 2 === 0 ? evenSuffix : oddSuffix), 2);
    };
    const source = randomInt(10, 180);
    const result = transform(source);
    const candidates = Array.from({ length: 200 }, (_, i) => i + 1).filter((n) => transform(n) === result);
    const answer = Math.min(...candidates);
    return {
      answer,
      target: result,
      intro: "На вход алгоритма подаётся натуральное число N. Алгоритм строит по нему новое число:",
      steps: ["Переводит N в двоичную запись и находит сумму её цифр.", `Если сумма чётная, справа дописывает «${evenSuffix}», иначе — «${oddSuffix}».`, "Переводит полученную запись обратно в десятичную систему."],
      example: "Для N = 13 двоичная запись — 1101, сумма цифр — 3.",
      question: `Укажите минимальное N, при котором результат равен ${result}.`,
      starter: `def transform(n):\n    binary = bin(n)[2:]\n    digit_sum = sum(map(int, binary))\n    if digit_sum % 2 == 0:\n        binary += '${evenSuffix}'\n    else:\n        binary += '${oddSuffix}'\n    return int(binary, 2)\n\nfor n in range(1, 201):\n    if transform(n) == TARGET:\n        print(n)\n        break`,
    };
  },
  () => {
    const multiplier = randomInt(2, 8);
    const suffix = pick(["0", "1", "10", "11"]);
    const transform = (n) => {
      const binary = n.toString(2);
      if (n % 3 === 0) return parseInt(binary + suffix, 2);
      return parseInt(binary + (n % 3 * multiplier).toString(2), 2);
    };
    const source = randomInt(10, 150);
    const target = transform(source);
    const limit = randomInt(150, 260);
    const candidates = Array.from({ length: limit }, (_, i) => i + 1).filter((n) => transform(n) >= target);
    const answer = Math.min(...candidates);
    return {
      answer,
      target,
      intro: "На вход алгоритма подаётся натуральное число N. Алгоритм строит по нему новое число:",
      steps: ["Переводит N в двоичную запись.", `Если N делится на 3, справа дописывает «${suffix}».`, `Иначе умножает остаток от деления N на 3 на ${multiplier}, переводит результат в двоичную запись и дописывает справа.`, "Переводит полученную запись обратно в десятичную систему."],
      example: `Например, при N = 10 остаток от деления на 3 равен 1; к двоичной записи дописывается запись числа ${multiplier}.`,
      question: `Укажите минимальное N, для которого результат не меньше ${target}.`,
      starter: `def transform(n):\n    binary = bin(n)[2:]\n    if n % 3 == 0:\n        binary += '${suffix}'\n    else:\n        binary += bin((n % 3) * ${multiplier})[2:]\n    return int(binary, 2)\n\nfor n in range(1, ${limit + 1}):\n    if transform(n) >= TARGET:\n        print(n)\n        break`,
    };
  },
  () => {
    const multiplier = randomInt(2, 7);
    const suffix = pick(["0", "1", "2", "10", "12"]);
    const transform = (n) => {
      const ternary = toBase(n, 3);
      if (n % 3 === 0) return parseInt(ternary + suffix, 3);
      return parseInt(ternary + toBase((n % 3) * multiplier, 3), 3);
    };
    const source = randomInt(10, 100);
    const target = transform(source);
    const limit = randomInt(100, 180);
    const candidates = Array.from({ length: limit }, (_, i) => i + 1).filter((n) => transform(n) >= target);
    const answer = Math.min(...candidates);
    return {
      answer,
      target,
      intro: "На вход алгоритма подаётся натуральное число N. Алгоритм строит по нему новое число:",
      steps: ["Переводит N в троичную запись.", `Если N делится на 3, справа дописывает «${suffix}».`, `Иначе умножает остаток от деления N на 3 на ${multiplier}, переводит результат в троичную запись и дописывает справа.`, "Переводит полученную запись обратно в десятичную систему."],
      example: `Например, 11 в десятичной системе — это 102 в троичной.`,
      question: `Укажите минимальное N, для которого результат не меньше ${target}.`,
      starter: `def to_base3(n):\n    if n == 0:\n        return '0'\n    result = ''\n    while n > 0:\n        result = str(n % 3) + result\n        n //= 3\n    return result\n\ndef transform(n):\n    ternary = to_base3(n)\n    if n % 3 == 0:\n        ternary += '${suffix}'\n    else:\n        ternary += to_base3((n % 3) * ${multiplier})\n    return int(ternary, 3)\n\nfor n in range(1, ${limit + 1}):\n    if transform(n) >= TARGET:\n        print(n)\n        break`,
    };
  },
  () => {
    const source = randomInt(100, 999);
    const target = decimalProducts(source);
    const candidates = Array.from({ length: 900 }, (_, i) => i + 100).filter((n) => decimalProducts(n) === target);
    const mode = pick(["min", "max"]);
    return {
      answer: mode === "min" ? Math.min(...candidates) : Math.max(...candidates),
      target,
      intro: "Автомат получает на вход трёхзначное число и строит по нему новое:",
      steps: ["Перемножает первую и вторую цифры, а также вторую и третью цифры.", "Записывает полученные произведения подряд в порядке неубывания, без разделителей."],
      example: "Для исходного числа 631 произведения равны 6 × 3 = 18 и 3 × 1 = 3. Результат — 318.",
      question: `Укажите ${mode === "min" ? "наименьшее" : "наибольшее"} число, при обработке которого автомат выдаст ${target}.`,
      starter: `def transform(n):\n    a = n // 100\n    b = n // 10 % 10\n    c = n % 10\n    first = a * b\n    second = b * c\n    first, second = sorted([first, second])\n    return int(str(first) + str(second))\n\nfor n in range(100, 1000):\n    if transform(n) == TARGET:\n        print(n)`,
    };
  },
];

export function generateTask5() {
  const task = pick(variants)();
  return { ...task, id: `${Date.now()}-${Math.random()}` };
}

export function checkTask5(value, task) {
  return Number.isInteger(value) && value === task.answer;
}
