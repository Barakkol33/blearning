// Language switch. The page is written in Hebrew; /*EN*/ is replaced at build time by en.json (Hebrew text -> English text).
// Runs before the 3D bundle, so an English visitor doesn't wait for it. main.js uses I18N.lang and I18N.onchange.
(() => {
  const EN = /*EN*/{}, root = document.documentElement, HE = /[֐-׿]/, slots = [];
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walk.nextNode());) {
    const he = n.data, key = he.trim();
    if (HE.test(key) && !/SCRIPT|STYLE/.test(n.parentNode.tagName)) slots.push([he.replace(key, () => EN[key] ?? key), he, v => { n.data = v; }]);
  }
  for (const e of document.querySelectorAll('[aria-label]')) {
    const he = e.getAttribute('aria-label');
    if (HE.test(he)) slots.push([EN[he] ?? he, he, v => e.setAttribute('aria-label', v)]);
  }
  const btn = document.querySelector('#lang'), I = window.I18N = { lang: 'he', onchange: null };
  const set = lang => {
    I.lang = lang; const en = lang === 'en';
    root.lang = lang; root.dir = en ? 'ltr' : 'rtl';
    for (const [e, h, put] of slots) put(en ? e : h);
    btn.textContent = en ? 'עברית' : 'English'; btn.lang = en ? 'he' : 'en';
    I.onchange?.();
  };
  let saved; try { saved = localStorage.getItem('spike-lang'); } catch {}
  if ((new URLSearchParams(location.search).get('lang') || saved) === 'en') set('en');
  btn.onclick = () => {
    set(I.lang === 'en' ? 'he' : 'en');
    try { localStorage.setItem('spike-lang', I.lang); } catch {}
    const u = new URL(location.href); u.searchParams.set('lang', I.lang); try { history.replaceState(null, '', u); } catch {}
  };
})();
