// Узбекская латиница: в тексте допустим один вид апострофа для oʻ/gʻ — ‘ (U+2018),
// и один для тутук белгиси — ’ (U+2019). Шрифт сайта (Sofia Sans) не содержит
// U+02BB, такой знак браузер рисует запасным шрифтом, а ASCII-апостроф и ` выглядят
// как опечатка. Проверяем собранные узбекские страницы и исходники переводов.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.dirname(new URL(import.meta.url).pathname).replace(/\/test$/, '');
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
};
const BAD = [
  [/[\u02BB\u02BC]/g, 'U+02BB/U+02BC (нет в шрифте сайта)'],
  [/[oOgG]['`](?=[a-z])(?!(?:s|t|d|ll|re|ve|m)\b)/g, 'ASCII-апостроф или ` после o/g'],
];
const strip = html => html
  .replace(/<script[\s\S]*?<\/script>/g, ' ')
  .replace(/<style[\s\S]*?<\/style>/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&#39;|&apos;/g, "'");

test('узбекские страницы: один вид апострофа', () => {
  const files = walk(path.join(ROOT, 'uz')).filter(f => f.endsWith('.html'));
  assert.ok(files.length > 100, 'uz/ не собран');
  const problems = [];
  for (const f of files) {
    const text = strip(fs.readFileSync(f, 'utf8'));
    for (const [re, why] of BAD) {
      const m = text.match(re);
      if (m) problems.push(`${path.relative(ROOT, f)}: ${why} ×${m.length}`);
    }
  }
  assert.deepEqual(problems.slice(0, 20), []);
});

test('исходники узбекских текстов: нет U+02BB/U+02BC', () => {
  const files = ['app.js', 'build.mjs', 'build-industries.mjs', 'build-glossary.mjs', 'tree.html', 'unit.html', 'index.html',
    ...walk(path.join(ROOT, 'i18n-pages')), ...walk(path.join(ROOT, 'blog-src', 'uz'))].map(f => path.isAbsolute(f) ? f : path.join(ROOT, f));
  const bad = files.filter(f => /[\u02BB\u02BC]/.test(fs.readFileSync(f, 'utf8'))).map(f => path.relative(ROOT, f));
  assert.deepEqual(bad, []);
});
