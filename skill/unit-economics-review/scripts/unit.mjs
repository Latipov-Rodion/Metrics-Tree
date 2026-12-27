#!/usr/bin/env node
// Расчёт юнит-экономики по 6 цифрам за месяц. Те же формулы и пороги, что на
// https://metricstree.vercel.app/unit (тест test/skill.test.mjs сверяет их со страницей).
//
//   node unit.mjs --arpu 50 --gm 70 --churn 5 --sm 10000 --newc 40 --fixed 15000
//
// Шестая цифра, --fixed (постоянные расходы в месяц), нужна для точки безубыточности.
// Без неё остальной расчёт работает как раньше.
//
// Печатает JSON: показатели, оценки, вердикт, сценарии «что изменится, если», ссылку с цифрами.

export const FIELDS = ['arpu', 'gm', 'churn', 'sm', 'newc'];
export const OPTIONAL = 'fixed';   // постоянные расходы в месяц
export const SITE = 'https://metricstree.vercel.app';

export function num(v) {
  if (v === null || v === undefined) return NaN;
  const s = String(v).replace(/[\s\u00a0]/g, '').replace(',', '.');
  return s === '' ? NaN : Number(s);
}

// Возвращает текст ошибки или '' если цифры годятся для расчёта.
export function validate(v) {
  if (FIELDS.some(k => !Number.isFinite(v[k]))) return 'Нужны числа arpu, gm, churn, sm, newc. Шестое, fixed, нужно для точки безубыточности.';
  if (!(v.gm > 0 && v.gm <= 100)) return 'Валовая маржа должна быть больше 0 и не выше 100%.';
  if (!(v.churn > 0 && v.churn <= 100)) return 'Отток должен быть больше 0 и не выше 100%. Если клиенты почти не уходят, поставьте 0,5.';
  if (!(v.arpu > 0)) return 'Средний платёж должен быть больше нуля.';
  if (!(v.newc > 0)) return 'Новых клиентов должно быть больше нуля.';
  if (!(v.sm >= 0)) return 'Расходы не могут быть отрицательными.';
  if (v.fixed !== undefined && !Number.isNaN(v.fixed) && !(v.fixed >= 0)) return 'Постоянные расходы не могут быть отрицательными.';
  return '';
}

export function compute(v) {
  const margin = v.arpu * v.gm / 100;   // маржа с клиента в месяц
  const life = 100 / v.churn;            // срок жизни клиента, месяцев
  const ltv = margin * life;
  const cac = v.sm / v.newc;
  const ratio = cac > 0 ? ltv / cac : Infinity;
  const payback = margin > 0 ? cac / margin : Infinity;
  return { margin, life, ltv, cac, ratio, payback };
}

// Точка безубыточности: сколько платящих клиентов покрывают постоянные расходы и маркетинг.
// steady — база, к которой бизнес придёт при текущих притоке и оттоке. null, если fixed не задан.
export function breakeven(v) {
  if (!(v.fixed >= 0)) return null;
  const margin = v.arpu * v.gm / 100;
  const clients = (v.fixed + v.sm) / margin;
  const steady = v.newc * 100 / v.churn;
  return { clients, steady, reach: steady >= clients ? 'good' : 'bad' };
}

export function grade(r, v) {
  return {
    ratio: r.ratio < 1 ? 'bad' : (r.ratio < 3 ? 'mid' : 'good'),
    payback: r.payback > 18 ? 'bad' : (r.payback > 12 ? 'mid' : 'good'),
    churn: v.churn > 7 ? 'bad' : (v.churn > 3 ? 'mid' : 'good'),
    gm: v.gm < 50 ? 'bad' : (v.gm < 70 ? 'mid' : 'good'),
  };
}

export function verdict(g) {
  const keys = ['ratio', 'payback', 'churn', 'gm'];
  const bad = keys.filter(k => g[k] === 'bad').length;
  const mid = keys.filter(k => g[k] === 'mid').length;
  if (g.ratio === 'bad') return { level: 'bad', title: 'Каждый клиент приносит убыток' };
  if (bad > 0 || mid >= 2) return { level: 'mid', title: 'Экономика сходится, но есть узкие места' };
  return { level: 'good', title: 'Здоровая юнит-экономика' };
}

export function scenarios(v) {
  const mod = (k, val) => ({ ...v, [k]: val });
  const list = [
    ['Сейчас', v],
    ['Отток ниже на 20%', mod('churn', v.churn * 0.8)],
    ['Средний платёж выше на 10%', mod('arpu', v.arpu * 1.1)],
    ['Расходы на привлечение ниже на 20%', mod('sm', v.sm * 0.8)],
  ];
  if (v.gm < 95) list.push(['Маржа выше на 5 п.п.', mod('gm', v.gm + 5)]);
  return list.map(([name, x]) => {
    const c = compute(x), b = breakeven(x);
    const row = { name, ltv: c.ltv, cac: c.cac, ratio: c.ratio, payback: c.payback };
    if (b) { row.breakeven_clients = Math.ceil(b.clients); row.steady_base = Math.floor(b.steady); row.reach = b.reach; }
    return row;
  });
}

export function shareUrl(v) {
  return SITE + '/unit?' + (v.fixed >= 0 ? [...FIELDS, OPTIONAL] : FIELDS).map(k => k + '=' + encodeURIComponent(v[k])).join('&');
}

const round = x => (Number.isFinite(x) ? Math.round(x * 100) / 100 : null);

export function review(v) {
  const error = validate(v);
  if (error) return { ok: false, error };
  const r = compute(v), g = grade(r, v), b = breakeven(v);
  const rounded = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, typeof x === 'number' ? round(x) : x]));
  return {
    ok: true,
    inputs: v,
    result: rounded(r),
    grades: g,
    verdict: verdict(g),
    max_cac_for_12m_payback: round(r.margin * 12),
    // null, если постоянные расходы не заданы
    breakeven: b ? { clients: Math.ceil(b.clients), steady_base: Math.floor(b.steady), reach: b.reach } : null,
    scenarios: scenarios(v).map(rounded),
    url: shareUrl(v),
    review_url: SITE + '/unit#razbor',
  };
}

function parseArgs(argv) {
  const v = {};
  for (let i = 0; i < argv.length; i++) {
    const m = /^--([a-z]+)(?:=(.*))?$/.exec(argv[i]);
    if (!m || !(FIELDS.includes(m[1]) || m[1] === OPTIONAL)) continue;
    v[m[1]] = num(m[2] !== undefined ? m[2] : argv[++i]);
  }
  for (const k of FIELDS) if (!(k in v)) v[k] = NaN;
  return v;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop())) {
  const out = review(parseArgs(process.argv.slice(2)));
  console.log(JSON.stringify(out, null, 2));
  if (!out.ok) process.exitCode = 1;
}
