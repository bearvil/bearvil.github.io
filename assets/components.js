/* =========================================================================
   Bearvil shared components — vanilla Web Components, no build step.
   Works on GitHub Pages (or any static host) as-is.

   Usage on any page (link the component styles too):
     <script src="/assets/components.js" defer></script>

     <top-nav></top-nav>            → skip link and fixed header: logo, links,
                                      privacy dropdown, language menu
                                      (<lang-switch>, i18n.js), theme toggle,
                                      fullscreen menu on small screens
     <mail-card>…</mail-card>       → the address on a glass card, click copies it
     <site-footer></site-footer>    → contact, links and the bear; add `compact`
                                      to leave the contact part out

   Extra behavior (opt-in via data attributes):
     <a data-copy-email href="mailto:…">  → click copies the address and swaps
                                            the text of a nearby [data-copy-hint]

   Visual styles live in /assets/css/components.css. Motion, the page frame and
   the footer bear start in /assets/page.js.
   ========================================================================= */
'use strict';

/* Edit the links in ONE place here; the header, the mobile menu and the footer
   pick them up. Labels are English; `key` is the translation key. */
const NAV_LINKS = [
  { href: '/',        label: 'Home',     key: 'nav.home' },
  { href: '/work',    label: 'Projects', key: 'nav.work' },
  { href: '/about',   label: 'About',    key: 'nav.about' },
  { href: '/contact', label: 'Contact',  key: 'nav.contact' },
];

/* `policy` pages are standalone and open in a new tab. */
const PROJECTS = [
  { name: 'Frend AI',           href: '/work#frend-ai',           policy: '/privacy-policies/frend-ai-pp' },
  { name: 'Touchy Fingies',     href: '/work#touchy-fingies',     policy: '/privacy-policies/touchy-fingies-pp' },
  { name: 'Dicty',              href: '/work#dicty',              policy: '/privacy-policies/dicty-pp' },
  { name: 'Bookmark-Tab Title', href: '/work#bookmark-tab-title', policy: '/privacy-policies/bookmark-tab-title-pp' },
];

const EMAIL = 'bearvil.info@gmail.com';

const icon = (box, paths, cls) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 ${box} ${box}" aria-hidden="true">${paths}</svg>`;
const CHEVRON = icon(12, '<path d="m3 4.5 3 3 3-3"/>');
const BURGER = icon(24, '<path d="M4 8.500h16M4 15.500h16"/>');
/* The moon shows in light theme (switch to dark), the sun in dark theme. */
const THEME_ICONS =
  icon(24, '<path d="M20.5 14.200A8.5 8.5 0 0 1 9.8 3.500a8.5 8.5 0 1 0 10.7 10.700Z"/>', 'i-moon') +
  icon(24, '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.500v2.200M12 19.300v2.200M2.5 12h2.200M19.3 12h2.200M5.3 5.300l1.6 1.600M17.1 17.100l1.6 1.600M5.3 18.700l1.6-1.600M17.1 6.900l1.6-1.6"/>', 'i-sun');

const BRAND = '<a class="brand" href="/"><img src="/assets/bear-line.svg" alt="" width="40" height="34">Bearvil</a>';

/* ------------------------------------------------------------------ *
 *  Shared helpers
 * ------------------------------------------------------------------ */

/* ' aria-current="page"' for the link that matches the current path. */
function currentAttr(href) {
  const path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  return href === path ? ' aria-current="page"' : '';
}
const navLink = (l, cls) =>
  `<a${cls ? ` class="${cls}"` : ''} href="${l.href}"${currentAttr(l.href)} data-i18n="${l.key}">${l.label}</a>`;
const policyLink = p => `<a href="${p.policy}" target="_blank" rel="noopener">${p.name}</a>`;

/* A .drop__btn that opens the menu after it. Escape, a click elsewhere and
   leaving with the keyboard close it. Returns close(). Also used by i18n.js. */
function bindDropdown(drop) {
  const btn = drop.querySelector('.drop__btn');
  const set = open => btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
  btn.addEventListener('click', () => set(!isOpen()));
  document.addEventListener('click', e => { if (!drop.contains(e.target)) set(false); });
  drop.addEventListener('focusout', e => { if (e.relatedTarget && !drop.contains(e.relatedTarget)) set(false); });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !isOpen()) return;
    if (drop.contains(document.activeElement)) btn.focus();
    set(false);
  });
  return () => set(false);
}

/* ------------------------------------------------------------------ *
 *  <top-nav>
 * ------------------------------------------------------------------ */
class TopNav extends HTMLElement {
  connectedCallback() {
    if (this.dataset.rendered) return;
    this.dataset.rendered = 'true';

    const [, ...links] = NAV_LINKS;   // Home is the logo
    this.innerHTML = `
      <a class="skip" href="#content" data-i18n="nav.skip">Skip to content</a>
      <header class="topnav">
        <div class="topnav__inner">
          ${BRAND}
          <nav class="topnav__links" id="topnav-menu" aria-label="Main" data-i18n-attr="aria-label:nav.main">
            ${links.map(l => navLink(l, l.href === '/contact' ? 'topnav__contact' : '')).join('')}
            <div class="drop">
              <button type="button" class="drop__btn" aria-expanded="false" aria-controls="topnav-privacy">
                <span data-i18n="nav.privacy">Privacy policies</span>${CHEVRON}
              </button>
              <div class="drop__menu" id="topnav-privacy">${PROJECTS.map(policyLink).join('')}</div>
            </div>
          </nav>
          <div class="topnav__tools">
            <lang-switch class="drop drop--end"></lang-switch>
            <button type="button" class="tool theme-toggle">${THEME_ICONS}</button>
            <a class="btn btn--glass btn--sm topnav__cta" href="/contact" data-i18n="common.getInTouch">Get in touch</a>
            <button type="button" class="tool burger" aria-label="Menu" data-i18n-attr="aria-label:nav.menu"
                    aria-expanded="false" aria-controls="topnav-menu">${BURGER}</button>
          </div>
        </div>
      </header>`;

    const header = this.querySelector('.topnav');
    const burger = this.querySelector('.burger');
    const themeBtn = this.querySelector('.theme-toggle');

    // Light/dark toggle — the initial theme was already set by theme.js.
    syncThemeToggle(themeBtn);
    themeBtn.addEventListener('click', () => applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true));

    // Frosted bar once the page is scrolled.
    const onScroll = () => header.classList.toggle('is-on', window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    bindDropdown(this.querySelector('.topnav__links .drop'));

    // Fullscreen menu on small screens. The page behind it is inert.
    const setMenu = open => {
      header.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
      document.querySelectorAll('main, site-footer').forEach(el => { el.inert = open; });
    };
    const isOpen = () => header.classList.contains('is-open');
    burger.addEventListener('click', () => setMenu(!isOpen()));
    this.querySelectorAll('.topnav__links a').forEach(a => a.addEventListener('click', () => setMenu(false)));
    // There the privacy links are always open and their button is only a label.
    const wide = window.matchMedia('(min-width: 900px)');
    const onWidth = () => { setMenu(false); this.querySelector('.topnav__links .drop__btn').disabled = !wide.matches; };
    wide.addEventListener('change', onWidth);
    onWidth();
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && isOpen()) { setMenu(false); burger.focus(); }
    });
  }
}

/* ------------------------------------------------------------------ *
 *  <mail-card> — the contact page and the footer share it, so contact
 *  looks and works the same everywhere. Put a plain mailto link inside
 *  as the no-JavaScript fallback.
 * ------------------------------------------------------------------ */
class MailCard extends HTMLElement {
  connectedCallback() {
    if (this.dataset.rendered) return;
    this.dataset.rendered = 'true';
    this.innerHTML = `
      <div class="card card--glass card--mail" data-lit>
        <a class="mail" data-copy-email href="mailto:${EMAIL}">
          <span class="mail__a">${EMAIL}</span>
          <span class="mail__h" role="status" data-copy-hint data-copied-label="Copied to clipboard"
                data-i18n="contact.hint" data-i18n-attr="data-copied-label:contact.copied">Click to copy</span>
        </a>
      </div>`;
  }
}

/* ------------------------------------------------------------------ *
 *  <site-footer>
 * ------------------------------------------------------------------ */
class SiteFooter extends HTMLElement {
  connectedCallback() {
    if (this.dataset.rendered) return;
    this.dataset.rendered = 'true';

    const compact = this.hasAttribute('compact');
    const h = compact ? 'h2' : 'h3';   // no level is skipped without the contact heading
    if (compact) this.classList.add('site-footer--compact');
    this.innerHTML = `
      <footer class="site-footer">
        <svg class="globe" data-globe="south" aria-hidden="true"></svg>
        <div class="wrap site-footer__inner">
          <canvas class="site-footer__bear" aria-hidden="true"></canvas>
          ${compact ? '' : `<div class="site-footer__cta">
            <h2 data-split data-i18n="footer.title">Questions, feedback, <span>a bug?</span></h2>
            <p class="intro" data-i18n="common.readByBuilder">Every message is read by the person who builds the apps.</p>
            <mail-card></mail-card>
          </div>`}
          <div class="site-footer__glass">
            <div class="site-footer__brand">${BRAND}
              <p data-i18n="footer.tagline">Calm, private software from an independent studio of one.</p>
            </div>
            <nav aria-labelledby="footer-explore">
              <${h} class="site-footer__h" id="footer-explore" data-i18n="footer.explore">Explore</${h}>
              <div class="big">${NAV_LINKS.map(l => navLink(l)).join('')}</div>
            </nav>
            <nav aria-labelledby="footer-projects">
              <${h} class="site-footer__h" id="footer-projects" data-i18n="nav.work">Projects</${h}>
              ${PROJECTS.map(p => `<a href="${p.href}">${p.name}</a>`).join('')}
            </nav>
            <nav aria-labelledby="footer-privacy">
              <${h} class="site-footer__h" id="footer-privacy" data-i18n="nav.privacy">Privacy policies</${h}>
              ${PROJECTS.map(policyLink).join('')}
            </nav>
            <small>&copy; ${new Date().getFullYear()} Bearvil</small>
          </div>
        </div>
      </footer>`;
  }
}

/* ------------------------------------------------------------------ *
 *  Theme — light/dark. theme.js (loaded in <head>) sets the initial
 *  <html data-theme> before paint; these helpers switch it at runtime,
 *  remember an explicit choice, follow the system setting while there is
 *  no explicit choice, and keep <meta name="theme-color"> in sync.
 * ------------------------------------------------------------------ */
const THEME_KEY = 'bearvil-theme';

function currentTheme() {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function storedTheme() {
  try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; }
}

function applyTheme(theme, persist) {
  const root = document.documentElement;
  // Suppress color transitions for one frame so the whole page swaps at once.
  root.classList.add('theme-switching');
  root.setAttribute('data-theme', theme);
  if (persist) {
    try { localStorage.setItem(THEME_KEY, theme); } catch (e) { /* storage blocked */ }
  }
  syncThemeColor();
  document.querySelectorAll('.theme-toggle').forEach(syncThemeToggle);
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
}

function syncThemeToggle(btn) {
  const toDark = currentTheme() !== 'dark';
  const fallback = `Switch to ${toDark ? 'dark' : 'light'} theme`;
  // bearvilT comes from i18n.js (loaded after this file); English otherwise.
  const label = typeof bearvilT === 'function'
    ? bearvilT(toDark ? 'theme.toDark' : 'theme.toLight', fallback) : fallback;
  btn.setAttribute('aria-label', label);
  btn.setAttribute('title', label);
}

function syncThemeColor() {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return;
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--color-bg').trim();
  if (bg) meta.setAttribute('content', bg);
}

function initTheme() {
  syncThemeColor();
  window.addEventListener('load', syncThemeColor);   // Safari runs this before the CSS is in
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    if (storedTheme() !== 'light' && storedTheme() !== 'dark') applyTheme(e.matches ? 'dark' : 'light', false);
  });
}

/* ------------------------------------------------------------------ *
 *  Email copy-to-clipboard — any <a data-copy-email href="mailto:…">.
 *  On success the nearest [data-copy-hint] shows its data-copied-label
 *  for a moment; without the Clipboard API the mailto link just works.
 * ------------------------------------------------------------------ */
const COPY_FEEDBACK_MS = 2400;

function initEmailCopy() {
  document.querySelectorAll('a[data-copy-email]').forEach(link => {
    link.addEventListener('click', e => {
      if (!navigator.clipboard || !window.isSecureContext) return; // let mailto work
      e.preventDefault();
      navigator.clipboard.writeText(link.getAttribute('href').replace(/^mailto:/, ''))
        .then(() => showCopyFeedback(link))
        .catch(() => { window.location.href = link.href; });
    });
  });
}

function showCopyFeedback(link) {
  const hint = link.querySelector('[data-copy-hint]') || link.parentElement.querySelector('[data-copy-hint]');
  if (!hint) return;
  // Repeat clicks restart the countdown and must not store the "copied" text as the idle one.
  if (!hint._copyTimer) hint._idleLabel = hint.textContent;
  hint.textContent = hint.dataset.copiedLabel;
  clearTimeout(hint._copyTimer);
  hint._copyTimer = setTimeout(() => { hint._copyTimer = 0; hint.textContent = hint._idleLabel; }, COPY_FEEDBACK_MS);
}

customElements.define('top-nav', TopNav);
customElements.define('mail-card', MailCard);
customElements.define('site-footer', SiteFooter);
initTheme();
initEmailCopy();   // deferred script: the page and the elements above are in place
