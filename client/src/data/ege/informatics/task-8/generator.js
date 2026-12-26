// ЕГЭ, информатика, №8. Шаблоны повторяют формулировки открытого банка ФИПИ.
const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (items) => items[rand(0, items.length - 1)];
const sample = (items, amount) => {
  const rest = [...items];
  return Array.from({ length: amount }, () => rest.splice(rand(0, rest.length - 1), 1)[0]);
};

const WORDS = "Слова в алфавитном порядке";
const COUNT = "Подсчёт слов с ограничениями";
const DIGITS = "Числа в системах счисления";

const VOWELS = "АЕИОУЫЭЮЯ";
const SIZES = { 3: "трёх", 4: "четырёх", 5: "пяти", 6: "шести" };
const NUMERALS = { 8: "восьмеричных", 9: "девятеричных", 10: "десятичных", 16: "шестнадцатеричных" };
const SYSTEMS = { 8: "восьмеричной", 9: "девятеричной" };
const AMOUNT = { 1: "одну букву", 2: "две буквы" };

// Буквы в условии идут вразнобой, а список слов — по русскому алфавиту.
const sortLetters = (letters) => [...letters].sort((a, b) => a.localeCompare(b, "ru"));
const count = (word, symbol) => word.split(symbol).length - 1;
const enumerate = (items) =>
  items.length === 1 ? items[0] : `${items.slice(0, -1).join(", ")} или ${items.at(-1)}`;

/** Все слова длины length по порядку, нумерация с 1. */
function forEachWord(alphabet, length, visit) {
  let number = 0;
  const walk = (prefix) => {
    if (prefix.length === length) {
      number += 1;
      visit(prefix, number);
      return;
    }
    for (const symbol of alphabet) walk(prefix + symbol);
  };
  walk("");
}

function findNumber(alphabet, length, which, test) {
  let result = 0;
  forEachWord(alphabet, length, (word, number) => {
    if ((which === "last" || !result) && test(word, number)) result = number;
  });
  return result;
}

function countWords(alphabet, length, test) {
  let total = 0;
  forEachWord(alphabet, length, (word, number) => {
    if (test(word, number)) total += 1;
  });
  return total;
}

function listStart(alphabet, length) {
  return Array.from({ length: 6 }, (_, index) => {
    let value = index;
    let word = "";
    for (let i = 0; i < length; i += 1) {
      word = alphabet[value % alphabet.length] + word;
      value = Math.floor(value / alphabet.length);
    }
    return word;
  });
}

function wordTask(letters, length, question, answer) {
  return {
    type: WORDS,
    intro: `Все ${SIZES[length]}буквенные слова, составленные из букв ${letters.join(", ")}, записаны в алфавитном порядке и пронумерованы, начиная с 1.`,
    examples: listStart(sortLetters(letters), length),
    question,
    answer,
  };
}

const plainTask = (type, intro, question, answer) => ({ type, intro, examples: [], question, answer });

function countTask(letters, length, rule, test) {
  return plainTask(
    COUNT,
    `Вася составляет ${length}-буквенные слова, в которых есть только буквы ${letters.join(", ")}, ${rule} Словом считается любая допустимая последовательность букв, не обязательно осмысленная.`,
    "Сколько существует таких слов, которые может написать Вася?",
    countWords(letters, length, test),
  );
}

/** Числа без ведущего нуля в системе с основанием base. */
function countNumbers(base, length, test) {
  const alphabet = "0123456789ABCDEF".slice(0, base);
  return countWords(alphabet, length, (word) =>
    word[0] !== "0" && test([...word].map((digit) => parseInt(digit, base))));
}

export const TEMPLATES = {
  wordNumber(letters, word) {
    return wordTask(letters, word.length, `Под каким номером стоит слово ${word}?`,
      findNumber(sortLetters(letters), word.length, "first", (item) => item === word));
  },

  firstStartingWith(letters, length, letter) {
    return wordTask(letters, length,
      `Под каким номером в списке идёт первое слово, которое начинается с буквы ${letter}?`,
      findNumber(sortLetters(letters), length, "first", (word) => word[0] === letter));
  },

  parityNumber(letters, length, { which, parity, banned, letter, mode, amount }) {
    const rule = mode === "exact"
      ? `ровно ${AMOUNT[amount]} ${letter}`
      : `не менее ${amount === 1 ? "одной буквы" : "двух букв"} ${letter}`;
    return wordTask(letters, length,
      `Определите, под каким номером в этом списке стоит ${which === "first" ? "первое" : "последнее"} слово с ${parity ? "нечётным" : "чётным"} номером, которое не начинается с букв ${enumerate(banned)} и при этом содержит в своей записи ${rule}.`,
      findNumber(sortLetters(letters), length, which, (word, number) =>
        number % 2 === parity && !banned.includes(word[0]) &&
        (mode === "exact" ? count(word, letter) === amount : count(word, letter) >= amount)));
  },

  parityCount(letters, length, { banned, letter, mode, amount }) {
    const rule = mode === "exact" ? `ровно ${AMOUNT[amount]} ${letter}` : `не более одной буквы ${letter}`;
    return wordTask(letters, length,
      `Определите в этом списке количество слов с чётными номерами, которые не начинаются с буквы ${banned} и при этом содержат в своей записи ${rule}.`,
      countWords(sortLetters(letters), length, (word, number) =>
        number % 2 === 0 && word[0] !== banned &&
        (mode === "exact" ? count(word, letter) === amount : count(word, letter) <= 1)));
  },

  lastNoPair(letters, length, one, pair) {
    return wordTask(letters, length,
      `Под каким номером в списке идёт последнее слово, которое содержит ровно одну букву ${one} и не содержит букв ${pair}, стоящих рядом?`,
      findNumber(sortLetters(letters), length, "last",
        (word) => count(word, one) === 1 && !word.includes(pair + pair)));
  },

  lastWithout(letters, length, absent, double) {
    return wordTask(letters, length,
      `Под каким номером в списке идёт последнее слово, которое не содержит букв ${absent} и содержит ровно две буквы ${double}?`,
      findNumber(sortLetters(letters), length, "last",
        (word) => !word.includes(absent) && count(word, double) === 2));
  },

  lastLimited(letters, length, start, double, rare) {
    return wordTask(letters, length,
      `Под каким номером в списке стоит последнее слово, которое не начинается с буквы ${start}, содержит только две буквы ${double} и не более одной буквы ${rare}?`,
      findNumber(sortLetters(letters), length, "last",
        (word) => word[0] !== start && count(word, double) === 2 && count(word, rare) <= 1));
  },

  oneVowel(letters, length) {
    return countTask(letters, length,
      "причём в каждом слове есть ровно одна гласная буква и она встречается ровно 1 раз. Каждая из допустимых согласных букв может встречаться в слове любое количество раз или не встречаться совсем.",
      (word) => [...word].filter((symbol) => VOWELS.includes(symbol)).length === 1);
  },

  exactlyOnce(letters, length, letter) {
    return countTask(letters, length,
      `причём буква ${letter} используется в каждом слове ровно 1 раз. Каждая из других допустимых букв может встречаться в слове любое количество раз или не встречаться совсем.`,
      (word) => count(word, letter) === 1);
  },

  atMostOnce(letters, length, letter, start) {
    return countTask(letters, length,
      `причём буква ${letter} используется не более одного раза. Каждая из других допустимых букв может встречаться в слове любое количество раз или не встречаться совсем. Слово не должно начинаться с буквы ${start} и оканчиваться гласными буквами.`,
      (word) => count(word, letter) <= 1 && word[0] !== start && !VOWELS.includes(word.at(-1)));
  },

  alternating(base, length, divisibleBy5 = false) {
    return plainTask(DIGITS,
      `Рассматриваются ${NUMERALS[base]} ${SIZES[length]}значные числа${divisibleBy5 ? ", делящиеся на 5" : ""}, в которых все цифры различны и никакие две чётные или две нечётные цифры не стоят рядом.`,
      "Сколько существует таких чисел?",
      countNumbers(base, length, (d) =>
        new Set(d).size === d.length &&
        d.every((digit, i) => i === 0 || digit % 2 !== d[i - 1] % 2) &&
        (!divisibleBy5 || d.at(-1) % 5 === 0)));
  },

  restrictedEnds(base, length, { last, digit, mode, amount }) {
    const rule = mode === "atLeast"
      ? "не менее двух цифр"
      : amount === 1 ? "не более одной цифры" : "не более двух цифр";
    return plainTask(DIGITS,
      `Рассматриваются ${NUMERALS[base]} ${SIZES[length]}значные числа, которые не начинаются с нечётных цифр, не оканчиваются цифрами ${enumerate(last)}, а также содержат в своей записи ${rule} ${digit}.`,
      "Определите количество таких чисел.",
      countNumbers(base, length, (d) => {
        const found = d.filter((item) => item === digit).length;
        return d[0] % 2 === 0 && !last.includes(d.at(-1)) &&
          (mode === "atLeast" ? found >= amount : found <= amount);
      }));
  },

  /** neighbors: "odd" или список запрещённых соседних цифр. */
  loneDigit(base, length, digit, neighbors) {
    const banned = (item) => (neighbors === "odd" ? item % 2 === 1 : neighbors.includes(item));
    const rule = neighbors === "odd"
      ? `никакая нечётная цифра не стоит рядом с цифрой ${digit}`
      : `никакая из цифр ${neighbors.join(", ")} не стоит рядом с цифрой ${digit}`;
    return plainTask(DIGITS,
      `Рассматриваются ${SIZES[length]}значные числа, записанные в ${SYSTEMS[base]} системе счисления, в записи которых ровно одна цифра ${digit}, при этом ${rule}.`,
      "Определите количество таких чисел.",
      countNumbers(base, length, (d) => {
        const at = d.indexOf(digit);
        if (at === -1 || d.lastIndexOf(digit) !== at) return false;
        return ![d[at - 1], d[at + 1]].some((item) => item !== undefined && banned(item));
      }));
  },
};

const SETS = ["ТЕОРИЯ", "СТРОКА", "АКЦЕНТ", "МАНГУСТ", "АПРЕЛЬ", "ЦИТРУС", "ПЯТНИЦА", "МУЖЧИНА"];
const SMALL_SETS = ["МАРТ", "ИЗБА", "ВОЛОС", "ФОКУС", "КЛНТЭ", "ПИТОН", "ЛЕМУР", "ГЕПАРД"];
const unique = (text) => [...new Set(text)];
const randomWord = (letters, length) => Array.from({ length }, () => pick(letters)).join("");

const WORD_TASKS = [
  () => {
    const letters = unique(pick(SMALL_SETS));
    return TEMPLATES.wordNumber(letters, randomWord(letters, rand(4, letters.length > 5 ? 5 : 6)));
  },
  () => {
    const letters = unique(pick(SMALL_SETS));
    return TEMPLATES.firstStartingWith(letters, rand(3, 5), pick(sortLetters(letters).slice(1)));
  },
  () => {
    const letters = unique(pick(SETS));
    const amount = rand(1, 2);
    const mode = pick(["exact", "atLeast"]);
    const [letter, ...banned] = sample(letters, 4);
    return TEMPLATES.parityNumber(letters, rand(5, 6),
      { which: pick(["first", "last"]), parity: rand(0, 1), banned: banned.slice(0, rand(2, 3)), letter, mode, amount });
  },
  () => {
    const letters = unique(pick(SETS));
    const [letter, banned] = sample(letters, 2);
    const mode = pick(["exact", "atMost"]);
    return TEMPLATES.parityCount(letters, rand(5, 6), { banned, letter, mode, amount: mode === "exact" ? 2 : 1 });
  },
  () => {
    const letters = unique(pick(SETS));
    return TEMPLATES.lastNoPair(letters, 5, ...sample(letters, 2));
  },
  () => {
    const letters = unique(pick(SETS));
    return TEMPLATES.lastWithout(letters, 5, ...sample(letters, 2));
  },
  () => {
    const letters = unique(pick(SETS));
    return TEMPLATES.lastLimited(letters, rand(5, 6), ...sample(letters, 3));
  },
];

const COUNT_TASKS = [
  () => TEMPLATES.oneVowel(unique(pick(["ПАУК", "ЗИМА", "КРОТ", "СЛОН", "ВОЛК"])), rand(4, 6)),
  () => {
    const letters = unique(pick(["БЕЛКА", "КОТ", "ВОЛ", "ВОЛК", "СТУЛ", "ЖИРАФ", "ШКОЛА"]));
    return TEMPLATES.exactlyOnce(letters, rand(3, 6), pick(letters));
  },
  () => {
    const letters = unique(pick(["ВИШНЯ", "БАНКИР", "СОЛНЦЕ"]));
    const [letter, start] = sample(letters.filter((item) => !VOWELS.includes(item)), 2);
    return TEMPLATES.atMostOnce(letters, rand(5, 6), letter, start);
  },
];

const DIGIT_TASKS = [
  () => {
    const [base, length] = pick([[10, 4], [10, 5], [16, 4], [8, 4], [8, 5]]);
    return TEMPLATES.alternating(base, length, base === 10 && Math.random() < 0.4);
  },
  () => {
    const base = pick([8, 9]);
    const mode = pick(["atMost", "atLeast"]);
    return TEMPLATES.restrictedEnds(base, rand(5, 6), {
      last: sample(Array.from({ length: base - 1 }, (_, i) => i + 1), 2).sort((a, b) => a - b),
      digit: rand(1, base - 1),
      mode,
      amount: mode === "atLeast" ? 2 : rand(1, 2),
    });
  },
  () => {
    const base = pick([8, 9]);
    const digit = rand(1, base - 1);
    const others = Array.from({ length: base }, (_, i) => i).filter((item) => item !== digit);
    const neighbors = Math.random() < 0.5 ? "odd" : sample(others, 4).sort((a, b) => a - b);
    return TEMPLATES.loneDigit(base, 5, digit, neighbors);
  },
];

// Доли тем — как в банке ФИПИ: 43, 18 и 13 заданий.
export function generateTask8() {
  const roll = rand(1, 74);
  const group = roll <= 43 ? WORD_TASKS : roll <= 61 ? DIGIT_TASKS : COUNT_TASKS;
  const make = pick(group);
  let task = make();
  while (!task.answer) task = make();
  return task;
}

export function checkTask8(value, task) {
  return Number.isInteger(value) && value === task.answer;
}
