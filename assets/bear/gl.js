/* =========================================================================
   bear/gl.js — what both bear canvases share: the tube mesh along the logo
   line, a small WebGL2 program helper and the token-to-color reader.
   Plain WebGL2, no library.
   ========================================================================= */
import { BEAR, curve } from './line.js';

/* A tube swept along the line, lifted where the line crosses itself, with
   rounded ends. Vertex: position, normal, place along the line (0–1). */
function tube() {
  const R = 0.034,
    SIDES = 20,
    S = 1 / 329;
  let c = curve(BEAR, 12).map(([x, y, w]) => {
    const bump = (at, amp, width) => amp * Math.exp(-((w - at) ** 2) / width);
    return [(x - 365) * S, (529 - y) * S, bump(8, R * 1.05, 3) - bump(18, R * 1.05, 3) - bump(55, R * 0.5, 2)];
  });
  for (let pass = 0; pass < 6; pass++)
    c = c.map((p, i) => (i && i < c.length - 1 ? p.map((v, a) => (c[i - 1][a] + 2 * v + c[i + 1][a]) / 4) : p));
  const len = [0];
  for (let i = 1; i < c.length; i++) len.push(len[i - 1] + Math.hypot(...c[i].map((v, a) => v - c[i - 1][a])));
  const total = len[len.length - 1],
    rings = [];
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)],
      b = c[Math.min(c.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
    rings.push({
      p,
      t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l],
      r: 1,
      u: len[i] / total,
      along: 0,
    });
  });
  const cap = (ring, dir) =>
    Array.from({ length: 6 }, (_, k) => {
      const a = (((k + 1) / 6) * Math.PI) / 2;
      return {
        ...ring,
        p: ring.p.map((v, i) => v + ring.t[i] * dir * R * Math.sin(a)),
        r: Math.max(Math.cos(a), 0.001),
        along: dir * Math.sin(a),
      };
    });
  const all = [...cap(rings[0], -1).reverse(), ...rings, ...cap(rings[rings.length - 1], 1)];
  const v = [],
    idx = [];
  all.forEach((g, i) => {
    const [tx, ty, tz] = g.t,
      nl = Math.hypot(tx, ty) || 1,
      N = [-ty / nl, tx / nl, 0];
    const B = [ty * N[2] - tz * N[1], tz * N[0] - tx * N[2], tx * N[1] - ty * N[0]];
    for (let s = 0; s <= SIDES; s++) {
      const a = (s / SIDES) * Math.PI * 2,
        cs = Math.cos(a),
        sn = Math.sin(a);
      const n = [0, 1, 2].map(k => (N[k] * cs + B[k] * sn) * g.r + g.t[k] * g.along);
      v.push(...[0, 1, 2].map(k => g.p[k] + (N[k] * cs + B[k] * sn) * R * g.r), ...n, g.u);
      if (i && s) {
        const q = i * (SIDES + 1) + s,
          w = q - SIDES - 1;
        idx.push(w - 1, q - 1, q, w - 1, q, w);
      }
    }
  });
  return { v: new Float32Array(v), idx: new Uint16Array(idx) };
}

/* kit(gl)(vertex, fragment) → { p: program, u: name → uniform location } */
export const kit = gl => (vs, fs) => {
  const p = gl.createProgram();
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vs],
    [gl.FRAGMENT_SHADER, fs],
  ]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  const cache = {};
  return { p, u: n => (cache[n] ??= gl.getUniformLocation(p, n)) };
};

/* Upload the tube; returns its vertex array and index count */
export function load(gl) {
  const geo = tube(),
    vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, geo.v, gl.STATIC_DRAW);
  [
    [0, 3, 0],
    [1, 3, 12],
    [2, 1, 24],
  ].forEach(([l, n, o]) => {
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, n, gl.FLOAT, false, 28, o);
  });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, geo.idx, gl.STATIC_DRAW);
  return { vao, count: geo.idx.length };
}

/* reader()('--token') → [r, g, b] in 0–1, so canvases follow tokens.css */
export const reader = () => {
  const probe = document.createElement('i');
  probe.hidden = true;
  document.body.append(probe);
  return name => {
    probe.style.color = `var(${name})`;
    return getComputedStyle(probe)
      .color.match(/[\d.]+/g)
      .slice(0, 3)
      .map(v => v / 255);
  };
};

/* Tokens along the line: rump (2), crossing, back, ear, brow, snout and chest, front leg */
export const LINE_DAY = ['--turquoise-800', '--turquoise-600', '--turquoise-300', '--turquoise-500',
  '--turquoise-300', '--amber-300', '--orange-500', '--coral-500'];
export const LINE_NIGHT = ['--turquoise-600', '--turquoise-400', '--turquoise-100', '--turquoise-400',
  '--turquoise-200', '--amber-300', '--orange-400', '--coral-500'];

export const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
