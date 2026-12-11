// Шапка профиля: имя, роль, «печатающиеся» строки и плашки с цифрами. Анимация — SMIL/CSS внутри SVG.
// Две раскладки: широкая (900, компьютер) и узкая (420, телефон: переносы строк, цифры сеткой 2×2).
import { BASE_STYLE, esc, textWidth } from '../lib/svg.mjs';

const LINE_SECONDS = 3.2; // сколько показывается каждая строка

const LAYOUTS = {
  wide: { W: 900, pad: 40, nameSize: 40, roleSize: 17, typeSize: 18, typeLines: 1, columns: 0 },
  narrow: { W: 420, pad: 24, nameSize: 32, roleSize: 15, typeSize: 15, typeLines: 2, columns: 2 },
};

/** Перенос по словам в пределах ширины (SVG не переносит текст сам) */
function wrap(text, size, maxWidth, separator = ' ') {
  const rows = [];
  let row = '';
  for (const word of text.split(separator)) {
    const next = row ? `${row}${separator}${word}` : word;
    if (row && textWidth(next, size) > maxWidth) {
      rows.push(row);
      row = word;
    } else row = next;
  }
  return [...rows, row];
}

function typedLines(t, lines, L, top) {
  const total = LINE_SECONDS * lines.length;
  const lh = L.typeSize + 6;
  const x = L.pad + 24;
  return lines
    .map((line, i) => {
      const rows = wrap(line, L.typeSize, L.W - x - L.pad).slice(0, L.typeLines);
      const width = Math.max(...rows.map((r) => textWidth(r, L.typeSize))) + 6;
      const start = (i * LINE_SECONDS) / total;
      const k = (n) => Math.min(1, start + n / total).toFixed(4);
      // ширина «маски»: 0 → печать (0.9с) → держим → стираем (0.3с) → 0
      const values = `0;0;${width};${width};0;0`;
      const keyTimes = `0;${k(0)};${k(0.9)};${k(LINE_SECONDS - 0.4)};${k(LINE_SECONDS - 0.1)};1`;
      const text = rows
        .map(
          (r, j) =>
            `<text x="${x}" y="${top + j * lh}" font-size="${L.typeSize}" fill="${t.text}" clip-path="url(#c${i})">${esc(r)}</text>`,
        )
        .join('');
      // первая строка видна и без анимации (статичные превью), остальные проявляются только при печати
      return `<clipPath id="c${i}"><rect x="${x - 2}" y="${top - L.typeSize - 4}" height="${lh * rows.length + 6}" width="${i === 0 ? width : 0}">
          <animate attributeName="width" dur="${total}s" repeatCount="indefinite" values="${values}" keyTimes="${keyTimes}"/>
        </rect></clipPath>${text}`;
    })
    .join('');
}

/** Плашки с цифрами: в ряд (широкая) или сеткой по L.columns (узкая) */
function statChips(t, stats, L, top) {
  const fixed = L.columns ? (L.W - L.pad * 2 - 10 * (L.columns - 1)) / L.columns : 0;
  let sx = L.pad;
  return stats
    .map(([value, label], i) => {
      const w = fixed || Math.max(textWidth(value, 20, true), textWidth(label, 11)) + 28;
      const x = fixed ? L.pad + (i % L.columns) * (w + 10) : sx;
      const y = fixed ? top + Math.floor(i / L.columns) * 50 : top;
      sx += w + 10;
      return `<g>
        <rect x="${x}" y="${y}" width="${w}" height="40" rx="10" fill="${t.card}" stroke="${t.border}"/>
        <text x="${x + 14}" y="${y + 19}" font-size="16" font-weight="700" fill="${t.accent}">${esc(value)}</text>
        <text x="${x + 14}" y="${y + 33}" font-size="10.5" fill="${t.muted}">${esc(label)}</text>
      </g>`;
    })
    .join('');
}

export function renderHeader(t, { name, role, lines, stats }, layout = 'wide') {
  const L = LAYOUTS[layout];
  const { W, pad } = L;
  const nameY = pad + L.nameSize * 0.75;
  const roleRows = L.columns ? wrap(role, L.roleSize, W - pad * 2, ' · ') : [role];
  const roleY = nameY + L.roleSize + 18;
  const typeY = roleY + (roleRows.length - 1) * (L.roleSize + 6) + L.typeSize + 30;
  const chipsY = typeY + (L.typeLines - 1) * (L.typeSize + 6) + 22;
  const chipRows = L.columns ? Math.ceil(stats.length / L.columns) : 1;
  const H = Math.round(chipsY + chipRows * 50 - 10 + (L.columns ? pad : 14));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(name)} — ${esc(role)}">
  <title>${esc(name)} — ${esc(role)}</title>
  <style>${BASE_STYLE}</style>
  <defs>
    <linearGradient id="name" x1="0" x2="1"><stop offset="0" stop-color="${t.accent}"/><stop offset="1" stop-color="${t.accent2}"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="${t.accent}" stop-opacity=".22"/><stop offset="1" stop-color="${t.accent}" stop-opacity="0"/></radialGradient>
    <radialGradient id="glow2"><stop offset="0" stop-color="${t.accent2}" stop-opacity=".18"/><stop offset="1" stop-color="${t.accent2}" stop-opacity="0"/></radialGradient>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${t.border}"/></pattern>
    <clipPath id="frame"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    <rect width="${W}" height="${H}" fill="url(#dots)" opacity=".6"/>
    <circle cx="${W - 140}" cy="40" r="190" fill="url(#glow)">
      <animate attributeName="cx" values="${W - 140};${W - 210};${W - 140}" dur="14s" repeatCount="indefinite"/>
    </circle>
    <circle cx="${Math.round(W * 0.66)}" cy="${H}" r="170" fill="url(#glow2)">
      <animate attributeName="cy" values="${H};${H - 50};${H}" dur="11s" repeatCount="indefinite"/>
    </circle>
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${t.border}"/>

  <g>
    <text x="${pad}" y="${nameY}" font-size="${L.nameSize}" font-weight="800" fill="url(#name)" letter-spacing="-.5">${esc(name)}</text>
    ${roleRows.map((r, i) => `<text x="${pad}" y="${roleY + i * (L.roleSize + 6)}" font-size="${L.roleSize}" fill="${t.muted}">${esc(r)}</text>`).join('')}
  </g>
  <text x="${pad}" y="${typeY}" font-size="${L.typeSize}" font-weight="700" fill="${t.accent}">›
    <animate attributeName="opacity" values="1;.25;1" dur="1.6s" repeatCount="indefinite"/>
  </text>
  ${typedLines(t, lines, L, typeY)}
  ${statChips(t, stats, L, chipsY)}
</svg>`;
}
