/* =========================================================================
   bear/line.js — the one-line bear from the logo, as traced points.
   The 3D bear (gl.js), the art behind the project demos (demos.js) and the
   static mark (/assets/bear-line.svg) all come from this line.
   ========================================================================= */

/* x, y in the 1:1 pixel space of the logo artwork, from the belly to the front leg */
export const BEAR = [
  [382, 529], [420, 529], [459.9, 528], [499.6, 519.1], [531.2, 496.4], [550, 460],
  [551, 424.8], [537.8, 391.5], [510, 364], [479.7, 349], [450.1, 346], [414.6, 353.1],
  [389.2, 371.4], [385, 391.9], [394.6, 407.2], [415, 413], [445.4, 405.9], [478, 388],
  [510, 364], [526.1, 334.3], [533, 300], [523.4, 266.4], [498.5, 240.6], [460, 228],
  [420, 228], [380, 228], [342, 225.2], [334.3, 213], [324.3, 203.3], [313, 200],
  [300.5, 203.8], [290.9, 214.4], [283.7, 228.3], [261.6, 237.1], [241.2, 248.2], [228.1, 265.7],
  [220.4, 277.2], [199.5, 290.6], [178, 300], [182, 320], [196, 341], [220.2, 350],
  [254.8, 355], [284.4, 363.4], [311.4, 378.8], [333, 401.5], [348.3, 431.5], [359, 465.3],
  [361, 494.9], [354.2, 516.4], [334, 528], [314, 519], [308, 495], [313.9, 465.5],
  [325.8, 438], [338, 418],
];

/* Catmull-Rom through the traced points; returns [x, y, waypointIndex] */
export function curve(points, steps) {
  const p = [points[0], ...points, points[points.length - 1]], out = [];
  for (let i = 1; i < p.length - 2; i++) for (let k = 0; k < steps; k++) {
    const t = k / steps, f = a => .5 * (2 * p[i][a] + (p[i+1][a] - p[i-1][a]) * t
      + (2 * p[i-1][a] - 5 * p[i][a] + 4 * p[i+1][a] - p[i+2][a]) * t * t
      + (3 * p[i][a] - p[i-1][a] - 3 * p[i+1][a] + p[i+2][a]) * t * t * t);
    out.push([f(0), f(1), i - 1 + t]);
  }
  out.push([...points[points.length - 1], points.length - 1]);
  return out;
}

/* The line as an SVG path; its bounds are roughly "156 188 420 353" */
export const bearPath = 'M' + curve(BEAR, 5).map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
