/* =========================================================================
   page.js — what every main page does once it is in place: entrances, the
   curved grid, the sun on the page frame, light on glass, the footer bear.

   Load as a module after components.js and i18n.js:
     <script src="/assets/page.js" type="module"></script>

   Markup hooks:
     [data-split]          heading whose words rise one after another
     [data-rise]           block that rises as one piece
     [data-seen]           gets .in when it scrolls into view (list animations)
     [data-lit]            glass that catches light under the pointer
     [data-art="calm"]     the cropped logo line behind the content (art.js)
     <svg data-globe>      curved meridians and parallels; "south" flips them
     .rails > .rails__sun  the page frame and its sun
   ========================================================================= */
import { addArt } from './art.js';
import { startFooterBear } from './bear/footer.js';
import { stylesReady } from './styles-ready.js';

const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const root = document.documentElement;
window.BEARVIL_PAGE = true;   // tells theme.js that entrances are taken care of

/* ---- Entrances -------------------------------------------------------- */

/* Wrap every word in two spans, so it can rise out of a clipped line. Chinese
   and Japanese have no spaces and strict line-breaking rules: the heading
   stays whole there and rises as one piece. */
function splitHeading(heading) {
  if (heading.querySelector('.w')) return;   // already split, not translated
  heading.classList.add('is-split');
  const whole = /^(zh|ja)/.test(root.lang);
  heading.classList.toggle('is-whole', whole);
  if (whole) return;
  let n = 0;
  const walk = node => [...node.childNodes].forEach(child => {
    if (child.nodeType === Node.ELEMENT_NODE) { walk(child); return; }
    const words = document.createDocumentFragment();
    child.textContent.split(/( +)/).forEach(text => {
      if (!text.trim()) { if (text) words.append(' '); return; }
      const clip = document.createElement('span');
      const word = document.createElement('span');
      clip.className = 'w';
      word.textContent = text;
      word.style.setProperty('--n', n++);
      clip.append(word);
      words.append(clip);
    });
    child.replaceWith(words);
  });
  walk(heading);
}

function initEntrances() {
  // A translation pass rewrites the headings, so split them again after each one.
  const split = () => $$('[data-split]').forEach(splitHeading);
  if (!root.classList.contains('i18n-pending')) split();
  document.addEventListener('bearvil:translated', split);

  $$('[data-seen] li').forEach(li => li.style.setProperty('--i', [...li.parentElement.children].indexOf(li)));
  const seen = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); }
  }), { rootMargin: '0px 0px -12% 0px' });

  // Wait for the web font (briefly), so words don't change shape while rising.
  const font = document.fonts ? document.fonts.load('700 1em Nunito').catch(() => {}) : null;
  Promise.race([font, new Promise(done => setTimeout(done, 800))])
    .then(() => $$('[data-split], [data-rise], [data-seen]').forEach(el => seen.observe(el)));
}

/* ---- The globe --------------------------------------------------------- */

/* Meridians and parallels for page tops and the footer: straight where they
   meet the page frame, closing toward the pole at the far edge. A line starts
   exactly on a column of the frame, snapped to device pixels. */
function drawGlobes() {
  const cols = innerWidth < 900 ? 2 : 4;
  const half = cols / 2;
  const frame = document.querySelector('.rails').getBoundingClientRect();
  const dpr = devicePixelRatio || 1;
  const snap = v => Math.round(v * dpr) / dpr;

  $$('[data-globe]').forEach(svg => {
    const w = svg.clientWidth, h = svg.clientHeight;
    if (!w || !h) return;
    const south = svg.dataset.globe === 'south';
    const col = frame.width / cols;
    const left = svg.getBoundingClientRect().left;
    const colX = i => snap(frame.left + (i + half) * col) - left + (i >= half ? -0.5 : 0.5);
    const mid = colX(0);
    const y = v => (south ? v * h : (1 - v) * h).toFixed(1);
    let d = '';
    const n = Math.ceil(w / 2 / col) + 2;
    for (let i = -n; i <= n; i++) {
      for (let k = 0; k <= 24; k++) {
        const v = k / 24;
        d += `${k ? 'L' : 'M'}${(mid + (colX(i) - mid) * Math.sqrt(1 - (v * 0.58) ** 2)).toFixed(1)} ${y(v)}`;
      }
    }
    for (let j = 1; j < 6; j++) {
      for (let k = 0; k <= 40; k++) {
        const x = (k / 40) * w, dx = (x - mid) / h;
        d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${y(j / 4 / (1 + dx * dx * 0.075))}`;
      }
    }
    svg.innerHTML = `<path d="${d}"/>`;
  });
}

/* ---- The sun on the right line shows how far down the page you are ------ */
function initSun() {
  const rails = document.querySelector('.rails');
  const content = document.getElementById('content');
  let queued = false;
  const update = () => {
    queued = false;
    const end = content.offsetHeight - innerHeight;
    rails.style.setProperty('--sun', Math.min(1, scrollY / Math.max(1, end)).toFixed(4));
    rails.style.setProperty('--sun-on', scrollY > innerHeight * 0.8 && end > innerHeight * 0.5 ? 1 : 0);
  };
  const later = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', later, { passive: true });
  new ResizeObserver(() => { drawGlobes(); later(); }).observe(document.body);
}

/* ---- Light follows the pointer across the glass -------------------------- */
function initLight() {
  $$('[data-lit]').forEach(glass => glass.addEventListener('pointermove', e => {
    const r = glass.getBoundingClientRect();
    glass.style.setProperty('--mx', `${e.clientX - r.left}px`);
    glass.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
}

/* A translation can move the section a link points to, so go there again. */
function keepAnchor() {
  const [nav] = performance.getEntriesByType('navigation');
  if (!location.hash || (nav && nav.type !== 'navigate')) return;
  document.addEventListener('bearvil:translated', () => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, { once: true });
}

if (root.classList.contains('i18n-pending')) keepAnchor();
$$('[data-art]:not([data-demo])').forEach(el => addArt(el, el.dataset.art));
await stylesReady;
initEntrances();
initSun();
initLight();
try { startFooterBear(document.querySelector('.site-footer__bear')); } catch (e) { console.warn('Footer bear:', e.message); }
