// Навык Claude «Разбор юнит-экономики» (skill/unit-economics-review).
// Сторожит три вещи: формулы и пороги навыка совпадают со страницей /unit,
// архив для загрузки собран из актуальной папки, SKILL.md оформлен как навык.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { compute, grade, verdict, review, validate, num, shareUrl, scenarios, breakeven } from '../skill/unit-economics-review/scripts/unit.mjs';
import { buildZip, ZIP_PATH, SKILL_DIR } from '../build-skill.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const unitHtml = fs.readFileSync(path.join(ROOT, 'unit.html'), 'utf8');

// Достаём compute() и grade() прямо из unit.html, чтобы сравнивать с живой страницей.
function pageFn(name) {
  const at = unitHtml.indexOf(`function ${name}(`);
  assert.ok(at > 0, `${name}() not found in unit.html`);
  let i = unitHtml.indexOf('{', at), depth = 0;
  const start = at;
  for (; i < unitHtml.length; i++) {
    if (unitHtml[i] === '{') depth++;
    else if (unitHtml[i] === '}' && --depth === 0) break;
  }
  return vm.runInNewContext(`(${unitHtml.slice(start, i + 1)})`);
}
const pageCompute = pageFn('compute');
const pageGrade = pageFn('grade');
const pageBreakeven = pageFn('breakeven');

const CASES = [
  { arpu: 50, gm: 70, churn: 5, sm: 10000, newc: 40 },      // пример со страницы
  { arpu: 12, gm: 45, churn: 9, sm: 30000, newc: 300 },     // убыточная подписка
  { arpu: 400, gm: 82, churn: 1.5, sm: 60000, newc: 25 },   // здоровый B2B SaaS
  { arpu: 30, gm: 60, churn: 3, sm: 5000, newc: 20 },       // на границах порогов
  { arpu: 100, gm: 50, churn: 7, sm: 0, newc: 10 },         // нулевые расходы
  { arpu: 80, gm: 70, churn: 4, sm: 6720, newc: 10 },       // окупаемость ровно 12 мес
];

test('skill formulas match unit.html compute()', () => {
  for (const v of CASES) {
    const a = compute(v), b = pageCompute(v);
    for (const k of ['margin', 'life', 'ltv', 'cac', 'ratio', 'payback']) {
      assert.equal(a[k], b[k], `${k} differs for ${JSON.stringify(v)}`);
    }
  }
});

test('skill thresholds match unit.html grade()', () => {
  for (const v of CASES) {
    assert.deepEqual({ ...grade(compute(v), v) }, { ...pageGrade(pageCompute(v), v) }, JSON.stringify(v));
  }
});

test('break-even matches unit.html breakeven(), and is absent without the sixth number', () => {
  for (const v of CASES) {
    assert.equal(breakeven(v), null);
    assert.equal(pageBreakeven(v), null);
    for (const fixed of [0, 15000, 250000]) {
      const x = { ...v, fixed };
      assert.deepEqual({ ...breakeven(x) }, { ...pageBreakeven(x) }, JSON.stringify(x));
    }
  }
  // пример со страницы: (15000 + 10000) / 35 = 714,3 → 715 клиентов; база 40 / 5% = 800
  const out = review({ ...CASES[0], fixed: 15000 });
  assert.deepEqual(out.breakeven, { clients: 715, steady_base: 800, reach: 'good' });
  assert.equal(review({ ...CASES[0], fixed: 30000 }).breakeven.reach, 'bad');
  assert.equal(review(CASES[0]).breakeven, null);
  assert.equal(out.scenarios[0].breakeven_clients, 715);
  assert.equal('breakeven_clients' in review(CASES[0]).scenarios[0], false);
});

test('the sixth number does not change LTV, CAC, payback, grades or verdict', () => {
  for (const v of CASES) {
    const a = review(v), b = review({ ...v, fixed: 15000 });
    assert.deepEqual(b.result, a.result);
    assert.deepEqual(b.grades, a.grades);
    assert.deepEqual(b.verdict, a.verdict);
  }
});

test('verdict titles are the ones shown on /unit', () => {
  for (const v of CASES) {
    const t = verdict(grade(compute(v), v)).title;
    assert.ok(unitHtml.includes(`'${t}'`), `verdict "${t}" is not on unit.html`);
  }
  assert.equal(review(CASES[0]).verdict.level, 'mid');
  assert.equal(review(CASES[1]).verdict.level, 'bad');
  assert.equal(review(CASES[2]).verdict.level, 'good');
});

test('review() gives the example numbers from the page', () => {
  const out = review(CASES[0]);
  assert.equal(out.ok, true);
  assert.deepEqual(out.result, { margin: 35, life: 20, ltv: 700, cac: 250, ratio: 2.8, payback: 7.14 });
  assert.equal(out.max_cac_for_12m_payback, 420);
  assert.equal(out.url, 'https://metricstree.vercel.app/unit?arpu=50&gm=70&churn=5&sm=10000&newc=40');
  assert.equal(out.scenarios.length, 5);
  assert.equal(scenarios({ ...CASES[0], gm: 96 }).length, 4);
});

test('validation rejects the same inputs the page rejects', () => {
  assert.equal(validate(CASES[0]), '');
  assert.match(validate({ ...CASES[0], churn: 0 }), /Отток/);
  assert.match(validate({ ...CASES[0], gm: 120 }), /маржа/);
  assert.match(validate({ ...CASES[0], newc: 0 }), /клиентов/);
  assert.match(validate({ ...CASES[0], sm: -1 }), /Расходы/);
  assert.match(validate({ ...CASES[0], arpu: NaN }), /Нужны числа/);
  assert.match(validate({ ...CASES[0], fixed: -5 }), /Постоянные/);
  assert.equal(validate({ ...CASES[0], fixed: 0 }), '');
  assert.equal(validate({ ...CASES[0], fixed: NaN }), '');
  assert.equal(review({ ...CASES[0], churn: 0 }).ok, false);
  assert.equal(num('1 234,5'), 1234.5);
});

test('share link opens /unit with the same field keys the page reads', () => {
  const m = unitHtml.match(/var F = \[([^\]]+)\]/);
  const pageFields = m[1].replace(/['\s]/g, '').split(',');
  const q = new URL(shareUrl(CASES[0])).searchParams;
  assert.deepEqual([...q.keys()], pageFields);
  // шестая цифра попадает в ссылку только когда задана; старые ссылки с 5 цифрами остаются как были
  const opt = unitHtml.match(/var OPT = '([a-z]+)'/)[1];
  const q6 = new URL(shareUrl({ ...CASES[0], fixed: 15000 })).searchParams;
  assert.deepEqual([...q6.keys()], [...pageFields, opt]);
  assert.ok(unitHtml.includes(`id="${opt}"`), 'sixth input missing on unit.html');
  assert.ok(unitHtml.includes('id="razbor"'), 'review anchor #razbor missing on unit.html');
});

test('SKILL.md has valid frontmatter and states the same thresholds', () => {
  const md = fs.readFileSync(path.join(SKILL_DIR, 'SKILL.md'), 'utf8');
  const fm = md.match(/^---\n([\s\S]*?)\n---\n/);
  assert.ok(fm, 'frontmatter missing');
  assert.match(fm[1], /^name: unit-economics-review$/m);
  const desc = fm[1].match(/^description: (.+)$/m);
  assert.ok(desc && desc[1].length <= 1024, 'description missing or too long');
  for (const s of ['от 3 : 1', 'до 12 мес', '12-18 мес', 'до 3%', 'выше 7%', 'от 70%', 'ниже 50%']) {
    assert.ok(md.includes(s), `SKILL.md lost threshold "${s}"`);
  }
  for (const u of md.matchAll(/https?:\/\/[^\s)`…]+/g)) {
    assert.ok(u[0].startsWith('https://metricstree.vercel.app'), `external link in SKILL.md: ${u[0]}`);
  }
});

test('skill zip is in sync with the folder (run: node build-skill.mjs)', () => {
  assert.ok(fs.existsSync(ZIP_PATH), 'skill zip missing');
  assert.ok(buildZip().equals(fs.readFileSync(ZIP_PATH)), 'skill zip is stale — run node build-skill.mjs');
});
