export function networkHint(err) {
  const msg = err?.message || String(err || "");
  if (/failed to fetch|networkerror|load failed|network request failed/i.test(msg)) {
    return "Нет связи с Polza AI (сеть или блокировка). Проверь интернет / VPN и ключ в Настройках.";
  }
  return msg || "Ошибка сети";
}

export function abortError() {
  return Object.assign(new Error("Генерация отменена"), { name: "AbortError" });
}
