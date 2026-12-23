/* =========================================================================
   home.js — Home page: starts the hero scene and the project demos, and keeps
   the project list on the left in step with the scroll.
   ========================================================================= */
import { startHero } from './bear/hero.js';
import { calmMotion } from './bear/gl.js';
import { initDemos } from './demos.js';
import { stylesReady } from './styles-ready.js';

await stylesReady;

/* Without WebGL the flat bear and the CSS sky, sea and beach step in. */
const canvas = document.querySelector('.hero__scene');
const flat = () => document.documentElement.classList.add('no-gl');
canvas.addEventListener('webglcontextlost', flat);
try { if (!startHero(canvas)) flat(); } catch (e) { console.warn('Hero scene:', e.message); flat(); }

initDemos();

const list = document.querySelector('.spy');
const links = [...list.querySelectorAll('a')];
const items = links.map(a => document.querySelector(a.hash));
let queued = false;

function update() {
  queued = false;
  let on = 0;
  items.forEach((item, i) => { if (item.getBoundingClientRect().top < innerHeight * 0.5) on = i; });
  links.forEach((a, i) => {
    if (i === on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    a.classList.toggle('past', i < on);
  });
  list.style.setProperty('--done', on / (links.length - 1));
}
addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
update();

links.forEach((a, i) => a.addEventListener('click', e => {
  e.preventDefault();
  items[i].tabIndex = -1;   // the next Tab goes on from the project, not from the list
  items[i].focus({ preventScroll: true });
  items[i].scrollIntoView({ behavior: calmMotion.matches ? 'instant' : 'smooth' });
}));
