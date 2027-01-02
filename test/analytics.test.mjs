import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync(new URL('../ga.js', import.meta.url), 'utf8');

function run(url) {
  const location = new URL(url);
  const window = {};
  const added = [];
  const document = { title: 'T', referrer: 'https://metrics.rodion.uz/cac?spend=2500', createElement: () => ({}), head: { appendChild: (s) => added.push(s.src) } };
  vm.runInNewContext(code, { window, document, location, URLSearchParams, Date });
  return { window, added, calls: (window.dataLayer || []).map((a) => [...a]) };
}

test('ga.js: введённые цифры из адреса в Google не уходят, UTM остаётся', () => {
  const { window, added, calls } = run('https://metrics.rodion.uz/ltv?aov=2500&freq=4&utm_source=tg');
  assert.ok(added[0].startsWith('https://www.googletagmanager.com/gtag/js?id=G-'));
  // Адрес задан раньше команды js: иначе первый просмотр уходит с полным адресом.
  assert.strictEqual(calls[0][0], 'set');
  assert.strictEqual(calls.find((c) => c[0] === 'set')[1].page_location, 'https://metrics.rodion.uz/ltv?utm_source=tg');
  window.gaPage();
  window.track('calc', { metric: 'ltv' });
  const all = window.dataLayer.map((a) => [...a]);
  assert.strictEqual(all.filter((c) => c[1] === 'page_view').length, 1);
  assert.strictEqual(all.at(-1)[1], 'calc');
  assert.ok(!JSON.stringify(all).includes('2500'));
});

test('ga.js: превью и localhost не считаются', () => {
  assert.strictEqual(run('http://localhost:5173/ltv').added.length, 0);
});

test('CSP пускает Google Analytics', () => {
  const csp = fs.readFileSync(new URL('../vercel.json', import.meta.url), 'utf8').match(/Content-Security-Policy", "value": "([^"]+)/)[1];
  assert.match(csp, /script-src[^;]*www\.googletagmanager\.com/);
  assert.match(csp, /connect-src[^;]*\*\.google-analytics\.com/);
});
