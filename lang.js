/* SV PDF site — language preference.
   English is the default: a visitor with no stored choice always sees the page they landed on.
   The choice is remembered in localStorage, so it follows the reader from one page to the other
   and from one visit to the next. */
(function () {
  var KEY = 'svpdf-lang';
  var lang = (document.documentElement.lang === 'ar') ? 'ar' : 'en';
  var pref = null;

  try { pref = localStorage.getItem(KEY); } catch (e) { pref = null; }

  function otherPage(href) {
    // index.html <-> index-ar.html, privacy.html <-> privacy-ar.html
    var m = href.match(/^(.*?)(-ar)?\.html$/);
    if (!m) return null;
    return lang === 'ar' ? m[1] + '.html' : m[1] + '-ar.html';
  }

  if (pref && pref !== lang) {
    // "/repo/" or "/repo" serve index.html, so map those to the file before switching.
    var path = location.pathname;
    if (!/\.html$/.test(path)) path = path.replace(/\/?$/, '/') + 'index.html';
    var target = otherPage(path);
    if (target) { location.replace(target + location.hash); return; }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var links = document.querySelectorAll('a[data-lang]');
    for (var i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function () {
        try { localStorage.setItem(KEY, this.getAttribute('data-lang')); } catch (e) {}
      });
    }
  });
})();
