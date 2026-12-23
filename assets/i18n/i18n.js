/* =========================================================================
   i18n/i18n.js — applies translations and renders the language menu.

   Load after components.js (both deferred):
     <script src="/assets/components.js" defer></script>
     <script src="/assets/i18n/i18n.js" defer></script>

   Markup contract (English in the HTML is the source text):
     <h1 data-i18n="home.title">Calm, private software …</h1>    → innerHTML
     <meta name="description" content="…"
           data-i18n-attr="content:home.metaDesc" />              → attribute(s),
                                                                     "attr:key;attr2:key2"
   Dictionaries: /assets/i18n/<lang>.js register
     window.BEARVIL_I18N.<lang> = { "home.title": "…", … }
   boot.js has already picked the language and started loading its file.

   Exposes: bearvilT(key, fallback) for strings built in JS (components.js,
   demos.js), the "bearvil:translated" event on document after every pass
   (page.js splits headings again, demos.js redraws), and the <lang-switch>
   element used inside <top-nav>.
   ========================================================================= */
'use strict';

const LANG_KEY = 'bearvil-lang';
const LANG_NAMES = {
  en: 'English', hr: 'Hrvatski', de: 'Deutsch', es: 'Español',
  it: 'Italiano', zh: '中文', ja: '日本語',
};

function currentLang() {
  return document.documentElement.getAttribute('lang') || 'en';
}

function dictionary(lang) {
  return (window.BEARVIL_I18N && window.BEARVIL_I18N[lang]) || null;
}

/* Translate a key for the current language; English (or a missing key)
   returns the fallback. */
function bearvilT(key, fallback) {
  const dict = dictionary(currentLang());
  return (dict && dict[key]) || fallback;
}

/* Swap every [data-i18n] / [data-i18n-attr] under root to `lang`. The first
   pass remembers each element's English so switching back needs no reload. */
function applyTranslations(lang, root = document) {
  const dict = lang === 'en' ? null : dictionary(lang);

  root.querySelectorAll('[data-i18n]').forEach(el => {
    if (el.dataset.i18nEn == null) el.dataset.i18nEn = el.innerHTML;
    const value = dict && dict[el.dataset.i18n];
    el.innerHTML = value || el.dataset.i18nEn;
  });

  root.querySelectorAll('[data-i18n-attr]').forEach(el => {
    el.dataset.i18nAttr.split(';').forEach(pair => {
      const [attr, key] = pair.split(':').map(s => s.trim());
      const store = 'i18nEn' + attr.replace(/(^|-)(\w)/g, (_, __, c) => c.toUpperCase());
      if (el.dataset[store] == null) el.dataset[store] = el.getAttribute(attr) || '';
      const value = dict && dict[key];
      el.setAttribute(attr, value || el.dataset[store]);
    });
  });

  // <title> lives in <head>; keep document.title in step when scanning the page.
  const title = document.querySelector('title[data-i18n]');
  if (title && root === document) document.title = title.textContent;

  // Strings built in JS by components.js.
  if (typeof syncThemeToggle === 'function') document.querySelectorAll('.theme-toggle').forEach(syncThemeToggle);
  document.dispatchEvent(new CustomEvent('bearvil:translated'));
}

/* Switch language at runtime: load the dictionary if needed, apply, remember. */
function setLanguage(lang) {
  if (!LANG_NAMES[lang]) return;
  try { localStorage.setItem(LANG_KEY, lang); } catch (e) { /* storage blocked */ }
  const finish = () => {
    document.documentElement.setAttribute('lang', lang);
    applyTranslations(lang);
    document.querySelectorAll('lang-switch').forEach(s => s.sync());
  };
  if (lang === 'en' || dictionary(lang)) { finish(); return; }
  const s = document.createElement('script');
  s.src = `/assets/i18n/${lang}.js`;
  s.onload = finish;
  document.head.appendChild(s);
}

/* ------------------------------------------------------------------ *
 *  <lang-switch> — the language code in the header; opens a list of
 *  languages in their own names. Shares the dropdown behavior and
 *  styles with the privacy menu (bindDropdown in components.js).
 * ------------------------------------------------------------------ */
class LangSwitch extends HTMLElement {
  connectedCallback() {
    if (this.dataset.rendered) return;
    this.dataset.rendered = 'true';

    const options = (window.BEARVIL_LANGS || Object.keys(LANG_NAMES)).map(code =>
      `<button type="button" data-lang="${code}" lang="${code}">${LANG_NAMES[code]}</button>`
    ).join('');
    this.innerHTML = `
      <button type="button" class="tool drop__btn" aria-expanded="false" aria-controls="lang-menu"></button>
      <div class="drop__menu" id="lang-menu">${options}</div>`;

    this.toggle = this.querySelector('.drop__btn');
    const close = bindDropdown(this);
    this.querySelectorAll('[data-lang]').forEach(btn =>
      btn.addEventListener('click', () => { setLanguage(btn.dataset.lang); close(); this.toggle.focus(); })
    );
    this.sync();
  }

  /* Reflect the current language on the button and the list. */
  sync() {
    const lang = currentLang();
    const label = `${bearvilT('nav.language', 'Language')}: ${LANG_NAMES[lang]}`;
    this.toggle.textContent = lang.toUpperCase();
    this.toggle.setAttribute('aria-label', label);
    this.toggle.setAttribute('title', label);
    this.querySelectorAll('[data-lang]').forEach(btn => {
      if (btn.dataset.lang === lang) btn.setAttribute('aria-current', 'true');
      else btn.removeAttribute('aria-current');
    });
  }
}
customElements.define('lang-switch', LangSwitch);

/* Initial pass: wait for boot.js's dictionary, translate, then reveal. */
(window.BEARVIL_I18N_READY || Promise.resolve()).then(() => {
  applyTranslations(currentLang());
  document.querySelectorAll('lang-switch').forEach(s => s.sync());
  document.documentElement.classList.remove('i18n-pending');
});
