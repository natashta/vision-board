import { CATEGORIES, LAYOUTS, THEMES, ICONS, RIVER_PATH, RIVER_LINES, RIVER_LABELS, ORBITS, CENTER, defaultPositions } from './data.js';
import { frame, loop, fitWord } from './sketch.js';
import { loadState, saveState, loadPhotos, savePhoto, deletePhoto } from './storage.js';
import { drawBoard, toPdf } from './export.js';

const $ = (selector) => document.querySelector(selector);
const board = $('.board');
const cellsBox = $('.cells');
const tray = $('.tray');
const note = $('.note');
const dialog = $('.export');

const fresh = () => ({ pics: CATEGORIES.map(() => null), pos: defaultPositions() });
const state = { layout: 'orbit', theme: 'pastel', ...fresh(), ...loadState() };
let shared = []; // картинки из папки images
let own = []; // загруженные пользователем
let selected = null; // выбранная тапом картинка
let drag = null;

const findPicture = (id) => [...own, ...shared, ...ICONS].find((picture) => picture.id === id) ?? null;
const persist = () => saveState(state);
const update = () => { persist(); render(); };

function element(tag, className, props = {}) {
  const node = Object.assign(document.createElement(tag), props);
  node.className = className;
  return node;
}

const icon = (path) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="#17181f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;

function pictureContent(node, picture) {
  if (picture.src) node.append(element('img', '', { src: picture.src, alt: picture.name, draggable: false }));
  else node.innerHTML = icon(picture.path);
  node.style.background = picture.color;
}

// ---------- отрисовка ----------

// Узлы ячеек живут постоянно, чтобы CSS мог плавно перевозить их между раскладками
const cells = CATEGORIES.map((_, i) => {
  const node = element('div', 'cell');
  node.dataset.cell = i;
  cellsBox.append(node);
  return node;
});

function renderCell(node, i) {
  const rect = state.pos[state.layout][i];
  const theme = THEMES[state.theme];
  const picture = findPicture(state.pics[i]);
  const { lines, tilt } = CATEGORIES[i];
  const { w, h } = rect;

  Object.assign(node.style, {
    left: `${rect.x}px`, top: `${rect.y}px`, width: `${w}px`, height: `${h}px`,
    background: theme.cells[i], borderColor: picture ? theme.cells[i] : 'transparent', color: theme.cellInk,
    transform: state.layout === 'bento' ? 'none' : `rotate(${tilt}deg)`,
  });
  node.replaceChildren();

  if (picture) {
    const box = element('div', 'picture');
    box.dataset.picture = picture.id;
    pictureContent(box, picture);
    const grip = element('div', 'grip', { title: 'Переместить ячейку', textContent: '✥' });
    node.append(box, grip);
  } else {
    node.append(element('button', 'place', { type: 'button', textContent: selected ? 'Нажми, чтобы вставить' : '', ariaLabel: lines.join(' ') }));
  }

  const { size, stretch } = fitWord(lines, rect);
  const word = element('div', 'word');
  const span = element('span', '', { textContent: lines.join('\n') });
  Object.assign(span.style, {
    fontSize: `${size}px`, transform: `scaleY(${stretch})`,
    color: picture?.src ? '#fff' : picture ? '#17181f' : theme.cellInk,
    opacity: picture?.src ? 0.4 : picture ? 0.14 : 0.2,
  });
  word.append(span);
  node.append(word);

  const tiltB = i % 2 ? -1.8 : 1.8;
  node.insertAdjacentHTML('beforeend',
    `<svg class="sketch" width="${w + 36}" height="${h + 36}" fill="none" stroke="${theme.ink}" stroke-linecap="round" aria-hidden="true">
      <path d="${frame(w, h, i * 7 + 3)}" stroke-width=".9" opacity=".75"/>
      <path d="${frame(w, h, i * 13 + 11)}" transform="rotate(${tiltB} ${w / 2 + 18} ${h / 2 + 18})" stroke-width=".6" opacity=".55"/>
    </svg>`);
}

function renderBackdrop() {
  const theme = THEMES[state.theme];
  const parts = [];
  if (state.layout === 'orbit') {
    ORBITS.forEach(([rx, ry]) => parts.push(`<ellipse cx="${CENTER.x}" cy="${CENTER.y}" rx="${rx}" ry="${ry}" fill="none" stroke="${theme.line}" stroke-width="1.5" stroke-dasharray="4 8"/>`));
    parts.push(
      `<circle cx="${CENTER.x}" cy="${CENTER.y}" r="75" fill="${theme.ink}"/>`,
      `<text x="${CENTER.x}" y="${CENTER.y + 2}" text-anchor="middle" dominant-baseline="middle" font-family="Unbounded" font-weight="700" font-size="38" fill="${theme.bg}">Я</text>`,
      `<g transform="translate(${CENTER.x} ${CENTER.y})" fill="none" stroke="${theme.ink}" stroke-linecap="round"><path d="${loop(5) + loop(23)}" stroke-width=".9" opacity=".75"/><path d="${loop(71)}" stroke-width=".6" opacity=".55"/></g>`,
    );
  }
  if (state.layout === 'river') {
    parts.push(
      `<path d="${RIVER_PATH}" fill="none" stroke="${theme.river}" stroke-width="90" stroke-linecap="round"/>`,
      `<path d="${RIVER_LINES}" stroke="${theme.line}" stroke-dasharray="4 8"/>`,
      ...RIVER_LABELS.map(([label, x]) => `<text x="${x}" y="120" font-size="16" font-weight="600" fill="${theme.ink}">${label}</text>`),
    );
  }
  $('.backdrop').innerHTML = parts.join('');
}

function renderTray() {
  tray.replaceChildren(
    ...[...own, ...shared, ...ICONS]
      .filter((picture) => !state.pics.includes(picture.id))
      .map((picture) => {
        const button = element('button', 'thumb', { type: 'button', ariaLabel: picture.name, ariaPressed: String(selected === picture.id) });
        button.dataset.picture = picture.id;
        pictureContent(button, picture);
        if (!picture.src) button.append(picture.name);
        return button;
      }),
  );
  $('[data-action="remove"]').hidden = !own.some((photo) => photo.id === selected);
}

function renderControls() {
  const theme = THEMES[state.theme];
  for (const key of ['bg', 'ink', 'panel', 'line']) document.documentElement.style.setProperty(`--${key}`, theme[key]);

  $('.swatches').replaceChildren(...Object.entries(THEMES).map(([id, t]) => {
    const button = element('button', 'swatch', { type: 'button', title: t.label, ariaLabel: t.label, ariaPressed: String(id === state.theme) });
    button.style.background = `linear-gradient(135deg, ${t.bg} 50%, ${t.cells[5]} 50%)`;
    button.onclick = () => { state.theme = id; update(); };
    return button;
  }));
  $('.tabs').replaceChildren(...Object.entries(LAYOUTS).map(([id, label]) => {
    const button = element('button', 'tab', { type: 'button', textContent: label, ariaPressed: String(id === state.layout) });
    button.onclick = () => { state.layout = id; update(); };
    return button;
  }));
}

function render() {
  renderControls();
  renderBackdrop();
  cells.forEach(renderCell);
  renderTray();
}

// ---------- перетаскивание ----------

function toBoard(event) {
  const box = board.getBoundingClientRect();
  const scale = box.width / 1440;
  return { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
}

const cellAt = ({ x, y }, skip) =>
  state.pos[state.layout].findIndex((r, i) => i !== skip && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h);

function put(id, target, from) {
  if (from !== null) state.pics[from] = state.pics[target];
  state.pics[target] = id;
  selected = null;
  update();
}

board.addEventListener('pointerdown', (event) => {
  const source = event.target.closest('[data-picture]');
  const cell = event.target.closest('[data-cell]');
  if ((!source && !cell) || event.button !== 0) return;
  event.preventDefault();
  drag = {
    picture: source?.dataset.picture ?? null,
    cell: cell ? Number(cell.dataset.cell) : null,
    start: toBoard(event),
    moved: false,
    ghost: null,
  };
});

window.addEventListener('pointermove', (event) => {
  if (!drag) return;
  const point = toBoard(event);
  drag.moved ||= Math.hypot(point.x - drag.start.x, point.y - drag.start.y) > 6;
  if (!drag.moved) return;

  const movingCell = drag.picture === null;
  if (movingCell) {
    const rect = state.pos[state.layout][drag.cell];
    cells[drag.cell].classList.add('cell--moving');
    cells[drag.cell].style.left = `${rect.x + point.x - drag.start.x}px`;
    cells[drag.cell].style.top = `${rect.y + point.y - drag.start.y}px`;
  } else {
    if (!drag.ghost) {
      drag.ghost = element('div', 'ghost');
      pictureContent(drag.ghost, findPicture(drag.picture));
      document.body.append(drag.ghost);
    }
    drag.ghost.style.left = `${event.clientX - 60}px`;
    drag.ghost.style.top = `${event.clientY - 50}px`;
  }
  const over = cellAt(point, movingCell ? drag.cell : -1);
  cells.forEach((node, i) => node.classList.toggle('cell--over', i === over));
});

function endDrag() {
  drag?.ghost?.remove();
  drag = null;
  cells.forEach((node) => node.classList.remove('cell--over', 'cell--moving'));
}

window.addEventListener('pointercancel', () => { endDrag(); render(); });

window.addEventListener('pointerup', (event) => {
  if (!drag) return;
  const { picture, cell, start, moved } = drag;
  const point = toBoard(event);
  endDrag();

  if (!moved) {
    // тап: сначала картинка, потом ячейка (удобно на телефоне)
    if (picture && cell === null) { selected = picture; render(); }
    else if (selected) put(selected, cell, null);
    return;
  }

  const target = cellAt(point, picture === null ? cell : -1);
  const list = state.pos[state.layout];
  if (picture === null) {
    const me = list[cell];
    if (target >= 0) [list[cell], list[target]] = [list[target], me];
    else {
      me.x = Math.max(40, Math.min(1100 - me.w, me.x + point.x - start.x));
      me.y = Math.max(128, Math.min(920 - me.h, me.y + point.y - start.y));
    }
    update();
  } else if (target >= 0) {
    put(picture, target, cell);
  } else if (cell !== null && point.x > 1110) {
    state.pics[cell] = null; // унесли обратно в панель
    update();
  }
});

// клавиатура: Enter на картинке, потом Enter на ячейке
board.addEventListener('click', (event) => {
  if (event.detail !== 0) return;
  const thumb = event.target.closest('.thumb');
  const place = event.target.closest('.place');
  if (thumb) { selected = thumb.dataset.picture; render(); }
  else if (place && selected) put(selected, Number(place.parentElement.dataset.cell), null);
});

// ---------- свои картинки, копия, сохранение ----------

const readFile = (file, as) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader[as](file);
  });

/** Уменьшает фото до 1000px: быстрее рисуется и меньше весит */
async function shrink(file) {
  const image = new Image();
  image.src = await readFile(file, 'readAsDataURL');
  await image.decode();
  const k = Math.min(1, 1000 / Math.max(image.width, image.height));
  const canvas = element('canvas', '', { width: Math.round(image.width * k), height: Math.round(image.height * k) });
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, canvas.width, canvas.height);
  g.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.85);
}

async function addPhoto(photo) {
  own.unshift(photo);
  try {
    await savePhoto(photo);
  } catch {
    note.textContent = 'Браузер не дал сохранить фото: после перезагрузки оно пропадёт.';
  }
}

function download(blob, name) {
  const link = element('a', '', { href: URL.createObjectURL(blob), download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

$('[data-action="upload"]').onchange = async ({ target }) => {
  for (const file of target.files) {
    try {
      await addPhoto({ id: `own:${crypto.randomUUID()}`, name: 'Моя картинка', color: '#fff', src: await shrink(file) });
    } catch {
      note.textContent = `Не получилось открыть ${file.name}`;
    }
  }
  target.value = '';
  render();
};

$('[data-action="remove"]').onclick = async () => {
  const id = selected;
  own = own.filter((photo) => photo.id !== id);
  state.pics = state.pics.map((pic) => (pic === id ? null : pic));
  selected = null;
  update();
  await deletePhoto(id).catch(() => {});
};

$('[data-action="reset"]').onclick = () => {
  Object.assign(state, fresh());
  selected = null;
  update();
};

$('[data-action="backup"]').onclick = () =>
  download(new Blob([JSON.stringify({ state, photos: own })], { type: 'application/json' }), 'karta-zhelaniy.json');

$('[data-action="restore"]').onchange = async ({ target }) => {
  try {
    const copy = JSON.parse(await readFile(target.files[0], 'readAsText'));
    const { state: saved, photos } = copy;
    const valid = saved.pics?.length === CATEGORIES.length && THEMES[saved.theme] && LAYOUTS[saved.layout] &&
      Object.keys(LAYOUTS).every((name) => saved.pos?.[name]?.length === CATEGORIES.length) && Array.isArray(photos);
    if (!valid) throw new Error('bad copy');
    for (const photo of photos) {
      if (!own.some(({ id }) => id === photo.id)) await addPhoto(photo);
    }
    Object.assign(state, saved);
    update();
  } catch {
    note.textContent = 'Это не похоже на копию карты.';
  }
  target.value = '';
};

$('[data-action="save"]').onclick = async () => {
  await document.fonts.ready;
  const canvas = await drawBoard(state, findPicture);
  const png = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  for (const [kind, blob] of [['png', png], ['pdf', toPdf(canvas)]]) {
    const link = $(`[data-file="${kind}"]`);
    URL.revokeObjectURL(link.href);
    link.href = URL.createObjectURL(blob);
  }
  dialog.querySelector('img').src = $('[data-file="png"]').href;
  dialog.showModal();
};

// ---------- запуск ----------

function fit() {
  const scale = Math.min(window.innerWidth / 1440, window.innerHeight / 960);
  board.style.transform = `scale(${scale})`;
  Object.assign($('.viewport').style, { width: `${1440 * scale}px`, height: `${960 * scale}px` });
}
window.addEventListener('resize', fit);
fit();
render();

async function load() {
  own = await loadPhotos().catch(() => []);
  shared = await fetch('images/list.json')
    .then((response) => response.json())
    .then((list) => list.map(({ file, name }) => ({ id: `img:${file}`, name, color: '#fff', src: `images/${file}` })))
    .catch(() => []);
  render();
  await document.fonts.ready;
  render(); // слова подгоняются заново уже с нужным шрифтом
}
load();
