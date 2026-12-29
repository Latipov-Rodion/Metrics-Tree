// build-i18n-pages.mjs — EN/UZ versions of hand-authored Russian pages.
//
// Source of truth is the Russian page (e.g. unit.html). For each page listed in PAGES
// this script writes en/<page>.html and uz/<page>.html by replacing every Russian text
// segment (HTML text, attributes, JS string literals, JSON-LD) with its translation
// from i18n-pages/<page>.json: { "<русский текст>": { "en": "...", "uz": "..." } }.
//
// A segment is a run of characters without < > " ' ` or a newline that contains
// Cyrillic, trimmed. The build FAILS if a segment has no translation, so a new or
// edited Russian string can never silently ship untranslated: add it to the JSON.
// Translations must not contain < > " ' ` \ (they land inside attributes and JS
// strings) — use typographic quotes “ ” ’ and Uzbek ‘.
//
// Run before inject-theme-sync.mjs (it stamps asset versions into the output).

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]):/, '$1:'));
const SITE = 'https://metrics.rodion.uz';
const LANGS = { en: { locale: 'en_US' }, uz: { locale: 'uz_UZ' } };

// route — public path of the Russian page; the translated ones live at /en<route>, /uz<route>.
const PAGES = [
  { file: 'unit.html', route: '/unit' },
  { file: 'embed.html', route: '/embed' },
  { file: 'press.html', route: '/press' },
  { file: 'changelog.html', route: '/changelog' },
  { file: 'quiz.html', route: '/quiz' },
  { file: 'vs-baremetrics.html', route: '/vs-baremetrics' },
  { file: 'vs-causal.html', route: '/vs-causal' },
  { file: 'vs-chartmogul.html', route: '/vs-chartmogul' },
  { file: 'vs-databox.html', route: '/vs-databox' },
  { file: 'vs-finmodelslab.html', route: '/vs-finmodelslab' },
  { file: 'vs-geckoboard.html', route: '/vs-geckoboard' },
  { file: 'vs-klipfolio.html', route: '/vs-klipfolio' },
  { file: 'vs-profitwell.html', route: '/vs-profitwell' },
  // glossary.html is itself generated (build-glossary.mjs runs earlier in the chain).
  { file: 'glossary.html', route: '/glossary' },
  // /tree переводит своё тело на клиенте (словарь UI в tree.html), поэтому здесь
  // переводится только <head>: title, description, og/twitter, JSON-LD — то, что видят
  // поисковики и превью ссылок до запуска скрипта.
  { file: 'tree.html', route: '/tree', headOnly: true },
];

const CYR = /[А-Яа-яЁё]/;
const SEGMENT = /[^<>"'`\n]*[А-Яа-яЁё][^<>"'`\n]*/g;
const FORBIDDEN = /[<>"'`\\\n]/;

// Internal links that have a language twin: the app shell and every metric page
// (physical en/<id>.html), /tree (client-side i18n, routed for /en and /uz), and the
// pages built here.
function localizableRoutes() {
  const appJs = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  const ids = [...appJs.matchAll(/^\s{20}id: '([A-Za-z_0-9]+)'/gm)].map(m => m[1]);
  return new Set(['/', '/tree', '/blog', ...ids.map(id => '/' + id), ...PAGES.map(p => p.route)]);
}

// Comments are for the Russian source's maintainers; drop the Cyrillic ones instead
// of translating them.
function stripRussianComments(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, m => (CYR.test(m) ? '' : m))
    .replace(/\/\*[\s\S]*?\*\//g, m => (CYR.test(m) ? '' : m))
    .replace(/(^|[ \t;{}(,])\/\/[^\n]*[А-Яа-яЁё][^\n]*/gm, '$1');
}

function build(page, lang, routes) {
  const dictPath = path.join(ROOT, 'i18n-pages', page.file.replace(/\.html$/, '.json'));
  const dict = JSON.parse(fs.readFileSync(dictPath, 'utf8'));
  for (const [ru, tr] of Object.entries(dict)) {
    const v = tr[lang];
    if (typeof v !== 'string' || !v) throw new Error(`${dictPath}: no "${lang}" for «${ru}»`);
    if (FORBIDDEN.test(v) || CYR.test(v)) throw new Error(`${dictPath}: bad characters in ${lang} «${v}»`);
  }
  let html = fs.readFileSync(path.join(ROOT, page.file), 'utf8');
  let tail = '';
  if (page.headOnly) {
    const cut = html.indexOf('</head>');
    if (cut < 0) throw new Error(`${page.file}: no </head>`);
    tail = html.slice(cut);
    html = html.slice(0, cut);
  }
  html = stripRussianComments(html);

  const missing = new Set();
  html = html.replace(SEGMENT, seg => {
    const core = seg.trim();
    const tr = dict[core];
    if (!tr) { missing.add(core); return seg; }
    return seg.replace(core, () => tr[lang]);
  });
  if (missing.size) {
    throw new Error(`${page.file} → ${lang}: ${missing.size} untranslated segment(s). Add to ${path.relative(ROOT, dictPath)}:\n  ` +
      [...missing].join('\n  '));
  }

  const prefix = '/' + lang;
  const ruUrl = SITE + page.route;
  html = html
    .replace(/<html lang="ru"/, `<html lang="${lang}"`)
    .replace('<meta property="og:locale" content="ru_RU">', `<meta property="og:locale" content="${LANGS[lang].locale}">`)
    .replace(/"inLanguage": "ru"/g, `"inLanguage": "${lang}"`)
    // canonical, og:url and JSON-LD urls of the page itself (hreflang alternates stay as they are)
    .replace(new RegExp(`(<link rel="canonical" href="|<meta property="og:url" content="|"url": "|"serviceUrl": "|"@id": ")${ruUrl}(?=["#])`, 'g'),
      `$1${SITE}${prefix}${page.route}`)
    // internal links: href="/ltv", kpi('/ltv', …)
    .replace(/(href=")(\/[A-Za-z_0-9]*)\/?(?=["#?])/g, (m, a, route) => (routes.has(route) ? a + (route === '/' ? prefix : prefix + route) : m))
    .replace(/(kpi\(')(\/[A-Za-z_0-9]+)(?=')/g, (m, a, route) => (routes.has(route) ? a + prefix + route : m))
    // language switcher: mark this language as current
    .replace(/class="lang-btn active" data-lang="ru"/, 'class="lang-btn" data-lang="ru"')
    .replace(/<html lang="ru"/, `<html lang="${lang}"`)
    .replace(`class="lang-btn" data-lang="${lang}"`, `class="lang-btn active" data-lang="${lang}"`);
  // the switcher itself must keep pointing at the three versions
  html = html.replace(new RegExp(`(data-lang="ru" href=")${prefix}${page.route}"`), `$1${page.route}"`);

  const left = html.match(/[^\n]{0,40}[А-Яа-яЁё][^\n]{0,40}/);
  if (left) throw new Error(`${page.file} → ${lang}: Cyrillic left in output near «${left[0]}»`);
  html += tail;
  const out = path.join(ROOT, lang, page.file);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, html);
}

const routes = localizableRoutes();
for (const page of PAGES) for (const lang of Object.keys(LANGS)) build(page, lang, routes);
console.log(`✓ Translated pages: ${PAGES.map(p => p.file).join(', ')} → ${Object.keys(LANGS).map(l => l + '/').join(', ')}`);
