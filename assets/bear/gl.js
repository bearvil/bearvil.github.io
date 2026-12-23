/* =========================================================================
   bear/gl.js — what both bear canvases share: loading the mesh, a small
   WebGL2 program helper and the token-to-color reader.
   Plain WebGL2, no library.
   ========================================================================= */
import { mesh } from './mesh.js';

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

/* Upload the mesh; returns its vertex array and index count */
export function load(gl) {
  const geo = mesh(),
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

/* Tokens of the mark: head from nose to neck, letter from stem to bowls */
export const MARK_DAY = ['--orange-600', '--orange-400', '--turquoise-400', '--turquoise-700'];
export const MARK_NIGHT = ['--orange-500', '--orange-300', '--turquoise-300', '--turquoise-600'];

export const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
