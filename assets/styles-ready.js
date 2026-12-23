/* =========================================================================
   styles-ready.js — a promise for "the stylesheets are applied".
   Safari runs module scripts while stylesheets (Google Fonts included) are
   still loading and answers every style question with nothing until then.
   Code that reads tokens or measures the page waits for this first:

     import { stylesReady } from './styles-ready.js';
     await stylesReady;
   ========================================================================= */
const applied = () => getComputedStyle(document.documentElement).getPropertyValue('--color-bg') !== '';

export const stylesReady = new Promise(done => {
  const check = () => {
    if (applied() || document.readyState === 'complete') done();
    else setTimeout(check, 20);
  };
  check();
});
