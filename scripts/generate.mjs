// Генерирует README.md и SVG-карточки в assets/ из контента портфолио (Firestore).
// Запуск: node scripts/generate.mjs — локально или по расписанию в GitHub Actions.
import { mkdirSync, writeFileSync } from 'node:fs';
import { en, loadContent, loadFile } from './lib/firestore.mjs';
import { THEMES } from './lib/svg.mjs';
import { renderHeader } from './render/header.mjs';
import { renderStack } from './render/stack.mjs';

const USER = 'Nurzhigit97';
// utm_source=github — переходы из профиля видны в аналитике админки
const PORTFOLIO = 'https://nurzhigit-portfolio.web.app/?utm_source=github';
// Резюме: PDF из Firestore (вкладка «Резюме» в админке портфолио) копируется в assets/cv/.
// Ссылка ведёт на страницу файла в репозитории — GitHub показывает PDF и кнопку скачивания.
const CV_DIR = 'assets/cv';
const CV = [
  { id: 'resume-en', label: 'Download CV', file: 'Nurzhigit_Shaidiev_Flutter_CV.pdf' },
  { id: 'resume-ru', label: 'Резюме RU', file: 'Nurzhigit_Shaidiev_Flutter_CV_RU.pdf' },
];
// Иконка «скачать» (стрелка вниз) — своя: в simple-icons нет нейтральной иконки документа.
const DOWNLOAD_ICON = encodeURIComponent('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyLjQiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI+PHBhdGggZD0iTTEyIDN2MTJtLTUtNSA1IDUgNS01TTUgMjFoMTQiLz48L3N2Zz4=');
const cvUrl = (file) => `https://github.com/${USER}/${USER}/blob/main/${CV_DIR}/${file}`;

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

// GitHub делает каждую картинку вне ссылки кликабельной (открывает её в новой вкладке).
// <a> без href GitHub выкидывает, поэтому ведём на якорь своего же раздела:
// новая вкладка не открывается, страница остаётся на месте.
const still = (html, anchor) => `<a href="#${anchor}">${html}</a>`;

// <picture> пишем в одну строку: многострочный внутри <a> GitHub разрывает,
// и ссылка теряется (картинка открывается в новой вкладке).
// На узком экране (телефон) — отдельная раскладка *-mobile-*: первая подходящая <source> побеждает.
const MOBILE = '(max-width: 600px)';
const picture = (name, alt, width) => `<picture><source media="${MOBILE} and (prefers-color-scheme: dark)" srcset="./assets/${name}-mobile-dark.svg"><source media="${MOBILE}" srcset="./assets/${name}-mobile-light.svg"><source media="(prefers-color-scheme: dark)" srcset="./assets/${name}-dark.svg"><img src="./assets/${name}-light.svg" alt="${alt}"${width ? ` width="${width}"` : ''}></picture>`;

const badge = (label, color, logo, url) =>
  `<a href="${url}"><img src="https://img.shields.io/badge/${encodeURIComponent(label)}-${color}?style=for-the-badge&logo=${logo}&logoColor=white" alt="${label}"></a>`;

// Бейджи стека в стиле shields.io: показываются только технологии, которые есть в Firestore.
const STACK_BADGES = [
  ['Flutter', 'Flutter', '02569B', 'flutter'],
  ['Dart', 'Dart', '0175C2', 'dart'],
  ['Firebase Push', 'Firebase', 'DD2C00', 'firebase'],
  ['Hive', 'Hive', 'FFA000', 'hive'],
  ['Shorebird', 'Shorebird', '0F172A', 'flutter'],
  ['Git', 'Git', 'F05032', 'git'],
  ['GitLab', 'GitLab', 'FC6D26', 'gitlab'],
  ['Jira', 'Jira', '0052CC', 'jira'],
  ['Figma', 'Figma', 'F24E1E', 'figma'],
];
const PLATFORM_BADGES = [
  ['iOS', '000000', 'apple'],
  ['Android', '3DDC84', 'android'],
];

const stackBadge = (label, color, logo) =>
  `<a href="#-tech-stack"><img src="https://img.shields.io/badge/${encodeURIComponent(label)}-${color}?style=for-the-badge&logo=${logo}&logoColor=white" alt="${label}"></a>`;

function stackBadges(skills) {
  const names = new Set(skills.map((s) => en(s.name)));
  return [
    ...STACK_BADGES.filter(([skill]) => names.has(skill)).map(([, label, color, logo]) => stackBadge(label, color, logo)),
    ...PLATFORM_BADGES.map(([label, color, logo]) => stackBadge(label, color, logo)),
  ].join(' ');
}

// Внешние карточки статистики: тёмная и светлая версии через <picture>.
// mobile = [тёмная, светлая] для узкого экрана (необязательно)
const themed = (dark, light, alt, mobile) => `<picture>${mobile ? `<source media="${MOBILE} and (prefers-color-scheme: dark)" srcset="${mobile[0]}"><source media="${MOBILE}" srcset="${mobile[1]}">` : ''}<source media="(prefers-color-scheme: dark)" srcset="${dark}"><img src="${light}" alt="${alt}"></picture>`;
const streak = (theme) =>
  `https://streak-stats.demolab.com/?user=${USER}&theme=${theme}&hide_border=true&date_format=M%20j%5B%2C%20Y%5D`;
const trophies = (theme, column = 7) =>
  `https://github-trophies.vercel.app/?username=${USER}&theme=${theme}&no-frame=true&no-bg=true&margin-w=6&row=${Math.ceil(7 / column)}&column=${column}`;

function readme({ skills }, cvs) {
  const updated = new Date().toISOString().slice(0, 10);

  return `<div align="center">

<a href="${PORTFOLIO}">${picture('header', 'Nurzhigit Shaidiev — Flutter developer')}</a>

${badge('Portfolio', '0d1117', 'googlechrome', PORTFOLIO)}
${badge('Telegram', '2AABEE', 'telegram', 'https://t.me/nndev97')}
${badge('LinkedIn', '0A66C2', 'linkedin', 'https://www.linkedin.com/in/nurzhigit97/')}
${badge('Email', 'EA4335', 'gmail', 'mailto:shaidievn@gmail.com')}
${cvs.map((cv) => badge(cv.label, 'B30B00', DOWNLOAD_ICON, cvUrl(cv.file))).join('\n')}

</div>

## 📊 GitHub Stats

<div align="center">

${still(themed(streak('dark'), streak('default'), 'GitHub streak stats'), '-github-stats')}

</div>

## 🏆 GitHub Trophies

<div align="center">

${still(themed(trophies('onedark'), trophies('flat'), 'GitHub trophies', [trophies('onedark', 4), trophies('flat', 4)]), '-github-trophies')}

</div>

## 💻 Tech Stack

<p>${stackBadges(skills)}</p>

${still(picture('stack', 'Tech stack'), '-tech-stack')}

<div align="center"><sub>Stack is synced daily from my portfolio database · updated ${updated}</sub></div>
`;
}

const content = await loadContent();
mkdirSync('assets', { recursive: true });
for (const [theme, t] of Object.entries(THEMES)) {
  writeFileSync(`assets/header-${theme}.svg`, renderHeader(t, HEADER));
  writeFileSync(`assets/stack-${theme}.svg`, renderStack(t, content));
  writeFileSync(`assets/header-mobile-${theme}.svg`, renderHeader(t, HEADER, 'narrow'));
  writeFileSync(`assets/stack-mobile-${theme}.svg`, renderStack(t, content, 'narrow'));
}
mkdirSync(CV_DIR, { recursive: true });
const cvs = [];
for (const cv of CV) {
  const file = await loadFile(cv.id);
  if (!file) continue; // не загружено в админке — без кнопки
  writeFileSync(`${CV_DIR}/${cv.file}`, file.bytes);
  cvs.push(cv);
}
writeFileSync('README.md', readme(content, cvs));
console.log(`✓ README, 8 SVG и ${cvs.length} PDF резюме из Firestore`);
