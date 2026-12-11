// Блок «Стек»: категории с цветной меткой и технологиями.
// Широкая раскладка (900): категория слева, технологии справа. Узкая (420, телефон): категория над технологиями.
import { en } from '../lib/firestore.mjs';
import { BASE_STYLE, chips, esc, shine } from '../lib/svg.mjs';

const PAD = 24;
const LABEL_W = 190;
const WIDTHS = { wide: 900, narrow: 420 };

export function renderStack(t, { skillCategories, skills }, layout = 'wide') {
  const W = WIDTHS[layout];
  const narrow = layout === 'narrow';
  let y = PAD;
  const rows = skillCategories.map((cat) => {
    const color = t.cat[cat.id] ?? t.accent;
    const items = skills.filter((s) => s.category === cat.id).map((s) => en(s.name));
    const label = `<circle cx="${PAD + 5}" cy="${y + 13}" r="5" fill="${color}"/>
        <text x="${PAD + 18}" y="${y + 18}" font-size="14" font-weight="700" fill="${t.text}">${esc(en(cat.name))}</text>`;
    const count = `${items.length} technologies`;
    if (narrow) {
      const c = chips(items, { x: PAD, y: y + 30, maxWidth: W - PAD * 2, t, size: 12.5, color });
      const row = `<g>${label}<text x="${W - PAD}" y="${y + 18}" text-anchor="end" font-size="11" fill="${t.muted}">${count}</text></g>${c.svg}`;
      y += 30 + c.height + 22;
      return row;
    }
    const c = chips(items, { x: PAD + LABEL_W, y, maxWidth: W - PAD * 2 - LABEL_W, t, size: 12.5, color });
    const row = `<g>${label}<text x="${PAD + 18}" y="${y + 36}" font-size="11" fill="${t.muted}">${count}</text></g>${c.svg}`;
    y += Math.max(c.height, 44) + 18;
    return row;
  });
  const H = y - (narrow ? 22 : 18) + PAD;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tech stack">
  <title>Tech stack: ${esc(skills.map((s) => en(s.name)).join(', '))}</title>
  <style>${BASE_STYLE}</style>
  <clipPath id="card"><rect width="${W}" height="${H}" rx="14"/></clipPath>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.card}" stroke="${t.border}"/>
  ${rows.join('')}
  <g clip-path="url(#card)">${shine(W, H, t.accent)}</g>
</svg>`;
}
