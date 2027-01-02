# PROJECT_STATE — состояние проекта MetricsTree

> Заметка-хендофф для продолжения работы в новом чате (Claude Code / люди).
> Обновлено: 2026-11-03. Продукт: **metrics.rodion.uz**, репо: `Latipov-Rodion/Metrics-Tree`.

> **Адрес (27.12.2026):** прод — `https://metrics.rodion.uz` (тот же Vercel-проект `metrics_tree`, CNAME `metrics` в зоне rodion.uz у aHOST). Старый `metricstree.vercel.app` отдаёт 308 на новый адрес с сохранением пути и query (первое правило `redirects` в `vercel.json`, по `has: host`); файлы подтверждения Google/Яндекса из редиректа исключены — не убирать, пока не оформлен переезд в GSC и Вебмастере.

> **Стиль (27.12.2026):** сайт приведён к общему стилю rodion.uz (вариант 9, https://rodion.uz/design/9). Все цвета и шрифты задаёт **`/brand.css`** — его ставит последним в `<head>` каждой страницы `inject-theme-sync.mjs` (и версионирует хэшем), поэтому он перекрывает токены `app.css` и встроенных `<style>`. Менять цвета и шрифты — только там. Шрифты Sofia Sans / Sofia Sans Extra Condensed лежат в `/fonts` (CSP: `font-src 'self'`). `h1` везде узкий заглавными, кнопки — пилюли. Ссылки в тексте красить `var(--accent-text,var(--accent))`: `--accent` — фон кнопок, на тёмном как цвет текста нечитаем. Печатные страницы (`benchmarks.html`, `report.html`) закреплены в светлой теме через `<html data-theme-lock="light">` (читает `theme-sync.js`). Переключатель языка — флаги SVG (как на rodion.uz), порядок RU, UZ, EN.

> **Перевод отдельных страниц (27.12.2026):** `build-i18n-pages.mjs` делает `en/<страница>.html` и `uz/<страница>.html` из русской страницы и словаря `i18n-pages/<страница>.json` (`{"русский текст": {"en": …, "uz": …}}`). Сейчас так собирается `/unit`. Сборка падает, если у русской строки нет перевода: поменяли текст в `unit.html` — добавьте строку в словарь. В переводах нельзя `< > " ' \`` (они попадают в атрибуты и строки JS). Новая страница: запись в `PAGES`, словарь, два rewrite в `vercel.json`, адреса в sitemap (`build.mjs`), флаги в шапке (как в `unit.html`). Скрипт стоит в цепочке перед `inject-theme-sync.mjs`. `/tree` переводится на клиенте (свой словарь в `tree.html`), флаги там тоже есть. Клик по флагу на отдельных страницах запоминает язык в `metricsTree_lang` (`theme-sync.js`).

> **Правки 29.12.2026:**
> - **Вывод чисел:** в RU и UZ десятичный знак в результатах — запятая («7,5 %»), в EN — точка. Это делает `locNum()` в `app.js` (обёрнуты результат, `formatSmart`, `formatWhatIfVal`, снимки, сравнение). В полях ввода, `localStorage` и ссылках числа по-прежнему с точкой; ввод принимает и точку, и запятую.
> - **Узбекский апостроф:** для oʻ/gʻ — только `‘` (U+2018), для тутук белгиси — `’` (U+2019). В шрифте сайта нет U+02BB, его браузер рисует запасным шрифтом; ASCII `'` и `` ` `` не использовать. Сторожит `test/uz-apostrophe.test.mjs`.
> - **`/tree` на EN/UZ:** `en/tree.html` и `uz/tree.html` собирает `build-i18n-pages.mjs` в режиме `headOnly` (переводится только `<head>` по словарю `i18n-pages/tree.json`; тело по-прежнему переводит скрипт страницы). Поменяли title или description в `tree.html` — добавьте строку в словарь.
> - **Meta description** на EN/UZ-страницах метрик ограничен 160 знаками (`localizedDesc` в `build.mjs`); title главной на трёх языках до 60 знаков.
> - **Картинки:** `og-image.png`, иконки, `favicon.ico` и обложки блога (`blog-og/`, теперь и `blog-og/uz/`) рисуются в стиле сайта: `python generate_og.py`, `python generate_icons.py`, `python generate_blog_og.py` (нужен Pillow; цвета и шрифты — `og_brand.py`, шрифты берутся из `/fonts`). В CI не входят: после новой статьи или смены числа метрик запускать вручную и коммитить PNG.
> - **`/admin`:** интерфейс на русском, вход только через поле (токен из `?secret=` в адресе страницы больше не принимается). У `/api/leads` запасной `?secret=` для curl остался.

Трёхъязычные генерируемые страницы (27.12.2026): `/industries/**` — `build-industries.mjs` пишет RU, `en/industries/`, `uz/industries/` (тексты отраслей `name/nameRu/nameUz…`, остальное в `STR`); `/benchmarks` — `build.mjs` (`BENCH_L10N`, формулы и пороги из `I18N_M`/`I18N_THRESH`); `/glossary` и `vs-*` — через `build-i18n-pages.mjs` и словари `i18n-pages/*.json`. Ссылки главной на эти страницы помечены `data-lang-link` и получают префикс языка.

## 🔴 Актуально на 2026-11-03 (читать первым)

`main` = `3702578` (PR #29), выкачено в прод. PR #25–#29 смержены. Аудит-свип закрыт: уникальный SEO-контент на 69 страницах (build.mjs читает `metricsData` из `app.js`), Magic Number исправлен (был завышен вчетверо), закрыты две DOM-XSS через share-ссылки, устранены противоречия «вердикт против подписи» у 8 метрик, 386 строк бенчмарков переведены на EN/UZ, доступность WCAG AA, property-тесты на все 69 калькуляторов.

**Измерений нет.** Vercel Web Analytics выключен (API: «Web Analytics not found»). Разметка событий (`calc`, `share`, `ai_insight`, `lead`, `embed_copy`) уже в коде, скрипт грузится с `/_vercel/insights/script.js`. Кастомные события `window.track(...)` — только на Pro.

**Только владелец:** включить Web Analytics; верифицировать Google Search Console (мета-тега `google-site-verification` в репо нет) и отправить sitemap; Яндекс подключён (`adc339db….txt`). Уборка смерженных веток — через GitHub UI (из песочницы `git push --delete` → 403).

**Методика аудита:** часть верификаторов прошлого аудита упала по лимиту API, ~48 находок остались «неизвестно»; из 10 проверенных вручную настоящими оказались все 10. Не считать их ложными — при ревизии качества прогнать аудит заново.

**Грабли:**
- `I18N_THRESH` / `I18N_INSIGHTS` / `I18N_GOAL` привязаны к точному русскому тексту — меняешь RU-строку, обнови ключ, иначе EN/UZ молча откатываются на русский (тесты `i18n-drift` и `metrics` это ловят).
- Порядок генераторов фиксирован, `inject-theme-sync.mjs` — последним; коммитить пост-inject состояние. Повторный прогон должен давать 0 изменений. Даты в `sitemap.xml`/`benchmarks.html` CI игнорирует через `git diff -I`.
- После squash-мержа ветку пересоздавать от `main` (до-squash коммиты несут то же содержимое под другими SHA).
- Не ветвиться от устаревшей базы: `git fetch origin main && git checkout -b <branch> origin/main`.
- Не запускай цепочку в основной копии, пока агенты работают в `.claude/worktrees/*`.

## Снимок на сейчас

- **Навык Claude «Разбор юнит-экономики»** (27.12.2026, лид-магнит): `skill/unit-economics-review/` (`SKILL.md` + `scripts/unit.mjs`), архив `skill/unit-economics-review.zip` собирает `node build-skill.mjs` (в цепочку CI не входит, синхронность сторожит `test/skill.test.mjs`). Формулы и пороги навыка обязаны совпадать с `compute()`/`grade()` в `unit.html` — тест сравнивает их напрямую; меняешь пороги на `/unit` — правь `scripts/unit.mjs`, таблицу в `SKILL.md` и пересобирай архив. Ссылка есть в `llms.txt`, на страницах сайта навык пока не упомянут.

- **Google Analytics 4 (02.01.2027)**: `ga.js` (ресурс G-5MTYWXDQLE) ставит во все страницы `inject-theme-sync.mjs`, рядом с `metrika.js`; хосты Google добавлены в CSP (`vercel.json`). В Google уходит путь без введённых цифр, переходы между метриками шлёт `window.gaPage()` из `app.js`. Авто-учёт смены адреса в потоке GA4 выключен, не включать: будет двойной счёт.
- **QA-проход 23.12.2026**: события `window.track(...)` дублируются в Яндекс.Метрику как `reachGoal` (`metrika.js`; Vercel на бесплатном плане кастомные события не показывает). Цели в интерфейсе Метрики нужно завести по идентификаторам `lead`, `calc`, `share`, `pdf_report_click`, `pdf_report_open`, `pdf_report_print`. `theme-sync.js` на служебных страницах держит шапку в одну строку и не даёт таблицам растягивать страницу на телефоне. `build-blog.mjs` убирает из тела поста дублирующий `# Заголовок` (был второй H1).

- **PDF-отчёт по цифрам пользователя в обмен на email** (22.12.2026, позиционирование «Юнит-экономика + клуб»):
  - калькулятор: кнопка «PDF-отчёт» под результатом и пункт в меню «⋯» → один раз спрашивает email (`#pdfReportOverlay`, лид `source=pdf_report`) → отчёт по всем полностью заполненным метрикам из `storedValues` (`collectReportRows` / `renderPdfReport` в `app.js`, оверлей `#pdfReportView`) → «Сохранить в PDF» через печать браузера (`@media print` в `app.css`). Кнопка «Хочу разбор» в отчёте шлёт лид `pdf_report_review` с тем же email;
  - `/unit` считает по **6 цифрам** (27.12.2026): пять обязательных (`arpu, gm, churn, sm, newc`, массив `F`) и шестая `fixed` (`OPT`, постоянные расходы). `breakeven(v)` = `(fixed + sm) / маржа с клиента` платящих клиентов и сравнение с базой `newc × 100 / churn`; на `compute()`, `grade()` и вердикт не влияет. Без `fixed` (старые ссылки с 5 цифрами) расчёт прежний, плитки безубыточности нет, в ссылку `fixed` не попадает. Та же функция обязана быть в `skill/unit-economics-review/scripts/unit.mjs` (тест сверяет);
  - `/unit`: «Скачать PDF-отчёт» → email (лид `pdf_report_unit`, в `summary` вердикт, в `url` ссылка с цифрами) → одностраничный отчёт `#printReport` (цифры, ориентиры, 3 шага, таблица «что изменится, если»);
  - email хранится в `localStorage.mt_pdf_report_v1` (общий для обоих входов), повторно не спрашивается. Отчёт открывается, даже если `/api/lead` не ответил. Привязка обработчиков модалки — в `bindLateModalLinks()` (разметка модалок стоит после `<script src="/app.js">`).
  - старый `/report` (через `/api/calc`, 22 метрики) оставлен как есть.

- **69 продуктовых метрик** (8 разделов), трёхъязычный UI: RU (дефолт) / EN / UZ. История: 14.12.2026 добавлен ROMI (стало 70), 27.12.2026 по слову владельца убран Bug Rate (дубль Defect Density: та же формула и те же пороги) — снова 69. Новые метрики пока не добавлять. `/bugRate`, `/en/bugRate`, `/uz/bugRate` отдают 308 на `defectDensity` (`redirects` в `vercel.json`).
- Флагманы: 🌳 **Дерево Метрик** (`/tree`, интерактивный driver-tree) и 🤖 **AI-диагностика** (`/api/insight` + кнопка в дашборде; Claude-режим при `ANTHROPIC_API_KEY`, иначе rule-based fallback).
- Всё задеплоено в `main` через Vercel. CI зелёный.

## ⚠️ Критично: где на самом деле живёт код (НЕ как в старом описании)

После перф-рефактора (PR #8/#9 в истории) приложение **больше не инлайнится целиком в `index.html`**:

- **`/app.js`** (~8000 строк) — ВЕСЬ JS и ВСЕ данные метрик. Грузится из `index.html` как `<script src="/app.js">` (общий глобальный scope с инлайн-скриптами index.html).
- **`/app.css`** — общие стили. **`/theme-sync.js`** — синхронизация темы (инъектится скриптом `inject-theme-sync.mjs` во все HTML).
- **`index.html`** — теперь оболочка: `<head>` (SEO/мета/JSON-LD) + разметка + подключение `/app.js`,`/app.css`. Данных метрик тут НЕТ.

Структуры в **`app.js`** (искать по этим именам):
| Структура | Что |
|---|---|
| `const metricsData` | ядро: секции `b2c, b2b, sales(=AARRR), finance, growth, qa, support`; метрика = `{id,name,formula,description,threshold,inputs:[{label,placeholder,key,min,help?}],calculate:v=>…,unit,insight:val=>({color,text})}`. Хелпер `sanitizeNumber(v.key)`. |
| `window.I18N_M` | i18n метрики: `slug:{ en:{name,formula,description}, uz:{…} }` |
| `window.I18N_INSIGHTS` | словарь переводов инсайтов: `'<RU текст>':{ en, uz }` |
| `const INDUSTRY_THRESHOLDS` | бенчмарки по 5 индустриям (`universal/saas/ecom/mobile/media`). Сейчас **69** метрик (все). |
| `const RELATED` | граф связей: `slug:[{ s:'<секция>', id:'<метрика>', note }]` |
| `const GOAL_QUESTIONS` | goal-mode (обратный расчёт). Сейчас **26** метрик. |
| `DEEP_CONTENT` | лонгрид по метрике `{ ru, en, uz }` (рендерится клиентски). Сейчас **31** из 69. |
| `BENCHMARK_SOURCES` | источники бенчмарков `slug:[{label,url}]` |
| `SCENARIO_TEMPLATES` | 5 шаблонов (`startup_saas, mature_saas, ecom, mobile, media`), `values:{ slug:{key:value} }` |

**`build.mjs`** (генератор): `const META` (`slug:{title,desc,q,a,faq?,h1?,l10n?}`; `h1` и `l10n[en|uz]={title,desc,h1,faq}` — ручные SEO-тексты поверх шаблонных, PR #39 — драйвит генерацию `${id}.html`, sitemap, benchmarks), `const RELATED`, `const SHORT_NAME`. Генерит `${id}.html` (69 шт), `sitemap.xml`, `benchmarks.html`. **vercel.json НЕ пишет.**

## Как добавить новую метрику (полный чек-лист)

1. `app.js` → `metricsData[section].metrics[]` — ядро (формула, inputs, calculate, insight). **REQUIRED.**
2. `app.js` → `window.I18N_M` — EN/UZ name/formula/description.
3. `app.js` → `window.I18N_INSIGHTS` — RU→{en,uz} для КАЖДОГО текста инсайта.
4. `app.js` → `INDUSTRY_THRESHOLDS` — бенчмарки (5 индустрий).
5. `app.js` → `RELATED` — 3 связи `{s,id,note}`.
6. `build.mjs` → `META` — title/desc/q/a. **REQUIRED** (иначе нет страницы/sitemap/benchmark).
7. `build.mjs` → `RELATED` + `SHORT_NAME` — статичный «см.также» + breadcrumb.
8. `vercel.json` → 3 rewrite-правила (`/slug`, `/en/slug`, `/uz/slug` → `/slug.html`). **REQUIRED** (`cleanUrls:false`).
9. Для паритета контента: `DEEP_CONTENT` + `BENCHMARK_SOURCES` + `SCENARIO_TEMPLATES`.
10. Если есть обратный расчёт — `GOAL_QUESTIONS`.
11. Обнови ТОТАЛ счётчик метрик в текстах (title/og/twitter/JSON-LD/README/app.js i18n/manifest/bot.py/generate_og.py), если число изменилось. Суб-счётчики (benchmarks=кол-во ключей `INDUSTRY_THRESHOLDS`, goal=ключи `GOAL_QUESTIONS`) считай из кода.
12. **Сборка и проверка** (см. ниже) → commit → PR → merge по зелёному CI.

`sitemap.xml` и `benchmarks.html` — генерируемые, руками не править. `vercel.json` — ручной.

## Сборка / CI (гейты в `.github/workflows/ci.yml`)

Перед коммитом ОБЯЗАТЕЛЬНО прогнать всю цепочку (CI её повторяет и падает при расхождении):
```bash
node build-industries.mjs && node build-glossary.mjs && node build.mjs && node build-blog.mjs && node build-i18n-pages.mjs && node inject-theme-sync.mjs
```
Джобы CI: **artifacts-in-sync** (запускает цепочку, падает если `git diff` непустой → коммить ВСЕ артефакты + проверь **детерминизм**: повторный прогон не должен давать дрейфа), **validate-site** (`node validate-site.mjs`), **unit-tests** (`node --test test/*.test.mjs`). Прогон локально:
```bash
node --check app.js && node --test test/*.test.mjs && node validate-site.mjs
```

## Что сделано в этой серии работ (PR)

- **#14** Дерево Метрик (`/tree`) · **#15** AI-диагностика (`/api/insight`) — оба merged.
- **#16/#17** +20 метрик (49→59→69) — merged.
- **#18** актуализация суб-счётчиков (benchmarks 36→61, goal-mode 16→14) — merged.
- **#19** deep-content + источники + пресеты для 20 новых метрик — merged.
- #13 закрыт (был на устаревшей базе — см. урок ниже).

## Что отложено / идеи на следующее

- **Benchmark-режим «где ты на рынке»** — перцентиль-гейдж по стадии/вертикали (отложенный флагман, высокий приоритет).
- **Goal-mode** — обратный расчёт у 26 из 69 метрик.
- **DEEP_CONTENT** — лонгрид есть у 31 из 69 метрик.
- **Уборка веток** — заблокирована средой (sandbox даёт 403 на `git push --delete`, MCP-инструмента нет). Удалять смерженные ветки через GitHub UI.
- Возможный аудит: покрытие `SCENARIO_TEMPLATES`/контента у «средних» метрик.

## Грабли / уроки

- ⚠️ **Не ветвись от устаревшей базы.** Всегда `git fetch origin main && git checkout -b <branch> origin/main`. Инцидент #13: ветка была от до-рефакторного коммита → правки ушли в `index.html`, которого в актуальном `main` уже нет.
- **Данные метрик в `app.js`, не в `index.html`** (старое описание в `CLAUDE.md` про «инлайн» — устарело).
- **CI строгий к артефактам**: прогоняй всю цепочку и коммить результат; проверяй детерминизм.
- Env: удаление веток и некоторые операции в песочнице ограничены (403).
