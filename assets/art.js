/* =========================================================================
   art.js — the logo cropped very close, with a sun behind it. It fills the
   element it is added to and takes its colors from the nearest .hue-* class.

   Project panels get it from demos.js; page.js adds it to any other element:
     <div class="cell hue-frend" data-art="calm">…</div>

   Styles: .art in assets/css/patterns.css.
   ========================================================================= */
import { HEAD, LETTER } from './bear/mark.js';

/* crop: x y width height on the 256-unit logo grid; sun: center and radius. */
const ART = {
  frend:  { crop: '2 8 150 162', sun: [52, 164, 40] },
  touchy: { crop: '112 26 140 146', sun: [168, 116, 34] },
  dicty:  { crop: '96 122 136 150', sun: [176, 176, 48] },
  btt:    { crop: '150 24 120 139', sun: [246, 128, 34] },
  calm:    { crop: '0 34 150 100', sun: [28, 130, 24] },     // head and nose
  private: { crop: '108 52 120 80', sun: [168, 114, 26] },    // the upper window of the B
  honest:  { crop: '54 134 144 96', sun: [70, 186, 26] },    // the front leg
  lasting: { crop: '130 8 144 96', sun: [232, 40, 26] },     // the back
};

export function addArt(el, name) {
  const { crop, sun: [x, y, r] } = ART[name];
  el.insertAdjacentHTML('afterbegin', `<svg class="art" viewBox="${crop}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="${x}" cy="${y}" r="${r}"/><path class="art__head" d="${HEAD}"/><path fill-rule="evenodd" d="${LETTER}"/></svg>`);
}
