// Десятичная запятая: «7,5» должно читаться как 7.5, а не как 7 (parseFloat обрезает по запятой).
import test from 'node:test';
import assert from 'node:assert';
import fs from 'node:fs';
import vm from 'node:vm';

const src = fs.readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const pick = name => {
  const start = src.indexOf('function ' + name + '(');
  assert.ok(start > 0, 'нет функции ' + name);
  return src.slice(start, src.indexOf('\n    }', start) + 6);
};
const { normDecimal, sanitizeNumber } = vm.runInNewContext(
  pick('normDecimal') + '\n' + pick('sanitizeNumber') + '\n({ normDecimal, sanitizeNumber });');

test('запятая читается как десятичный знак', () => {
  assert.strictEqual(sanitizeNumber('7,5'), 7.5);
  assert.strictEqual(sanitizeNumber('0,25'), 0.25);
  assert.strictEqual(sanitizeNumber('12\u00A0500,75'), 12500.75);
});

test('точка и целые числа не меняются', () => {
  assert.strictEqual(sanitizeNumber('7.5'), 7.5);
  assert.strictEqual(sanitizeNumber('15 000'), 15000);
  assert.strictEqual(sanitizeNumber('-30'), -30);
  assert.strictEqual(sanitizeNumber(''), null);
  assert.strictEqual(sanitizeNumber('abc'), null);
});

test('несколько запятых — разделители тысяч', () => {
  assert.strictEqual(sanitizeNumber('1,234,567'), 1234567);
  assert.strictEqual(sanitizeNumber('1,234.5'), 1234.5);
  assert.strictEqual(normDecimal('7,5'), '7.5');
});

// Вывод: в RU и UZ десятичный знак — запятая, в EN — точка.
test('вывод: запятая в RU/UZ, точка в EN', () => {
  const mk = lang => vm.runInNewContext(`let currentLang = '${lang}';\n` + pick('locNum') + '\nlocNum;');
  assert.strictEqual(mk('ru')('7.5'), '7,5');
  assert.strictEqual(mk('uz')('12\u00A0500.75'), '12\u00A0500,75');
  assert.strictEqual(mk('ru')('12.5K'), '12,5K');
  assert.strictEqual(mk('ru')('15\u00A0000'), '15\u00A0000');
  assert.strictEqual(mk('en')('7.5'), '7.5');
  assert.strictEqual(mk('ru')(null), null);
});
