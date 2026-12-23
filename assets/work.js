/* =========================================================================
   work.js — Projects page: starts the demos and stacks the panels.
   A panel taller than the window sticks by its bottom edge, so nothing is cut
   off (--stick); a panel dims while the next one covers it (--dim). Keyboard
   focus inside a covered panel scrolls back to it.
   ========================================================================= */
import { calmMotion } from './bear/gl.js';
import { initDemos } from './demos.js';
import { stylesReady } from './styles-ready.js';

await stylesReady;

initDemos();

const panels = [...document.querySelectorAll('.panel')];
const header = document.querySelector('.topnav');
const stacked = matchMedia('(min-width: 1100px)');
let queued = false;

function stick() {
  panels.forEach(p => p.style.setProperty('--stick', `${Math.min(header.offsetHeight - 1, innerHeight - p.offsetHeight)}px`));
  later();
}

function dim() {
  queued = false;
  if (!stacked.matches || calmMotion.matches) return;
  panels.slice(0, -1).forEach((panel, i) => {
    const r = panel.getBoundingClientRect();
    const covered = (r.bottom - panels[i + 1].getBoundingClientRect().top) / r.height;
    panel.style.setProperty('--dim', Math.max(0, Math.min(0.6, covered * 0.6)).toFixed(3));
  });
}
function later() { if (!queued) { queued = true; requestAnimationFrame(dim); } }

panels.slice(0, -1).forEach((panel, i) => panel.addEventListener('focusin', ({ target }) => {
  if (!stacked.matches || !target.matches(':focus-visible')) return;
  if (target.getBoundingClientRect().bottom <= panels[i + 1].getBoundingClientRect().top) return;
  panel.previousElementSibling.scrollIntoView({ behavior: 'instant' });   // its .anchor
  target.scrollIntoView({ behavior: 'instant', block: 'nearest' });
}));

addEventListener('scroll', later, { passive: true });
new ResizeObserver(stick).observe(document.body);
