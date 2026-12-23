/* =========================================================================
   bear/mesh.js — turns the flat logo (mark.js) into a solid with rounded
   edges. No library: flatten the curves, inset them ring by ring for the
   rounded edge, then fill the front with triangles.
   Vertex: position, normal, color place (head 0–1, letter 1–2).
   ========================================================================= */
import { HEAD, LETTER } from './mark.js';

const SCALE = 1 / 224;            // the mark is 224 units high → 1
const RINGS = 5;                  // steps of the rounded edge

/* 'M…C…Z' → closed contours of [x, y], y up, the solid always on the left */
function contours(path) {
  const all = [];
  let pts, at;
  const put = (x, y) => {
    const q = [(x - 130) * SCALE, (240 - y) * SCALE], l = pts[pts.length - 1];
    if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 0.004) pts.push(q);
  };
  for (const [, cmd, nums] of path.matchAll(/([MLQCZ])([^MLQCZ]*)/g)) {
    const v = (nums.match(/-?[\d.]+/g) || []).map(Number);
    if (cmd === 'M') all.push((pts = []));
    if (cmd === 'Z') {
      const [a, b] = [pts[0], pts[pts.length - 1]];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.004) pts.pop();
      continue;
    }
    const p = at ? [...at, ...v] : v, n = v.length / 2;
    const steps = n === 1 ? (cmd === 'M' ? 1 : Math.ceil(Math.hypot(v[0] - at[0], v[1] - at[1]) / 8)) : 10;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, s = 1 - t, f = k =>
        cmd === 'M' ? v[k]
          : n === 1 ? s * p[k] + t * p[k + 2]
          : n === 2 ? s * s * p[k] + 2 * s * t * p[k + 2] + t * t * p[k + 4]
          : s ** 3 * p[k] + 3 * s * s * t * p[k + 2] + 3 * s * t * t * p[k + 4] + t ** 3 * p[k + 6];
      put(f(0), f(1));
    }
    at = v.slice(-2);
  }
  const area = c => c.reduce((s, p, i) => { const q = c[(i + 1) % c.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  return all.map((c, i) => (area(c) > 0 === (i === 0) ? c : c.reverse()));
}

/* unit direction into the solid at every point, and the miter length */
const inward = c => c.map((p, i) => {
  const a = c[(i + c.length - 1) % c.length], b = c[(i + 1) % c.length];
  const n = (u, w) => { const l = Math.hypot(w[0] - u[0], w[1] - u[1]) || 1; return [-(w[1] - u[1]) / l, (w[0] - u[0]) / l]; };
  const [m, k] = [n(a, p), n(p, b)], x = m[0] + k[0], y = m[1] + k[1], l = Math.hypot(x, y) || 1;
  return [x / l, y / l, Math.min(1.5, 2 / l)];
});

/* is p closer than r to the segment a–b? */
const near = (p, a, b, r) => {
  const u = p[0] - a[0], w = p[1] - a[1], x = b[0] - a[0], y = b[1] - a[1], reach = r + Math.abs(x) + Math.abs(y);
  if (u > reach || u < -reach || w > reach || w < -reach) return false;
  const t = Math.max(0, Math.min(1, (u * x + w * y) / (x * x + y * y))), e = u - t * x, f = w - t * y;
  return e * e + f * f < r * r;
};

/* Move a contour inwards. Where a tight corner would fold over, its points meet in one. */
function inset(c, dir, d) {
  const out = c.map((p, i) => [p[0] + dir[i][0] * dir[i][2] * d, p[1] + dir[i][1] * dir[i][2] * d]);
  const bad = out.map(p => c.some((a, i) => near(p, a, c[(i + 1) % c.length], d * 0.97))), n = c.length;
  if (bad.every(Boolean)) return out;
  return out.map((p, i) => {
    if (!bad[i]) return p;
    let a = i, b = i;
    while (bad[a]) a = (a + n - 1) % n;
    while (bad[b]) b = (b + 1) % n;
    return [(out[a][0] + out[b][0]) / 2, (out[a][1] + out[b][1]) / 2];
  });
}

/* Ear clipping; holes are joined to the outside by a bridge first. Items: [x, y, vertex]. */
const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
function fill(loops) {
  const same = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6;
  const tidy = l => l.filter((p, i) => !same(p, l[(i + 1) % l.length]));
  let [ring, ...holes] = loops.map(tidy);
  const hits = (a, b, c, d) => cross(a, b, c) * cross(a, b, d) < 0 && cross(c, d, a) * cross(c, d, b) < 0;
  for (const h of holes) {
    let best = [Infinity];
    ring.forEach((p, i) => h.forEach((q, j) => {
      const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (d < best[0] && ![ring, h].some(l => l.some((a, k) => hits(p, q, a, l[(k + 1) % l.length])))) best = [d, i, j];
    }));
    const [, i, j] = best;
    ring = [...ring.slice(0, i + 1), ...h.slice(j), ...h.slice(0, j + 1), ...ring.slice(i)];
  }
  const tri = [];
  while (ring.length > 3) {
    let cut = -1, wide = -1;
    for (let i = 0; i < ring.length; i++) {
      const a = ring[(i + ring.length - 1) % ring.length], b = ring[i], c = ring[(i + 1) % ring.length];
      if (cross(a, b, c) <= 1e-12) continue;
      if (ring.some(p => !same(p, a) && !same(p, b) && !same(p, c) && cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0)) continue;
      /* prefer the roundest triangle: long slivers would show in the shading */
      const l = Math.max(Math.hypot(a[0] - c[0], a[1] - c[1]), 1e-9), w = cross(a, b, c) / (l * l);
      if (w > wide) [wide, cut] = [w, i];
    }
    if (cut < 0) cut = 0;
    tri.push(ring[(cut + ring.length - 1) % ring.length][2], ring[cut][2], ring[(cut + 1) % ring.length][2]);
    ring.splice(cut, 1);
  }
  return [...tri, ...ring.map(p => p[2])];
}

function solid(path, { half, back, edge, place }, v, idx) {
  const front = contours(path).map(c => {
    const dir = inward(c);
    let ring;
    for (let k = 0; k <= RINGS + 1; k++) {
      const a = (Math.min(k, RINGS) / RINGS) * (Math.PI / 2), start = v.length / 7;
      const pts = k < RINGS ? inset(c, dir, edge * (1 - Math.sin(a))) : c;
      const z = (k > RINGS ? -half : half - edge * (1 - Math.cos(a))) - back;
      pts.forEach((p, i) => v.push(p[0], p[1], z, -dir[i][0] * Math.sin(a), -dir[i][1] * Math.sin(a), Math.cos(a), place(p[0], p[1])));
      if (k) c.forEach((_, i) => {
        const j = (i + 1) % c.length, w = start - c.length;
        idx.push(w + i, start + i, start + j, w + i, start + j, w + j);
      });
      else ring = pts.map((p, i) => [...p, start + i]);
    }
    return ring;
  });
  for (const i of fill(front)) idx.push(i);
}

let made;   // the hero and the footer share one mesh
export function mesh() {
  if (made) return made;
  const v = [], idx = [], clamp = t => Math.max(0.03, Math.min(0.97, t));   // stay clear of the border between the parts
  solid(HEAD, { half: 0.085, back: 0.045, edge: 6 * SCALE, place: (x, y) => clamp((x + 0.545) / 0.5 + (0.5 - y) * 0.12) }, v, idx);
  solid(LETTER, { half: 0.1, back: 0, edge: 3 * SCALE, place: (x, y) => 1 + clamp((x + 0.107) / 0.65 + (0.5 - y) * 0.22) }, v, idx);
  return (made = { v: new Float32Array(v), idx: new Uint16Array(idx) });
}
