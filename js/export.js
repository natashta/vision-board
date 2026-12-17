import { CATEGORIES, THEMES, RIVER_PATH, RIVER_LINES, RIVER_LABELS, ORBITS, CENTER } from './data.js';
import { frame, loop, fitWord } from './sketch.js';

const loadImage = (src) =>
  new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = src;
  });

/** Рисует карту на canvas: без кнопок и панели */
export async function drawBoard(state, findPicture) {
  const canvas = document.createElement('canvas');
  canvas.width = 2240;
  canvas.height = 1920;
  const g = canvas.getContext('2d');
  g.scale(2, 2);

  const theme = THEMES[state.theme];
  const pictures = state.pics.map(findPicture);
  const images = await Promise.all(pictures.map((p) => (p?.src ? loadImage(p.src) : null)));

  const stroke = (d, color, width, alpha = 1, dash = []) => {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.globalAlpha = alpha;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.setLineDash(dash);
    g.stroke(new Path2D(d));
    g.restore();
  };
  const text = (value, x, y, size, color, family = 'Onest') => {
    g.fillStyle = color;
    g.font = `${family === 'Onest' ? 600 : 700} ${size}px ${family}, sans-serif`;
    g.fillText(value, x, y);
  };

  g.fillStyle = theme.bg;
  g.fillRect(0, 0, 1120, 960);
  g.textBaseline = 'middle';
  text('Карта желаний 2027', 40, 54, 34, theme.ink, 'Unbounded');

  if (state.layout === 'river') {
    stroke(RIVER_PATH, theme.river, 90);
    stroke(RIVER_LINES, theme.line, 1.5, 1, [4, 8]);
    RIVER_LABELS.forEach(([label, x]) => text(label, x, 114, 16, theme.ink));
  }
  if (state.layout === 'orbit') {
    g.save();
    g.strokeStyle = theme.line;
    g.lineWidth = 1.5;
    g.setLineDash([4, 8]);
    ORBITS.forEach(([rx, ry]) => {
      g.beginPath();
      g.ellipse(CENTER.x, CENTER.y, rx, ry, 0, 0, Math.PI * 2);
      g.stroke();
    });
    g.restore();
    g.fillStyle = theme.ink;
    g.beginPath();
    g.arc(CENTER.x, CENTER.y, 75, 0, Math.PI * 2);
    g.fill();
    g.textAlign = 'center';
    text('Я', CENTER.x, CENTER.y + 2, 38, theme.bg, 'Unbounded');
    g.save();
    g.translate(CENTER.x, CENTER.y);
    stroke(loop(5) + loop(23), theme.ink, 0.9, 0.75);
    stroke(loop(71), theme.ink, 0.6, 0.55);
    g.restore();
  }

  state.pos[state.layout].forEach((rect, i) => {
    const { x, y, w, h } = rect;
    const picture = pictures[i];
    g.save();
    g.translate(x + w / 2, y + h / 2);
    if (state.layout !== 'bento') g.rotate((CATEGORIES[i].tilt * Math.PI) / 180);
    g.translate(-w / 2, -h / 2);
    g.fillStyle = theme.cells[i];
    g.fillRect(0, 0, w, h);

    if (picture) {
      const iw = w - 8, ih = h - 8;
      g.fillStyle = picture.color;
      g.fillRect(4, 4, iw, ih);
      const image = images[i];
      if (image) {
        const k = Math.max(iw / image.width, ih / image.height);
        g.drawImage(image, (image.width - iw / k) / 2, (image.height - ih / k) / 2, iw / k, ih / k, 4, 4, iw, ih);
      } else if (picture.path) {
        const size = Math.min(iw, ih) * 0.5;
        g.save();
        g.translate(4 + (iw - size) / 2, 4 + (ih - size) / 2);
        g.scale(size / 24, size / 24);
        stroke(picture.path, '#17181f', 1.3);
        g.restore();
      }
    }

    const { lines } = CATEGORIES[i];
    const { size, stretch } = fitWord(lines, rect);
    g.save();
    g.translate(w / 2, h / 2);
    g.scale(1, stretch);
    g.textAlign = 'center';
    g.globalAlpha = picture?.src ? 0.4 : picture ? 0.14 : 0.2;
    const color = picture?.src ? '#ffffff' : picture ? '#17181f' : theme.cellInk;
    lines.forEach((line, n) => text(line, 0, (n - (lines.length - 1) / 2) * size, size, color));
    g.restore();

    g.translate(-18, -18);
    stroke(frame(w, h, i * 7 + 3), theme.ink, 0.9, 0.75);
    g.translate(w / 2 + 18, h / 2 + 18);
    g.rotate(((i % 2 ? -1.8 : 1.8) * Math.PI) / 180);
    g.translate(-w / 2 - 18, -h / 2 - 18);
    stroke(frame(w, h, i * 13 + 11), theme.ink, 0.6, 0.55);
    g.restore();
  });

  return canvas;
}

/** PDF из одной страницы с картинкой внутри, без библиотек */
export function toPdf(canvas) {
  const jpeg = atob(canvas.toDataURL('image/jpeg', 0.92).split(',')[1]);
  const content = 'q 840 0 0 720 0 0 cm /Im0 Do Q';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 840 720] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>',
    `<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n${jpeg}\nendstream`,
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = objects.map((body, n) => {
    const offset = pdf.length;
    pdf += `${n + 1} 0 obj\n${body}\nendobj\n`;
    return offset;
  });
  const xref = pdf.length;
  pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([Uint8Array.from(pdf, (char) => char.charCodeAt(0))], { type: 'application/pdf' });
}
