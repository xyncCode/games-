'use strict';
/* =========================================================
   lang.js - English / Hindi switch.
   Every on-screen string in the game code is wrapped in _t('...').
   Hindi text lives in hi.js (HI table). Switching language reloads
   the page so story data built at load time is translated too.
   Priority: ?lang=hi|en in the URL > saved choice > browser language.
   ========================================================= */
const LANG_KEY = 'xync_lang';
const LANG = (() => {
  try {
    const q = new URLSearchParams(location.search).get('lang');
    if (q === 'hi' || q === 'en') { localStorage.setItem(LANG_KEY, q); return q; }
    const v = localStorage.getItem(LANG_KEY);
    if (v === 'hi' || v === 'en') return v;
    return /^hi\b/i.test((navigator.languages && navigator.languages[0]) || navigator.language || '') ? 'hi' : 'en';
  } catch (e) { return 'en'; }
})();
const HI = Object.create(null);
function _t(s) { if (LANG !== 'hi') return s; const h = HI[s]; return typeof h === 'string' ? h : s; }
function setLang(l) {
  try { localStorage.setItem(LANG_KEY, l); } catch (e) { }
  const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.href);
}
document.documentElement.lang = LANG;
