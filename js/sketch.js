// Карандашные линии. Случайность с зерном: рисунок не дрожит при каждой перерисовке.
function random(seed) {
  let n = seed;
  return (from, to) => {
    n = (n * 9301 + 49297) % 233280;
    return from + ((to - from) * n) / 233280;
  };
}

const f = (value) => value.toFixed(1);

/** Прямоугольник от руки вокруг ячейки w×h (с полями по 18px) */
export function frame(w, h, seed) {
  const rnd = random(seed);
  const line = (x1, y1, x2, y2) =>
    `M${f(x1)} ${f(y1)}Q${f((x1 + x2) / 2 + rnd(-3, 3))} ${f((y1 + y2) / 2 + rnd(-3, 3))} ${f(x2)} ${f(y2)}`;
  const l = 18, t = 18, r = 18 + w, b = 18 + h;
  const out = () => rnd(-2, 9);
  const over = () => rnd(5, 16);
  return (
    line(l - over(), t - out(), r + over(), t - out()) +
    line(r + out(), t - over(), r + out(), b + over()) +
    line(r + over(), b + out(), l - over(), b + out()) +
    line(l - out(), b + over(), l - out(), t - over())
  );
}

/** Кружок от руки вокруг точки 0,0 */
export function loop(seed) {
  const rnd = random(seed);
  const cx = rnd(-4, 4), cy = rnd(-4, 4), start = rnd(0, 6.28);
  const points = Array.from({ length: 12 }, (_, k) => {
    const angle = start + k * 0.66, radius = rnd(79, 90);
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  });
  let d = `M${f(points[0][0])} ${f(points[0][1])}`;
  for (let k = 1; k < points.length - 1; k++) {
    const [x, y] = points[k], [nx, ny] = points[k + 1];
    d += `Q${f(x)} ${f(y)} ${f((x + nx) / 2)} ${f((y + ny) / 2)}`;
  }
  return d;
}

/** Размер и растяжение слова, чтобы оно заняло всю карточку */
export function fitWord(lines, { w, h }) {
  const context = document.createElement('canvas').getContext('2d');
  context.font = '600 100px Onest, sans-serif';
  const widest = Math.max(...lines.map((line) => context.measureText(line).width));
  const size = Math.floor(Math.min(((w - 28) * 100) / widest, (h - 36) / lines.length));
  return { size, stretch: Math.min(1.9, (h - 36) / (size * lines.length)) };
}
