const QUOTES = [
  "Всё получится!",
  "Ты справишься!",
  "Сегодня — твой день!",
  "Ещё чуть-чуть!",
  "Не сдавайся!",
  "Ты молодец!",
];

export const DAILY_QUOTE = QUOTES[new Date().getDate() % QUOTES.length];
