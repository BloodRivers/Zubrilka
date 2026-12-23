const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (xs) => xs[rand(0, xs.length - 1)];
const mib = 1024 * 1024;

const generators = [
  () => {
    const w = pick([200, 320, 600, 800, 1024]); const h = pick([256, 500, 600, 1024]);
    const limit = rand(40, 240) * 1024;
    const answer = 2 ** Math.floor(limit * 8 / (w * h));
    return { type: "Растровые изображения", question: `Изображение размером ${w}×${h} пикселей занимает не более ${limit / 1024} Кбайт. На кодирование каждого пикселя отводится одинаковое число бит. Какое максимальное количество цветов можно использовать?`, answer };
  },
  () => {
    const rate = pick([8000, 12000, 16000, 20000, 24000, 32000, 44100]); const depth = pick([8, 16, 24]); const channels = pick([1, 2]); const seconds = rand(60, 300);
    const answer = Math.ceil(rate * depth * channels * seconds / 8 / 1024);
    return { type: "Оцифровка звука", question: `Голосовое сообщение оцифровывается с частотой ${rate} Гц, глубиной кодирования ${depth} бит и ${channels === 2 ? "в стерео" : "в моно"}. Какой минимальный объём памяти в Кбайт нужен для записи длительностью ${Math.floor(seconds / 60)} минут ${seconds % 60} секунд?`, answer };
  },
  () => {
    const w = pick([1280, 1920, 2560, 3840]); const h = pick([720, 1080, 1440]); const oldBits = pick([16, 22, 24]); const newBits = pick([8, 16, 20]); const count = rand(80, 160);
    const before = w * h * oldBits; const after = Math.floor(w * 0.75) * Math.floor(h * 0.75) * newBits;
    const answer = Math.floor((before - after) * count / 8 / 1024);
    return { type: "Изменение параметров", question: `Передают ${count} фотографий размером ${w}×${h} пикселей с палитрой из 2^${oldBits} цветов. Приложение уменьшает каждое изображение до ${Math.floor(w * .75)}×${Math.floor(h * .75)} пикселей и использует глубину цвета ${newBits} бит. На сколько Кбайт уменьшится общий объём передачи?`, answer };
  },
  () => {
    const size = rand(20, 180) * 1024 * 1024; const speed = pick([28000, 56000, 64000, 96000, 128000, 256000]); const limit = rand(120, 600); const count = Math.floor(speed * limit / 8 / size);
    return { type: "Время и скорость передачи файлов", question: `Размер одного файла — ${size / mib} Мбайт. Скорость передачи — ${speed} бит/с. Сколько таких файлов можно передать за ${limit} секунд?`, answer: count };
  },
  () => {
    const size = rand(30, 200); const rate = pick([25, 40, 50, 60, 75]); const seconds = rand(30, 180); const speed = pick([64000, 128000, 256000]);
    const answer = Math.floor(size * mib * 8 * (1 - rate / 100) / speed);
    return { type: "Передача данных с использованием архиватора", question: `Файл размером ${size} Мбайт сжали архиватором на ${rate}%. Архив передают со скоростью ${speed} бит/с. Сколько полных секунд займёт передача?`, answer };
  },
];

export function generateTask7() {
  const task = pick(generators)();
  return { ...task, id: `${Date.now()}-${Math.random()}` };
}

export function checkTask7(value, task) {
  return Number.isInteger(value) && value === task.answer;
}
