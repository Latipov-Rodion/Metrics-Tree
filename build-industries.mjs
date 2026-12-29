// Programmatic SEO generator — creates industry-specific landing pages.
//
// Output:
//   /industries/                     — hub page listing all 5 industries (RU; EN/UZ under /en, /uz)
//   /industries/<industry>/          — industry overview with top 10 metrics
//   /industries/<industry>/<metric>  — industry × metric deep page with benchmarks
//
// Total: 1 hub + 5 industries + 5×10 = 50 pages → 56 new SEO URLs.
// Each page has unique H1, FAQ JSON-LD, BreadcrumbList schema, industry-specific
// benchmarks (cited), recommendations.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]):/, '$1:'));
const SITE = 'https://metrics.rodion.uz';
const OUT_DIR = path.join(ROOT, 'industries');

const INDUSTRIES = {
  saas: {
    name: 'SaaS',
    nameRu: 'SaaS',
    nameUz: 'SaaS',
    descriptionUz: 'Obunaga asoslangan dasturiy biznes: oylik takroriy daromad, NRR, churn, Burn Multiple. Venchur fondlari SaaS’ni har bir bosqichda baholaydigan metrikalar.',
    whyUz: 'SaaS takroriy metrikalar bilan yashaydi — MRR, NRR, churn. Bir martalik savdodan farqli ravishda, har bir mijoz shartnomasi vaqt o‘tishi bilan jamlanib boradi.',
    emoji: '☁️',
    description: 'Subscription software businesses: monthly recurring revenue, NRR, churn, Burn Multiple. The metrics that VCs use to evaluate SaaS at every stage.',
    descriptionRu: 'Подписочный софтверный бизнес: ежемесячная рекуррентная выручка, NRR, churn, Burn Multiple. Метрики которыми VC оценивают SaaS на каждой стадии.',
    why: 'SaaS lives or dies by recurring metrics — MRR, NRR, churn. Unlike one-time sales, every customer contract compounds.',
    whyRu: 'SaaS живёт и умирает recurring-метриками — MRR, NRR, churn. В отличие от one-time продаж, каждый contract клиента compound\'ится.',
    metrics: ['mrr', 'arr', 'nrr', 'grr', 'churn', 'burnMultiple', 'ruleOf40', 'quickRatio', 'cacPayback', 'mrrGrowthRate']
  },
  ecommerce: {
    name: 'E-commerce',
    nameRu: 'E-commerce',
    nameUz: 'E-commerce',
    descriptionUz: 'Onlayn do‘konlar: AOV, repeat purchase rate, konversiya, ROAS. O‘sishni «teshik chelak» biznesidan ajratib turadigan metrikalar.',
    whyUz: 'E-commerce marjasi SaaS’nikidan yupqaroq — konversiya va AOV’ning har bir foizi muhim. Repeat purchase rate — LTV multiplikatori.',
    emoji: '🛒',
    description: 'Online stores: AOV, repeat purchase rate, conversion, ROAS. The metrics that separate growth from leaky-bucket bleeding.',
    descriptionRu: 'Онлайн-магазины: AOV, repeat purchase rate, конверсия, ROAS. Метрики которые отличают рост от leaky-bucket бизнеса.',
    why: 'E-commerce margins are thinner than SaaS — every percentage point of conversion + AOV matters. Repeat purchase rate is the multiplier.',
    whyRu: 'E-commerce маржа тоньше чем SaaS — каждый процент конверсии + AOV критичен. Repeat purchase rate — мультипликатор LTV.',
    metrics: ['aov', 'repeatPurchaseRate', 'ltv', 'cac', 'cr', 'roas', 'churn', 'arpu', 'cpc', 'bounceRate']
  },
  mobile: {
    name: 'Mobile Apps',
    nameRu: 'Mobile приложения',
    nameUz: 'Mobil ilovalar',
    descriptionUz: 'Mobil o‘yinlar va iste’molchi ilovalari: DAU, MAU, ARPDAU, retention egri chiziqlari, Stickiness. Free-to-play monetizatsiyasi metrikalari.',
    whyUz: 'Mobil retention egri chiziqlari shafqatsiz — Day-1 dan Day-30 gacha bo‘lgan retention ilova pul topadimi yoki pul kuydiradimi, shuni belgilaydi.',
    emoji: '📱',
    description: 'Mobile games and consumer apps: DAU, MAU, ARPDAU, retention curves, Stickiness. The free-to-play monetization metrics.',
    descriptionRu: 'Mobile-игры и consumer apps: DAU, MAU, ARPDAU, retention curves, Stickiness. Метрики free-to-play монетизации.',
    why: 'Mobile retention curves are brutal — Day-1 to Day-30 retention determines whether the app makes money or burns cash.',
    whyRu: 'Mobile retention-кривые жестокие — Day-1 → Day-30 retention определяет деньги или прожиг.',
    metrics: ['dau', 'mau', 'stickiness', 'arpdau', 'arpu', 'retention', 'churn', 'ltv', 'cac', 'engagementRate']
  },
  marketplace: {
    name: 'Marketplace',
    nameRu: 'Marketplace',
    nameUz: 'Marketplace',
    descriptionUz: 'Ikki tomonlama platformalar (Uber, Airbnb modeli): GMV, take rate, liquidity, kogorta retention. «Tovuq va tuxum» metrikalari.',
    whyUz: 'Marketplace taklif va talab o‘sishini muvozanatlashi kerak — ikkala tomonni alohida, so‘ng ularning kesishmasidagi liquidity’ni kuzating.',
    emoji: '🏪',
    description: 'Two-sided platforms (Uber, Airbnb pattern): GMV, take rate, liquidity, cohort retention. The chicken-and-egg metrics.',
    descriptionRu: 'Двусторонние платформы (паттерн Uber, Airbnb): GMV, take rate, liquidity, cohort retention. Chicken-and-egg метрики.',
    why: 'Marketplaces need to balance supply and demand growth — track both sides separately, then liquidity at the intersection.',
    whyRu: 'Marketplace должен балансировать рост supply и demand — трекь обе стороны отдельно, потом liquidity на пересечении.',
    metrics: ['revenue', 'aov', 'retention', 'ltv', 'cac', 'churn', 'engagementRate', 'cr', 'referral', 'nps']
  },
  b2b: {
    name: 'B2B Sales',
    nameRu: 'B2B Sales',
    nameUz: 'B2B Sales',
    descriptionUz: 'Enterprise sales-led tashkilotlar: Sales Velocity, pipeline coverage, win rate, ACV, sikl uzunligi. Prognozlash metrikalari.',
    whyUz: 'B2B savdo sikllari uzun (3-12 oy). Pipeline coverage va Sales Velocity — keyingi chorakni chindan ham bashorat qiladigan yagona prognoz metrikalari.',
    emoji: '💼',
    description: 'Enterprise sales-led organizations: Sales Velocity, pipeline coverage, win rate, ACV, cycle length. The forecasting metrics.',
    descriptionRu: 'Enterprise sales-led organisations: Sales Velocity, pipeline coverage, win rate, ACV, cycle length. Forecasting-метрики.',
    why: 'B2B sales cycles are long (3-12 months). Pipeline coverage and Sales Velocity are the only forecasting metrics that actually predict next quarter.',
    whyRu: 'B2B sales циклы длинные (3-12 мес). Pipeline coverage и Sales Velocity — единственные forecasting-метрики которые реально предсказывают next quarter.',
    metrics: ['salesVelocity', 'winRate', 'pipelineCoverage', 'salesCycleLength', 'acv', 'cac', 'cacPayback', 'ltv_cac', 'mrr', 'nrr']
  }
};

// Metric metadata for industry context — pulled from build.mjs but extended
// with per-industry benchmarks and recommendations.
const METRIC_NAMES = {
  mrr: 'MRR', arr: 'ARR', nrr: 'NRR', grr: 'GRR', churn: 'Churn Rate',
  burnMultiple: 'Burn Multiple', ruleOf40: 'Rule of 40', quickRatio: 'Quick Ratio',
  cacPayback: 'CAC Payback', mrrGrowthRate: 'MRR Growth Rate',
  aov: 'AOV', repeatPurchaseRate: 'Repeat Purchase Rate', ltv: 'LTV', cac: 'CAC',
  cr: 'Conversion Rate', roas: 'ROAS', arpu: 'ARPU', cpc: 'CPC', bounceRate: 'Bounce Rate',
  dau: 'DAU', mau: 'MAU', stickiness: 'Stickiness', arpdau: 'ARPDAU',
  retention: 'Retention', engagementRate: 'Engagement Rate',
  revenue: 'Revenue', referral: 'K-factor', nps: 'NPS',
  salesVelocity: 'Sales Velocity', winRate: 'Win Rate',
  pipelineCoverage: 'Pipeline Coverage', salesCycleLength: 'Sales Cycle Length',
  acv: 'ACV', ltv_cac: 'LTV:CAC'
};

// Industry-specific benchmarks for top metrics
const INDUSTRY_BENCHMARKS = {
  saas: {
    mrr: { healthy: '$10k+ post-PMF, growing 10-20% MoM', source: 'YC, OpenView' },
    nrr: { healthy: '>110% top quartile, >130% top decile', source: 'Snowflake/Datadog public reports' },
    churn: { healthy: '<2%/mo customer, <1%/mo revenue', source: 'KeyBanc Capital SaaS survey' },
    burnMultiple: { healthy: '<1.5× for Series A/B, <1.0× excellent', source: 'David Sacks, Craft Ventures' },
    ruleOf40: { healthy: 'Growth + Margin ≥ 40%', source: 'Brad Feld 2015' },
    cacPayback: { healthy: '<12 months SMB, <18 mid-market, <24 enterprise', source: 'OpenView SaaS benchmarks' }
  },
  ecommerce: {
    aov: { healthy: '$50-150 fashion, $80-200 beauty, $200+ premium', source: 'BigCommerce industry data' },
    repeatPurchaseRate: { healthy: '>20% norm, >50% premium brands', source: 'Shopify e-commerce report' },
    cr: { healthy: '1-4% norm, >4% excellent for desktop', source: 'IRP Commerce average' },
    roas: { healthy: '>4× e-com norm, break-even = 1/margin', source: 'Industry consensus' },
    ltv: { healthy: '>3× CAC minimum', source: 'David Skok' }
  },
  mobile: {
    dau: { healthy: 'Track MoM growth trend > absolute number', source: 'Mobile industry default' },
    stickiness: { healthy: '>20% B2B, >50% consumer (TikTok/IG)', source: 'AppMagic benchmarks' },
    arpdau: { healthy: '$0.05-0.30 casual, $0.30-1.50 strategy/RPG, $1+ casino', source: 'Sensor Tower / AppAnnie' },
    retention: { healthy: 'D1 >25%, D7 >12%, D30 >5% mobile', source: 'AppsFlyer global retention' }
  },
  marketplace: {
    revenue: { healthy: 'Track GMV separately, take-rate 5-30%', source: 'a16z Marketplace 100' },
    retention: { healthy: 'Top-tier marketplaces: monthly retention >60%', source: 'a16z' },
    nps: { healthy: '>40 healthy marketplace (Uber early days had >70)', source: 'Industry consensus' }
  },
  b2b: {
    salesVelocity: { healthy: 'Track quarterly velocity, growth 20%+ YoY', source: 'TOPO research' },
    winRate: { healthy: '20-30% B2B SaaS, 30-40% SMB', source: 'CSO Insights' },
    pipelineCoverage: { healthy: '3-4× quota standard, <2× critical', source: 'B2B SaaS standard' },
    salesCycleLength: { healthy: 'SMB <30d, Mid 30-90d, Enterprise 90-365d', source: 'TOPO research' },
    acv: { healthy: 'SMB $5-20k, Mid $20-100k, Enterprise >$100k', source: 'OpenView' }
  }
};

// === HTML TEMPLATES ===

const HEAD_EXTRA = `<script src="/theme-sync.js" defer></script>`;
const SHARED_CSS =`:root{color-scheme:light dark;--bg:#0A0C0E;--bg-card:#1A1C1F;--border:#2C2F33;--text-1:#E8EAED;--text-2:#B0B3B8;--text-3:#85898f;--accent:#2A6DF4;--green:#4CAF50}html[data-theme="light"]{--bg:#F0F2F5;--bg-card:#fff;--border:#E1E4E8;--text-1:#1A1C1F;--text-2:#4A4E55;--text-3:#6e6e6e}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text-1);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;line-height:1.65}.nav{display:flex;justify-content:space-between;align-items:center;padding:1rem 1.25rem;max-width:920px;margin:0 auto}.brand{display:flex;align-items:center;gap:.5rem;font-weight:700;font-size:1.05rem;text-decoration:none;color:var(--text-1)}.brand-mark{width:24px;height:24px;background:var(--accent);border-radius:6px}.nav a{color:var(--text-2);text-decoration:none}.crumbs{max-width:920px;margin:0 auto;padding:0 1.25rem;font-size:.85rem;color:var(--text-3)}.crumbs a{color:var(--accent-text,var(--accent));text-decoration:none}.wrap{max-width:920px;margin:0 auto;padding:1.5rem 1.25rem 4rem}h1{font-size:2.2rem;line-height:1.2;margin:.5rem 0 .5rem;letter-spacing:-.02em}h2{font-size:1.5rem;margin:2rem 0 .75rem;padding-bottom:.4rem;border-bottom:1px solid var(--border)}h3{font-size:1.15rem;margin:1.5rem 0 .5rem}.lede{font-size:1.1rem;color:var(--text-2);margin:0 0 1.5rem}a{color:var(--accent-text,var(--accent));text-decoration:none}a:hover{text-decoration:underline}.card-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1rem;margin:1.5rem 0}.card{background:var(--bg-card);border:1px solid var(--border);border-radius:.75rem;padding:1.1rem 1.25rem;text-decoration:none;color:inherit;display:block;transition:border-color .15s}.card:hover{border-color:var(--accent);text-decoration:none}.card h3{margin:0 0 .3rem;font-size:1.05rem;color:var(--text-1)}.card p{margin:0;font-size:.88rem;color:var(--text-2)}.card .emoji{font-size:1.4rem;margin-bottom:.4rem;display:block}table{width:100%;border-collapse:collapse;margin:1rem 0;font-size:.92rem;background:var(--bg-card);border:1px solid var(--border);border-radius:.5rem;overflow:hidden}th,td{padding:.55rem .8rem;text-align:left;border-bottom:1px solid var(--border)}th{background:rgba(42,109,244,.06);font-weight:700;font-size:.78rem;text-transform:uppercase;letter-spacing:.04em;color:var(--text-3)}tr:last-child td{border-bottom:0}.bench-card{background:var(--bg-card);border:1px solid var(--border);border-radius:.6rem;padding:1rem 1.2rem;margin:.5rem 0}.bench-card strong{color:var(--accent-text,var(--accent))}.cta-box{background:var(--bg-card);border:1px solid var(--border);border-radius:1rem;padding:1.4rem 1.5rem;margin:1.5rem 0;text-align:center}.cta-box a.btn{display:inline-block;background:var(--accent);color:#fff;padding:.7rem 1.4rem;border-radius:.5rem;text-decoration:none;font-weight:600;margin-top:.7rem}.faq details{background:var(--bg-card);border:1px solid var(--border);border-radius:.6rem;padding:.85rem 1rem;margin-bottom:.5rem}.faq summary{cursor:pointer;font-weight:600}.faq details[open] summary{margin-bottom:.6rem}.footer{text-align:center;color:var(--text-3);margin-top:3rem;padding-top:1.5rem;border-top:1px solid var(--border);font-size:.85rem}.footer a{color:var(--accent-text,var(--accent))}ul{padding-left:1.3rem}li{margin-bottom:.4rem}`;

function breadcrumbSchema(crumbs) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    'itemListElement': crumbs.map((c, i) => ({
      '@type': 'ListItem',
      'position': i + 1,
      'name': c.name,
      'item': c.url
    }))
  });
}

function faqSchema(faqs) {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': faqs.map(({ q, a }) => ({
      '@type': 'Question',
      'name': q,
      'acceptedAnswer': { '@type': 'Answer', 'text': a }
    }))
  });
}

// === I18N ===
//
// Pages are generated in three languages: RU at /industries/…, EN at /en/industries/…,
// UZ at /uz/industries/…. Industry texts live in INDUSTRIES (name / nameRu / nameUz …),
// page chrome lives in STR below. Benchmarks and metric names are English in every language.

const LANGS = ['ru', 'en', 'uz'];
const SUFFIX = { ru: 'Ru', en: '', uz: 'Uz' };
const loc = (ind, key, lang) => ind[key + SUFFIX[lang]];
const prefix = lang => (lang === 'ru' ? '' : '/' + lang);
const SOURCES = 'OpenView SaaS benchmarks, Bessemer State of the Cloud, a16z Marketplace 100, KeyBanc Capital SaaS survey, Sensor Tower (mobile)';

const STR = {
  ru: {
    calc: 'Калькулятор →', home: 'Главная', author: 'Родион Латыпов', allInd: 'Все индустрии', openCalc: 'Открыть калькулятор →',
    hubTitle: 'Метрики по индустриям — SaaS, E-commerce, Mobile, Marketplace, B2B',
    hubDesc: 'Какие метрики трекать в зависимости от индустрии. 5 отраслей × топ-10 метрик каждой = 50+ industry-specific страниц с бенчмарками от OpenView, Bessemer, a16z.',
    hubOgTitle: 'Метрики по индустриям — SaaS, E-com, Mobile, Marketplace, B2B',
    hubOgDesc: 'Какие метрики важны для каждой индустрии. 5 отраслей × топ-10 метрик каждой = 50+ страниц.',
    hubH1: 'Метрики по индустриям',
    hubLede: 'Разные бизнесы — разные метрики. SaaS живёт MRR-ом, e-commerce — AOV-ом, mobile — ARPDAU. Выберите свою индустрию для метрик которые реально важны.',
    hubWhyH2: 'Зачем эти страницы?',
    hubWhyP: 'Общий калькулятор покрывает все 69 метрик. Эти страницы дают <strong>контекст</strong> — какие из них критичны именно для твоей индустрии, какие бенчмарки твоего сегмента, какие источники цитировать в pitch deck.',
    hubEach: 'Каждая страница содержит:',
    hubLi: ['Топ-10 метрик для индустрии (отсортированы по важности)', 'Industry-specific бенчмарки (от OpenView, Bessemer, a16z, Sensor Tower)', 'Прямые ссылки на калькуляторы каждой метрики', 'FAQ с типичными вопросами фаундеров индустрии'],
    indTitle: n => `Метрики для ${n} — топ-10 с бенчмарками`,
    indDescTail: 'Топ-10 метрик с industry бенчмарками от OpenView, Bessemer, a16z. Бесплатные калькуляторы.',
    indOgTitle: (n, e) => `Метрики для ${n} — ${e} топ-10 с бенчмарками`,
    indH1: n => `Метрики для ${n}`,
    whyThese: 'Почему именно эти метрики?',
    topH2: (k, n) => `Топ-${k} метрик для ${n}`,
    sortP: 'Сортировка по важности. Каждая ссылается на интерактивный калькулятор с бенчмарками и Goal mode.',
    countAll: 'Посчитать сразу все 10?',
    faqFor: n => `FAQ для ${n}`,
    indFaq: (n, k, list, why) => [
      { q: `Какие метрики важнее всего для ${n}?`, a: `Топ-${k}: ${list}. ${why}` },
      { q: `Где брать бенчмарки для ${n}-индустрии?`, a: `Основные источники: ${SOURCES}. Все цитируем в индивидуальных страницах метрик.` },
      { q: `Что делать если все метрики ниже бенчмарка?`, a: `Фокус на одной метрике в quarter, не на всех сразу. Identify bottleneck — обычно retention или activation в early-stage. Используй Goal mode в калькуляторе чтобы понять что нужно достичь.` },
    ],
    allMetrics: n => `Все метрики ${n}`,
    mTitle: (m, n, b) => `${m} для ${n} — бенчмарк ${b ? b.healthy : 'и формула'}`,
    mDesc: (m, n, b) => `${m} в контексте ${n}. ${b ? `Норма: ${b.healthy}. Источник: ${b.source}.` : ''} Бесплатный калькулятор + Goal mode.`,
    mOgTitle: (m, n) => `${m} для ${n} — бенчмарк и расчёт`,
    mH1: (m, n) => `${m} в ${n}`,
    mLede: (m, n) => `${m} — одна из топ-10 метрик которые должен трекать каждый ${n}-фаундер. Здесь — индустриальный контекст: норма для ${n}, источники бенчмарков, связанные метрики.`,
    healthyFor: n => `Healthy для ${n}:`, source: 'Источник:',
    whyH2: (m, n) => `Зачем именно ${m} в ${n}?`,
    calcNow: m => `Считать ${m} прямо сейчас`,
    embedH2: 'Embed калькулятор в свой блог',
    embedP: (m, n) => `Если ты ведёшь блог про ${n}, встрой live-калькулятор ${m} вместо статической формулы:`,
    builder: 'выбери метрику, размер, язык → получи готовый код.',
    relatedH2: n => `Связанные метрики ${n}`,
    alsoTop: n => `Тоже в топ-10 для ${n}`,
    mFaq: (m, n, b, rel) => [
      { q: `Что такое ${m} в ${n}?`, a: b ? `Норма для ${n}: ${b.healthy}. Источник: ${b.source}. См. калькулятор для подробной формулы.` : `${m} — одна из топ-10 метрик ${n}. См. калькулятор для формулы и бенчмарков.` },
      { q: `Как улучшить ${m} в моём ${n}-бизнесе?`, a: `Открой калькулятор → введи свои данные → используй What-If слайдеры чтобы понять impact каждого input. Goal mode (если доступен) считает обратно: задай target → получи required input.` },
      { q: `Какие связанные метрики важно трекать вместе?`, a: `Метрики не существуют изолированно. Для ${n} вместе с ${m} обычно смотрят: ${rel}.` },
    ],
  },
  en: {
    calc: 'Calculator →', home: 'Home', author: 'Rodion Latipov', allInd: 'All industries', openCalc: 'Open the calculator →',
    hubTitle: 'Metrics by industry — SaaS, E-commerce, Mobile, Marketplace, B2B',
    hubDesc: 'Which metrics to track depending on your industry. 5 industries × the top 10 metrics of each = 50+ industry-specific pages with benchmarks from OpenView, Bessemer and a16z.',
    hubOgTitle: 'Metrics by industry — SaaS, E-com, Mobile, Marketplace, B2B',
    hubOgDesc: 'Which metrics matter for each industry. 5 industries × the top 10 metrics of each = 50+ pages.',
    hubH1: 'Metrics by industry',
    hubLede: 'Different businesses run on different metrics. SaaS lives on MRR, e-commerce on AOV, mobile on ARPDAU. Pick your industry to see the metrics that really matter.',
    hubWhyH2: 'Why these pages?',
    hubWhyP: 'The main calculator covers all 69 metrics. These pages add <strong>context</strong>: which of them are critical for your industry, what the benchmarks of your segment are and which sources to cite in a pitch deck.',
    hubEach: 'Every page includes:',
    hubLi: ['The top 10 metrics for the industry (sorted by importance)', 'Industry-specific benchmarks (from OpenView, Bessemer, a16z, Sensor Tower)', 'Direct links to the calculator for each metric', 'An FAQ with the typical questions of founders in the industry'],
    indTitle: n => `Metrics for ${n} — top 10 with benchmarks`,
    indDescTail: 'Top 10 metrics with industry benchmarks from OpenView, Bessemer and a16z. Free calculators.',
    indOgTitle: (n, e) => `Metrics for ${n} — ${e} top 10 with benchmarks`,
    indH1: n => `Metrics for ${n}`,
    whyThese: 'Why these metrics?',
    topH2: (k, n) => `Top ${k} metrics for ${n}`,
    sortP: 'Sorted by importance. Each one links to an interactive calculator with benchmarks and Goal mode.',
    countAll: 'Want to calculate all 10 at once?',
    faqFor: n => `FAQ for ${n}`,
    indFaq: (n, k, list, why) => [
      { q: `Which metrics matter most for ${n}?`, a: `Top ${k}: ${list}. ${why}` },
      { q: `Where to get benchmarks for the ${n} industry?`, a: `The main sources: ${SOURCES}. We cite all of them on the individual metric pages.` },
      { q: `What to do if every metric is below the benchmark?`, a: `Focus on one metric per quarter, not on all of them at once. Identify the bottleneck: at an early stage it is usually retention or activation. Use Goal mode in the calculator to see what you need to reach.` },
    ],
    allMetrics: n => `All ${n} metrics`,
    mTitle: (m, n, b) => `${m} for ${n} — ${b ? 'benchmark ' + b.healthy : 'benchmark and formula'}`,
    mDesc: (m, n, b) => `${m} in the context of ${n}. ${b ? `Norm: ${b.healthy}. Source: ${b.source}.` : ''} Free calculator + Goal mode.`,
    mOgTitle: (m, n) => `${m} for ${n} — benchmark and calculation`,
    mH1: (m, n) => `${m} in ${n}`,
    mLede: (m, n) => `${m} is one of the top 10 metrics every ${n} founder should track. Here is the industry context: the norm for ${n}, benchmark sources and related metrics.`,
    healthyFor: n => `Healthy for ${n}:`, source: 'Source:',
    whyH2: (m, n) => `Why ${m} in ${n}?`,
    calcNow: m => `Calculate ${m} right now`,
    embedH2: 'Embed the calculator in your blog',
    embedP: (m, n) => `If you run a blog about ${n}, embed a live ${m} calculator instead of a static formula:`,
    builder: 'pick a metric, size and language → get ready-made code.',
    relatedH2: n => `Related ${n} metrics`,
    alsoTop: n => `Also in the top 10 for ${n}`,
    mFaq: (m, n, b, rel) => [
      { q: `What is ${m} in ${n}?`, a: b ? `The norm for ${n}: ${b.healthy}. Source: ${b.source}. See the calculator for the detailed formula.` : `${m} is one of the top 10 metrics for ${n}. See the calculator for the formula and benchmarks.` },
      { q: `How to improve ${m} in my ${n} business?`, a: `Open the calculator → enter your data → use the What-If sliders to see the impact of each input. Goal mode (where available) works backwards: set a target → get the required input.` },
      { q: `Which related metrics should be tracked together?`, a: `Metrics do not exist in isolation. For ${n}, ${m} is usually looked at together with: ${rel}.` },
    ],
  },
  uz: {
    calc: 'Kalkulyator →', home: 'Bosh sahifa', author: 'Rodion Latipov', allInd: 'Barcha sohalar', openCalc: 'Kalkulyatorni ochish →',
    hubTitle: 'Sohalar bo‘yicha metrikalar — SaaS, E-commerce, Mobile, Marketplace, B2B',
    hubDesc: 'Sohaga qarab qaysi metrikalarni kuzatish kerak. 5 soha × har birining top-10 metrikasi = OpenView, Bessemer, a16z benchmarklari bilan 50+ sahifa.',
    hubOgTitle: 'Sohalar bo‘yicha metrikalar — SaaS, E-com, Mobile, Marketplace, B2B',
    hubOgDesc: 'Har bir soha uchun qaysi metrikalar muhim. 5 soha × har birining top-10 metrikasi = 50+ sahifa.',
    hubH1: 'Sohalar bo‘yicha metrikalar',
    hubLede: 'Turli bizneslar — turli metrikalar. SaaS MRR bilan, e-commerce AOV bilan, mobile ARPDAU bilan yashaydi. Chindan ham muhim metrikalarni ko‘rish uchun o‘z sohangizni tanlang.',
    hubWhyH2: 'Bu sahifalar nima uchun kerak?',
    hubWhyP: 'Umumiy kalkulyator barcha 69 ta metrikani qamrab oladi. Bu sahifalar esa <strong>kontekst</strong> beradi: ulardan qaysilari aynan sizning sohangiz uchun hal qiluvchi, segmentingiz benchmarklari qanday va pitch deck’da qaysi manbalarga tayanish kerak.',
    hubEach: 'Har bir sahifada:',
    hubLi: ['Soha uchun top-10 metrika (muhimligi bo‘yicha saralangan)', 'Sohaga xos benchmarklar (OpenView, Bessemer, a16z, Sensor Tower)', 'Har bir metrika kalkulyatoriga to‘g‘ridan-to‘g‘ri havolalar', 'Soha asoschilarining odatiy savollari bilan FAQ'],
    indTitle: n => `${n} uchun metrikalar — benchmarklar bilan top-10`,
    indDescTail: 'OpenView, Bessemer, a16z soha benchmarklari bilan top-10 metrika. Bepul kalkulyatorlar.',
    indOgTitle: (n, e) => `${n} uchun metrikalar — ${e} benchmarklar bilan top-10`,
    indH1: n => `${n} uchun metrikalar`,
    whyThese: 'Nega aynan shu metrikalar?',
    topH2: (k, n) => `${n} uchun top-${k} metrika`,
    sortP: 'Muhimligi bo‘yicha saralangan. Har biri benchmarklar va Goal mode’ga ega interaktiv kalkulyatorga olib boradi.',
    countAll: 'Barcha 10 tasini birdan hisoblaysizmi?',
    faqFor: n => `${n} uchun FAQ`,
    indFaq: (n, k, list, why) => [
      { q: `${n} uchun qaysi metrikalar eng muhim?`, a: `Top-${k}: ${list}. ${why}` },
      { q: `${n} sohasi uchun benchmarklarni qayerdan olish mumkin?`, a: `Asosiy manbalar: ${SOURCES}. Ularning barchasini metrikalarning alohida sahifalarida keltiramiz.` },
      { q: `Barcha metrikalar benchmarkdan past bo‘lsa nima qilish kerak?`, a: `Bir chorakda hammasiga emas, bitta metrikaga e’tibor qarating. Tor joyni aniqlang — erta bosqichda bu odatda retention yoki activation. Nimaga erishish kerakligini tushunish uchun kalkulyatordagi Goal mode’dan foydalaning.` },
    ],
    allMetrics: n => `${n}: barcha metrikalar`,
    mTitle: (m, n, b) => `${n} uchun ${m} — ${b ? 'benchmark ' + b.healthy : 'benchmark va formula'}`,
    mDesc: (m, n, b) => `${n} kontekstida ${m}. ${b ? `Me’yor: ${b.healthy}. Manba: ${b.source}.` : ''} Bepul kalkulyator + Goal mode.`,
    mOgTitle: (m, n) => `${n} uchun ${m} — benchmark va hisob`,
    mH1: (m, n) => `${n}: ${m}`,
    mLede: (m, n) => `${m} — har bir ${n} asoschisi kuzatishi kerak bo‘lgan top-10 metrikadan biri. Bu yerda soha konteksti: ${n} uchun me’yor, benchmark manbalari va bog‘liq metrikalar.`,
    healthyFor: n => `${n} uchun healthy:`, source: 'Manba:',
    whyH2: (m, n) => `Nega ${n} uchun aynan ${m}?`,
    calcNow: m => `${m}’ni hoziroq hisoblash`,
    embedH2: 'Kalkulyatorni blogingizga joylang',
    embedP: (m, n) => `Agar ${n} haqida blog yuritsangiz, statik formula o‘rniga jonli ${m} kalkulyatorini joylang:`,
    builder: 'metrika, o‘lcham va tilni tanlang → tayyor kodni oling.',
    relatedH2: n => `${n}: bog‘liq metrikalar`,
    alsoTop: n => `Bu ham ${n} uchun top-10 da`,
    mFaq: (m, n, b, rel) => [
      { q: `${n} uchun ${m} nima?`, a: b ? `${n} uchun me’yor: ${b.healthy}. Manba: ${b.source}. Batafsil formula uchun kalkulyatorga qarang.` : `${m} — ${n} uchun top-10 metrikadan biri. Formula va benchmarklar uchun kalkulyatorga qarang.` },
      { q: `${n} biznesimda ${m}’ni qanday yaxshilash mumkin?`, a: `Kalkulyatorni oching → ma’lumotlaringizni kiriting → har bir kirish qiymatining ta’sirini tushunish uchun What-If slayderlaridan foydalaning. Goal mode (mavjud bo‘lsa) teskari hisoblaydi: maqsadni bering → kerakli kirish qiymatini oling.` },
      { q: `Qaysi bog‘liq metrikalarni birga kuzatish muhim?`, a: `Metrikalar alohida mavjud emas. ${n} uchun ${m} bilan birga odatda quyidagilar ko‘riladi: ${rel}.` },
    ],
  },
};

// Flag switcher shared with the app shell: the SVG flags are read from index.html.
const SHELL = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const flag = l => (SHELL.match(new RegExp(`data-lang="${l}"[^>]*>(<svg class="lang-flag"[\\s\\S]*?</svg>)`)) || [])[1] || l.toUpperCase();
function langSwitcher(route, lang) {
  const item = (l, title) => `<a class="lang-btn${l === lang ? ' active' : ''}" data-lang="${l}" href="${prefix(l)}${route}" hreflang="${l}" title="${title}" aria-label="${title}">${flag(l)}</a>`;
  return `<span class="lang-toggle" role="group" aria-label="Language">${item('ru', 'Русский')}${item('uz', 'O‘zbekcha')}${item('en', 'English')}</span>`;
}

// <head> part shared by all three page kinds. `route` is the Russian path, e.g. /industries/saas/.
function head({ lang, route, title, desc, ogTitle, ogDesc, schemas }) {
  const url = l => `${SITE}${prefix(l)}${route}`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${title} | MetricsTree</title>
<meta name="description" content="${desc}">
<link rel="canonical" href="${url(lang)}">
${LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${url(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${url('ru')}">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<meta property="og:title" content="${ogTitle}">
<meta property="og:description" content="${ogDesc}">
<meta property="og:url" content="${url(lang)}">
<meta property="og:image" content="${SITE}/og-image.png">
${schemas.map(s => `<script type="application/ld+json">${s}</script>`).join('\n')}
<style>${SHARED_CSS}</style>
${HEAD_EXTRA}
</head>
<body>
<nav class="nav"><a href="${prefix(lang)}/" class="brand"><span class="brand-mark"></span> MetricsTree</a><div>${langSwitcher(route, lang)} <a href="${prefix(lang)}/blog/">Blog</a> · <a href="${prefix(lang)}/">${STR[lang].calc}</a></div></nav>`;
}

const authorLink = lang => `<a href="https://www.linkedin.com/in/rodion-latipov" target="_blank">${STR[lang].author}</a>`;
const faqHtml = faqs => faqs.map(f => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join('');

// === HUB PAGE: /industries/ ===

function buildHub(lang) {
  const L = STR[lang], pre = prefix(lang);
  const crumbs = [
    { name: 'MetricsTree', url: SITE + pre },
    { name: 'Industries', url: `${SITE}${pre}/industries/` }
  ];
  const cards = Object.entries(INDUSTRIES).map(([slug, ind]) => `
    <a class="card" href="${pre}/industries/${slug}/">
      <span class="emoji">${ind.emoji}</span>
      <h3>${loc(ind, 'name', lang)}</h3>
      <p>${loc(ind, 'description', lang)}</p>
    </a>`).join('');

  return `${head({ lang, route: '/industries/', title: L.hubTitle, desc: L.hubDesc, ogTitle: L.hubOgTitle, ogDesc: L.hubOgDesc, schemas: [breadcrumbSchema(crumbs)] })}
<div class="crumbs"><a href="${pre}/">${L.home}</a> › Industries</div>
<main class="wrap">
<h1>${L.hubH1}</h1>
<p class="lede">${L.hubLede}</p>
<div class="card-grid">${cards}</div>
<h2>${L.hubWhyH2}</h2>
<p>${L.hubWhyP}</p>
<p>${L.hubEach}</p>
<ul>
${L.hubLi.map(li => `<li>${li}</li>`).join('\n')}
</ul>
</main>
<div class="footer">© 2026 ${authorLink(lang)} · <a href="${pre}/">${L.home}</a> · <a href="${pre}/blog/">Blog</a></div>
</body></html>`;
}

// === INDUSTRY PAGE: /industries/saas/ ===

function buildIndustry(slug, ind, lang) {
  const L = STR[lang], pre = prefix(lang);
  const name = loc(ind, 'name', lang), description = loc(ind, 'description', lang), why = loc(ind, 'why', lang);
  const crumbs = [
    { name: 'MetricsTree', url: SITE + pre },
    { name: 'Industries', url: `${SITE}${pre}/industries/` },
    { name, url: `${SITE}${pre}/industries/${slug}/` }
  ];
  const benchmarks = INDUSTRY_BENCHMARKS[slug] || {};
  const metricCards = ind.metrics.map((mid, i) => {
    const bench = benchmarks[mid];
    return `
    <a class="card" href="${pre}/industries/${slug}/${mid}">
      <h3>${i + 1}. ${METRIC_NAMES[mid] || mid}</h3>
      ${bench ? `<p><strong>Healthy:</strong> ${bench.healthy}</p>` : ''}
    </a>`;
  }).join('');

  const faqs = L.indFaq(name, ind.metrics.length, ind.metrics.map(m => METRIC_NAMES[m]).join(', '), why);

  return `${head({ lang, route: `/industries/${slug}/`, title: `${ind.emoji} ${L.indTitle(name)}`, desc: `${description} ${L.indDescTail}`, ogTitle: L.indOgTitle(name, ind.emoji), ogDesc: description, schemas: [breadcrumbSchema(crumbs), faqSchema(faqs)] })}
<div class="crumbs"><a href="${pre}/">${L.home}</a> › <a href="${pre}/industries/">Industries</a> › ${name}</div>
<main class="wrap">
<h1>${ind.emoji} ${L.indH1(name)}</h1>
<p class="lede">${description}</p>
<div class="bench-card"><strong>${L.whyThese}</strong> ${why}</div>
<h2>${L.topH2(ind.metrics.length, name)}</h2>
<p>${L.sortP}</p>
<div class="card-grid">${metricCards}</div>
<div class="cta-box">
<strong>${L.countAll}</strong><br>
<a class="btn" href="${pre}/">${L.openCalc}</a>
</div>
<h2>${L.faqFor(name)}</h2>
<div class="faq">
${faqHtml(faqs)}
</div>
</main>
<div class="footer">© 2026 ${authorLink(lang)} · <a href="${pre}/industries/">${L.allInd}</a> · <a href="${pre}/">${L.home}</a></div>
</body></html>`;
}

// === INDUSTRY × METRIC PAGE: /industries/saas/burn-multiple ===

function buildIndustryMetric(industrySlug, ind, metricId, lang) {
  const L = STR[lang], pre = prefix(lang);
  const name = loc(ind, 'name', lang), description = loc(ind, 'description', lang), why = loc(ind, 'why', lang);
  const metricName = METRIC_NAMES[metricId] || metricId;
  const crumbs = [
    { name: 'MetricsTree', url: SITE + pre },
    { name: 'Industries', url: `${SITE}${pre}/industries/` },
    { name, url: `${SITE}${pre}/industries/${industrySlug}/` },
    { name: metricName, url: `${SITE}${pre}/industries/${industrySlug}/${metricId}` }
  ];
  const bench = (INDUSTRY_BENCHMARKS[industrySlug] || {})[metricId];
  const others = ind.metrics.filter(m => m !== metricId);
  const faqs = L.mFaq(metricName, name, bench, others.slice(0, 3).map(m => METRIC_NAMES[m]).join(', '));

  return `${head({ lang, route: `/industries/${industrySlug}/${metricId}`, title: L.mTitle(metricName, name, bench), desc: L.mDesc(metricName, name, bench), ogTitle: L.mOgTitle(metricName, name), ogDesc: description, schemas: [breadcrumbSchema(crumbs), faqSchema(faqs)] })}
<div class="crumbs"><a href="${pre}/">${L.home}</a> › <a href="${pre}/industries/">Industries</a> › <a href="${pre}/industries/${industrySlug}/">${name}</a> › ${metricName}</div>
<main class="wrap">
<h1>${ind.emoji} ${L.mH1(metricName, name)}</h1>
<p class="lede">${L.mLede(metricName, name)}</p>

${bench ? `<div class="bench-card">
<strong>${L.healthyFor(name)}</strong> ${bench.healthy}<br>
<em style="font-size:.85rem;color:var(--text-3);">${L.source} ${bench.source}</em>
</div>` : ''}

<h2>${L.whyH2(metricName, name)}</h2>
<p>${why}</p>

<div class="cta-box">
<strong>${L.calcNow(metricName)}</strong><br>
<a class="btn" href="${pre}/${metricId}">${L.openCalc}</a>
</div>

<h2>${L.embedH2}</h2>
<p>${L.embedP(metricName, name)}</p>
<pre style="background:#0d1117;color:#e8eaed;padding:.85rem 1rem;border-radius:.5rem;overflow-x:auto;font-size:.82rem;">&lt;iframe src="${SITE}${pre}/${metricId}?embed=1" width="100%" height="700" loading="lazy"&gt;&lt;/iframe&gt;</pre>
<p style="font-size:.85rem;color:var(--text-3);">Builder: <a href="${pre}/embed">/embed</a> — ${L.builder}</p>

<h2>${L.relatedH2(name)}</h2>
<div class="card-grid">
${others.slice(0, 5).map(m => `<a class="card" href="${pre}/industries/${industrySlug}/${m}"><h3>${METRIC_NAMES[m]}</h3><p>${L.alsoTop(name)}</p></a>`).join('')}
</div>

<h2>FAQ</h2>
<div class="faq">
${faqHtml(faqs)}
</div>
</main>
<div class="footer">© 2026 ${authorLink(lang)} · <a href="${pre}/industries/${industrySlug}/">${L.allMetrics(name)}</a> · <a href="${pre}/industries/">${L.allInd}</a></div>
</body></html>`;
}

// === MAIN ===

function main() {
  let count = 0;
  for (const lang of LANGS) {
    const outDir = lang === 'ru' ? OUT_DIR : path.join(ROOT, lang, 'industries');
    fs.mkdirSync(outDir, { recursive: true });

    // Hub
    fs.writeFileSync(path.join(outDir, 'index.html'), buildHub(lang));
    count++;

    // Each industry
    for (const [slug, ind] of Object.entries(INDUSTRIES)) {
      const industryDir = path.join(outDir, slug);
      fs.mkdirSync(industryDir, { recursive: true });
      fs.writeFileSync(path.join(industryDir, 'index.html'), buildIndustry(slug, ind, lang));
      count++;

      // Industry × metric pages
      for (const metricId of ind.metrics) {
        fs.writeFileSync(path.join(industryDir, `${metricId}.html`), buildIndustryMetric(slug, ind, metricId, lang));
        count++;
      }
    }
  }

  console.log(`✓ Generated ${count} industry pages → /industries/, /en/industries/, /uz/industries/`);
}

main();
