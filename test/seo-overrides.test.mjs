// Hand-written SEO copy (META[id].h1 / .faq / .l10n[lang] in build.mjs) must reach the
// generated pages, and the FAQPage JSON-LD must mirror the visible FAQ block.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const faqOf = html => {
  for (const m of html.matchAll(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g)) {
    const j = JSON.parse(m[1]);
    if (j['@type'] === 'FAQPage') return j.mainEntity.map(q => q.name);
  }
  return [];
};
const visibleFaq = html => [...html.matchAll(/<details><summary>([^<]*)<\/summary>/g)].map(m => m[1]);
const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

const CASES = [
  ['arppu.html', 'Калькулятор ARPPU — формула и расчёт онлайн', 'Чем ARPU отличается от ARPPU?'],
  ['en/arppu.html', 'ARPPU Calculator — Average Revenue Per Paying User', 'What is the difference between ARPU and ARPPU?'],
  ['en/roas.html', 'ROAS Calculator — formula, break-even ROAS and ROMI', 'How do you calculate ROMI?'],
  ['romi.html', 'Калькулятор ROMI — формула и расчёт онлайн', 'Как рассчитать ROMI?'],
  ['en/romi.html', 'ROMI Calculator — formula and calculation example', 'How do you calculate ROMI?'],
  ['uz/romi.html', 'ROMI kalkulyatori — formula va hisoblash misoli', 'ROMI qanday hisoblanadi?'],
  ['roas.html', null, 'Как посчитать ROMI и чем он отличается от ROAS?'],
  ['en/cashConversionScore.html', 'Cash Conversion Score Calculator — formula and benchmarks', 'Is Cash Conversion Score the same as cash conversion rate?'],
];

for (const [file, h1, question] of CASES) {
  test(`${file}: hand-written H1/FAQ present, JSON-LD mirrors visible FAQ`, () => {
    const html = read(file);
    if (h1) assert.ok(html.includes(`>${h1}</h1>`), `H1 missing in ${file}`);
    const ld = faqOf(html);
    assert.ok(ld.includes(question), `"${question}" missing from FAQPage in ${file}`);
    assert.deepEqual(visibleFaq(html).map(unesc), ld, `visible FAQ ≠ FAQPage in ${file}`);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `exactly one <h1> in ${file}`);
  });
}

test('pages without an override keep the generated EN head', () => {
  assert.ok(read('en/ltv.html').includes('Calculator — formula, benchmarks &amp; examples | MetricsTree</title>'));
});
