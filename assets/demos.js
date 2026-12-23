/* =========================================================================
   demos.js — small interactive previews of the projects, on Home and Projects.

     <div class="stage hue-frend" data-demo="frend">…</div>
     <div class="panel__art" data-demo="frend" data-art>…</div>   ← adds the art

   What is inside the element (the app icon) shows without JavaScript. Each
   demo is drawn again after a language change. Sample content only: nothing
   typed or tapped here is stored or sent.
   Styles: assets/css/demos.css.
   ========================================================================= */
import { bearPath } from './bear/line.js';
import { calmMotion } from './bear/gl.js';

const $ = (sel, el) => el.querySelector(sel);
const $$ = (sel, el) => [...el.querySelectorAll(sel)];
const t = (key, english) => window.bearvilT ? window.bearvilT(`demo.${key}`, english) : english;
const icon = paths => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;

/* ---- Frend AI: pick a provider, the message goes straight to it ---------- */
const PROVIDERS = ['OpenAI', 'Anthropic', 'Google', 'xAI', 'DeepSeek', 'Groq', 'OpenRouter'];

function frend(el) {
  const reply = t('frend.reply', 'Swim early, before the beach fills up. Read in the shade at noon. Walk the shore at sunset, and leave your phone in the bag.');
  el.innerHTML = `
    <div class="demo-frend">
      <div class="phone bezel device-dark">
        <div class="phone__h"><span>Frend AI<small></small></span></div>
        <div class="talk"><p class="me">${t('frend.ask', 'Plan a quiet day by the sea.')}</p><p class="ai"></p></div>
        <div class="ask">${t('frend.input', 'Write a message')}</div>
      </div>
      <div class="pick device-dark"><b id="frend-pick">${t('frend.pick', 'Choose who answers')}</b>
        <div class="chips" role="group" aria-labelledby="frend-pick">
          ${PROVIDERS.map(name => `<button type="button" aria-pressed="false">${name}</button>`).join('')}
        </div>
        <div class="route"><span>${t('frend.phone', 'Your phone')}</span><span class="route__line"><i></i></span><span class="route__to"></span></div>
        <small>${t('frend.note', 'Keys and chats stay on the phone. There is no server in between.')}</small>
      </div>
    </div>`;

  const chips = $$('.chips button', el), out = $('.ai', el), dot = $('.route__line i', el);
  /* Languages without spaces type character by character */
  const parts = / /.test(reply) ? reply.split(/(?= )/) : [...reply];
  let typing;
  const pick = (chip, live) => {
    chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
    $('.route__to', el).textContent = $('.phone__h small', el).textContent = chip.textContent;
    clearTimeout(typing);
    if (!live || calmMotion.matches) { out.textContent = reply; return; }
    const way = dot.parentElement.clientWidth - 13;
    dot.getAnimations().forEach(a => a.cancel());
    dot.animate([{ transform: 'none' }, { transform: `translateX(${way}px)`, offset: 0.5 }, { transform: 'none' }],
      { duration: 1100, easing: 'ease-in-out' });
    let shown = 0;
    out.textContent = '';
    const type = () => {
      out.textContent = parts.slice(0, ++shown).join('');
      if (shown < parts.length) typing = setTimeout(type, 1400 / parts.length);
    };
    typing = setTimeout(type, 850);
  };
  chips.forEach(chip => chip.addEventListener('click', () => pick(chip, true)));
  pick(chips[1], false);
}

/* ---- Touchy Fingies: every tap bursts into a letter or a shape ----------- */
const COLORS = ['--orange-400', '--turquoise-300', '--amber-500', '--coral-300', '--green-300', '--white'];
const SHAPES = [
  '<circle cx="12" cy="12" r="10"/>',
  '<path d="m12 2 3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6l-6.3 3.6 1.5-7L2 9.4l7-.8Z"/>',
  '<path d="M12 3 22 20.5H2Z"/>',
  '<path d="M12 21C3 14.5 2 10 2 7.8 2 4.8 4.3 3 6.8 3 9 3 11 4.2 12 6c1-1.8 3-3 5.2-3C19.7 3 22 4.8 22 7.8c0 2.2-1 6.7-10 13.2Z"/>',
  '<rect x="3" y="3" width="18" height="18" rx="4"/>',
].map(icon);
const LETTERS = 'A7BC3D5E9K2M4';
const FIRST = [[24, 30, 120, -12], [69, 25, 84, 14], [51, 57, 104, 8], [82, 63, 112, -8], [21, 66, 62, 18]];

function touchy(el) {
  el.innerHTML = `<div class="tablet bezel"><div class="demo-touchy" role="button" tabindex="0"
    aria-label="${t('touchy.label', 'Play area. Tap anywhere or press Space.')}"><b>${t('touchy.tap', 'Tap anywhere')}</b></div></div>`;
  const box = $('.demo-touchy', el);
  let n = 0;
  const glyph = (x, y, size, turn) => {
    const g = document.createElement('span'), k = n++;
    g.className = 'glyph';
    Object.assign(g.style, { left: `${x}%`, top: `${y}%`, fontSize: `${size}px`, rotate: `${turn}deg`, color: `var(${COLORS[k % COLORS.length]})` });
    if (k % 2) g.innerHTML = SHAPES[(k >> 1) % SHAPES.length]; else g.textContent = LETTERS[(k >> 1) % LETTERS.length];
    box.append(g);
    return g;
  };
  FIRST.forEach(place => glyph(...place));

  const burst = (x, y) => {
    if ($$('.glyph', box).length > 26) $('.glyph', box).remove();
    const g = glyph(x, y, 78 + Math.random() * 74, Math.random() * 50 - 25);
    if (calmMotion.matches) { setTimeout(() => g.remove(), 2500); return; }
    g.animate([{ scale: 0 }, { scale: 1.28, offset: 0.35 }, { scale: 0.92, offset: 0.6 }, { scale: 1 }], { duration: 520, easing: 'ease-out' });
    for (let i = 0; i < 7; i++) {
      const spark = glyph(x, y, 14 + Math.random() * 16, 0);
      const angle = (i / 7) * 6.28 + Math.random(), far = 80 + Math.random() * 70;
      spark.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far}px) rotate(160deg)`, opacity: 0 },
      ], { duration: 720, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }).onfinish = () => spark.remove();
    }
    g.animate([{ opacity: 1 }, { opacity: 0 }], { delay: 2600, duration: 700, fill: 'forwards' }).onfinish = () => g.remove();
  };
  box.addEventListener('pointerdown', e => {
    const r = box.getBoundingClientRect();
    burst((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100);
  });
  box.addEventListener('keydown', e => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    burst(15 + Math.random() * 70, 15 + Math.random() * 65);
  });
}

/* ---- Dicty: words that link to each other -------------------------------- */
const WORDS = {
  kopno: { lang: 'hr', means: () => t('dicty.kopno', 'Land, as opposed to the sea.'), links: [['more', 'antonym']] },
  more:  { lang: 'hr', means: () => t('dicty.more', 'The sea. A large body of salt water.'), links: [['sea', 'translation'], ['kopno', 'antonym']] },
  ocean: { lang: 'en', means: () => t('dicty.ocean', 'A very large sea, such as the Atlantic.'), links: [['sea', 'synonym'], ['more', 'translation']] },
  sea:   { lang: 'en', means: () => t('dicty.sea', 'The salt water that covers most of the Earth.'), links: [['more', 'translation'], ['ocean', 'synonym']] },
};
const SPEAKER = icon('<path d="M4 9.5v5h3.5L12 18.500v-13L7.5 9.500ZM15.5 9a4.2 4.2 0 0 1 0 6M18 6.500a7.8 7.8 0 0 1 0 11"/>');

function dicty(el) {
  const link = { translation: t('dicty.translation', 'Translation'), antonym: t('dicty.antonym', 'Antonym'), synonym: t('dicty.synonym', 'Synonym') };
  const about = { hr: t('dicty.nounHr', 'Noun, Croatian'), en: t('dicty.nounEn', 'Noun, English') };
  const show = (word, from) => {
    const w = WORDS[word];
    $('.demo-dicty', el)?.remove();
    el.insertAdjacentHTML('beforeend', `
      <div class="demo-dicty bezel device-light">
        <div class="demo-dicty__l"><b>${t('dicty.title', 'My words')}</b>
          ${Object.entries(WORDS).map(([name, x]) => `<button type="button" data-w="${name}"${name === word ? ' aria-current="true"' : ''}><i lang="${x.lang}">${name}</i><span>${x.lang}</span></button>`).join('')}
        </div>
        <div class="demo-dicty__e">
          <div class="demo-dicty__h"><strong lang="${w.lang}">${word}</strong>
            ${'speechSynthesis' in window ? `<button type="button" class="say" aria-label="${t('dicty.listen', 'Listen')}: ${word}">${SPEAKER}</button>` : ''}
          </div>
          <p class="demo-dicty__m">${about[w.lang]}</p>
          <p class="demo-dicty__d">${w.means()}</p>
          <div class="demo-dicty__r">${w.links.map(([name, kind]) => `<button type="button" data-w="${name}"><i lang="${WORDS[name].lang}">${name}</i><span>${link[kind]}</span></button>`).join('')}</div>
        </div>
      </div>`);
    $$('[data-w]', el).forEach(b => b.addEventListener('click', () => show(b.dataset.w, b.closest('.demo-dicty__l') ? 'list' : 'links')));
    $('.say', el)?.addEventListener('click', () => {
      const speech = new SpeechSynthesisUtterance(word);
      speech.lang = w.lang === 'hr' ? 'hr-HR' : 'en-GB';
      speechSynthesis.cancel();
      speechSynthesis.speak(speech);
    });
    if (!from) return;
    $(from === 'list' ? '.demo-dicty__l [aria-current]' : '.demo-dicty__r [data-w]', el).focus({ preventScroll: true });
    if (!calmMotion.matches) $('.demo-dicty__h strong', el).animate([{ opacity: 0, transform: 'translateX(14px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: 'ease-out' });
  };
  el.innerHTML = '';
  show('more');
}

/* ---- Bookmark-Tab Title: the bookmark name becomes the tab title --------- */
function btt(el) {
  const pages = [t('btt.page1', '(3) Inbox, account 2, Example Mail'), t('btt.page2', 'Zagreb: history, sights, maps and more'), t('btt.page3', 'Dashboard')];
  const names = [t('btt.name1', 'Mail – work'), t('btt.name2', 'Zagreb trip'), t('btt.name3', 'Home budget')];
  el.innerHTML = `
    <div class="win bezel device-light">
      <div class="tabs">${['--coral-500', '--turquoise-500', '--amber-500'].map((c, i) => `<div class="tab${i ? '' : ' on'}"><i style="background:var(${c})"></i><span></span></div>`).join('')}</div>
      <div class="addr">mail.example.com/u/1/inbox</div>
      <div class="set">
        <label>${t('btt.field', 'Bookmark name')}<input type="text" maxlength="40" spellcheck="false" autocomplete="off"></label>
        <label class="sw"><input type="checkbox" role="switch" checked>${t('btt.switch', 'Use bookmark names')}</label>
      </div>
    </div>`;
  const input = $('input[type=text]', el), on = $('.sw input', el), tabs = $$('.tab span', el);
  input.value = names[0];
  const draw = () => tabs.forEach((tab, i) => { tab.textContent = (on.checked && (i ? names[i] : input.value)) || pages[i]; });
  input.addEventListener('input', () => { on.checked = true; draw(); });
  on.addEventListener('change', draw);
  draw();
}

/* ---- Art behind the devices: the bear line, cropped very close, and a sun - */
const ART = {
  frend:  { crop: '160 180 250 270', sun: [372, 420, 74] },
  touchy: { crop: '350 330 230 240', sun: [430, 470, 62] },
  dicty:  { crop: '190 330 200 220', sun: [232, 500, 66] },
  btt:    { crop: '400 190 190 220', sun: [430, 372, 66] },
};
function addArt(el) {
  const { crop, sun: [x, y, r] } = ART[el.dataset.demo];
  el.insertAdjacentHTML('afterbegin', `<svg class="art" viewBox="${crop}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="${x}" cy="${y}" r="${r}"/><path d="${bearPath}"/></svg>`);
}

const DEMOS = { frend, touchy, dicty, btt };

export function initDemos() {
  const draw = () => $$('[data-demo]', document).forEach(el => {
    DEMOS[el.dataset.demo](el);
    if ('art' in el.dataset) addArt(el);
  });
  draw();
  document.addEventListener('bearvil:translated', draw);
}
