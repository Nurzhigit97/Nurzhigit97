// Генерирует README.md и SVG-карточки в assets/ из контента портфолио (Firestore).
// Запуск: node scripts/generate.mjs — локально или по расписанию в GitHub Actions.
import { mkdirSync, writeFileSync } from 'node:fs';
import { en, loadContent } from './lib/firestore.mjs';
import { THEMES } from './lib/svg.mjs';
import { renderHeader } from './render/header.mjs';
import { renderProjectCard } from './render/project-card.mjs';
import { renderStack } from './render/stack.mjs';

const USER = 'Nurzhigit97';
const REPO = process.env.GITHUB_REPOSITORY || `${USER}/${USER}`;
// utm_source=github — переходы из профиля видны в аналитике админки
const PORTFOLIO = 'https://nurzhigit-portfolio.web.app/?utm_source=github';

const HEADER = {
  name: 'Nurzhigit Shaidiev',
  role: 'Flutter developer · iOS & Android · Bishkek, Kyrgyzstan',
  lines: [
    'I build mobile apps for businesses and their customers',
    'Shipped the OKUPro MVP — 15 modules in 13 days',
    'Apps with 36,000+ users in the App Store and Google Play',
    'Clean Architecture · BLoC · Firebase · CI/CD',
  ],
  stats: [
    ['3+ years', 'commercial development'],
    ['5', 'companies'],
    ['36,000+', 'users in my apps'],
    ['3', 'apps in stores'],
  ],
};

const EXPERIENCE = [
  ['StartSoft', 'Feb 2026 — now', 'WorkUp (B2B platform) and Skynet Telecom (16,000+ users)'],
  ['Remotion IT', 'Jun 2025 — Feb 2026', 'OKUPro EdTech app: MVP in 13 days, 20,000+ users'],
  ['TexFlow', 'Oct 2024 — Mar 2025', 'Startup app: complex forms, closed testing in Google Play'],
  ['Hello IT', 'Oct 2023 — Aug 2024', 'Commercial Flutter apps for clients'],
  ['Sanarip Dolboor', 'Apr 2023 — Aug 2023', 'UI development, bug fixing, Agile team'],
];

const picture = (name, alt, width) => `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/${name}-dark.svg">
  <img src="./assets/${name}-light.svg" alt="${alt}"${width ? ` width="${width}"` : ''}>
</picture>`;

const badge = (label, color, logo, url) =>
  `<a href="${url}"><img src="https://img.shields.io/badge/${encodeURIComponent(label)}-${color}?style=for-the-badge&logo=${logo}&logoColor=white" alt="${label}"></a>`;

function projectLink(p) {
  const store = (p.links ?? []).find((l) => l.type === 'web') ?? (p.links ?? [])[0];
  return store?.url ?? `${PORTFOLIO}#projects`;
}

function readme({ projects }) {
  const cards = projects.map(
    (p) => `<a href="${projectLink(p)}">${picture(`project-${p.id}`, en(p.title), '100%')}</a>`,
  );
  const rows = [];
  for (let i = 0; i < cards.length; i += 2) {
    rows.push(`<tr>\n<td width="50%" valign="top">\n\n${cards[i]}\n\n</td>\n<td width="50%" valign="top">\n\n${cards[i + 1] ?? ''}\n\n</td>\n</tr>`);
  }
  const updated = new Date().toISOString().slice(0, 10);

  return `<div align="center">

<a href="${PORTFOLIO}">${picture('header', 'Nurzhigit Shaidiev — Flutter developer')}</a>

${badge('Portfolio', '0d1117', 'googlechrome', PORTFOLIO)}
${badge('Telegram', '2AABEE', 'telegram', 'https://t.me/nndev97')}
${badge('LinkedIn', '0A66C2', 'linkedin', 'https://www.linkedin.com/in/nurzhigit97/')}
${badge('Email', 'EA4335', 'gmail', 'mailto:shaidievn@gmail.com')}

</div>

## 📱 Projects

<table>
${rows.join('\n')}
</table>

<sub>Click a card to open the app or website · more details, screenshots and store links in the <a href="${PORTFOLIO}#projects">portfolio</a>.</sub>

## 🧰 Stack

${picture('stack', 'Tech stack')}

## 💼 Experience

| Company | Period | What I did |
| --- | --- | --- |
${EXPERIENCE.map(([c, p, w]) => `| **${c}** | ${p} | ${w} |`).join('\n')}

🎓 Kyrgyz National University named after J. Balasagyn — Software Engineering, 2019–2023

## 🐍 Contributions

${`<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/${REPO}/output/snake-dark.svg">
  <img src="https://raw.githubusercontent.com/${REPO}/output/snake-light.svg" alt="Contribution graph eaten by a snake">
</picture>`}

<div align="center"><sub>Projects and stack are synced daily from my portfolio database · updated ${updated}</sub></div>
`;
}

const content = await loadContent();
mkdirSync('assets', { recursive: true });
for (const [theme, t] of Object.entries(THEMES)) {
  writeFileSync(`assets/header-${theme}.svg`, renderHeader(t, HEADER));
  writeFileSync(`assets/stack-${theme}.svg`, renderStack(t, content));
  for (const p of content.projects) writeFileSync(`assets/project-${p.id}-${theme}.svg`, renderProjectCard(t, p));
}
writeFileSync('README.md', readme(content));
console.log(`✓ README и ${content.projects.length * 2 + 4} SVG из Firestore`);
