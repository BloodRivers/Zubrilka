# Клиент Зубрилки

React 19 + Vite PWA. Описание проекта, запуск и деплой: [../README.md](../README.md).

Команды запускай из корня проекта: `npm run dev`, `npm run build`, `npm run lint`, `npm test`.

## Где что лежит

- `src/screens` — экраны и тренажёры.
- `src/components` — общие блоки. Экраны теории собираются из `TheoryTable.jsx`.
- `src/data` — банки заданий. Реестр тренажёров: `data/ege/trainers.js`.
- `src/api` — Firestore и ИИ.
- `src/utils/idb.js` — общая обёртка IndexedDB. Новое хранилище на устройстве: `createIdbStore(имяБазы, имяХранилища)`.
- `public/sw.js` — service worker. Версию кэша подставляет `vite.config.js` при сборке.
