const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (a) => a[randomInt(0, a.length - 1)];

const DISTRICTS = {
  "Центральный": ["просп. Мира", "ул. Гагарина"],
  "Промышленный": ["ул. Металлургов", "Заводская ул."],
  "Заречный": ["Колхозная ул.", "Речная ул."],
};
// [отдел, название, вид в родительном падеже, граммы, цена]
const GOODS = [
  ["Конфеты", "Карамель мятная", "карамели", 250, 60],
  ["Конфеты", "Карамель вишнёвая", "карамели", 500, 110],
  ["Конфеты", "Карамель молочная", "карамели", 1000, 205],
  ["Конфеты", "Зефир ванильный", "зефира", 800, 239],
  ["Конфеты", "Зефир лимонный", "зефира", 500, 179],
  ["Конфеты", "Зефир клюквенный", "зефира", 250, 99],
  ["Конфеты", "Мармелад яблочный", "мармелада", 300, 120],
  ["Конфеты", "Мармелад клубничный", "мармелада", 500, 190],
  ["Конфеты", "Мармелад апельсиновый", "мармелада", 250, 105],
  ["Конфеты", "Шоколад молочный", "шоколада", 100, 89],
  ["Конфеты", "Шоколад горький", "шоколада", 100, 109],
  ["Конфеты", "Шоколад с орехами", "шоколада", 200, 169],
  ["Конфеты", "Суфле ванильное", "суфле", 250, 138],
  ["Конфеты", "Суфле сливочное", "суфле", 500, 255],
  ["Печенье", "Печенье овсяное", "печенья", 400, 99],
  ["Печенье", "Печенье сдобное", "печенья", 250, 85],
  ["Печенье", "Печенье песочное", "печенья", 600, 149],
  ["Печенье", "Вафли сливочные", "вафель", 200, 70],
  ["Печенье", "Вафли шоколадные", "вафель", 300, 105],
  ["Печенье", "Вафли лимонные", "вафель", 150, 55],
  ["Печенье", "Пряники мятные", "пряников", 500, 95],
  ["Печенье", "Пряники медовые", "пряников", 400, 90],
  ["Печенье", "Пряники имбирные", "пряников", 350, 115],
];
const DAYS = [1, 3, 7, 9, 14, 20]; // июнь: поступление, продажа по очереди

function makeDb() {
  const stores = [];
  for (const [district, streets] of Object.entries(DISTRICTS))
    for (const street of streets)
      for (let i = 0; i < 3; i++)
        stores.push({ id: `M${stores.length + 1}`, district, street, address: `${street}, ${2 + i * 7 + randomInt(0, 5)}` });
  const goods = GOODS.map(([dept, name, kind, grams, price], i) => ({ art: i + 1, dept, name, kind, grams, price }));
  const moves = [];
  const stock = {};
  DAYS.forEach((day, d) => {
    const type = d % 2 === 0 ? "Поступление" : "Продажа";
    for (const s of stores)
      for (const g of goods) {
        const key = `${s.id}_${g.art}`;
        const qty = type === "Поступление" ? randomInt(10, 40) * 10 : randomInt(Math.floor(stock[key] / 2), stock[key]);
        stock[key] = (stock[key] || 0) + (type === "Поступление" ? qty : -qty);
        moves.push({ id: moves.length + 1, date: new Date(Date.UTC(2025, 5, day)), day, store: s.id, art: g.art, qty, type });
      }
  });
  return { stores, goods, moves };
}

const sum = (rows, f) => rows.reduce((a, r) => a + f(r), 0);
const weight = (rows) => Math.floor(sum(rows, (r) => r.qty * r.g.grams) / 1000);

// type: какие операции брать. null: обе.
const TYPES = [
  {
    type: "Поступление",
    text: (what, where, p) => `Определите общий вес (в кг) ${what}, поступивших в магазины ${where} ${p}. В ответе запишите целую часть числа.`,
    solve: weight,
  },
  {
    type: "Продажа",
    text: (what, where, p) => `Определите общий вес (в кг) ${what}, проданных магазинами ${where} ${p}. В ответе запишите целую часть числа.`,
    solve: weight,
  },
  {
    type: "Продажа",
    text: (what, where, p) => `Определите выручку (в рублях) от продажи ${what} в магазинах ${where} ${p}.`,
    solve: (rows) => sum(rows, (r) => r.qty * r.g.price),
  },
  {
    type: "Продажа",
    text: (what, where, p) => `Определите количество упаковок ${what}, проданных магазинами ${where} ${p}.`,
    solve: (rows) => sum(rows, (r) => r.qty),
  },
  {
    type: null,
    text: (what, where, p) => `Определите, на сколько увеличилось количество упаковок ${what} в магазинах ${where} ${p}.`,
    solve: (rows) => sum(rows, (r) => (r.type === "Поступление" ? r.qty : -r.qty)),
  },
];

/** Что искать: все виды или один товар. */
function pickGoods(goods) {
  if (Math.random() < 0.6) {
    const kind = pick([...new Set(goods.map((g) => g.kind))]);
    return { what: `всех видов ${kind}`, match: (g) => g.kind === kind };
  }
  const one = pick(goods);
  return { what: `товара «${one.name}»`, match: (g) => g === one };
}

/** Где искать: район или улица. */
function pickPlace() {
  const district = pick(Object.keys(DISTRICTS));
  if (Math.random() < 0.7) {
    const genitive = district.replace(/(ый|ий)$/, "ого");
    return { where: `${genitive} района`, match: (s) => s.district === district };
  }
  const street = pick(DISTRICTS[district]);
  return { where: `по адресу «${street}»`, match: (s) => s.street === street };
}

export function generateTask3() {
  const db = makeDb();
  const q = pick(TYPES);
  const what = pickGoods(db.goods);
  const place = pickPlace();
  // Разность считаем с 1 июня: тогда остаток не уходит в минус.
  const from = q.type ? pick([1, 7]) : 1;
  const to = pick(from === 1 ? [9, 15, 20] : [15, 20]);
  const goods = new Map(db.goods.map((g) => [g.art, g]));
  const ids = new Set(db.stores.filter(place.match).map((s) => s.id));
  const rows = db.moves
    .map((m) => ({ ...m, g: goods.get(m.art) }))
    .filter((m) => ids.has(m.store) && what.match(m.g) && m.day >= from && m.day <= to && (!q.type || m.type === q.type));
  return {
    db,
    question: q.text(what.what, place.where, `за период с ${from} по ${to} июня включительно`),
    answer: q.solve(rows),
    id: `${Date.now()}-${Math.random()}`,
  };
}

export const checkTask3 = (value, task) => Number.isInteger(value) && value === task.answer;

/** Листы для makeXlsx. */
export const toSheets = ({ stores, goods, moves }) => [
  { name: "Движение товаров", rows: [["ID операции", "Дата", "ID магазина", "Артикул", "Количество упаковок, шт.", "Тип операции"], ...moves.map((m) => [m.id, m.date, m.store, m.art, m.qty, m.type])] },
  { name: "Товар", rows: [["Артикул", "Отдел", "Наименование товара", "Ед_изм", "Количество в упаковке", "Цена за упаковку"], ...goods.map((g) => [g.art, g.dept, g.name, "грамм", g.grams, g.price])] },
  { name: "Магазин", rows: [["ID магазина", "Район", "Адрес"], ...stores.map((s) => [s.id, s.district, s.address])] },
];
