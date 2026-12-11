// Карточка проекта для README: название, метрика, тег, описание, технологии, где опубликован.
import { en } from '../lib/firestore.mjs';
import { BASE_STYLE, chips, esc, flowingGradient, textWidth, wrap } from '../lib/svg.mjs';

const W = 440;
const PAD = 22;
const STORE_NAMES = { apple: 'App Store', play: 'Google Play', web: 'Website' };

export function renderProjectCard(t, p) {
  const title = en(p.title);
  const inner = W - PAD * 2;
  const desc = wrap(en(p.description), 13, inner, 4);
  const tech = chips(p.tech ?? [], { x: PAD, y: 0, maxWidth: inner, t, size: 11.5 });
  const stores = (p.links ?? []).map((l) => STORE_NAMES[l.type]).filter(Boolean);

  let y = PAD + 6;
  const metric = p.metric
    ? (() => {
        // «20 000+» из базы → «20,000+» для англоязычного профиля
        const value = String(p.metric.value).replace(/(\d)\s(?=\d{3})/g, '$1,');
        const label = `${value} ${en(p.metric.label)}`;
        const w = textWidth(label, 12, true) + 20;
        return `<rect x="${W - PAD - w}" y="${y}" width="${w}" height="24" rx="12" fill="${t.accent}" fill-opacity=".14" stroke="${t.accent}" stroke-opacity=".5"/>
          <text x="${W - PAD - w + 10}" y="${y + 16}" font-size="12" font-weight="700" fill="${t.accent}">${esc(label)}</text>`;
      })()
    : '';
  const head = `<text x="${PAD}" y="${y + 18}" font-size="20" font-weight="800" fill="${t.text}">${esc(title)}</text>${metric}`;
  y += 44;
  const tag = `<text x="${PAD}" y="${y}" font-size="12" font-weight="600" fill="${t.accent}">${esc(en(p.tag))}<tspan fill="${t.muted}" font-weight="400">  ·  ${esc(en(p.period))}</tspan></text>`;
  y += 26;
  const body = desc.map((line, i) => `<text x="${PAD}" y="${y + i * 19}" font-size="13" fill="${t.muted}">${esc(line)}</text>`).join('');
  y += desc.length * 19 + 6;
  const techY = y;
  y += tech.height + 18;
  const footer = stores.length
    ? `<text x="${PAD}" y="${y}" font-size="11.5" fill="${t.muted}">Available on  <tspan fill="${t.text}" font-weight="600">${esc(stores.join('  ·  '))}</tspan></text>`
    : '';
  const H = y + (stores.length ? 20 : 0);

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
  <title>${esc(title)} — ${esc(en(p.description))}</title>
  <style>${BASE_STYLE}</style>
  <defs>${flowingGradient('edge', t)}</defs>
  <rect x=".5" y=".5" width="${W - 1}" height="${H - 1}" rx="14" fill="${t.card}" stroke="${t.border}"/>
  <rect x="1" y="1" width="${W - 2}" height="3" rx="1.5" fill="url(#edge)"/>
  ${head}${tag}${body}
  <g transform="translate(0 ${techY})">${tech.svg}</g>
  ${footer}
</svg>`;
}
