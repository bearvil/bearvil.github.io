/* =========================================================================
   theme.js — sets <html data-theme="light|dark"> BEFORE the first paint so
   the page never flashes the wrong theme, and marks what the page can do:

     html.js     JavaScript runs (static fallbacks step aside)
     html.anim   motion is welcome; [data-split]/[data-rise]/[data-seen]
                 blocks start hidden and page.js shows them (base.css)

   Load it in <head>, synchronously (no defer/async), before the stylesheets:
     <script src="/assets/theme.js"></script>

   Order of precedence: the visitor's stored choice (the nav toggle) → the
   system preference (prefers-color-scheme) → light. The toggle itself and
   live system-change handling live in components.js (<top-nav>).
   ========================================================================= */
(function () {
  'use strict';
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem('bearvil-theme'); } catch (e) { /* storage blocked */ }
  var prefers = function (query) { return window.matchMedia && window.matchMedia(query).matches; };
  var theme = (stored === 'light' || stored === 'dark') ? stored
    : (prefers('(prefers-color-scheme: dark)') ? 'dark' : 'light');
  root.setAttribute('data-theme', theme);

  root.classList.add('js');
  if (!prefers('(prefers-reduced-motion: reduce)')) root.classList.add('anim');
  // Never leave anything hidden: if page.js has not started by then, show the
  // page as it is without JavaScript.
  setTimeout(function () { if (!window.BEARVIL_PAGE) root.classList.remove('js', 'anim'); }, 4000);
})();
