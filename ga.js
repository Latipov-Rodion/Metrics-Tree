// Google Analytics 4 (ресурс MetricsTree, аккаунт владельца). Подключается во все страницы
// через inject-theme-sync.mjs, рядом с metrika.js. Загрузчик gtag разрешён в CSP (vercel.json).
// В адресе калькулятора лежат введённые цифры (/ltv?aov=2500), поэтому в Google уходит
// только путь и рекламные метки. Переходы между метриками шлёт app.js через window.gaPage():
// автоматический учёт смены адреса в настройках потока GA4 выключен, иначе был бы двойной счёт.
(function () {
  var ID = 'G-5MTYWXDQLE';
  if (location.hostname !== 'metrics.rodion.uz') return; // превью и localhost не считаем
  function pageUrl() {
    var keep = new URLSearchParams();
    new URLSearchParams(location.search).forEach(function (v, k) {
      if (/^(utm_\w+|gclid|gbraid|wbraid)$/.test(k)) keep.append(k, v);
    });
    var q = keep.toString();
    return location.origin + location.pathname + (q ? '?' + q : '');
  }
  var ref = document.referrer || '';
  if (ref.indexOf(location.origin) === 0) ref = ref.split(/[?#]/)[0];
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  window.gtag('set', { page_location: pageUrl(), page_referrer: ref, allow_google_signals: false, allow_ad_personalization_signals: false });
  // Порядок важен: первый просмотр уходит на команде js, адрес должен быть задан до неё.
  window.gtag('js', new Date());
  window.gtag('config', ID);
  window.gaPage = function () {
    window.gtag('set', { page_location: pageUrl(), page_title: document.title });
    window.gtag('event', 'page_view');
  };
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);

  // События приложения (calc, share, lead, pdf_report_*) — туда же, где их видит Метрика.
  var prev = window.track;
  window.track = function (name, data) {
    try { window.gtag('event', String(name), data || {}); } catch (e) {}
    if (typeof prev === 'function') { try { prev(name, data); } catch (e) {} }
  };
})();
