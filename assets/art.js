/* =========================================================================
   art.js — the logo line cropped very close, with a sun behind it. It fills the
   element it is added to and takes its colors from the nearest .hue-* class.

   Project panels get it from demos.js; page.js adds it to any other element:
     <div class="cell hue-frend" data-art="calm">…</div>

   Styles: .art in assets/css/patterns.css.
   ========================================================================= */
import { bearPath } from './bear/line.js';

/* crop: x y width height on the 720-unit logo grid; sun: center and radius. */
const ART = {
  frend:  { crop: '160 180 250 270', sun: [372, 420, 74] },
  touchy: { crop: '350 330 230 240', sun: [430, 470, 62] },
  dicty:  { crop: '190 330 200 220', sun: [232, 500, 66] },
  btt:    { crop: '400 190 190 220', sun: [430, 372, 66] },
  calm:    { crop: '160 184 240 160', sun: [350, 330, 44] },   // head and nose
  private: { crop: '345 318 216 144', sun: [428, 389, 60] },   // the loop
  honest:  { crop: '222 398 216 144', sun: [400, 462, 40] },   // the front leg
  lasting: { crop: '372 196 216 144', sun: [452, 312, 44] },   // the back
};

export function addArt(el, name) {
  const { crop, sun: [x, y, r] } = ART[name];
  el.insertAdjacentHTML('afterbegin', `<svg class="art" viewBox="${crop}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="${x}" cy="${y}" r="${r}"/><path d="${bearPath}"/></svg>`);
}
