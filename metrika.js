// Яндекс.Метрика (счётчик 114761326, личный аккаунт владельца).
// Зачем: Vercel Analytics на бесплатном плане не отделяет роботов и не видит поведение,
// а Метрика бесплатно фильтрует ботов, показывает реальные источники и точные отказы
// (accurateTrackBounce: визит дольше 15 с не считается отказом).
// Подключается во все страницы через inject-theme-sync.mjs; переходы между метриками
// внутри приложения шлют ym('hit') из app.js (syncCleanURL).
(function (m, e, t, r, i, k, a) {
  m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
  m[i].l = 1 * new Date();
  for (var j = 0; j < e.scripts.length; j++) { if (e.scripts[j].src === r) return; }
  k = e.createElement(t); a = e.getElementsByTagName(t)[0];
  k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
})(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
window.YM_ID = 114761326;
window.ym(window.YM_ID, 'init', {
  clickmap: true,
  trackLinks: true,
  accurateTrackBounce: true,
  webvisor: true
});
