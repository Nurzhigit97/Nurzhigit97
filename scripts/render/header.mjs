// Шапка профиля: имя, роль, «печатающиеся» строки и плашки с цифрами. Анимация — SMIL/CSS внутри SVG.
import { BASE_STYLE, esc, textWidth } from '../lib/svg.mjs';

const W = 900;
const H = 230;
const LINE_SECONDS = 3.2; // сколько показывается каждая строка

export function renderHeader(t, { name, role, lines, stats }) {
  const total = LINE_SECONDS * lines.length;
  const typed = lines
    .map((line, i) => {
      const width = textWidth(line, 18) + 6;
      const start = (i * LINE_SECONDS) / total;
      const k = (n) => Math.min(1, start + n / total).toFixed(4);
      // ширина «маски»: 0 → печать (0.9с) → держим → стираем (0.3с) → 0
      const values = `0;0;${width};${width};0;0`;
      const keyTimes = `0;${k(0)};${k(0.9)};${k(LINE_SECONDS - 0.4)};${k(LINE_SECONDS - 0.1)};1`;
      // первая строка видна и без анимации (статичные превью), остальные проявляются только при печати
      return `<clipPath id="c${i}"><rect x="62" y="132" height="30" width="${i === 0 ? width : 0}">
          <animate attributeName="width" dur="${total}s" repeatCount="indefinite" values="${values}" keyTimes="${keyTimes}"/>
        </rect></clipPath>
        <text x="64" y="153" font-size="18" fill="${t.text}" clip-path="url(#c${i})">${esc(line)}</text>`;
    })
    .join('');

  let sx = 40;
  const statChips = stats
    .map(([value, label], i) => {
      const w = Math.max(textWidth(value, 20, true), textWidth(label, 11)) + 28;
      const g = `<g>
        <rect x="${sx}" y="176" width="${w}" height="40" rx="10" fill="${t.card}" stroke="${t.border}"/>
        <text x="${sx + 14}" y="195" font-size="16" font-weight="700" fill="${t.accent}">${esc(value)}</text>
        <text x="${sx + 14}" y="209" font-size="10.5" fill="${t.muted}">${esc(label)}</text>
      </g>`;
      sx += w + 10;
      return g;
    })
    .join('');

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
    <circle cx="760" cy="40" r="190" fill="url(#glow)">
      <animate attributeName="cx" values="760;690;760" dur="14s" repeatCount="indefinite"/>
    </circle>
    <circle cx="600" cy="230" r="170" fill="url(#glow2)">
      <animate attributeName="cy" values="230;180;230" dur="11s" repeatCount="indefinite"/>
    </circle>
  </g>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="16" fill="none" stroke="${t.border}"/>

  <g>
    <text x="40" y="70" font-size="40" font-weight="800" fill="url(#name)" letter-spacing="-.5">${esc(name)}</text>
    <text x="40" y="104" font-size="17" fill="${t.muted}">${esc(role)}</text>
  </g>
  <text x="40" y="153" font-size="18" font-weight="700" fill="${t.accent}">›
    <animate attributeName="opacity" values="1;.25;1" dur="1.6s" repeatCount="indefinite"/>
  </text>
  ${typed}
  ${statChips}
</svg>`;
}
