const CATEGORIES = [
  { lines: ['Дело'], tilt: -4 },
  { lines: ['Деньги'], tilt: 3 },
  { lines: ['Место'], tilt: -2 },
  { lines: ['Тело и', 'энергия'], tilt: 4 },
  { lines: ['Люди'], tilt: -3 },
  { lines: ['Реализация'], tilt: 2.5 },
  { lines: ['Кайф'], tilt: -4.5 },
];

const LAYOUTS = { orbit: 'Орбиты', river: 'Река времени', bento: 'Бенто' };

const THEMES = {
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

const defaultPositions = () =>
  Object.fromEntries(Object.entries(PRESETS).map(([name, list]) => [name, list.map(([x, y, w, h]) => ({ x, y, w, h }))]));

const RIVER_PATH = 'M40 598 C240 378 370 748 570 528 S920 328 1100 468';
const RIVER_LINES = 'M305 128V920M570 128V920M835 128V920';
const RIVER_LABELS = [['Сейчас', 57], ['Конец 2027 г.', 852]];
const ORBITS = [[220, 170], [430, 315]];
const CENTER = { x: 570, y: 524 };
