export const CATEGORIES = [
  { lines: ['Дело'], tilt: -4 },
  { lines: ['Деньги'], tilt: 3 },
  { lines: ['Место'], tilt: -2 },
  { lines: ['Тело и', 'энергия'], tilt: 4 },
  { lines: ['Люди'], tilt: -3 },
  { lines: ['Реализация'], tilt: 2.5 },
  { lines: ['Кайф'], tilt: -4.5 },
];

export const LAYOUTS = { orbit: 'Орбиты', river: 'Река времени', bento: 'Бенто' };

export const THEMES = {
  pastel: { label: 'Пастель', bg: '#eef0f6', ink: '#17181f', cellInk: '#17181f', panel: '#ffffff', line: '#6f7590', river: '#c9d3fa',
    cells: ['#b9c8ff', '#bfe8a8', '#ffd59e', '#a8e6e0', '#ffc2d1', '#d9c2ff', '#ffe873'] },
  violet: { label: 'Фиалка', bg: '#564b8c', ink: '#ffffff', cellInk: '#17181f', panel: '#665a9e', line: '#c9c0f0', river: '#6e62a8',
    cells: ['#b3bef5', '#b2dbae', '#edcb9e', '#aadbd7', '#edb4c7', '#cfb9f7', '#ebdd92'] },
  sand: { label: 'Песок', bg: '#f3e9dc', ink: '#2a1c12', cellInk: '#2a1c12', panel: '#fff9f1', line: '#8a6f55', river: '#e6cfae',
    cells: ['#e9c9a8', '#d9d3a1', '#f2c58c', '#c9d8c2', '#edb9a6', '#d8c0ce', '#f6dc8b'] },
};

// Координаты ячеек внутри поля 1440×960: [x, y, ширина, высота]
const PRESETS = {
  orbit: [[140, 253], [60, 508], [638, 709], [460, 138], [860, 508], [780, 253], [282, 709]].map(([x, y]) => [x, y, 220, 170]),
  river: [[322, 188], [587, 578], [852, 388], [57, 298], [322, 468], [587, 278], [57, 598]].map(([x, y]) => [x, y, 230, 220]),
  bento: [[584, 380, 240, 288], [40, 542, 272, 378], [584, 128, 516, 216], [860, 380, 240, 288], [348, 542, 200, 378], [40, 128, 508, 378], [584, 704, 516, 216]],
};

export const defaultPositions = () =>
  Object.fromEntries(Object.entries(PRESETS).map(([name, list]) => [name, list.map(([x, y, w, h]) => ({ x, y, w, h }))]));

export const ICONS = [
  ['Гора', '#cde3f7', 'M3 20 10 7l4 7 2-3 5 9z'],
  ['Волна', '#bfeae6', 'M2 9c3-3 5-3 8 0s5 3 8 0M2 15c3-3 5-3 8 0s5 3 8 0'],
  ['Дом', '#ffe0b5', 'M4 11l8-7 8 7v9H4zM10 20v-5h4v5'],
  ['Ноутбук', '#d5dbff', 'M5 6h14v10H5zM3 19h18'],
  ['Монеты', '#d6f0c4', 'M12 5c4 0 7 1 7 3s-3 3-7 3-7-1-7-3 3-3 7-3zM5 8v8c0 2 3 3 7 3s7-1 7-3V8M5 12c0 2 3 3 7 3s7-1 7-3'],
  ['Самолёт', '#d9ecff', 'M3 11l18-7-7 17-3-7zM11 14l10-10'],
  ['Росток', '#d5f2d0', 'M12 21v-9M12 13C7 13 5 10 5 6c5 0 7 3 7 7zM12 12c0-4 2-6 7-6 0 4-2 6-7 6z'],
  ['Сердце', '#ffd3de', 'M12 20C5 15 3 12 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 3-2 6-9 11z'],
  ['Кот', '#f4ddf7', 'M5 10V4l4 3h6l4-3v6c1 6-2 10-7 10S4 16 5 10zM9 12h.1M15 12h.1M11 15h2'],
  ['Книга', '#e6d8ff', 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14'],
  ['Звезда', '#fff0a6', 'M12 3l2.6 6 6.4.5-5 4.2 1.6 6.3-5.6-3.5L6.4 20 8 13.7 3 9.5 9.4 9z'],
  ['Чашка', '#f6e3d4', 'M5 9h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5zM17 11h1a2.5 2.5 0 0 1 0 5h-1M9 3v3M13 3v3'],
].map(([name, color, path], n) => ({ id: `icon:${n}`, name, color, path }));

export const RIVER_PATH = 'M40 598 C240 378 370 748 570 528 S920 328 1100 468';
export const RIVER_LINES = 'M305 128V920M570 128V920M835 128V920';
export const RIVER_LABELS = [['Сейчас', 57], ['Конец 2027 г.', 852]];
export const ORBITS = [[220, 170], [430, 315]];
export const CENTER = { x: 570, y: 524 };
