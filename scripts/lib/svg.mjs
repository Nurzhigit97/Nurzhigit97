// Общее для SVG-карточек: темы, экранирование, перенос строк, «чипы».
export const THEMES = {
  dark: {
    bg: '#0d1117', card: '#161b22', border: '#30363d', text: '#e6edf3', muted: '#8b949e',
    accent: '#5ee1b0', accent2: '#6aa8ff', chip: '#21262d', chipText: '#c9d1d9',
    cat: { mobile: '#5ee1b0', platform: '#6aa8ff', quality: '#b18cff' },
  },
  light: {
    bg: '#ffffff', card: '#f6f8fa', border: '#d0d7de', text: '#1f2328', muted: '#59636e',
    accent: '#1a7f5a', accent2: '#0969da', chip: '#eaeef2', chipText: '#1f2328',
    cat: { mobile: '#1a7f5a', platform: '#0969da', quality: '#8250df' },
  },
};

export const FONT = `-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif`;

export const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/** Примерная ширина текста (SVG не умеет переносить сам) */
export const textWidth = (s, size, bold = false) => [...String(s)].length * size * (bold ? 0.6 : 0.53);

/** Перенос по словам в строки не шире maxWidth; лишнее обрезается с «…» */
export function wrap(text, size, maxWidth, maxLines = Infinity) {
  const lines = [];
  let line = '';
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (textWidth(next, size) > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[\s,.;:—-]+\S*$/, '')}…`;
  }
  return lines;
}

/** Раскладка «чипов» (технологий) по строкам. Возвращает { svg, height }. */
export function chips(items, { x, y, maxWidth, t, size = 12, color }) {
  const padX = 9;
  const h = size + 12;
  const gap = 6;
  let cx = 0;
  let cy = 0;
  const parts = items.map((label, i) => {
    const w = textWidth(label, size) + padX * 2;
    if (cx + w > maxWidth && cx > 0) {
      cx = 0;
      cy += h + gap;
    }
    const part = `<g>
      <rect x="${x + cx}" y="${y + cy}" width="${w}" height="${h}" rx="6" fill="${t.chip}"${color ? ` stroke="${color}" stroke-opacity=".45"` : ''}/>
      <text x="${x + cx + padX}" y="${y + cy + h / 2 + size * 0.36}" font-size="${size}" fill="${t.chipText}">${esc(label)}</text>
    </g>`;
    cx += w + gap;
    return part;
  });
  return { svg: parts.join(''), height: items.length ? cy + h : 0 };
}

/**
 * Общие стили. Текст и чипы видны сразу: анимации только декоративные (блики, полосы, печать строк),
 * чтобы там, где анимация не проигрывается (превью, мобильное приложение GitHub), всё читалось.
 */
export const BASE_STYLE = `
  text { font-family: ${FONT}; }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }
`;

/** Переливающийся градиент для полосы/рамки: id, цвета темы, период в секундах */
export function flowingGradient(id, t, seconds = 6) {
  return `<linearGradient id="${id}" x1="0" x2="1" spreadMethod="reflect">
    <stop offset="0" stop-color="${t.accent}"/><stop offset=".5" stop-color="${t.accent2}"/><stop offset="1" stop-color="${t.accent}"/>
    <animateTransform attributeName="gradientTransform" type="translate" values="0 0;1 0;0 0" dur="${seconds}s" repeatCount="indefinite"/>
  </linearGradient>`;
}

/** Отблеск, проходящий по карточке слева направо (width × height), раз в period секунд */
export function shine(width, height, color = "#fff", period = 7) {
  return `<defs><linearGradient id="shine" x1="0" x2="1">
      <stop offset="0" stop-color="${color}" stop-opacity="0"/><stop offset=".5" stop-color="${color}" stop-opacity=".09"/><stop offset="1" stop-color="${color}" stop-opacity="0"/>
    </linearGradient></defs>
    <rect y="0" width="${width / 3}" height="${height}" fill="url(#shine)" x="${-width}">
      <animate attributeName="x" values="${-width};${-width};${width}" keyTimes="0;.6;1" dur="${period}s" repeatCount="indefinite"/>
    </rect>`;
}
