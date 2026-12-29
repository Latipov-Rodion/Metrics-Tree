// Per-metric static HTML generator for MetricsTree.
// Reads index.html and produces one HTML per metric with unique <title>,
// <meta description>, OG tags, canonical URL, and a per-metric FAQ JSON-LD.
// All generated files share the same JS bundle — only the head meta differs,
// so each /metric URL becomes a distinct SEO target with the same SPA behaviour.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]):/, '$1:'));
const SITE = 'https://metrics.rodion.uz';
const LANGS = ['ru', 'en', 'uz'];

// ── Deterministic "last modified" dates ─────────────────────────────────────
// sitemap <lastmod> and the "обновлено" stamp in benchmarks.html used to be
// "today" on every build. A lastmod that changes on every crawl is noise, and
// Google learns to ignore it. Instead each URL gets the date of the last git
// commit that touched the SOURCES feeding it (e.g. blog-src/<slug>.md for a post).
//  - A source with uncommitted changes (or a new untracked file) → today (UTC):
//    it is about to be committed, so CI will see the same date on that day.
//  - Dates are UTC (%ct → ISO) so local TZ and CI TZ agree.
//  - Needs full history: CI checks out with fetch-depth: 0. In a shallow clone
//    a file whose newest visible commit is a shallow *boundary* commit may really
//    be older, so that date is not trusted; we then keep the lastmod already
//    committed in sitemap.xml instead of inventing one (URLs with no prior value
//    get no <lastmod>). Without git at all, the same fallback applies.
const TODAY = new Date().toISOString().slice(0, 10);
const git = (args) => execFileSync('git', args, {
  cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 16 << 20,
}).trim();
const GIT_MODE = (() => {
  try { return git(['rev-parse', '--is-shallow-repository']) === 'true' ? 'shallow' : 'full'; }
  catch { return 'none'; }
})();
const SHALLOW_BOUNDARY = (() => {
  if (GIT_MODE !== 'shallow') return new Set();
  try {
    const f = git(['rev-parse', '--git-path', 'shallow']);
    return new Set(fs.readFileSync(path.isAbsolute(f) ? f : path.join(ROOT, f), 'utf8').split('\n').filter(Boolean));
  } catch { return new Set(); }
})();
if (GIT_MODE !== 'full') {
  console.warn(`⚠ build.mjs: git history is ${GIT_MODE === 'none' ? 'unavailable' : 'shallow'} — ` +
    'dates that cannot be derived exactly keep their committed lastmod (use a full clone to recompute).');
}
const PREV_LASTMOD = (() => {
  const map = new Map();
  try {
    const xml = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc><lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g)) map.set(m[1], m[2]);
  } catch { /* first build */ }
  return map;
})();
const _dateCache = new Map();
// Last-change date (YYYY-MM-DD, UTC) of a set of repo-relative source paths, or
// null when it cannot be derived deterministically (shallow clone / no git).
function sourceDate(files) {
  const key = files.join('\n');
  if (_dateCache.has(key)) return _dateCache.get(key);
  let date = null;
  if (GIT_MODE !== 'none') {
    if (git(['status', '--porcelain', '--', ...files]) !== '') {
      date = TODAY; // uncommitted / untracked change: lands in the next commit
    } else {
      const [sha, ct] = git(['log', '-1', '--format=%H %ct', '--', ...files]).split(' ');
      if (!sha) date = GIT_MODE === 'full' ? TODAY : null;
      else if (!SHALLOW_BOUNDARY.has(sha)) date = new Date(Number(ct) * 1000).toISOString().slice(0, 10);
    }
  }
  _dateCache.set(key, date);
  return date;
}
// Sources that feed every per-metric page (RU/EN/UZ) and the benchmarks sheet.
const METRIC_SOURCES = ['app.js', 'build.mjs', 'index.html'];

// ── EN/UZ strings for the localized per-metric + home pages ─────────────────
// /en/<id> and /uz/<id> used to be rewritten to the RU file, so Google saw a
// Russian <title>, a canonical pointing at the RU URL and og:locale ru_RU on
// every EN/UZ URL — i.e. 138 URLs that declared themselves duplicates of RU.
// They are now physical files (en/<id>.html, uz/<id>.html) with their own head.
const L10N = {
  en: {
    htmlLang: 'en', ogLocale: 'en_US', ogAlt: ['ru_RU', 'uz_UZ'],
    imageAlt: 'MetricsTree — calculator for 69 product metrics: LTV, CAC, MRR, NPS, Burn Multiple, Runway',
    h1: 'MetricsTree — Product Metrics Calculator',
    title: n => `${n} Calculator — formula, benchmarks & examples`,
    descTail: 'Free online calculator with industry benchmarks and interpretation.',
    formulaLabel: 'Formula',
    whatIs: n => `What is ${n}`, howCalc: n => `How to calculate ${n}`,
    bench: 'Industry benchmarks', faq: n => `${n} FAQ`, related: 'Related metrics', peers: 'More metrics in this section',
    aboutAria: n => `About ${n}`,
    qWhat: n => `What is ${n}?`, qHow: n => `How do you calculate ${n}?`,
    qBench: n => `What is a good ${n}?`,
    steps: [
      ['Open the calculator', u => `Go to ${u} — the calculator is pre-filled with an example.`],
      ['Enter your numbers', () => 'Replace the example values with your own data. The result updates in real time.'],
      ['Compare with the benchmark', () => 'Check the result against the industry benchmark and the interpretation shown next to it.'],
    ],
    home: {
      title: 'Calculator for 69 Product Metrics: LTV, CAC — MetricsTree',
      desc: 'Free calculator for 69 product metrics: LTV, CAC, MRR, churn, ROAS, NPS, Runway. Formulas, industry benchmarks and plain-language interpretation. No signup.',
      ogTitle: 'MetricsTree — Calculator for 69 product metrics: LTV, CAC, MRR, NRR, Burn Multiple',
      twTitle: 'MetricsTree — Product Metrics Calculator',
    },
  },
  uz: {
    htmlLang: 'uz', ogLocale: 'uz_UZ', ogAlt: ['ru_RU', 'en_US'],
    imageAlt: 'MetricsTree — 69 ta mahsulot metrikasi kalkulyatori: LTV, CAC, MRR, NPS, Burn Multiple, Runway',
    h1: 'MetricsTree — Mahsulot metrikalari kalkulyatori',
    title: n => `${n} kalkulyatori — formula va soha benchmarklari`,
    descTail: 'Soha benchmarklari va natija talqini bilan bepul onlayn kalkulyator.',
    formulaLabel: 'Formula',
    whatIs: n => `${n} nima`, howCalc: n => `${n} qanday hisoblanadi`,
    bench: 'Soha benchmarklari', faq: n => `${n} bo‘yicha savollar`, related: 'Bog‘liq metrikalar', peers: 'Bo‘limdagi boshqa metrikalar',
    aboutAria: n => `${n} haqida`,
    qWhat: n => `${n} nima?`, qHow: n => `${n} qanday hisoblanadi?`,
    qBench: n => `Qanday ${n} yaxshi hisoblanadi?`,
    steps: [
      ['Kalkulyatorni oching', u => `${u} sahifasiga o‘ting — kalkulyator namuna bilan to‘ldirilgan.`],
      ['Qiymatlaringizni kiriting', () => 'Namuna qiymatlarni o‘z ma’lumotlaringiz bilan almashtiring. Natija real vaqtda qayta hisoblanadi.'],
      ['Benchmark bilan solishtiring', () => 'Natijani soha benchmarki va yonidagi talqin bilan solishtiring.'],
    ],
    home: {
      title: 'Mahsulot metrikalari kalkulyatori: LTV, CAC — MetricsTree',
      desc: '69 ta mahsulot metrikasi uchun bepul kalkulyator: LTV, CAC, MRR, Churn, ROAS, NPS. Formulalar, soha benchmarklari va natija talqini. Ro‘yxatdan o‘tmasdan.',
      ogTitle: 'MetricsTree — 69 ta mahsulot metrikasi kalkulyatori: LTV, CAC, MRR, NRR, Burn Multiple',
      twTitle: 'MetricsTree — Mahsulot metrikalari kalkulyatori',
    },
  },
};

// EN/UZ metric names/formulas/descriptions and threshold translations live in
// app.js (window.I18N_M / window.I18N_THRESH), defined at the top of the file
// before any DOM access. Evaluate app.js in an empty sandbox: the tables get
// assigned, then the app code throws on the first `document` reference — that
// throw is expected and ignored. Validated below so a restructure fails loudly.
function loadAppI18n(appSrc) {
  const sandbox = { window: {}, console: { log() {}, warn() {}, error() {}, info() {} } };
  vm.createContext(sandbox);
  try { vm.runInContext(appSrc, sandbox, { timeout: 10000 }); } catch { /* expected: no DOM */ }
  const I18N_M = sandbox.window.I18N_M || {};
  const I18N_THRESH = sandbox.window.I18N_THRESH || {};
  const missing = Object.keys(META).filter(id =>
    !['en', 'uz'].every(l => I18N_M[id] && I18N_M[id][l] && I18N_M[id][l].name && I18N_M[id][l].formula && I18N_M[id][l].description));
  if (missing.length) {
    console.error(`::error::build.mjs: window.I18N_M in app.js lacks en/uz name/formula/description for ` +
      `${missing.length} metric(s): ${missing.slice(0, 8).join(', ')}. EN/UZ pages need them.`);
    process.exit(1);
  }
  return { I18N_M, I18N_THRESH };
}

const escAttr = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// JSON-LD inside <script>: escape "<" so no string can ever close the tag.
const jsonLd = obj => `    <script type="application/ld+json">\n${JSON.stringify(obj, null, 2).replace(/</g, '\\u003c')}\n    </script>`;
// Clip a meta description to ~max chars on a word boundary.
const clip = (s, max = 200) => {
  s = String(s).replace(/\s+/g, ' ').trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:—–-]+$/, '') + '…';
};

// EN/UZ meta description: поисковики режут сниппет после ~160 знаков. Хвост
// «Free online calculator…» добавляем, только если всё помещается целиком.
const DESC_MAX = 160;
function localizedDesc(name, m, L) {
  const base = `${name}: ${m.formula}. ${m.description}`;
  const full = `${base} ${L.descTail}`;
  return full.length <= DESC_MAX ? full : clip(base, DESC_MAX);
}

const META = {
  // — Batch +10 (CPA, CPL, CPI, ARPPU, Open Rate, CTOR, Feature Adoption, LVR, Cash Conversion Score, Avg Resolution Time) —
  cpa:                { title: 'CPA калькулятор (Cost Per Action) — формула и нормы', desc: 'CPA = Затраты / Целевые действия. Стоимость одного целевого действия (покупка, заявка). Оценивайте вместе с CR и LTV.', q: 'Что такое CPA?', a: 'CPA (Cost Per Action) = Затраты / Число целевых действий. В отличие от CPC учитывает результаты, а не клики. Дешёвый CPA при плохом качестве лидов дороже в пересчёте на клиента.' },
  cpl:                { title: 'CPL калькулятор (Cost Per Lead) — стоимость лида', desc: 'CPL = Затраты / Количество лидов. Стоимость привлечения одного лида. Имеет смысл только вместе с качеством лидов и конверсией в сделку.', q: 'Что такое CPL?', a: 'CPL (Cost Per Lead) = Затраты / Количество лидов. Оценивайте вместе с конверсией лида в клиента и итоговым CAC: дешёвый CPL при низком качестве раздувает CAC.' },
  cpi:                { title: 'CPI калькулятор (Cost Per Install) — стоимость установки', desc: 'CPI = Затраты на привлечение / Установки. Базовая метрика mobile UA. Сравнивайте с LTV и ARPPU, чтобы установки окупались.', q: 'Что такое CPI?', a: 'CPI (Cost Per Install) = Затраты / Установки приложения. Имеет смысл только в связке с LTV/ARPPU и retention: дешёвая установка без монетизации убыточна.' },
  arppu:              { title: 'ARPPU калькулятор — формула, расчёт онлайн, ARPU и ARPPU', desc: 'ARPPU = Выручка / Платящие пользователи. Онлайн-калькулятор ARPPU с формулой, примером расчёта и разбором отличия ARPU от ARPPU. Бесплатно, без регистрации.', h1: 'Калькулятор ARPPU — формула и расчёт онлайн', q: 'Что такое ARPPU?', a: 'ARPPU = Выручка / Платящие пользователи. Считается только по платящим, поэтому всегда выше ARPU. Для F2P смотрите вместе с долей платящих (PUR) и LTV.', faq: [
    { q: 'Что такое ARPPU?', a: 'ARPPU (Average Revenue Per Paying User) — средняя выручка с одного платящего пользователя за период. Считается только по тем, кто заплатил, поэтому не размывается бесплатной аудиторией. Ключевая метрика монетизации для free-to-play, freemium и подписочных продуктов.' },
    { q: 'Как рассчитать ARPPU?', a: 'ARPPU = Выручка за период / Количество уникальных платящих пользователей за тот же период. Пример: выручка $120 000 и 2 400 платящих за месяц дают ARPPU = 120 000 / 2 400 = $50. Период для выручки и для платящих должен совпадать.' },
    { q: 'Чем ARPU отличается от ARPPU?', a: 'ARPU делит выручку на всех активных пользователей, ARPPU — только на платящих. Они связаны формулой ARPU = ARPPU × доля платящих. Пример: при ARPPU $50 и доле платящих 4% ARPU = $2. ARPPU показывает, сколько готов платить клиент, ARPU — сколько приносит вся аудитория.' },
    { q: 'Какой ARPPU считается хорошим?', a: 'Единой нормы нет: ARPPU зависит от цены, модели монетизации и региона. Оценивайте его в связке: ARPPU × срок жизни платящего должен заметно превышать стоимость его привлечения, а рост ARPPU не должен сопровождаться падением доли платящих.' },
    { q: 'Как увеличить ARPPU?', a: 'Основные рычаги: (1) тарифная линейка и апселы на старший план, (2) бандлы и допродажи, (3) годовые планы и повторные покупки, (4) персональные офферы для платящих с высоким чеком. Следите, чтобы рост цены не снижал конверсию в оплату.' }
  ], l10n: { en: {
    title: 'ARPPU Calculator — formula, example, ARPU vs ARPPU',
    desc: 'ARPPU (Average Revenue Per Paying User) = revenue / paying users. Free online ARPPU calculator with the formula, a worked example and the difference between ARPU and ARPPU.',
    h1: 'ARPPU Calculator — Average Revenue Per Paying User',
    faq: [
      { q: 'What is ARPPU?', a: 'ARPPU stands for Average Revenue Per Paying User: the average revenue one paying user brings in over a period. Only users who actually paid are counted, so the number is not diluted by the free audience. It is a core monetization metric for free-to-play, freemium and subscription products.' },
      { q: 'How do you calculate ARPPU?', a: 'ARPPU = Revenue for the period / Unique paying users in the same period. Example: $120,000 of revenue from 2,400 paying users in a month gives ARPPU = 120,000 / 2,400 = $50. Use the same period for revenue and for paying users.' },
      { q: 'What is the difference between ARPU and ARPPU?', a: 'ARPU divides revenue by all active users, ARPPU divides it by paying users only. They are linked: ARPU = ARPPU × share of paying users. Example: with ARPPU of $50 and 4% of users paying, ARPU is $2. ARPPU shows how much a customer is willing to pay, ARPU shows how much the whole audience brings in.' },
      { q: 'What is a good ARPPU?', a: 'There is no universal benchmark: ARPPU depends on pricing, monetization model and region. Judge it in context: ARPPU × paying-user lifetime should clearly exceed the cost of acquiring a payer, and ARPPU growth should not come with a falling share of paying users.' },
      { q: 'How can you increase ARPPU?', a: 'The main levers are (1) pricing tiers and upsells to a higher plan, (2) bundles and add-ons, (3) annual plans and repeat purchases, (4) personalized offers for high spenders. Watch that higher prices do not reduce conversion to paid.' }
    ] } } },
  openRate:           { title: 'Email Open Rate калькулятор — процент открытий писем', desc: 'Open Rate = (Открытия / Доставлено) × 100%. Доля открытых писем. Норма 15–25%, хорошо >25%. Зависит от темы, отправителя и репутации домена.', q: 'Что такое Open Rate?', a: 'Email Open Rate = (Открытия / Доставлено) × 100% — доля открытых писем. Норма 15–25%, хорошо >25%. Следите дальше за CTOR, а не только за открытиями.' },
  ctor:               { title: 'CTOR калькулятор (Click-To-Open Rate) — формула и нормы', desc: 'CTOR = (Уникальные клики / Уникальные открытия) × 100%. Не зависит от Open Rate и точнее измеряет качество контента письма. Норма 10–20%.', q: 'Что такое CTOR?', a: 'CTOR (Click-To-Open Rate) = (Уникальные клики / Уникальные открытия) × 100%. В отличие от CTR не зависит от Open Rate. Норма 10–20%, хорошо >20%.' },
  featureAdoption:    { title: 'Feature Adoption Rate калькулятор — адопция фич', desc: 'Feature Adoption = (Пользователи фичи / Активные) × 100%. Доля активных, начавших использовать фичу. Норма 20–40%, хорошо >40%.', q: 'Что такое Feature Adoption Rate?', a: 'Feature Adoption Rate = (Пользователи фичи / Активные пользователи) × 100%. Показывает, находит ли новая функциональность спрос. Норма 20–40%, хорошо >40%.' },
  leadVelocityRate:   { title: 'Lead Velocity Rate калькулятор (LVR) — темп роста лидов', desc: 'LVR = ((Лиды тек. − пред. месяца) / пред. месяца) × 100%. Опережающий индикатор будущей выручки. Здоровый темп >10% MoM.', q: 'Что такое Lead Velocity Rate?', a: 'LVR = ((Лиды текущего − Лиды прошлого месяца) / Лиды прошлого месяца) × 100% — темп роста квал. лидов MoM. Опережающий индикатор роста ARR; норма >10%.' },
  cashConversionScore:{ title: 'Cash Conversion Score калькулятор (CCS) — капиталоэффективность', desc: 'CCS = Текущий ARR / Чистый сожжённый капитал (Bessemer). Сколько ARR построено на каждый сожжённый доллар. >1 — elite.', q: 'Что такое Cash Conversion Score?', a: 'CCS (Bessemer) = Текущий ARR / Чистый сожжённый капитал. Измеряет капиталоэффективность: <0.5 слабо, 0.5–1 норма, >1 — уровень elite.', l10n: { en: {
    title: 'Cash Conversion Score Calculator (CCS) — formula and benchmarks',
    desc: 'Cash Conversion Score = current ARR / net capital consumed (Bessemer). Free calculator with the formula, benchmarks and how CCS differs from cash conversion rate.',
    h1: 'Cash Conversion Score Calculator — formula and benchmarks',
    faq: [
      { q: 'What is Cash Conversion Score?', a: 'Cash Conversion Score (CCS) is a capital-efficiency metric introduced by Bessemer Venture Partners: how much ARR a company has built per dollar of capital burned. The higher the score, the less money was needed to build the revenue.' },
      { q: 'How do you calculate Cash Conversion Score?', a: 'CCS = Current ARR / Net capital consumed, where net capital consumed is total capital raised minus cash still on the balance sheet. Example: $8M of ARR built on $6M of net capital consumed gives a CCS of 1.33.' },
      { q: 'What is a good Cash Conversion Score?', a: 'Below 0.5 is weak, 0.5–1 is average, above 1 is elite: the company has built more than a dollar of ARR for every dollar burned.' },
      { q: 'Is Cash Conversion Score the same as cash conversion rate?', a: 'No. Cash conversion rate (cash conversion ratio) compares operating cash flow with net profit and shows how much accounting profit turns into cash. Cash Conversion Score compares ARR with the capital a startup has burned. The first is a cash-quality ratio for profitable companies, the second a capital-efficiency ratio for venture-backed SaaS.' }
    ] } } },
  avgResolutionTime:  { title: 'Avg Resolution Time калькулятор — среднее время решения', desc: 'Avg Resolution Time = Суммарное время решения / Решённые тикеты. Среднее время закрытия тикета. Меньше — лучше; зависит от приоритета.', q: 'Что такое Avg Resolution Time?', a: 'Среднее время решения = Суммарное время решения / Число решённых тикетов. Меньше — лучше, но оценивайте по приоритетам: P1 решают быстрее. Смотрите с FCR, SLA, CSAT.' },
  // — Batch +10 —
  wau:                { title: 'WAU калькулятор (Weekly Active Users) — формула и нормы', desc: 'WAU — уникальные пользователи за 7 дней. Промежуточное звено между DAU и MAU. Stickiness через DAU/WAU и WAU/MAU.', q: 'Что такое WAU?', a: 'Weekly Active Users — уникальные пользователи за последние 7 дней. Для рабочих инструментов WAU ближе к MAU, для соцсетей — к DAU.' },
  netNewMrr:          { title: 'Net New MRR калькулятор — чистый прирост MRR за месяц', desc: 'Net New MRR = New + Expansion − Churned − Contraction. Чистый прирост подписочной выручки за месяц. Главный пульс роста SaaS.', q: 'Что такое Net New MRR?', a: 'Net New MRR = New + Expansion − Churned − Contraction MRR — чистое изменение MRR за месяц. Должен быть положительным и расти MoM; высокая доля Expansion удешевляет рост.' },
  contributionMargin: { title: 'Contribution Margin калькулятор — маржинальная прибыль', desc: 'Contribution Margin = (Выручка − Переменные затраты) / Выручка × 100%. Сколько каждый доллар продаж даёт на покрытие постоянных расходов и прибыль.', q: 'Что такое Contribution Margin?', a: 'Контрибуционная маржа = (Выручка − Переменные затраты) / Выручка × 100%. Норма 20–40%, для SaaS — 70–85%. База для точки безубыточности.' },
  gmv:                { title: 'GMV калькулятор (Gross Merchandise Value) — оборот', desc: 'GMV = Кол-во заказов × AOV. Суммарная стоимость проданного за период. Метрика масштаба маркетплейсов и e-commerce. Выручка = GMV × Take Rate.', q: 'Что такое GMV?', a: 'Gross Merchandise Value — оборот всех продаж до комиссий и возвратов = Заказы × AOV. Это не выручка: реальный доход платформы = GMV × Take Rate.' },
  takeRate:           { title: 'Take Rate калькулятор — комиссия маркетплейса от GMV', desc: 'Take Rate = (Выручка платформы / GMV) × 100%. Доля оборота, которую маркетплейс оставляет себе. Норма 10–20%, >30% — риск оттока продавцов.', q: 'Что такое Take Rate?', a: 'Take Rate = (Выручка платформы / GMV) × 100% — доля оборота, которую платформа берёт себе (комиссии, реклама, подписки). Норма 10–20%, сильно 20–30%.' },
  quotaAttainment:    { title: 'Quota Attainment калькулятор — выполнение плана продаж', desc: 'Quota Attainment = (Факт / Квота) × 100%. Процент выполнения плана репом или командой. Здоровая планка: 60–70% репов выполняют квоту.', q: 'Что такое Quota Attainment?', a: 'Quota Attainment = (Факт продаж / Квота) × 100%. Если 60–70% репов выполняют квоту — планка здоровая. Если >90% перевыполняют — квоты занижены.' },
  cpm:                { title: 'CPM калькулятор — Cost Per Mille, стоимость 1000 показов', desc: 'CPM = (Затраты / Показы) × 1000. Стоимость 1000 показов рекламы. Ориентиры: дисплей $1–5, соцсети $5–15, видео $10–30.', q: 'Что такое CPM?', a: 'CPM (Cost Per Mille) = (Затраты на рекламу / Показы) × 1000 — стоимость тысячи показов. Оценивайте вместе с CTR и CR: дешёвый CPM ≠ дешёвый клиент.' },
  cartAbandonment:    { title: 'Cart Abandonment Rate калькулятор — брошенные корзины', desc: 'Cart Abandonment = (1 − Покупки / Корзины) × 100%. Среднее по индустрии ~70%. Как снизить процент брошенных корзин в e-commerce.', q: 'Что такое Cart Abandonment Rate?', a: 'Доля созданных корзин без покупки = (1 − Покупки / Корзины) × 100%. Средне ~70%. Снижают: гость-чекаут, прозрачная доставка, email-возвраты.' },
  mer:                { title: 'MER калькулятор (Marketing Efficiency Ratio) — blended ROAS', desc: 'MER = Общая выручка / Общие маркетинговые затраты. Blended-эффективность маркетинга по всему бизнесу. DTC-ориентир: 2–3 норма, >5 отлично.', q: 'Что такое MER?', a: 'MER (Marketing Efficiency Ratio) = Общая выручка / Общие маркетинговые затраты. В отличие от ROAS считается по всему бизнесу. DTC: <2 слабо, 3–5 хорошо.' },
  ces:                { title: 'CES калькулятор (Customer Effort Score) — формула и нормы', desc: 'CES = Сумма оценок усилий / Кол-во ответов (шкала 1–7). Насколько легко клиенту решить вопрос. Сильный предиктор лояльности.', q: 'Что такое CES?', a: 'Customer Effort Score — средняя оценка усилия клиента по шкале 1–7. <5 — высокое трение, >6 — отлично. Низкое усилие удерживает лучше «восторга».' },
  // B2C
  dau:           { title: 'DAU Calculator (Daily Active Users) — формула, отраслевые пороги', desc: 'Рассчитайте Daily Active Users. Формула, отраслевые бенчмарки, инсайт. Связано: MAU, Stickiness. Бесплатно.', q: 'Что такое DAU?', a: 'Daily Active Users — уникальные пользователи продукта за сутки. Сама по себе DAU — счётчик; оценивать стоит через Stickiness (DAU/MAU) и MoM-рост.' },
  mau:           { title: 'MAU Calculator (Monthly Active Users) — формула и пороги', desc: 'Расчёт MAU. Формула, отраслевые бенчмарки, связь с Stickiness и Retention. Бесплатно.', q: 'Что такое MAU?', a: 'Monthly Active Users — уникальные пользователи за 30 дней. Здоровье считается через Stickiness и YoY-рост.' },
  stickiness:    { title: 'Stickiness калькулятор (DAU/MAU) — формула, нормы по отраслям', desc: 'Рассчитайте Stickiness = DAU/MAU. SaaS норма >30%, мобайл >25%, отлично >50%. Формула и бенчмарки.', q: 'Что такое Stickiness?', a: 'Stickiness = DAU / MAU × 100% — доля месячной базы, возвращающейся ежедневно. Норма >20%, отлично >50% для SaaS.' },
  retention:     { title: 'Retention Rate Calculator — формула и когортный анализ', desc: 'Рассчитайте Retention за период. Формула, нормы для SaaS, e-com, mobile. Связь с LTV и Churn.', q: 'Как считать Retention?', a: 'Retention = Активные на конец / Активные на начало периода × 100%. Для SaaS норма D30 >70%, для mobile D30 >15%.' },
  ltv:           { title: 'LTV калькулятор (Lifetime Value) — формула + LTV:CAC анализ', desc: 'Рассчитайте LTV = AOV × частота × срок жизни. Формула, отраслевые пороги, обратный расчёт LTV:CAC. Бесплатно.', q: 'Как рассчитать LTV?', a: 'LTV = AOV × Частота покупок в год × Среднее время жизни (лет). Например $2500 × 4 × 3 = $30 000. Главное — соотношение LTV:CAC ≥ 3.', faq: [
    { q: 'Какая формула расчёта LTV?', a: 'LTV = AOV (средний чек) × Частота покупок в год × Срок жизни клиента (лет). Для SaaS: ARPU / Churn. Пример: $2500 × 4 × 3 = $30 000.' },
    { q: 'Какое соотношение LTV к CAC считается здоровым?', a: 'LTV:CAC ≥ 3 — здоровая unit-экономика. 1–3 — слабая, теряете деньги на росте. >5 — отлично, но возможно недоинвестируете в маркетинг. Top SaaS — 3–6×.' },
    { q: 'Как увеличить LTV?', a: 'Три рычага: (1) повысить AOV через апселы/бандлы, (2) увеличить частоту покупок (cross-sell, email-flows), (3) снизить Churn (onboarding, customer success). Каждый +10% даёт мультипликативный эффект.' },
    { q: 'Чем LTV отличается от CLV?', a: 'LTV (Lifetime Value) и CLV (Customer Lifetime Value) — синонимы. Иногда CLV считают с дисконтированием будущих cash flows (NPV). Для оперативных решений достаточно простой формулы.' }
  ]},
  cac:           { title: 'CAC калькулятор (Customer Acquisition Cost) — формула и нормы', desc: 'Рассчитайте CAC = маркетинговые затраты / новые клиенты. Формула, отраслевые бенчмарки, связь с LTV.', q: 'Как рассчитать CAC?', a: 'CAC = Маркетинговые и sales затраты / Количество новых платящих клиентов. Норма: LTV должен быть ≥ 3× CAC. Окупаемость для SaaS — до 12–18 мес.', faq: [
    { q: 'Какая формула CAC?', a: 'CAC = (Маркетинговые расходы + Sales расходы) / Число новых платящих клиентов за период. Включайте все затраты: реклама, зарплаты sales и marketing, инструменты, contractor fees.' },
    { q: 'Какой CAC считается нормальным?', a: 'Норма зависит от LTV: LTV:CAC ≥ 3×. SaaS B2B: $100–$1000+ для SMB, $3000–$30000+ для enterprise. E-commerce: $10–$50. Mobile B2C: $1–$20. Главное — payback <12–18 мес для SaaS.' },
    { q: 'В чём разница Blended CAC и Paid CAC?', 'a': 'Blended CAC = все затраты / все новые клиенты (включая органику). Paid CAC = только paid-каналы / только paid-клиенты. Paid CAC показывает реальную unit-экономику платных каналов — он всегда выше Blended.' },
    { q: 'Как снизить CAC?', a: 'Рычаги: (1) органические каналы (SEO, content, sharing), (2) referral-программы, (3) улучшение конверсии воронки, (4) брендовая узнаваемость (снижает CPC), (5) self-serve onboarding (убирает sales-затраты для SMB).' }
  ]},
  ltv_cac:       { title: 'LTV:CAC калькулятор — соотношение, обратный расчёт max CAC', desc: 'Рассчитайте соотношение LTV : CAC. Норма >3, отлично >5. Goal-режим: задайте target и узнайте max CAC при заданном LTV.', q: 'Какая норма LTV:CAC?', a: '<1 — убыток. 1–3 — слабая unit-экономика. ≥3 — здоровая. >5 — отлично или недоинвестируете в рост. SaaS-target: 3–6.', faq: [
    { q: 'Что показывает LTV:CAC?', a: 'Сколько долларов lifetime-выручки приносит каждый доллар, потраченный на привлечение клиента. Базовый показатель устойчивости юнит-экономики и масштабируемости.' },
    { q: 'Какая норма LTV:CAC для SaaS?', a: '<1 — теряете деньги на каждом клиенте. 1–3 — слабая экономика (есть только если рост важнее). ≥3 — здоровая SaaS-норма. >5 — отлично, но возможно недоинвестируете в маркетинг. Top SaaS: 3–6×.' },
    { q: 'Что делать, если LTV:CAC меньше 3?', a: '(1) снизить CAC: органика, referrals, конверсия воронки; (2) повысить LTV: апселы, снизить Churn, поднять цены; (3) переориентироваться на ICP с лучшей экономикой. Не наращивайте маркетинг с плохой unit-экономикой — это масштабирует убытки.' },
    { q: 'Когда LTV:CAC может быть слишком высоким?', a: 'Если LTV:CAC >5–6, обычно вы недоинвестируете в рост — конкуренты захватят рынок. Исключения: bootstrap-бизнес или low-growth nische. Высокий LTV:CAC + низкий рост = пора нанимать sales/marketing.' }
  ]},
  arpu:          { title: 'ARPU калькулятор (Average Revenue Per User)', desc: 'ARPU = Выручка / Активные пользователи. Формула, отраслевые пороги, связь с LTV и Stickiness.', q: 'Что такое ARPU?', a: 'Average Revenue Per User — средняя выручка с пользователя. ARPU × срок жизни ≈ LTV. Сравнивайте с CAC.' },
  churn:         { title: 'Churn Rate калькулятор — формула, отраслевые нормы', desc: 'Customer Churn Rate = Ушедшие / База на начало периода. Норма SaaS <2%/мес, mobile <15%/мес. Goal-режим.', q: 'Что такое Churn Rate?', a: 'Churn Rate = Ушедшие пользователи / Всего пользователей на начало периода × 100%. SaaS норма — менее 2% в месяц, mobile — до 10%.', faq: [
    { q: 'Чем Customer Churn отличается от Revenue Churn?', a: 'Customer Churn — % ушедших клиентов. Revenue Churn — % потерянного MRR. Если уходят малые клиенты, Customer Churn высокий, а Revenue Churn низкий. Enterprise SaaS — наоборот.' },
    { q: 'Какая норма Churn для SaaS?', a: 'B2B SaaS: <1% monthly = отлично, 1–2% — норма, >3% — критично. Annual churn <10% = top decile. SMB: 3–7% monthly. Mobile B2C: 5–15% monthly норма (короткий lifecycle).' },
    { q: 'Как снизить Churn?', a: '(1) onboarding (первая неделя — 80% будущего churn), (2) health-scoring и proactive outreach, (3) убрать billing-friction (auto-renewal, dunning), (4) feature adoption через product tours, (5) annual prepay контракты.' },
    { q: 'Как считать когортный Churn?', a: 'Группируете когорту по дате регистрации. Считаете % оставшихся через 1, 3, 6, 12 мес. Когортный анализ показывает, улучшается ли retention новых когорт vs старых. Главный инструмент product-команды.' }
  ]},
  // B2B SaaS
  mrr:           { title: 'MRR калькулятор (Monthly Recurring Revenue)', desc: 'MRR — регулярная месячная выручка. Формула, нормы MoM-роста по отраслям. Связь с ARR, NRR, GRR.', q: 'Что такое MRR?', a: 'Monthly Recurring Revenue — нормализованная месячная подписочная выручка. Годовые контракты делятся на 12. Не включает one-time fees.', faq: [
    { q: 'Как считать MRR?', a: 'MRR = сумма всех активных подписок, нормализованная по месяцу. Annual contract $12000 = $1000 MRR. Не включайте one-time fees, setup-платежи, transactional revenue.' },
    { q: 'Чем MRR отличается от ARR?', a: 'ARR = MRR × 12. ARR используется для отчётности перед инвесторами и enterprise-сделок. MRR — для еженедельного/месячного operating-цикла команды. Compounded growth обычно меряют через MRR.' },
    { q: 'Какие компоненты MRR Movement важно отслеживать?', a: 'New MRR (новые клиенты), Expansion MRR (апселы существующих), Churned MRR (отток), Contraction MRR (downgrade). Net New MRR = New + Expansion − Churned − Contraction. Это база для Quick Ratio и Burn Multiple.' },
    { q: 'Какой MoM рост MRR здоровый?', a: 'Seed/early: 15–20% MoM. Series A: 10–15%. Growth: 5–10%. T2D3 (3× за 2 года) — стандарт для top-tier VC-фондированных SaaS. YC бенчмарк: 5–7% MoM минимум.' }
  ]},
  arr:           { title: 'ARR калькулятор (Annual Recurring Revenue) и T2D3-рост', desc: 'ARR = MRR × 12. Формула, YoY-нормы, Rule of 40, T2D3-bench. Связь с NRR.', q: 'Как считать ARR?', a: 'ARR = MRR × 12. Здоровье определяется YoY-ростом и Rule of 40 (рост + маржа ≥ 40%). T2D3 — рост 3× за 2 года для молодых SaaS.' },
  acv:           { title: 'ACV калькулятор (Annual Contract Value)', desc: 'ACV = Сумма контракта / срок. Формула, нормы по отраслям и сегменту, связь с CAC Payback.', q: 'Что такое ACV?', a: 'Annual Contract Value — средняя годовая стоимость контракта. Enterprise: >$20k, SMB: $5–20k.' },
  grr:           { title: 'GRR калькулятор (Gross Revenue Retention)', desc: 'GRR = (Начальный MRR − Отток) / Начальный MRR × 100%. SaaS норма >95%, отлично >97%.', q: 'Что такое GRR?', a: 'Gross Revenue Retention — удержание выручки без учёта апселов. Только потери. SaaS норма >95%, отлично >97%.' },
  nrr:           { title: 'NRR калькулятор (Net Revenue Retention) — формула, нормы SaaS', desc: 'NRR = (Start + Upsell − Churn) / Start × 100%. Норма SaaS >100%, отлично >120%. Goal-режим.', q: 'Что такое NRR?', a: 'Net Revenue Retention — удержание выручки с учётом апселов. NRR > 100% означает рост за счёт существующих клиентов без новых. Отлично для SaaS — >120%.', faq: [
    { q: 'Как считать NRR?', a: 'NRR = (MRR начала + Expansion − Churn − Contraction) / MRR начала × 100%. Берётся когорта на дату T, сравнивается их выручка через 12 мес.' },
    { q: 'Чем NRR отличается от GRR?', a: 'GRR (Gross Retention) — только потери, без учёта апселов. NRR (Net Retention) — с апселами. NRR может быть >100%, GRR — никогда. GRR показывает здоровье продукта, NRR — здоровье account-команды.' },
    { q: 'Какая норма NRR для SaaS?', a: 'PLG B2B: 110–130%. Mid-market: 100–115%. Enterprise: 110–140%. Top decile (Snowflake, Datadog) — 150%+. <100% — компания теряет выручку даже без новых клиентов.' },
    { q: 'Как улучшить NRR?', a: '(1) Expansion-flows (seat-based pricing, usage-based), (2) success-managers для high-ARR клиентов, (3) reducing churn через onboarding и health-scores, (4) tiered pricing с upgrade-paths.' }
  ]},
  cacPayback:    { title: 'CAC Payback калькулятор — период окупаемости', desc: 'CAC Payback = CAC / (MRR × Margin). SaaS норма <18 мес, хорошо <12. Goal-режим: max CAC при заданном payback.', q: 'Что такое CAC Payback?', a: 'CAC Payback Period — месяцы до возврата затрат на привлечение клиента. CAC / (MRR × Gross Margin). Норма для SaaS — до 12–18 мес.' },
  burnMultiple:  { title: 'Burn Multiple калькулятор (David Sacks) — формула и нормы', desc: 'Burn Multiple = Net Burn / Net New ARR. <1 отлично, 1–1.5 хорошо. Метрика капитальной эффективности SaaS.', q: 'Что такое Burn Multiple?', a: 'Burn Multiple = Net Burn / Net New ARR (David Sacks). Сколько $ сжигаем, чтобы сгенерировать $1 новой ARR. <1 отлично, 1–1.5 хорошо, >2 нужно оптимизировать.', faq: [
    { q: 'Кто придумал Burn Multiple?', a: 'David Sacks (Craft Ventures, бывший COO PayPal, основатель Yammer) — концепция популяризирована в 2020 в его эссе. Стандартная метрика капитальной эффективности post-ZIRP эпохи.' },
    { q: 'Какая норма Burn Multiple?', a: '<1× — Amazing (PayPal-уровень). 1–1.5× — Great. 1.5–2× — Good. 2–3× — Suspect. >3× — Bad (компания сжигает капитал неэффективно).' },
    { q: 'Чем Burn Multiple лучше Magic Number?', a: 'Magic Number мерит только эффективность S&M. Burn Multiple — всю компанию: продукт, маркетинг, sales, ops. Это финальный показатель: насколько эффективно превращаете капитал в рост ARR.' },
    { q: 'Как улучшить Burn Multiple?', a: '(1) сократить burn (увольнения, ефактеры R&D), (2) ускорить New ARR через высоко-конверсионные каналы, (3) повысить Expansion ARR (NRR), (4) пересмотреть pricing. Цель — <1.5× до Series B/C.' }
  ]},
  magicNumber:   { title: 'Magic Number калькулятор SaaS — формула и анализ S&M', desc: 'Magic Number = (Net New ARR × 4) / S&M. Эффективность Sales & Marketing. Хорошо >1, отлично >1.5.', q: 'Что такое Magic Number?', a: 'Magic Number = (Net New ARR за квартал × 4) / S&M расходы (Scale Venture Partners). Эффективность Sales & Marketing. >1 — масштабируйте.' },
  ruleOf40:      { title: 'Rule of 40 калькулятор SaaS — рост + маржа', desc: 'Rule of 40 = Рост YoY + Маржа EBITDA ≥ 40%. Здоровый SaaS. Goal-режим: target growth/margin.', q: 'Что такое Rule of 40?', a: 'Rule of 40 = Темп роста выручки YoY (%) + Маржа EBITDA или FCF (%). Здоровый SaaS поддерживает сумму ≥ 40%. Выше 60% — top decile.', faq: [
    { q: 'Как считать Rule of 40?', a: 'Rule of 40 = Темп роста YoY (%) + Маржа EBITDA или FCF (%). Пример: рост 30% + маржа 15% = 45% — здоровый бизнес. Считается обычно по ARR-росту, не Revenue-росту (для SaaS точнее).' },
    { q: 'Какую маржу использовать — EBITDA или FCF?', a: 'Public SaaS обычно отчитывает FCF margin (наиболее консервативный). Private — Operating Margin или Adjusted EBITDA. Главное — последовательно использовать одну метрику во всех периодах.' },
    { q: 'Почему именно 40%?', a: 'Эмпирический порог от Brad Feld (Foundry Group, 2015). Анализ public SaaS показал: компании с R40 ≥ 40 торгуются с премией multiples. Это компромисс «рост vs прибыльность».' },
    { q: 'Какая норма Rule of 40 в 2024?', a: 'Top decile public SaaS: >60% (Adobe, ServiceNow, CrowdStrike). Median: 25–35% — Rule of 40 теперь сложнее достичь после ZIRP-эпохи. Private growth-stage: 40–55% — лучший mix.' }
  ]},
  quickRatio:    { title: 'SaaS Quick Ratio калькулятор (Mamoon Hamid)', desc: 'Quick Ratio = (New + Expansion MRR) / (Churn + Contraction MRR). Норма >2, отлично >4. Устойчивость роста.', q: 'Что такое SaaS Quick Ratio?', a: 'Quick Ratio (Mamoon Hamid) = (New MRR + Expansion MRR) / (Churned MRR + Contraction MRR). Устойчивость роста: на каждый $ потерь — сколько $ нового. Норма >2.' },
  // AARRR
  acquisition:    { title: 'Acquisition Calculator — новые пользователи', desc: 'Сколько новых пользователей привлечено за период. Связано с CAC, Conversion Rate, ROAS.', q: 'Что такое Acquisition?', a: 'Acquisition — число привлечённых новых пользователей за период. Качество важнее количества: смотрите Activation Rate и CAC.' },
  activation:     { title: 'Activation Rate Calculator — формула и нормы', desc: 'Activation = Достигшие Aha-моменту / Все новые × 100%. Норма >30%, для SaaS >40%.', q: 'Что такое Activation?', a: 'Activation Rate — доля новых пользователей, дошедших до Aha-момента (ключевого события). Норма >30%, для SaaS >40%.' },
  retention_aarrr:{ title: 'Cohort Retention Calculator (Pirate Metrics)', desc: 'Retention = Вернувшиеся через N дней / Когорта × 100%. Когортный анализ для AARRR.', q: 'Что такое когортный Retention?', a: 'Cohort Retention — процент пользователей когорты, возвращающихся через N дней (D1, D7, D30). Базовая метрика виральности и удержания.' },
  referral:       { title: 'K-factor калькулятор (Referral / Viral Coefficient)', desc: 'K-factor = Приглашённые / Активные пригласившие. >1 — вирусный рост.', q: 'Что такое K-factor?', a: 'K-factor (referral viral coefficient) = Приглашённые пользователи / Активные пригласившие. >1 означает вирусный рост.' },
  revenue:        { title: 'Revenue Calculator — выручка за период', desc: 'Общая выручка за период. Здоровье определяется ростом MoM/YoY и Rule of 40, не абсолютом.', q: 'Что такое Revenue?', a: 'Revenue — общая выручка от всех источников. Сама по себе — счётчик; оценивайте через рост, маржу, unit-экономику.' },
  // Growth
  cr:             { title: 'Conversion Rate Calculator — CR формула, отраслевые нормы', desc: 'CR = Конверсии / Посетители × 100%. Норма e-com 1–4%, SaaS 2–8%. Goal-режим: target конверсии или посетители.', q: 'Как рассчитать Conversion Rate?', a: 'Conversion Rate = Целевые действия / Всего посетителей × 100%. E-commerce норма 1–4%, SaaS lead-to-trial 2–8%.' },
  roas:           { title: 'ROAS калькулятор — Return on Ad Spend, формула', desc: 'ROAS = Выручка от рекламы / Затраты. Норма e-com >4x, SaaS >3x. Goal-режим: max бюджет при target ROAS.', q: 'Как считать ROAS?', a: 'ROAS = Выручка от рекламы / Затраты. E-commerce норма >4× (400%), SaaS — >3×. Goal-режим даст max бюджет при заданной target-доходности.', faq: [
    { q: 'Чем ROAS отличается от ROI?', a: 'ROAS = Выручка / Ad Spend. ROI = (Прибыль − Затраты) / Затраты. ROAS — gross, до маржи. ROI — net, после COGS. ROAS быстрее для тактики, ROI точнее для стратегии.' },
    { q: 'Какой ROAS считается хорошим?', a: 'E-commerce: >4× норма, >6× отлично (с учётом 60–70% маржи). SaaS: >3× (длинный LTV компенсирует). Mobile gaming: >1.5× (быстрая монетизация). Главное — break-even ROAS = 1 / Gross Margin.' },
    { q: 'Что такое break-even ROAS?', a: 'Break-even ROAS = 1 / Gross Margin. При 70% марже break-even ROAS = 1.43×. Ниже этого — каждая кампания убыточна. Это floor, target должен быть в 2–3× выше break-even.' },
    { q: 'Как посчитать ROMI и чем он отличается от ROAS?', a: 'ROMI = (Валовая прибыль от маркетинга − Маркетинговые расходы) / Маркетинговые расходы × 100%. ROAS считает выручку на рубль рекламы, ROMI — прибыль на все маркетинговые расходы. Пример: расходы $20 000, выручка $70 000, маржа 35% дают ROAS 3.5× и ROMI (24 500 − 20 000) / 20 000 = 22.5%.' },
    { q: 'Как повысить ROAS?', a: '(1) creatives — A/B-тесты, 80% улучшений идёт оттуда; (2) landing page conversion (CR×ROAS); (3) audience targeting (lookalikes от high-LTV); (4) AOV-апселы; (5) убрать broad-match low-intent keywords.' }
  ], l10n: { en: {
    title: 'ROAS Calculator — formula, break-even ROAS, ROAS vs ROMI',
    desc: 'ROAS = ad revenue / ad spend. Free ROAS calculator with the formula, break-even ROAS from your margin, and how to calculate ROMI from the same numbers.',
    h1: 'ROAS Calculator — formula, break-even ROAS and ROMI',
    faq: [
      { q: 'What is ROAS?', a: 'ROAS (Return on Ad Spend) is the revenue earned per $1 of ad spend. It is shown as a multiplier (4x) or a percentage (400%) and is calculated per campaign, channel or ad.' },
      { q: 'How do you calculate ROAS?', a: 'ROAS = Revenue attributed to ads / Ad spend. Example: $120,000 of revenue on $30,000 of ad spend gives a ROAS of 4x.' },
      { q: 'How do you calculate ROMI?', a: 'ROMI = (Gross profit from marketing − Marketing cost) / Marketing cost × 100%. Example: $20,000 of marketing cost, $70,000 of revenue and a 35% margin give a gross profit of $24,500 and ROMI = (24,500 − 20,000) / 20,000 = 22.5%.' },
      { q: 'What is the difference between ROAS and ROMI?', a: 'ROAS divides revenue by ad spend, ROMI divides profit after marketing cost by all marketing cost. ROAS can look healthy while the campaign loses money: 3.5x ROAS at a 25% margin is a ROMI of −12.5%. ROAS is for tuning campaigns, ROMI is for deciding whether marketing pays off.' },
      { q: 'What is break-even ROAS?', a: 'Break-even ROAS = 1 / Gross margin. At a 70% margin it is 1.43x, at 25% it is 4x. Below that level every campaign loses money, so the target should sit well above break-even.' },
      { q: 'What is a good ROAS?', a: 'Below 2x is weak, 2–4x is average, above 4x is good. The real bar depends on margin: compare your ROAS with your break-even ROAS rather than with an industry average.' }
    ] } } },
  romi:           { title: 'ROMI калькулятор — формула и расчёт окупаемости маркетинга', desc: 'ROMI = (Выручка × Маржа − Затраты на маркетинг) / Затраты × 100%. Онлайн-калькулятор ROMI с формулой, примером расчёта и отличием от ROAS и ROI. Бесплатно.', h1: 'Калькулятор ROMI — формула и расчёт онлайн', q: 'Как рассчитать ROMI?', a: 'ROMI = (Выручка × Маржа − Затраты на маркетинг) / Затраты на маркетинг × 100%. Ниже 0% маркетинг убыточен, выше 100% каждый доллар возвращает больше доллара прибыли.', faq: [
    { q: 'Что такое ROMI?', a: 'ROMI (Return on Marketing Investment) — окупаемость инвестиций в маркетинг: сколько прибыли приносит каждый вложенный в маркетинг рубль или доллар. Показатель считается в процентах: 0% — маркетинг вышел в ноль, отрицательное значение — убыток.' },
    { q: 'Как рассчитать ROMI?', a: 'ROMI = (Валовая прибыль от маркетинга − Затраты на маркетинг) / Затраты на маркетинг × 100%, где валовая прибыль = выручка × маржа. Пример: выручка $70 000, маржа 35%, затраты $20 000. Прибыль = $24 500, ROMI = (24 500 − 20 000) / 20 000 = 22.5%.' },
    { q: 'Чем ROMI отличается от ROAS?', a: 'ROAS = выручка / рекламный бюджет и не учитывает маржу. ROMI считает прибыль после всех маркетинговых затрат. При ROAS 3.5× и марже 35% ROMI равен 22.5%, а при марже 25% тот же ROAS даёт ROMI −12.5%, то есть убыток.' },
    { q: 'Чем ROMI отличается от ROI?', a: 'ROI оценивает окупаемость любых инвестиций и учитывает все расходы бизнеса. ROMI — частный случай ROI только для маркетинга: в знаменателе стоят маркетинговые затраты, в числителе — прибыль, которую принёс маркетинг.' },
    { q: 'Какой ROMI считается хорошим?', a: 'Ниже 0% — маркетинг убыточен. От 0 до 100% — окупается. Выше 100% — каждый вложенный доллар возвращает больше доллара прибыли. Для подписочных продуктов считайте ROMI по LTV, а не по первой оплате.' },
    { q: 'Как повысить ROMI?', a: 'Рычаги: (1) перераспределить бюджет в каналы с лучшей отдачей, (2) поднять конверсию посадочных страниц, (3) увеличить средний чек и повторные покупки, (4) повысить маржу, (5) отключить кампании с отрицательным ROMI.' }
  ], l10n: { en: {
    title: 'ROMI Calculator — calculate Return on Marketing Investment',
    desc: 'Calculate ROMI online: ROMI = (revenue × margin − marketing cost) / marketing cost × 100%. Free ROMI calculator with the formula, a worked example and ROMI vs ROAS vs ROI.',
    h1: 'ROMI Calculator — formula and calculation example',
    faq: [
      { q: 'What is ROMI?', a: 'ROMI (Return on Marketing Investment) shows how much profit each dollar of marketing cost brings back. It is expressed as a percentage: 0% means marketing broke even, a negative value means it lost money.' },
      { q: 'How do you calculate ROMI?', a: 'ROMI = (Gross profit from marketing − Marketing cost) / Marketing cost × 100%, where gross profit = revenue × margin. Example: $70,000 of revenue, a 35% margin and $20,000 of marketing cost give a gross profit of $24,500 and ROMI = (24,500 − 20,000) / 20,000 = 22.5%.' },
      { q: 'What is the ROMI formula?', a: 'ROMI = (Revenue × Margin − Marketing cost) / Marketing cost × 100%. Use revenue attributed to marketing, gross or contribution margin, and all marketing cost for the same period: ads, agency, creative and tools.' },
      { q: 'What is the difference between ROMI and ROAS?', a: 'ROAS = revenue / ad spend and ignores margin. ROMI counts profit after all marketing cost. A 3.5x ROAS at a 35% margin is a ROMI of 22.5%, while the same ROAS at a 25% margin is a ROMI of −12.5%, a loss.' },
      { q: 'What is the difference between ROMI and ROI?', a: 'ROI measures the return on any investment and includes all business cost. ROMI is ROI narrowed to marketing: marketing cost in the denominator and the profit marketing generated in the numerator.' },
      { q: 'What is a good ROMI?', a: 'Below 0% marketing loses money. Between 0% and 100% it pays off. Above 100% every dollar invested returns more than a dollar of profit. For subscription products calculate ROMI on LTV rather than on the first payment.' }
    ] }, uz: {
    title: 'ROMI kalkulyatori — marketing rentabelligini hisoblash formulasi',
    desc: 'ROMI ni onlayn hisoblang: ROMI = (tushum × marja − marketing xarajati) / marketing xarajati × 100%. Formula, hisoblash misoli hamda ROMI, ROAS va ROI farqi. Bepul kalkulyator.',
    h1: 'ROMI kalkulyatori — formula va hisoblash misoli',
    faq: [
      { q: 'ROMI nima?', a: 'ROMI (Return on Marketing Investment) — marketingga kiritilgan investitsiyalarning rentabelligi: marketingga sarflangan har bir so‘m yoki dollar qancha foyda keltirishini ko‘rsatadi. Foizda o‘lchanadi: 0% — marketing nolga chiqdi, manfiy qiymat — zarar.' },
      { q: 'ROMI qanday hisoblanadi?', a: 'ROMI = (Marketingdan yalpi foyda − Marketing xarajati) / Marketing xarajati × 100%, bunda yalpi foyda = tushum × marja. Misol: tushum $70 000, marja 35%, xarajat $20 000. Foyda = $24 500, ROMI = (24 500 − 20 000) / 20 000 = 22.5%.' },
      { q: 'ROMI ROAS dan nimasi bilan farq qiladi?', a: 'ROAS = tushum / reklama byudjeti va marjani hisobga olmaydi. ROMI barcha marketing xarajatlaridan keyingi foydani hisoblaydi. ROAS 3.5× va marja 35% bo‘lsa ROMI 22.5% ga teng, marja 25% bo‘lsa o‘sha ROAS −12.5% ROMI, ya’ni zarar beradi.' },
      { q: 'ROMI ROI dan nimasi bilan farq qiladi?', a: 'ROI har qanday investitsiyaning rentabelligini baholaydi va biznesning barcha xarajatlarini hisobga oladi. ROMI — ROI ning faqat marketingga oid xususiy holi: maxrajda marketing xarajatlari, suratda marketing keltirgan foyda turadi.' },
      { q: 'Qanday ROMI yaxshi hisoblanadi?', a: '0% dan past — marketing zarar keltiryapti. 0 dan 100% gacha — o‘zini oqlayapti. 100% dan yuqori — har bir sarflangan dollar bir dollardan ortiq foyda qaytaradi. Obuna mahsulotlarida ROMI ni birinchi to‘lov bo‘yicha emas, LTV bo‘yicha hisoblang.' },
      { q: 'ROMI ni qanday oshirish mumkin?', a: 'Dastaklar: (1) byudjetni samarasi yuqori kanallarga qayta taqsimlash, (2) landing sahifalar konversiyasini oshirish, (3) o‘rtacha chek va takroriy xaridlarni ko‘paytirish, (4) marjani oshirish, (5) ROMI manfiy bo‘lgan kampaniyalarni o‘chirish.' }
    ] } } },
  cpc:            { title: 'CPC калькулятор — Cost Per Click', desc: 'CPC = Затраты / Клики. Отраслевые бенчмарки по платформам. Связь с CR, ROAS.', q: 'Что такое CPC?', a: 'Cost Per Click — средняя стоимость клика. SaaS: $2–8 норма, e-com: $0.3–1.2.' },
  ctr:            { title: 'CTR калькулятор — Click-Through Rate', desc: 'CTR = Клики / Показы × 100%. Норма поиск 2–5%, баннеры 0.5–1.5%.', q: 'Что такое CTR?', a: 'Click-Through Rate — кликабельность. Поиск: >2%, баннеры: >0.1%, email: >3% (клики / доставленные).' },
  bounceRate:     { title: 'Bounce Rate калькулятор — формула и нормы', desc: 'Bounce Rate = Однострочные сессии / Все × 100%. E-com норма <55%, SaaS <60%.', q: 'Что такое Bounce Rate?', a: 'Bounce Rate — процент сессий с одной страницей. E-com норма <55%, SaaS <60%, медиа <80%.' },
  // QA
  testCoverage:   { title: 'Test Coverage Calculator — формула и нормы', desc: 'Test Coverage = Покрытые требования / Все × 100%. SaaS норма >85%.', q: 'Что такое Test Coverage?', a: 'Test Coverage — доля кода или требований, покрытых автотестами. SaaS норма >85%, mobile >75%.' },
  defectDensity:  { title: 'Defect Density Calculator — формула', desc: 'Defect Density = Дефекты / KLOC. Норма <2/KLOC.', q: 'Что такое Defect Density?', a: 'Defect Density — плотность дефектов на 1000 строк кода. Норма <2, хорошо <1.' },
  // Support
  csat:           { title: 'CSAT Calculator — Customer Satisfaction Score', desc: 'CSAT = Оценки 4–5 / Всего × 100%. Норма SaaS >85%.', q: 'Как считать CSAT?', a: 'CSAT = Положительные оценки (4–5 из 5) / Всего оценок × 100%. SaaS норма >85%.' },
  nps:            { title: 'NPS калькулятор (Net Promoter Score) — формула + нормы', desc: 'NPS = % Промоутеров − % Детракторов. Норма >30, отлично >70.', q: 'Как рассчитать NPS?', a: 'NPS = % Промоутеров (9–10) − % Детракторов (0–6). Хорошо >30, очень высоко >50, мирового уровня >70.', faq: [
    { q: 'Какая формула NPS?', a: 'NPS = % Промоутеров (оценки 9–10) − % Детракторов (0–6). Нейтралы (7–8) не считаются. Результат: число от −100 до +100. Не процент.' },
    { q: 'Какой NPS считается хорошим?', a: '<0 — критично, пользователи активно отговаривают. 0–30 — есть куда расти. 30–50 — хорошо. 50–70 — отлично (Slack, Netflix). >70 — мирового уровня (Apple, Tesla).' },
    { q: 'Как часто опрашивать NPS?', a: 'B2C SaaS: ежеквартально + после ключевых событий (onboarding+30 дней, churn-моменты). B2B: 2× в год + post-renewal. Не чаще — иначе survey fatigue. Транзакционный NPS (после support ticket) — отдельная метрика.' },
    { q: 'Как улучшить NPS?', a: '(1) close-the-loop с детракторами (личный звонок CEO/CSM в первые 48 ч), (2) систематический анализ комментариев, (3) фичи из топ-3 жалоб промоутеров, (4) бенчмарк по сегментам — иногда low NPS концентрирован в одном.' }
  ]},
  fcr:            { title: 'FCR Calculator (First Contact Resolution)', desc: 'FCR = Решено с первого обращения / Всего × 100%. Норма >80%.', q: 'Что такое FCR?', a: 'First Contact Resolution — процент тикетов, решённых с первого контакта. SaaS норма >82%, e-com >75%.' },
  sla:            { title: 'SLA Calculator — формула и бенчмарки', desc: 'SLA = Тикеты в срок / Всего × 100%. Норма >98%, enterprise >99.9%.', q: 'Что такое SLA?', a: 'Service Level Agreement — доля тикетов, обработанных в срок. Норма >98%, enterprise >99.9%.' },
  // Finance & Sales
  grossMargin:    { title: 'Gross Margin калькулятор — формула, SaaS нормы', desc: 'Gross Margin = (Revenue − COGS) / Revenue. SaaS >75% норма, >85% отлично. Связь с Rule of 40 и Burn Multiple.', q: 'Что такое Gross Margin?', a: 'Валовая маржа = (Выручка − COGS) / Выручка × 100%. Прямые издержки на доставку продукта. SaaS норма >75%, отлично >85%.' },
  runway:         { title: 'Runway калькулятор — сколько месяцев осталось', desc: 'Runway = Кэш / Месячное сжигание. Когда фандрейзить? <6 мес критично, 12–18 норма, >18 здорово.', q: 'Как считать Runway?', a: 'Runway = Кэш / Среднемесячный Net Burn. Сколько месяцев компания проживёт. <6 мес критично, 12–18 норма, >18 здорово.', faq: [
    { q: 'Как считать Runway?', a: 'Runway (мес) = Кэш на балансе / Net Burn в месяц. Net Burn = Расходы − Выручка. Берите средний burn за последние 3 месяца, не один последний — он volatile.' },
    { q: 'Когда начинать фандрейзинг?', a: 'Standard: ставьте на стол ≥ 6 мес runway. SaaS fundraise обычно занимает 3–6 мес. Если runway <9 мес — начинайте уже. <6 мес — слабая переговорная позиция (term sheet hostage).' },
    { q: 'Какой runway считается здоровым?', a: '<6 мес — критично, экстренные cost-cuts. 6–12 мес — фандрейзинг. 12–18 мес — норма для seed/Series A. 18–24 мес — отличная позиция. >24 мес — раунд был «лишним».' },
    { q: 'Как продлить Runway?', a: '(1) сокращение расходов (хедкаунт — 70% бюджета SaaS), (2) ускорение revenue (annual prepay, ценообразование), (3) bridge от existing инвесторов, (4) venture debt (Brex, SVB, Silicon Valley Bridge). Cut + grow одновременно.' }
  ]},
  burnRate:       { title: 'Burn Rate калькулятор — месячное сжигание', desc: 'Burn Rate = Расходы − Выручка за месяц. Связано с Runway и Burn Multiple.', q: 'Что такое Burn Rate?', a: 'Burn Rate — чистое денежное сжигание за месяц. Положительное число — компания тратит больше, чем зарабатывает. Контекст важен — см. Runway и Burn Multiple.' },
  salesVelocity:  { title: 'Sales Velocity калькулятор B2B — формула и оптимизация', desc: 'Sales Velocity = (Opps × ACV × Win Rate) / Длина цикла. Goal-режим: целевая velocity и max цикл.', q: 'Что такое Sales Velocity?', a: 'Sales Velocity = (Активные opportunities × ACV × Win Rate) / Длина цикла в днях. Скорость генерации выручки B2B-воронки. Ускоряйте через 4 рычага.' },
  winRate:        { title: 'Win Rate калькулятор B2B — формула и бенчмарки', desc: 'Win Rate = Closed Won / Всего закрытых. B2B SaaS норма 20–25%, отлично >35%.', q: 'Что такое Win Rate?', a: 'Win Rate = Closed Won / (Won + Lost) × 100%. B2B SaaS норма 20–25%, SMB 25–35%, отлично >35%.' },
  pipelineCoverage:{ title: 'Pipeline Coverage калькулятор — стандарт 3x', desc: 'Pipeline / Quota. Норма B2B SaaS — 3–4x от плана. Goal-режим: нужный pipeline.', q: 'Какое Pipeline Coverage нужно?', a: 'Pipeline Coverage = Pipeline Value / Quota. B2B SaaS стандарт — 3–4× от плана. <2× критически мало, >4× безопасный запас.' },
  timeToValue:    { title: 'Time to Value калькулятор — формула и нормы', desc: 'Среднее время от регистрации до первой ценности (Aha-моменту). Главный driver Activation.', q: 'Что такое Time to Value?', a: 'TtV — медианное время от регистрации до Aha-моменту. PLG <1 день, B2B 1–14 дней. Долгая TtV убивает Activation и Retention.' },
  arpdau:         { title: 'ARPDAU калькулятор — выручка с дневного пользователя', desc: 'ARPDAU = Дневная выручка / DAU. Free-to-play $0.05–$5, premium $0.5–$20. Goal-режим.', q: 'Что такое ARPDAU?', a: 'Average Revenue Per Daily Active User = Дневная выручка / DAU. Ключевая метрика mobile F2P-игр. Top tier: $0.30–$1, mid: $0.10–$0.30.' },
  // 52-metric expansion
  aov:                { title: 'AOV калькулятор — Average Order Value, формула', desc: 'AOV = Выручка / Заказы. Базовая метрика e-commerce. Премиум-сегмент: >$200. Bundle и upsell — рычаги роста.', q: 'Что такое AOV?', a: 'AOV = Total Revenue / Number of Orders. Средний чек — базовая метрика e-commerce. Низкий AOV → апселы, бандлы, free-shipping threshold.' },
  repeatPurchaseRate: { title: 'Repeat Purchase Rate калькулятор — RPR e-commerce', desc: 'RPR = Клиенты с 2+ заказами / Все клиенты. Главный индикатор лояльности. Норма 20–30%, отлично >50%.', q: 'Как рассчитать Repeat Purchase Rate?', a: 'RPR = Customers with 2+ orders / Total customers × 100%. Лояльность e-com. Норма 20–30%, премиум-бренды 30–50%, Amazon-уровень >50%.' },
  mrrGrowthRate:      { title: 'MRR Growth Rate калькулятор — MoM рост SaaS', desc: 'MoM Growth = (End MRR − Start MRR) / Start MRR. YC-стандарт: 5–7% MoM минимум. Главная SaaS-метрика.', q: 'Какой MRR Growth Rate считается хорошим?', a: 'MoM норма >5%, хорошо >10%, отлично >20%. T2D3 = 100% YoY за 3 года. YC рекомендует минимум 5–7% MoM для seed-стадии.', faq: [
    { q: 'Как считать MRR Growth Rate?', a: 'MoM Growth = (MRR_end − MRR_start) / MRR_start × 100%. Например: $80k → $88k = +10% MoM. Cumulative MoM = (1+r)¹² − 1. 10% MoM → 213% YoY роста.' },
    { q: 'Какой MRR Growth Rate здоровый по стадиям?', a: 'Pre-PMF: variable, важна абсолютная цифра. Seed (post-PMF): 15–20% MoM. Series A: 10–15%. Series B+: 5–10%. T2D3 — стандарт top-tier VC: 3× → 3× → 2× → 2× → 2× YoY.' },
    { q: 'Что такое правило Y Combinator о MRR-росте?', a: 'YC рекомендует 5–7% WoW для pre-seed (excellent) или 5–7% MoM (good). Paul Graham: "стартап = компания, делающая 5–7% в неделю". Это main metric YC office hours.' },
    { q: 'Как ускорить MRR Growth?', a: '(1) канал-маркет фит: один лидирующий канал, не 5 средних; (2) контракты на год вместо месяц (мгновенно поднимает MRR); (3) Expansion-flows (seat-based, usage-based); (4) ICP-фокус: один сегмент, потом расширение.' }
  ]},
  salesCycleLength:   { title: 'Sales Cycle Length калькулятор B2B — длина цикла', desc: 'Cycle = Сумма дней / Количество выигранных. SMB <30, Mid-market 30–90, Enterprise 90–180+ дней.', q: 'Что такое Sales Cycle Length?', a: 'Sales Cycle Length = Total days from opportunity-created to closed-won / Number of won deals. PLG <14 дней, SMB 14–60, Enterprise 120–365.' },
  engagementRate:     { title: 'Engagement Rate калькулятор — SMM и контент', desc: 'Engagement Rate = Взаимодействия / Reach × 100%. Норма 1–3%, top-tier creators >6%.', q: 'Что такое Engagement Rate?', a: 'ER = (Likes + Comments + Shares + Clicks) / Reach × 100%. Главная метрика SMM. Менее 1% — плохо, 3–6% — хорошо, >6% — top-tier.' }
};

// Cross-metric internal link graph — mirrors RELATED map in index.html.
// Rendered as STATIC HTML in each per-metric page so Google crawler sees the links
// (the client-side renderRelated also writes the same data to #relatedBlock for users).
// Each entry: { id: target-metric-id, note: short reason this metric is related (RU) }.
const RELATED = {
  cpa: [{ id: 'cpc', note: 'CPC × CR ≈ CPA' }, { id: 'cr', note: 'CR превращает клики в действия' }, { id: 'cac', note: 'CAC — стоимость платящего клиента' }],
  cpl: [{ id: 'cpa', note: 'CPL и CPA — пара по воронке' }, { id: 'cac', note: 'лиды конвертируются в CAC' }, { id: 'cr', note: 'CR лида в клиента' }],
  cpi: [{ id: 'cpa', note: 'CPI — install-версия CPA' }, { id: 'cac', note: 'install ≠ платящий клиент' }, { id: 'arpu', note: 'CPI окупается через ARPU/ARPPU' }],
  arppu: [{ id: 'arpu', note: 'ARPU считается по всем активным' }, { id: 'ltv', note: 'ARPPU — компонент LTV платящих' }, { id: 'arpdau', note: 'ARPDAU — дневной аналог' }],
  openRate: [{ id: 'ctor', note: 'CTOR — следующий шаг после открытия' }, { id: 'ctr', note: 'CTR письма по доставленным' }, { id: 'cr', note: 'открытия ведут к конверсии' }],
  ctor: [{ id: 'openRate', note: 'знаменатель — открытия письма' }, { id: 'ctr', note: 'CTOR vs CTR письма' }, { id: 'cr', note: 'клики ведут к конверсии' }],
  featureAdoption: [{ id: 'activation', note: 'адопция — после активации' }, { id: 'retention', note: 'адопция фич растит Retention' }, { id: 'stickiness', note: 'фичи усиливают липкость' }],
  leadVelocityRate: [{ id: 'mrrGrowthRate', note: 'лиды → будущий рост MRR' }, { id: 'pipelineCoverage', note: 'лиды наполняют pipeline' }, { id: 'salesVelocity', note: 'скорость закрытия лидов' }],
  cashConversionScore: [{ id: 'burnMultiple', note: 'Burn Multiple — обратный угол' }, { id: 'magicNumber', note: 'эффективность роста' }, { id: 'runway', note: 'burn определяет runway' }],
  avgResolutionTime: [{ id: 'fcr', note: 'FCR снижает время решения' }, { id: 'sla', note: 'SLA задаёт целевые сроки' }, { id: 'csat', note: 'быстрое решение растит CSAT' }],
  wau: [{ id: 'dau', note: 'DAU/WAU — внутринедельная липкость' }, { id: 'mau', note: 'WAU/MAU — недельное удержание' }, { id: 'stickiness', note: 'родственная метрика' }],
  netNewMrr: [{ id: 'mrr', note: 'компоненты — изменения MRR' }, { id: 'mrrGrowthRate', note: 'Net New MRR определяет рост' }, { id: 'quickRatio', note: 'те же компоненты New/Expansion/Churn' }],
  contributionMargin: [{ id: 'grossMargin', note: 'родственная маржа' }, { id: 'runway', note: 'маржа влияет на burn' }, { id: 'ltv_cac', note: 'маржа входит в окупаемость' }],
  gmv: [{ id: 'takeRate', note: 'выручка = GMV × Take Rate' }, { id: 'aov', note: 'GMV = заказы × AOV' }, { id: 'revenue', note: 'GMV ≠ выручка платформы' }],
  takeRate: [{ id: 'gmv', note: 'знаменатель формулы' }, { id: 'grossMargin', note: 'take rate влияет на маржу' }, { id: 'revenue', note: 'выручка платформы — числитель' }],
  quotaAttainment: [{ id: 'salesVelocity', note: 'скорость закрытия квоты' }, { id: 'winRate', note: 'win rate влияет на attainment' }, { id: 'pipelineCoverage', note: 'мало pipeline — недобор квоты' }],
  cpm: [{ id: 'cpc', note: 'CPM и CPC — пара по стоимости' }, { id: 'ctr', note: 'CPM / CTR определяет CPC' }, { id: 'roas', note: 'дешёвый охват ≠ дешёвый результат' }],
  cartAbandonment: [{ id: 'cr', note: 'брошенные корзины снижают CR' }, { id: 'bounceRate', note: 'трение → выше bounce' }, { id: 'aov', note: 'возврат корзин растит выручку' }],
  mer: [{ id: 'roas', note: 'MER — blended-версия ROAS' }, { id: 'cac', note: 'MER ↑ при низком CAC' }, { id: 'ltv_cac', note: 'связан с unit-экономикой' }],
  ces: [{ id: 'csat', note: 'низкое усилие → высокий CSAT' }, { id: 'nps', note: 'усилие предсказывает лояльность' }, { id: 'fcr', note: 'FCR снижает усилие клиента' }],
  dau: [{ id: 'mau', note: 'нужен для расчёта Stickiness' }, { id: 'stickiness', note: 'Stickiness = DAU / MAU' }],
  mau: [{ id: 'stickiness', note: 'Stickiness = DAU / MAU' }, { id: 'arpu', note: 'ARPU считается по активным' }],
  stickiness: [{ id: 'dau', note: 'числитель формулы' }, { id: 'mau', note: 'знаменатель формулы' }, { id: 'retention', note: 'связана с удержанием' }],
  retention: [{ id: 'churn', note: 'Churn = 1 − Retention' }, { id: 'ltv', note: 'Retention напрямую влияет на LTV' }],
  ltv: [{ id: 'cac', note: 'LTV должен быть > 3× CAC' }, { id: 'ltv_cac', note: 'LTV:CAC — ключевое соотношение' }, { id: 'arpu', note: 'ARPU — компонент LTV' }],
  cac: [{ id: 'ltv', note: 'LTV должен быть > 3× CAC' }, { id: 'ltv_cac', note: 'LTV:CAC — ключевое соотношение' }, { id: 'cacPayback', note: 'Payback Period по этому CAC' }],
  ltv_cac: [{ id: 'ltv', note: 'числитель соотношения' }, { id: 'cac', note: 'знаменатель соотношения' }],
  arpu: [{ id: 'ltv', note: 'ARPU × частота × срок = LTV' }, { id: 'mrr', note: 'MRR — B2B-аналог ARPU' }],
  churn: [{ id: 'retention', note: 'Retention = 1 − Churn' }, { id: 'nrr', note: 'высокий Churn снижает NRR' }, { id: 'ltv', note: 'Churn сокращает LTV' }],
  mrr: [{ id: 'arr', note: 'ARR = MRR × 12' }, { id: 'nrr', note: 'NRR показывает рост MRR' }, { id: 'grr', note: 'GRR — удержание без роста' }],
  arr: [{ id: 'mrr', note: 'MRR — ежемесячный источник' }, { id: 'nrr', note: 'NRR определяет рост ARR' }],
  acv: [{ id: 'mrr', note: 'MRR vs ACV: разные модели' }, { id: 'cacPayback', note: 'ACV определяет Payback Period' }],
  grr: [{ id: 'nrr', note: 'NRR = GRR + апселы' }, { id: 'mrr', note: 'GRR считается от MRR' }, { id: 'churn', note: 'Churn — обратная сторона GRR' }],
  nrr: [{ id: 'grr', note: 'GRR без учёта апселов' }, { id: 'mrr', note: 'NRR считается от MRR' }, { id: 'churn', note: 'Churn снижает NRR' }],
  cacPayback: [{ id: 'cac', note: 'CAC — числитель Payback' }, { id: 'mrr', note: 'MRR на клиента — знаменатель' }],
  acquisition: [{ id: 'activation', note: 'Activation Rate из пришедших' }, { id: 'cr', note: 'CR влияет на Acquisition' }],
  activation: [{ id: 'acquisition', note: 'Acquisition даёт базу' }, { id: 'retention_aarrr', note: 'следующий шаг воронки' }],
  retention_aarrr: [{ id: 'retention', note: 'Retention в B2C-модели' }, { id: 'activation', note: 'Activation предшествует' }],
  referral: [{ id: 'acquisition', note: 'Referral усиливает Acquisition' }],
  revenue: [{ id: 'arpu', note: 'ARPU = Revenue / Users' }, { id: 'mrr', note: 'MRR — основной B2B-аналог' }],
  cr: [{ id: 'roas', note: 'CR влияет на итоговый ROAS' }, { id: 'cpc', note: 'CPC × CR = стоимость клиента' }, { id: 'bounceRate', note: 'высокий Bounce снижает CR' }],
  roas: [{ id: 'cr', note: 'CR — компонент ROAS' }, { id: 'cpc', note: 'CPC влияет на ROAS' }, { id: 'romi', note: 'ROMI — окупаемость по прибыли' }],
  romi: [{ id: 'roas', note: 'ROAS — та же реклама, но по выручке' }, { id: 'mer', note: 'MER — blended-эффективность маркетинга' }, { id: 'contributionMargin', note: 'маржа определяет ROMI' }],
  cpc: [{ id: 'ctr', note: 'CTR определяет CPC' }, { id: 'roas', note: 'CPC влияет на ROAS' }],
  ctr: [{ id: 'cpc', note: 'CTR определяет CPC' }, { id: 'bounceRate', note: 'CTR и Bounce — пара' }],
  bounceRate: [{ id: 'cr', note: 'Bounce влияет на CR' }, { id: 'ctr', note: 'CTR и Bounce — пара' }],
  testCoverage: [{ id: 'defectDensity', note: 'Coverage снижает дефекты' }],
  defectDensity: [{ id: 'testCoverage', note: 'Coverage снижает дефекты' }],
  csat: [{ id: 'nps', note: 'NPS — долгосрочный CSAT' }, { id: 'fcr', note: 'FCR напрямую влияет на CSAT' }],
  nps: [{ id: 'csat', note: 'CSAT — краткосрочный аналог' }, { id: 'churn', note: 'низкий NPS предсказывает Churn' }],
  fcr: [{ id: 'csat', note: 'FCR определяет CSAT' }, { id: 'sla', note: 'SLA и FCR — пара' }],
  sla: [{ id: 'fcr', note: 'FCR и SLA — пара' }, { id: 'csat', note: 'SLA влияет на CSAT' }],
  burnMultiple: [{ id: 'magicNumber', note: 'Magic Number — об эффективности S&M' }, { id: 'ruleOf40', note: 'Rule of 40 — баланс роста и маржи' }, { id: 'arr', note: 'Net New ARR — знаменатель формулы' }],
  magicNumber: [{ id: 'burnMultiple', note: 'Burn Multiple — обратная сторона' }, { id: 'cacPayback', note: 'CAC Payback — как быстро S&M окупается' }, { id: 'cac', note: 'CAC — компонент Magic Number' }],
  ruleOf40: [{ id: 'arr', note: 'ARR-рост — половина формулы' }, { id: 'burnMultiple', note: 'Burn Multiple — также про эффективность' }, { id: 'quickRatio', note: 'Quick Ratio — устойчивость роста' }],
  quickRatio: [{ id: 'nrr', note: 'NRR — другой угол на удержание' }, { id: 'mrr', note: 'все компоненты — изменения MRR' }, { id: 'grr', note: 'GRR — обратная сторона потерь' }],
  grossMargin: [{ id: 'burnMultiple', note: 'высокая маржа — низкий Burn Multiple' }, { id: 'ruleOf40', note: 'маржа — половина Rule of 40' }, { id: 'runway', note: 'маржа влияет на скорость burn' }],
  runway: [{ id: 'burnRate', note: 'знаменатель формулы' }, { id: 'burnMultiple', note: 'Burn Multiple — эффективность burn' }, { id: 'arr', note: 'рост ARR продлевает runway' }],
  burnRate: [{ id: 'runway', note: 'Burn Rate определяет Runway' }, { id: 'burnMultiple', note: 'эффективность сжигания' }, { id: 'grossMargin', note: 'маржа уменьшает burn' }],
  salesVelocity: [{ id: 'winRate', note: 'Win rate — фактор формулы' }, { id: 'acv', note: 'ACV — фактор формулы' }, { id: 'pipelineCoverage', note: 'Pipeline питает скорость' }],
  winRate: [{ id: 'salesVelocity', note: 'влияет на Sales Velocity' }, { id: 'pipelineCoverage', note: 'низкий win rate — нужно больше pipeline' }, { id: 'cac', note: 'низкий win rate растит CAC' }],
  pipelineCoverage: [{ id: 'salesVelocity', note: 'Pipeline + cycle = velocity' }, { id: 'winRate', note: 'Win rate определяет нужное coverage' }, { id: 'arr', note: 'Pipeline закрывается в ARR' }],
  timeToValue: [{ id: 'activation', note: 'TtV напрямую влияет на Activation' }, { id: 'retention', note: 'чем быстрее ценность — выше Retention' }, { id: 'churn', note: 'долгая TtV → ранний Churn' }],
  arpdau: [{ id: 'dau', note: 'DAU — знаменатель' }, { id: 'arpu', note: 'ARPU — месячный аналог' }, { id: 'ltv', note: 'ARPDAU × срок × 30 ≈ LTV' }],
  salesCycleLength: [{ id: 'salesVelocity', note: 'цикл — знаменатель Sales Velocity' }, { id: 'pipelineCoverage', note: 'длинный цикл — нужно больше pipeline' }, { id: 'cacPayback', note: 'влияет на CAC Payback' }],
  mrrGrowthRate: [{ id: 'mrr', note: 'числитель и знаменатель' }, { id: 'arr', note: 'ARR Growth = MRR Growth' }, { id: 'ruleOf40', note: 'половина Rule of 40' }],
  aov: [{ id: 'arpu', note: 'AOV ≠ ARPU; AOV / частота = ARPU' }, { id: 'ltv', note: 'AOV — компонент LTV' }, { id: 'repeatPurchaseRate', note: 'высокий RPR делает AOV важнее' }],
  repeatPurchaseRate: [{ id: 'aov', note: 'AOV × RPR ≈ выручка с клиента' }, { id: 'retention', note: 'RPR ≈ Retention для e-com' }, { id: 'ltv', note: 'высокий RPR → высокий LTV' }],
  engagementRate: [{ id: 'stickiness', note: 'Engagement ≠ Stickiness, но связаны' }, { id: 'ctr', note: 'CTR — engagement рекламы' }, { id: 'csat', note: 'high engagement → high satisfaction' }]
};

// Short display names for related-block anchor text (full metric title is too long).
const SHORT_NAME = {
  cpa: 'CPA', cpl: 'CPL', cpi: 'CPI', arppu: 'ARPPU', openRate: 'Open Rate',
  ctor: 'CTOR', featureAdoption: 'Feature Adoption', leadVelocityRate: 'Lead Velocity Rate',
  cashConversionScore: 'Cash Conversion Score', avgResolutionTime: 'Avg Resolution Time',
  wau: 'WAU', netNewMrr: 'Net New MRR', contributionMargin: 'Contribution Margin', gmv: 'GMV',
  takeRate: 'Take Rate', quotaAttainment: 'Quota Attainment', cpm: 'CPM',
  cartAbandonment: 'Cart Abandonment', mer: 'MER', ces: 'CES',
  dau: 'DAU', mau: 'MAU', stickiness: 'Stickiness', retention: 'Retention',
  ltv: 'LTV', cac: 'CAC', ltv_cac: 'LTV:CAC', arpu: 'ARPU', churn: 'Churn Rate',
  mrr: 'MRR', arr: 'ARR', acv: 'ACV', grr: 'GRR', nrr: 'NRR', cacPayback: 'CAC Payback',
  burnMultiple: 'Burn Multiple', magicNumber: 'Magic Number', ruleOf40: 'Rule of 40',
  quickRatio: 'Quick Ratio', acquisition: 'Acquisition', activation: 'Activation',
  retention_aarrr: 'Cohort Retention', referral: 'K-factor', revenue: 'Revenue',
  cr: 'Conversion Rate', roas: 'ROAS', cpc: 'CPC', romi: 'ROMI', ctr: 'CTR', bounceRate: 'Bounce Rate',
  testCoverage: 'Test Coverage', defectDensity: 'Defect Density',
  csat: 'CSAT', nps: 'NPS', fcr: 'FCR', sla: 'SLA', grossMargin: 'Gross Margin',
  runway: 'Runway', burnRate: 'Burn Rate', salesVelocity: 'Sales Velocity',
  winRate: 'Win Rate', pipelineCoverage: 'Pipeline Coverage', timeToValue: 'Time to Value',
  arpdau: 'ARPDAU', salesCycleLength: 'Sales Cycle Length', mrrGrowthRate: 'MRR Growth Rate',
  aov: 'AOV', repeatPurchaseRate: 'Repeat Purchase Rate', engagementRate: 'Engagement Rate'
};

// Pull the Russian formula / description / threshold straight out of the metricsData
// object so the SEO prose can never drift from the live calculator.
// NOTE: metricsData lives in app.js (it used to be inlined in index.html before the
// perf refactor). `dataSrc` must therefore be the contents of app.js — passing
// index.html silently yields null for every metric, which is exactly the regression
// assertExtractionWorks() below now guards against.
// metricsData uses single-quoted strings with no escaped apostrophes (an unescaped
// ' would be a JS syntax error), so [^']* is a safe capture.
function extractMetricData(dataSrc, id) {
  const re = new RegExp(
    `id: '${id}', name: '([^']*)',[\\s\\S]*?formula: '([^']*)',[\\s\\S]*?description: '([^']*)'` +
    `(?:,[\\s\\S]*?threshold: '([^']*)')?`
  );
  const m = dataSrc.match(re);
  if (!m) return null;
  return { name: m[1], formula: m[2], description: m[3], threshold: m[4] || '' };
}

const esc = s => String(s == null ? '' : s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Visible, unique, crawlable content block appended to the <main> of each per-metric
// page. Mirrors the FAQ JSON-LD (Google wants structured data to match visible text),
// adds the live formula/description/benchmark, and surfaces internal links as real
// anchors (not JS-hidden), fixing the thin/duplicate-content risk across the 49 clones.
function renderSeoSection(dataSrc, id, meta) {
  const data = extractMetricData(dataSrc, id);
  if (!data) return '';
  const shortName = SHORT_NAME[id] || data.name;

  const faqEntries = (meta.faq && meta.faq.length) ? meta.faq : [{ q: meta.q, a: meta.a }];
  const faqHtml = faqEntries
    .filter(f => f && f.q && f.a)
    .map(f => `        <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
    .join('\n');

  const rels = RELATED[id] || [];
  const relHtml = rels.length
    ? `      <h3>Связанные метрики</h3>\n      <ul class="seo-related">\n` +
      rels.map(r => `        <li><a href="/${r.id}">${esc(SHORT_NAME[r.id] || r.id)}</a></li>`).join('\n') +
      `\n      </ul>`
    : '';

  const thresholdHtml = data.threshold
    ? `      <h3>Отраслевые бенчмарки</h3>\n      <p>${esc(data.threshold)}</p>`
    : '';

  return `
    <section class="metric-seo" aria-label="О метрике ${esc(shortName)}">
      <h2>Что такое ${esc(shortName)}</h2>
      <p>${esc(data.description)}</p>
      <h3>Формула расчёта ${esc(shortName)}</h3>
      <p><span class="seo-formula">${esc(data.formula)}</span></p>
${thresholdHtml}
      <h3>Частые вопросы про ${esc(shortName)}</h3>
      <div class="seo-faq">
${faqHtml}
      </div>
${relHtml}
${(() => { const p = sectionPeers(dataSrc, id); return p.sec ? renderPeers(`Другие метрики раздела «${p.sec.name}»`, p.ids, k => `/${k}`, k => SHORT_NAME[k] || k) : ''; })()}
    </section>`;
}

// Crawlable links to the rest of the metric's section (beyond the 3 RELATED ones).
// The in-app metric list is JS-rendered <div role=button>, so without this a crawler
// saw only ~10 links per page and many of the 69 pages were reachable only via sitemap.
// Also gives a human who landed on one metric an obvious next click (lower bounce).
let _secOf = null;
function sectionPeers(dataSrc, id) {
  if (!_secOf) _secOf = sectionOfMetric(dataSrc);
  const sec = _secOf(id);
  if (!sec) return { sec: null, ids: [] };
  const skip = new Set([id, ...(RELATED[id] || []).map(r => r.id)]);
  const ids = Object.keys(META)
    .filter(k => !skip.has(k) && _secOf(k) && _secOf(k).key === sec.key)
    .map(k => ({ k, at: dataSrc.indexOf(`id: '${k}', name: '`) }))
    .sort((a, b) => a.at - b.at).map(x => x.k);
  return { sec, ids };
}
function renderPeers(heading, ids, href, name) {
  if (!ids.length) return '';
  return `      <h3>${esc(heading)}</h3>\n      <ul class="seo-related">\n` +
    ids.map(k => `        <li><a href="${href(k)}">${esc(name(k))}</a></li>`).join('\n') +
    `\n      </ul>`;
}

// Localized head/FAQ/visible-section data for an EN/UZ metric page, built from
// app.js I18N_M (name/formula/description) + I18N_THRESH (benchmark text).
function localizedMeta(dataSrc, id, lang, i18n) {
  const L = L10N[lang];
  const m = i18n.I18N_M[id][lang];
  const ru = extractMetricData(dataSrc, id) || {};
  const tr = ru.threshold && i18n.I18N_THRESH[ru.threshold];
  const threshold = (tr && tr[lang]) || '';
  // Two metrics can share a localized name (retention / retention_aarrr are both
  // "Retention" in EN/UZ) → duplicate titles. Disambiguate with the (English)
  // SHORT_NAME of every metric but the first one carrying that name.
  const firstWithName = Object.keys(META).find(k => i18n.I18N_M[k][lang].name === m.name);
  const name = firstWithName !== id && SHORT_NAME[id] ? SHORT_NAME[id] : m.name;
  const faq = [
    { q: L.qWhat(name), a: m.description },
    { q: L.qHow(name), a: `${L.formulaLabel}: ${m.formula}` },
  ];
  if (threshold) faq.push({ q: L.qBench(name), a: threshold });
  // Hand-written head/FAQ for pages that already get search impressions
  // (META[id].l10n[lang]); everything else keeps the generated copy.
  const ov = (META[id].l10n && META[id].l10n[lang]) || {};
  return {
    name, formula: m.formula, description: m.description, threshold,
    faq: (ov.faq && ov.faq.length) ? ov.faq : faq,
    title: ov.title || L.title(name),
    desc: ov.desc || localizedDesc(name, m, L),
    h1: ov.h1 || '',
  };
}

function renderSeoSectionLocalized(id, lang, loc, i18n, dataSrc) {
  const L = L10N[lang];
  const faqHtml = loc.faq
    .map(f => `        <details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
    .join('\n');
  const rels = RELATED[id] || [];
  const relName = rid => (i18n.I18N_M[rid] && i18n.I18N_M[rid][lang] && i18n.I18N_M[rid][lang].name) || SHORT_NAME[rid] || rid;
  const relHtml = rels.length
    ? `      <h3>${esc(L.related)}</h3>\n      <ul class="seo-related">\n` +
      rels.map(r => `        <li><a href="/${lang}/${r.id}">${esc(relName(r.id))}</a></li>`).join('\n') +
      `\n      </ul>`
    : '';
  const thresholdHtml = loc.threshold
    ? `      <h3>${esc(L.bench)}</h3>\n      <p>${esc(loc.threshold)}</p>`
    : '';
  return `
    <section class="metric-seo" aria-label="${escAttr(L.aboutAria(loc.name))}">
      <h2>${esc(L.whatIs(loc.name))}</h2>
      <p>${esc(loc.description)}</p>
      <h3>${esc(L.howCalc(loc.name))}</h3>
      <p><span class="seo-formula">${esc(loc.formula)}</span></p>
${thresholdHtml}
      <h3>${esc(L.faq(loc.name))}</h3>
      <div class="seo-faq">
${faqHtml}
      </div>
${relHtml}
${renderPeers(L.peers, sectionPeers(dataSrc, id).ids, k => `/${lang}/${k}`, relName)}
    </section>`;
}

// Head rewrites shared by metric pages and the EN/UZ home pages.
function applyHead(html, { title, desc, url, lang }) {
  const t = escAttr(title), d = escAttr(desc);
  html = html.replace(/<title>[^<]+<\/title>/, `<title>${esc(title)}</title>`);
  html = html.replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${d}">`);
  html = html.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}">`);
  html = html.replace(/<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}">`);
  html = html.replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${t}">`);
  html = html.replace(/<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${d}">`);
  html = html.replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${t}">`);
  html = html.replace(/<meta name="twitter:description"[^>]*>/, `<meta name="twitter:description" content="${d}">`);
  if (lang !== 'ru') {
    const L = L10N[lang];
    html = html.replace(/<html lang="ru"/, `<html lang="${L.htmlLang}"`);
    html = html.replace(/<meta property="og:locale" content="[^"]*">/, `<meta property="og:locale" content="${L.ogLocale}">`);
    html = html.replace(/(<meta property="og:locale:alternate" content=")[^"]*(">)\s*(<meta property="og:locale:alternate" content=")[^"]*(">)/,
      `$1${L.ogAlt[0]}$2\n    $3${L.ogAlt[1]}$4`);
    html = html.replace(/<meta property="og:image:alt" content="[^"]*">/, `<meta property="og:image:alt" content="${escAttr(L.imageAlt)}">`);
    // Russian keyword list; search engines ignore keywords, but a RU list on an EN page is noise.
    html = html.replace(/\n[ \t]*<meta name="keywords"[^>]*>/, '');
    html = html.replace(/<h1( data-t="header\.h1")?>MetricsTree — [^<]*<\/h1>/, (_, attr) => `<h1${attr || ''}>${esc(L.h1)}</h1>`);
    html = html.replace(/"inLanguage": "ru"/, `"inLanguage": "${lang}"`);
    // Footer "Blog" link → the localized blog index (/en/blog/, /uz/blog/).
    html = html.replace('<a href="/blog/">Blog</a>', `<a href="/${lang}/blog/">Blog</a>`);
  }
  return html;
}

// The home template carries its own hreflang set and a 13-question FAQPage that
// describes the home page. Neither belongs on a metric page (a second FAQPage
// that doesn't match the visible content), nor on the EN/UZ home (Russian text).
const HOME_HREFLANG_RE = /\n[ \t]*<link rel="alternate" hreflang="[^"]*" href="[^"]*">/g;
const HOME_FAQ_RE = /\n[ \t]*<script type="application\/ld\+json">\s*\{\s*"@context": "https:\/\/schema\.org",\s*"@type": "FAQPage"[\s\S]*?<\/script>/;
const hreflangLinks = (pathFor) => LANGS.map(l => `    <link rel="alternate" hreflang="${l}" href="${pathFor(l)}">`)
  .concat(`    <link rel="alternate" hreflang="x-default" href="${pathFor('ru')}">`).join('\n');

function buildHtml(template, dataSrc, id, meta, lang = 'ru', i18n = null) {
  const loc = lang === 'ru' ? null : localizedMeta(dataSrc, id, lang, i18n);
  const urlFor = l => l === 'ru' ? `${SITE}/${id}` : `${SITE}/${l}/${id}`;
  const url = urlFor(lang);
  const title = (loc ? loc.title : meta.title) + ' | MetricsTree';
  const desc = loc ? loc.desc : meta.desc;
  // OG image — static PNG (Telegram/Slack/iMessage all render PNG).
  const ogImg = `${SITE}/og-image.png`;

  let html = template.replace(HOME_HREFLANG_RE, '').replace(HOME_FAQ_RE, '');
  html = applyHead(html, { title, desc, url, lang });
  // Per-metric H1 ("Калькулятор LTV — …") instead of the generic site heading on all 70
  // pages. data-metric-h1 (not data-t) so the UI i18n pass leaves it alone; app.js
  // updatePageTitle() rewrites it when the user switches metric in-app.
  {
    const h1Name = loc ? loc.name : (SHORT_NAME[id] || (extractMetricData(dataSrc, id) || {}).name || id);
    const h1 = (loc ? loc.h1 : meta.h1) ? (loc ? loc.h1 : meta.h1)
      : lang === 'en' ? `${h1Name} Calculator — formula and benchmarks`
      : lang === 'uz' ? `${h1Name} kalkulyatori — formula va benchmarklar`
      : `Калькулятор ${h1Name} — формула и нормы`;
    html = html.replace(/<h1( data-t="header\.h1")?>[^<]*<\/h1>/, `<h1 data-metric-h1="${escAttr(lang)}">${esc(h1)}</h1>`);
  }
  // og:image — static PNG, Telegram/Slack/iMessage friendly
  html = html.replace(/<meta property="og:image"[^>]*>/, `<meta property="og:image" content="${ogImg}">`);
  html = html.replace(/<meta property="og:image:type"[^>]*>/, `<meta property="og:image:type" content="image/png">`);
  html = html.replace(/<meta name="twitter:image"[^>]*>/, `<meta name="twitter:image" content="${ogImg}">`);

  // Append per-metric FAQ JSON-LD + HowTo JSON-LD + hreflang link tags just before </head>.
  // Use rich faq array if defined (top metrics), else fall back to single {q,a}.
  const faqEntries = loc ? loc.faq : ((meta.faq && meta.faq.length)
    ? meta.faq
    : [{ q: meta.q, a: meta.a }]);
  const faqJson = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'inLanguage': lang,
    'mainEntity': faqEntries.map(({ q, a }) => ({
      '@type': 'Question',
      'name': q,
      'acceptedAnswer': { '@type': 'Answer', 'text': a }
    }))
  };
  // HowTo schema — "How to calculate X" as a 3-step generic recipe; works for every
  // metric since formula + inputs + result interpretation are universal calc steps.
  const metricName = loc ? loc.name : meta.title.split(' —')[0].split(' (')[0].split(' калькулятор')[0].trim();
  const steps = loc
    ? L10N[lang].steps.map(([name, text], i) => ({ name, text: text(url), ...(i === 0 ? { url } : {}) }))
    : [
        { name: 'Откройте калькулятор', text: `Перейдите на ${url} — калькулятор уже заполнен примером.`, url },
        { name: 'Введите ваши значения', text: 'Замените примерные значения на свои данные. Калькулятор пересчитывает результат в реальном времени.' },
        { name: 'Сравните с бенчмарком', text: meta.a || 'Получите результат, отраслевой бенчмарк и интерпретацию.' },
      ];
  const howToJson = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    'name': loc ? L10N[lang].howCalc(metricName) : `Как рассчитать ${metricName}`,
    'description': desc,
    'inLanguage': lang,
    'totalTime': 'PT1M',
    'step': steps.map((s, i) => ({ '@type': 'HowToStep', 'position': i + 1, ...s })),
  };
  // BreadcrumbList JSON-LD — gives Google a "MetricsTree › <Metric>" trail in SERPs.
  const breadcrumbJson = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': [
      { '@type': 'ListItem', 'position': 1, 'name': 'MetricsTree', 'item': lang === 'ru' ? `${SITE}/` : `${SITE}/${lang}` },
      { '@type': 'ListItem', 'position': 2, 'name': loc ? loc.name : (SHORT_NAME[id] || metricName), 'item': url },
    ],
  };
  const perMetricHead = `
${jsonLd(faqJson)}
${jsonLd(howToJson)}
${jsonLd(breadcrumbJson)}
${hreflangLinks(urlFor)}
`;
  html = html.replace('</head>', perMetricHead + '</head>');

  // Visible per-metric SEO content (formula, benchmarks, FAQ, related links) injected
  // before </main>. Replaces the old JS-hidden "See also" block: this content stays
  // visible after hydration, matches the FAQ JSON-LD, and gives each clone unique prose.
  const seoSection = loc ? renderSeoSectionLocalized(id, lang, loc, i18n, dataSrc) : renderSeoSection(dataSrc, id, meta);
  if (seoSection) {
    html = html.replace('</main>', seoSection + '\n    </main>');
  }

  return html;
}

// EN/UZ home pages (/en, /uz): same app shell as index.html with a localized head.
function buildHomeHtml(template, lang) {
  const H = L10N[lang].home;
  let html = template.replace(HOME_FAQ_RE, '');
  html = applyHead(html, { title: H.title, desc: H.desc, url: `${SITE}/${lang}`, lang });
  html = html.replace(/<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${escAttr(H.ogTitle)}">`);
  html = html.replace(/<meta name="twitter:title"[^>]*>/, `<meta name="twitter:title" content="${escAttr(H.twTitle)}">`);
  return html;
}

// Generate sitemap.xml — full RU/EN/UZ coverage for every metric, with hreflang
// alternates and lastmod. Replaces the previously hand-maintained file that had
// an invalid xmlns, missing EN/UZ metric URLs, and no lastmod/hreflang.
function generateSitemap() {
  // `src`: repo-relative source paths whose last commit date becomes <lastmod>.
  const urlNode = (loc, { priority = '0.7', changefreq = 'weekly', alts = null, src } = {}) => {
    const altLinks = alts
      ? alts.map(a => `<xhtml:link rel="alternate" hreflang="${a.lang}" href="${a.href}"/>`).join('')
      : '';
    const date = (src && sourceDate(src)) || PREV_LASTMOD.get(loc);
    const lastmod = date ? `<lastmod>${date}</lastmod>` : '';
    return `<url><loc>${loc}</loc>${lastmod}<changefreq>${changefreq}</changefreq><priority>${priority}</priority>${altLinks}</url>`;
  };

  const urls = [];

  // Homepage in all three languages.
  const homeAlts = [
    { lang: 'ru', href: `${SITE}/` },
    { lang: 'en', href: `${SITE}/en` },
    { lang: 'uz', href: `${SITE}/uz` },
    { lang: 'x-default', href: `${SITE}/` },
  ];
  urls.push(urlNode(`${SITE}/`, { priority: '1.0', alts: homeAlts, src: ['index.html', 'app.js'] }));
  urls.push(urlNode(`${SITE}/en`, { priority: '0.8', alts: homeAlts, src: METRIC_SOURCES }));
  urls.push(urlNode(`${SITE}/uz`, { priority: '0.8', alts: homeAlts, src: METRIC_SOURCES }));

  // Per-metric pages: RU root + /en/ + /uz/, each cross-linked via hreflang.
  for (const id of Object.keys(META)) {
    const alts = [
      { lang: 'ru', href: `${SITE}/${id}` },
      { lang: 'en', href: `${SITE}/en/${id}` },
      { lang: 'uz', href: `${SITE}/uz/${id}` },
      { lang: 'x-default', href: `${SITE}/${id}` },
    ];
    urls.push(urlNode(`${SITE}/${id}`, { priority: '0.8', alts, src: METRIC_SOURCES }));
    urls.push(urlNode(`${SITE}/en/${id}`, { priority: '0.7', alts, src: METRIC_SOURCES }));
    urls.push(urlNode(`${SITE}/uz/${id}`, { priority: '0.7', alts, src: METRIC_SOURCES }));
  }

  // Hand-authored standalone public pages (RU only).
  const standalone = [
    'press', 'embed', 'changelog', 'api-docs', 'benchmarks',
    'vs-profitwell', 'vs-baremetrics', 'vs-causal', 'vs-chartmogul',
    'vs-geckoboard', 'vs-finmodelslab', 'vs-databox', 'vs-klipfolio',
  ];
  for (const p of standalone) {
    const src = p === 'benchmarks' ? ['app.js', 'build.mjs'] : [`${p}.html`];
    urls.push(urlNode(`${SITE}/${p}`, { priority: '0.6', changefreq: 'monthly', src }));
    if (p === 'benchmarks') for (const l of ['en', 'uz']) urls.push(urlNode(`${SITE}/${l}/benchmarks`, { priority: '0.5', changefreq: 'monthly', src }));
  }

  // Blog: derive live clean-URL slugs from vercel.json rewrites (source of truth
  // for which posts are actually reachable) to avoid 404s in the sitemap.
  urls.push(urlNode(`${SITE}/blog`, { priority: '0.8', changefreq: 'weekly', src: ['blog-src', 'build-blog.mjs'] }));
  const vercel = fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8');
  const blogSlugs = [...new Set(
    [...vercel.matchAll(/"source":\s*"\/blog\/([a-z0-9-]+)"/g)].map(m => m[1])
  )].filter(s => s !== 'index');
  const enBlogSlugs = [...new Set(
    [...vercel.matchAll(/"source":\s*"\/en\/blog\/([a-z0-9-]+)"/g)].map(m => m[1])
  )].filter(s => s !== 'index');
  const uzBlogSlugs = [...new Set(
    [...vercel.matchAll(/"source":\s*"\/uz\/blog\/([a-z0-9-]+)"/g)].map(m => m[1])
  )].filter(s => s !== 'index');
  const enBlogSet = new Set(enBlogSlugs);
  const uzBlogSet = new Set(uzBlogSlugs);
  const ruBlogSet = new Set(blogSlugs);
  // hreflang alternates for a blog slug: every language that has the post
  // (ru / en / uz), x-default → ru. null when the post exists in one language only.
  const blogAlts = (slug) => {
    const alts = [];
    if (ruBlogSet.has(slug)) alts.push({ lang: 'ru', href: `${SITE}/blog/${slug}` });
    if (enBlogSet.has(slug)) alts.push({ lang: 'en', href: `${SITE}/en/blog/${slug}` });
    if (uzBlogSet.has(slug)) alts.push({ lang: 'uz', href: `${SITE}/uz/blog/${slug}` });
    if (alts.length < 2) return null;
    alts.push({ lang: 'x-default', href: alts[0].href });
    return alts;
  };
  for (const slug of blogSlugs) {
    const opts = { priority: '0.7', changefreq: 'monthly', src: [`blog-src/${slug}.md`] };
    const alts = blogAlts(slug);
    if (alts) opts.alts = alts;
    urls.push(urlNode(`${SITE}/blog/${slug}`, opts));
  }
  if (enBlogSlugs.length) {
    urls.push(urlNode(`${SITE}/en/blog`, { priority: '0.7', changefreq: 'weekly', src: ['blog-src/en', 'build-blog.mjs'] }));
    for (const slug of enBlogSlugs) {
      const opts = { priority: '0.6', changefreq: 'monthly', src: [`blog-src/en/${slug}.md`] };
      const alts = blogAlts(slug);
      if (alts) opts.alts = alts;
      urls.push(urlNode(`${SITE}/en/blog/${slug}`, opts));
    }
  }
  if (uzBlogSlugs.length) {
    urls.push(urlNode(`${SITE}/uz/blog`, { priority: '0.7', changefreq: 'weekly', src: ['blog-src/uz', 'build-blog.mjs'] }));
    for (const slug of uzBlogSlugs) {
      const opts = { priority: '0.6', changefreq: 'monthly', src: [`blog-src/uz/${slug}.md`] };
      const alts = blogAlts(slug);
      if (alts) opts.alts = alts;
      urls.push(urlNode(`${SITE}/uz/blog/${slug}`, opts));
    }
  }

  // Programmatic-SEO industry pages (generated by build-industries.mjs) — read
  // straight off disk so the sitemap can't drift from the generated files.
  for (const pre of ['', '/en', '/uz']) {
    const indDir = path.join(ROOT, pre.slice(1), 'industries');
    if (!fs.existsSync(indDir)) continue;
    const src = ['build-industries.mjs'];
    const priority = pre ? '0.5' : '0.6';
    urls.push(urlNode(`${SITE}${pre}/industries`, { priority: pre ? '0.5' : '0.7', changefreq: 'monthly', src }));
    for (const slug of fs.readdirSync(indDir).sort()) {
      const sdir = path.join(indDir, slug);
      if (!fs.statSync(sdir).isDirectory()) continue;
      urls.push(urlNode(`${SITE}${pre}/industries/${slug}`, { priority, changefreq: 'monthly', src }));
      for (const f of fs.readdirSync(sdir).sort()) {
        if (f.endsWith('.html') && f !== 'index.html') {
          urls.push(urlNode(`${SITE}${pre}/industries/${slug}/${f.replace(/\.html$/, '')}`, { priority, changefreq: 'monthly', src }));
        }
      }
    }
  }

  // Standalone content pages added on main (only if the file exists).
  for (const p of ['glossary', 'quiz', 'report']) {
    if (fs.existsSync(path.join(ROOT, `${p}.html`))) {
      const src = p === 'glossary' ? ['build-glossary.mjs'] : [`${p}.html`];
      urls.push(urlNode(`${SITE}/${p}`, { priority: '0.6', changefreq: 'monthly', src }));
    }
  }

  // Flagship interactive driver-tree page (/tree) — high priority, self-contained.
  if (fs.existsSync(path.join(ROOT, 'tree.html'))) {
    urls.push(urlNode(`${SITE}/tree`, { priority: '0.9', changefreq: 'weekly', src: ['tree.html'] }));
  }
  // Flagship «Юнит-экономика за 6 минут» (/unit) — main entry point since 2026-11.
  if (fs.existsSync(path.join(ROOT, 'unit.html'))) {
    urls.push(urlNode(`${SITE}/unit`, { priority: '0.9', changefreq: 'weekly', src: ['unit.html'] }));
    // EN/UZ versions are generated by build-i18n-pages.mjs from unit.html + i18n-pages/unit.json.
    for (const l of ['en', 'uz']) {
      urls.push(urlNode(`${SITE}/${l}/unit`, { priority: '0.8', changefreq: 'weekly', src: ['unit.html', 'i18n-pages/unit.json'] }));
    }
  }
  // Other pages translated by build-i18n-pages.mjs: one dictionary per page in i18n-pages/.
  for (const f of fs.readdirSync(path.join(ROOT, 'i18n-pages')).sort()) {
    const name = f.replace(/\.json$/, '');
    if (name === 'unit' || !f.endsWith('.json')) continue;
    for (const l of ['en', 'uz']) {
      urls.push(urlNode(`${SITE}/${l}/${name}`, { priority: '0.5', changefreq: 'monthly', src: [`${name}.html`, `i18n-pages/${f}`] }));
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), xml);
  return urls.length;
}

// Lead-magnet asset: a standalone, print-to-PDF cheat sheet of every metric's
// formula + industry benchmark, pulled from metricsData so it never drifts. Served
// at /benchmarks; the homepage email-gates it (fires the `lead` analytics event,
// then opens this page for "Save as PDF"). Self-contained — no app bundle, fast.
const BENCH_L10N = {
  ru: { title: n => `${n} продуктовых метрик: формулы и бенчмарки — шпаргалка`,
    desc: n => `Бесплатная PDF-шпаргалка: формулы и отраслевые пороги для ${n} продуктовых метрик (LTV, CAC, MRR, NRR, Burn Multiple, Rule of 40 и др.). От MetricsTree.`,
    ogDesc: n => `Формулы и отраслевые ориентиры для ${n} продуктовых метрик на одной странице. Можно сохранить в PDF.`,
    h1: n => `${n} продуктовых метрик: формулы и бенчмарки`, updated: 'обновлено', print: 'Сохранить в PDF / распечатать',
    metric: 'Метрика', formula: 'Формула', bench: 'Отраслевой порог', source: 'Источник:',
    foot: n => `бесплатный калькулятор ${n} продуктовых метрик\n    с формулами, порогами и интерпретацией. RU / EN / UZ. © Родион Латыпов.` },
  en: { title: n => `${n} product metrics: formulas and benchmarks — cheat sheet`,
    desc: n => `Free PDF cheat sheet: formulas and industry thresholds for ${n} product metrics (LTV, CAC, MRR, NRR, Burn Multiple, Rule of 40 and more). By MetricsTree.`,
    ogDesc: n => `Formulas and industry benchmarks for ${n} product metrics on one page. Can be saved as a PDF.`,
    h1: n => `${n} product metrics: formulas and benchmarks`, updated: 'updated', print: 'Save as PDF / print',
    metric: 'Metric', formula: 'Formula', bench: 'Industry threshold', source: 'Source:',
    foot: n => `a free calculator of ${n} product metrics\n    with formulas, thresholds and interpretation. RU / EN / UZ. © Rodion Latipov.` },
  uz: { title: n => `${n} ta mahsulot metrikasi: formulalar va benchmarklar — shpargalka`,
    desc: n => `Bepul PDF-shpargalka: ${n} ta mahsulot metrikasi (LTV, CAC, MRR, NRR, Burn Multiple, Rule of 40 va boshqalar) uchun formulalar va soha chegaralari. MetricsTree’dan.`,
    ogDesc: n => `${n} ta mahsulot metrikasi uchun formulalar va soha me’yorlari bitta sahifada. PDF qilib saqlash mumkin.`,
    h1: n => `${n} ta mahsulot metrikasi: formulalar va benchmarklar`, updated: 'yangilangan', print: 'PDF qilib saqlash / chop etish',
    metric: 'Metrika', formula: 'Formula', bench: 'Soha chegarasi', source: 'Manba:',
    foot: n => `${n} ta mahsulot metrikasining bepul kalkulyatori:\n    formulalar, chegaralar va izohlar bilan. RU / EN / UZ. © Rodion Latipov.` },
};

// Flag switcher shared with the app shell: the SVG flags are read from index.html.
function langSwitcher(route, lang) {
  const shell = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const flag = l => (shell.match(new RegExp(`data-lang="${l}"[^>]*>(<svg class="lang-flag"[\\s\\S]*?</svg>)`)) || [])[1] || l.toUpperCase();
  const item = (l, title) => `<a class="lang-btn${l === lang ? ' active' : ''}" data-lang="${l}" href="${l === 'ru' ? '' : '/' + l}${route}" hreflang="${l}" title="${title}" aria-label="${title}">${flag(l)}</a>`;
  return `<span class="lang-toggle" role="group" aria-label="Language">${item('ru', 'Русский')}${item('uz', 'O‘zbekcha')}${item('en', 'English')}</span>`;
}

function generateBenchmarksPage(dataSrc, i18n, lang = 'ru') {
  const L = BENCH_L10N[lang];
  const pre = lang === 'ru' ? '' : '/' + lang;
  let extracted = 0;
  const rows = Object.keys(META).map(id => {
    const d = extractMetricData(dataSrc, id);
    if (!d) return '';
    extracted++;
    const m = lang === 'ru' ? d : i18n.I18N_M[id][lang];
    const tr = d.threshold && i18n.I18N_THRESH[d.threshold];
    const name = SHORT_NAME[id] || m.name;
    return `      <tr>
        <td class="m-name">${esc(name)}</td>
        <td class="m-formula">${esc(m.formula)}</td>
        <td class="m-bench">${esc((lang !== 'ru' && tr && tr[lang]) || d.threshold || '—')}</td>
      </tr>`;
  }).filter(Boolean).join('\n');

  // Count the rows we actually rendered — not META.length. A mismatch used to be
  // invisible: the page advertised "69 metrics" above an empty table.
  const count = extracted;
  // Deterministic: last change of the data (app.js) or of this generator.
  const updated = sourceDate(['app.js', 'build.mjs'])
    || (() => { try { return (fs.readFileSync(path.join(ROOT, 'benchmarks.html'), 'utf8').match(/обновлено (\d{4}-\d{2}-\d{2})/) || [])[1]; } catch { return null; } })()
    || TODAY;

  const html = `<!DOCTYPE html>
<html lang="${lang}" data-theme="light" data-theme-lock="light">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${L.title(count)} | MetricsTree</title>
<meta name="description" content="${L.desc(count)}">
<link rel="canonical" href="${SITE}${pre}/benchmarks">
<link rel="alternate" hreflang="ru" href="${SITE}/benchmarks">
<link rel="alternate" hreflang="en" href="${SITE}/en/benchmarks">
<link rel="alternate" hreflang="uz" href="${SITE}/uz/benchmarks">
<link rel="alternate" hreflang="x-default" href="${SITE}/benchmarks">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MetricsTree">
<meta property="og:title" content="${L.title(count)}">
<meta property="og:description" content="${L.ogDesc(count)}">
<meta property="og:url" content="${SITE}${pre}/benchmarks">
<meta property="og:image" content="${SITE}/og-image.png">
<meta name="twitter:card" content="summary_large_image">
<style>
  :root { --ink:#0A0C0E; --muted:#5b6068; --line:#e3e6ea; --accent:#2A6DF4; }
  * { box-sizing: border-box; }
  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: var(--ink); max-width: 980px; margin: 0 auto; padding: 2rem 1.25rem 4rem; line-height: 1.5; }
  header { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 0.5rem;
    border-bottom: 2px solid var(--accent); padding-bottom: 0.75rem; margin-bottom: 1.25rem; }
  h1 { font-size: 1.5rem; margin: 0; }
  .sub { color: var(--muted); font-size: 0.9rem; }
  .toolbar { margin: 0 0 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; }
  .print-btn { background: var(--accent); color: #fff; border: 0; border-radius: 8px; padding: 0.6rem 1.1rem;
    font-size: 0.95rem; font-weight: 600; cursor: pointer; }
  table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
  th, td { text-align: left; vertical-align: top; padding: 0.55rem 0.6rem; border-bottom: 1px solid var(--line); }
  th { font-size: 0.74rem; text-transform: uppercase; letter-spacing: 0.05em; color: var(--muted); }
  .m-name { font-weight: 700; white-space: nowrap; }
  .m-formula { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #1a2733; }
  .m-bench { color: var(--muted); }
  footer { margin-top: 2rem; padding-top: 1rem; border-top: 1px solid var(--line); color: var(--muted); font-size: 0.82rem; }
  footer a { color: var(--accent-text,var(--accent)); text-decoration: none; }
  @media (max-width: 640px) {
    table { table-layout: fixed; font-size: 0.76rem; }
    th, td { padding: 0.4rem 0.3rem; overflow-wrap: anywhere; }
    .m-name { white-space: normal; width: 22%; }
  }
  @media print {
    .toolbar { display: none; }
    body { padding: 0; max-width: none; font-size: 10.5px; }
    th, td { padding: 4px 6px; }
    tr { page-break-inside: avoid; }
  }
</style>

<script src="/theme-sync.js" defer></script>
</head>
<body>
  <header>
    <h1>${L.h1(count)}</h1>
    <span class="sub">MetricsTree · ${L.updated} ${updated}</span>
  </header>
  <div class="toolbar">
    <button class="print-btn" onclick="window.print()">🖨️ ${L.print}</button>
    ${langSwitcher('/benchmarks', lang)}
  </div>
  <table>
    <thead>
      <tr><th>${L.metric}</th><th>${L.formula}</th><th>${L.bench}</th></tr>
    </thead>
    <tbody>
${rows}
    </tbody>
  </table>
  <footer>
    ${L.source} <a href="${SITE}${pre}/">metrics.rodion.uz</a> — ${L.foot(count)}
  </footer>
</body>
</html>
`;
  fs.writeFileSync(path.join(ROOT, lang === 'ru' ? '' : lang, 'benchmarks.html'), html);
  return count;
}

// Fail loudly if the metric data can no longer be read. Without this the build still
// "succeeds": every per-metric page just loses its unique SEO section and
// benchmarks.html renders an empty table under a "69 metrics" heading — which is
// exactly what happened silently after metricsData moved from index.html to app.js.
function assertExtractionWorks(dataSrc) {
  const ids = Object.keys(META);
  const missing = ids.filter(id => !extractMetricData(dataSrc, id));
  if (missing.length) {
    console.error(
      `::error::build.mjs could not extract metricsData for ${missing.length}/${ids.length} metrics ` +
      `(first missing: ${missing.slice(0, 5).join(', ')}). ` +
      `Check that APP_JS still contains the metricsData object in the expected single-quoted form.`
    );
    process.exit(1);
  }
}

// llms.txt (https://llmstxt.org) — a plain-Markdown map of the site for AI assistants
// and agents (ChatGPT, Claude, Perplexity). AI answers are a growing traffic source, and
// robots.txt already opts every AI crawler in; this gives them a clean, citable index of
// all metrics with formula + benchmark instead of scraping 69 JS-rendered pages.
// Everything comes from META + metricsData, so it can't drift. Deterministic: no dates.
const SITE_URL = 'https://metrics.rodion.uz';
const SECTION_ORDER = ['b2c', 'b2b', 'sales', 'finance', 'growth', 'qa', 'support'];
function sectionOfMetric(dataSrc) {
  const start = dataSrc.indexOf('const metricsData = {');
  const bounds = SECTION_ORDER.map(key => {
    const re = new RegExp(`\\n        ${key}: \\{\\s*\\n\\s*name: '([^']*)'`, 'g');
    re.lastIndex = start;
    const m = re.exec(dataSrc);
    return m ? { key, name: m[1], at: m.index } : null;
  }).filter(Boolean).sort((a, b) => a.at - b.at);
  return id => {
    const at = dataSrc.indexOf(`id: '${id}', name: '`, start);
    let sec = null;
    for (const b of bounds) if (b.at < at) sec = b;
    return sec;
  };
}
function generateLlmsTxt(dataSrc, i18n) {
  const secOf = sectionOfMetric(dataSrc);
  const groups = new Map(SECTION_ORDER.map(k => [k, []]));
  let count = 0;
  for (const id of Object.keys(META)) {
    const d = extractMetricData(dataSrc, id);
    const sec = secOf(id);
    if (!d || !sec) continue;
    const en = (i18n.I18N_M[id] || {}).en || {};
    const name = SHORT_NAME[id] || d.name;
    const enPart = en.formula ? ` EN: ${en.formula} — ${SITE_URL}/en/${id}` : '';
    const bench = d.threshold ? ` Норма: ${d.threshold.replace(/\.$/, '')}.` : '';
    const at = dataSrc.indexOf(`id: '${id}', name: '`);
    const formula = d.formula.replace(/\.$/, '');
    groups.get(sec.key).push({ at, line: `- [${name}](${SITE_URL}/${id}): ${formula}.${bench}${enPart}` });
    count++;
  }
  const names = { b2c: 'B2C — пользователи и монетизация', b2b: 'B2B / SaaS — выручка и удержание',
    sales: 'AARRR — воронка', finance: 'Финансы и юнит-экономика', growth: 'Маркетинг и рост',
    qa: 'Качество (QA)', support: 'Поддержка и сервис' };
  const parts = [
    '# MetricsTree',
    '',
    `> Бесплатный онлайн-калькулятор ${count} продуктовых метрик (LTV, CAC, MRR, ARR, Churn, NRR, Runway, NPS и др.) ` +
      'с формулами, отраслевыми бенчмарками (SaaS, e-commerce, mobile, media) и интерпретацией результата. ' +
      'Интерфейс на русском (по умолчанию), английском (/en/) и узбекском (/uz/). Без регистрации.',
    '',
    'Free calculator for product, SaaS and unit-economics metrics with formulas and industry benchmarks. ' +
      'Share links prefill inputs, e.g. ' + SITE_URL + '/ltv?aov=2500&freq=4&life=3. ' +
      'A free JSON API needs no key: GET ' + SITE_URL + '/api/calc?metric=ltv&aov=2500&freq=4&life=3.',
    '',
  ];
  for (const key of SECTION_ORDER) {
    const rows = groups.get(key).sort((a, b) => a.at - b.at).map(r => r.line);
    if (!rows.length) continue;
    parts.push(`## ${names[key] || key}`, '', ...rows, '');
  }
  parts.push(
    '## Инструменты',
    '',
    `- [Юнит-экономика за 6 минут](${SITE_URL}/unit): 6 цифр → LTV, CAC, LTV:CAC, окупаемость клиента, точка безубыточности, вердикт и 3 рекомендации.`,
    `- [Бесплатный разбор юнит-экономики](${SITE_URL}/unit#razbor): 20-минутный разбор ваших цифр с автором MetricsTree Родионом Латыповым — смотрим расчёт и находим 1-2 рычага роста. Цена: бесплатно. Срок ответа на заявку: 1-2 дня. Заявка — на странице после расчёта (email). EN: free 20-minute unit-economics review by the author, reply within 1-2 days.`,
    `- [Дерево метрик](${SITE_URL}/tree): интерактивное driver-дерево — как метрики влияют друг на друга.`,
    `- [Бенчмарки](${SITE_URL}/benchmarks): шпаргалка всех формул и норм на одной странице.`,
    `- [Отраслевые нормы](${SITE_URL}/industries): бенчмарки по индустриям.`,
    `- [Глоссарий](${SITE_URL}/glossary): определения терминов.`,
    `- [API](${SITE_URL}/api-docs): бесплатный JSON API калькуляторов, CORS открыт, без ключа.`,
    `- [Навык Claude «Разбор юнит-экономики»](${SITE_URL}/skill/unit-economics-review.zip): бесплатный Agent Skill — интервью по 6 цифрам, LTV, CAC, окупаемость, точка безубыточности, вердикт и 3 шага по методике /unit. Описание: ${SITE_URL}/skill/README.md. EN: free Claude skill for a unit-economics review.`,
    '',
    '## Optional',
    '',
    `- [Полная версия для LLM](${SITE_URL}/llms-full.txt): все метрики с формулой, описанием, нормами и FAQ в одном файле.`,
    `- [Блог](${SITE_URL}/blog): разборы метрик и бенчмарков.`,
    `- [English version](${SITE_URL}/en)`,
    `- [O‘zbekcha versiya](${SITE_URL}/uz)`,
    '',
  );
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), parts.join('\n'));
  return count;
}

// llms-full.txt — the long form of llms.txt: every metric with formula, definition,
// benchmark and the same FAQ the page shows, so an assistant can answer (and cite us)
// from one fetch. Same sources as the pages → no drift. Deterministic: no dates.
function generateLlmsFullTxt(dataSrc, i18n) {
  const secOf = sectionOfMetric(dataSrc);
  const ids = Object.keys(META)
    .map(id => ({ id, d: extractMetricData(dataSrc, id), sec: secOf(id), at: dataSrc.indexOf(`id: '${id}', name: '`) }))
    .filter(x => x.d && x.sec)
    .sort((a, b) => SECTION_ORDER.indexOf(a.sec.key) - SECTION_ORDER.indexOf(b.sec.key) || a.at - b.at);
  const out = [
    '# MetricsTree — полный справочник метрик',
    '',
    `> ${ids.length} продуктовых, SaaS и финансовых метрик: формула, определение, отраслевая норма и ответы на частые вопросы. ` +
      `Источник: ${SITE_URL} (калькулятор на каждой странице). Краткий индекс: ${SITE_URL}/llms.txt.`,
    '',
  ];
  let lastSec = null;
  for (const { id, d, sec } of ids) {
    if (sec.key !== lastSec) { out.push(`## Раздел: ${sec.name}`, ''); lastSec = sec.key; }
    const meta = META[id];
    const en = (i18n.I18N_M[id] || {}).en || {};
    const name = SHORT_NAME[id] || d.name;
    out.push(`### ${name}`, '');
    out.push(`- Калькулятор: ${SITE_URL}/${id} (EN: ${SITE_URL}/en/${id}, UZ: ${SITE_URL}/uz/${id})`);
    out.push(`- Формула: ${d.formula.replace(/\.$/, '')}`);
    if (en.formula) out.push(`- Formula (EN): ${en.formula.replace(/\.$/, '')}`);
    out.push(`- Определение: ${d.description}`);
    if (en.description) out.push(`- Definition (EN): ${en.description}`);
    if (d.threshold) out.push(`- Норма: ${d.threshold}`);
    const rel = (RELATED[id] || []).map(r => `${SHORT_NAME[r.id] || r.id} (${r.note})`);
    if (rel.length) out.push(`- Связанные метрики: ${rel.join('; ')}`);
    const faq = (meta.faq && meta.faq.length ? meta.faq : [{ q: meta.q, a: meta.a }]).filter(f => f && f.q && f.a);
    if (faq.length) { out.push('', ...faq.flatMap(f => [`**${f.q}**`, f.a, ''])); }
    else out.push('');
  }
  fs.writeFileSync(path.join(ROOT, 'llms-full.txt'), out.join('\n').replace(/\n+$/, '\n'));
  return ids.length;
}

function main() {
  const template = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  // Metric definitions live in app.js, NOT index.html (post perf-refactor).
  const dataSrc = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
  assertExtractionWorks(dataSrc);

  const i18n = loadAppI18n(dataSrc);

  let generated = 0;
  for (const lang of LANGS) {
    const dir = lang === 'ru' ? ROOT : path.join(ROOT, lang);
    fs.mkdirSync(dir, { recursive: true });
    for (const [id, meta] of Object.entries(META)) {
      const out = buildHtml(template, dataSrc, id, meta, lang, i18n);
      fs.writeFileSync(path.join(dir, `${id}.html`), out);
      generated++;
    }
    if (lang !== 'ru') fs.writeFileSync(path.join(dir, 'index.html'), buildHomeHtml(template, lang));
  }
  console.log(`✓ Generated ${generated} per-metric HTML files (RU + en/ + uz/) and en/, uz/ home pages`);

  const benchCount = generateBenchmarksPage(dataSrc, i18n);
  for (const l of ['en', 'uz']) generateBenchmarksPage(dataSrc, i18n, l);
  console.log(`✓ Generated benchmarks.html + en/, uz/ (${benchCount} metrics)`);

  const llmsCount = generateLlmsTxt(dataSrc, i18n);
  console.log(`✓ Generated llms.txt (${llmsCount} metrics)`);
  const llmsFullCount = generateLlmsFullTxt(dataSrc, i18n);
  console.log(`✓ Generated llms-full.txt (${llmsFullCount} metrics)`);

  const sitemapUrls = generateSitemap();
  console.log(`✓ Generated sitemap.xml with ${sitemapUrls} URLs`);
}

main();
