/* =========================================================================
   bear/hero.js — the Home hero: the 3D bear at the waterline, the sun behind
   it, the sky with its meridians, sea and beach.

   Pass 1 draws the bear into a multisampled texture; pass 2 paints everything
   else and mirrors the bear in the water. The vertical lines use the page
   frame (.wrap), so they meet the .rails below the hero. The theme toggle
   lowers the sun. Draws only while visible; a slow device first gets fewer
   pixels, then a still picture; reduced motion always gets a still picture.
   ========================================================================= */
import { MARK_DAY, MARK_NIGHT, calmMotion as still, kit, load, reader } from './gl.js';
import { BEAR_FS, BEAR_VS, QUAD_VS, SCENE_FS } from './shaders.js';

const isDark = () => (document.documentElement.dataset.theme === 'dark' ? 1 : 0);

/* Returns false when WebGL2 is not available. */
export function startHero(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return false;
  const program = kit(gl);
  const bear = program(BEAR_VS, BEAR_FS),
    scene = program(QUAD_VS, SCENE_FS),
    { vao, count } = load(gl),
    empty = gl.createVertexArray();

  const tex = gl.createTexture(),
    flat = gl.createFramebuffer(),
    multi = gl.createFramebuffer(),
    color = gl.createRenderbuffer(),
    depth = gl.createRenderbuffer();
  let W = 0,
    H = 0,
    place = {},
    scroll = 0,
    quality = 1,
    frozen = false,
    slow = 0,
    seen = 0;

  /* theme palettes, read from the tokens and blended while the sun moves */
  const rgb = reader();
  const day = {
    uSky0: '--paper',
    uSky1: '--turquoise-50',
    uSky2: '--turquoise-200',
    uSea0: '--turquoise-400',
    uSea1: '--turquoise-600',
    uShallow: '--turquoise-200',
    uFoam: '--white',
    uSand: '--paper',
    uWet: '--sand-300',
    uSunC: '--amber-300',
    uSunD: '--amber-500',
    uGrat: '--turquoise-600',
    uDeep: '--turquoise-900',
  };
  const night = {
    uSky0: '--abyss-950',
    uSky1: '--abyss-900',
    uSky2: '--abyss-700',
    uSea0: '--abyss-600',
    uSea1: '--abyss-900',
    uShallow: '--turquoise-900',
    uFoam: '--turquoise-300',
    uSand: '--abyss-950',
    uWet: '--abyss-900',
    uSunC: '--amber-300',
    uSunD: '--amber-500',
    uGrat: '--turquoise-200',
    uDeep: '--turquoise-900',
  };
  const names = Object.keys(day),
    A = names.map(n => rgb(day[n])),
    B = names.map(n => rgb(night[n])),
    GA = MARK_DAY.map(rgb),
    GB = MARK_NIGHT.map(rgb),
    mark = new Float32Array(12);
  let dusk = isDark(),
    target = dusk;

  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 1.75) * quality,
      r = canvas.getBoundingClientRect();
    W = canvas.width = Math.max(1, Math.round(r.width * dpr));
    H = canvas.height = Math.max(1, Math.round(r.height * dpr));
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, flat);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindRenderbuffer(gl.RENDERBUFFER, color);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, W, H);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT16, W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, multi);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, color);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    const asp = W / H,
      wide = r.width >= 900;
    if (wide) {
      const size = Math.min(0.54, asp * 0.31);
      place = { water: 0.3, shore: 0.08, x: asp * 0.735, size, sunR: size * 0.41, sunX: asp * 0.735 + size * 0.35 };
    } else {
      const text = canvas.parentElement.querySelector('.hero__text').getBoundingClientRect();
      const water = 0.2,
        room = 1 - (text.bottom - r.top) / r.height - water,
        size = Math.max(0.12, Math.min(room * 0.86, asp * 0.62));
      place = { water, shore: 0.05, x: asp * 0.47, size, sunR: size * 0.42, sunX: asp * 0.47 + size * 0.38 };
    }
    const f = canvas.parentElement.querySelector('.wrap').getBoundingClientRect(),
      real = devicePixelRatio || 1;
    place.w = r.width;
    place.cols = wide ? 2 : 1;
    place.col = (f.width / place.cols / 2 / r.width) * asp;
    place.mid = ((Math.round((f.left + f.width / 2) * real) / real - r.left + 0.5) / r.width) * asp;
    /* resizing clears the canvas, so draw in the same turn */
    cancelAnimationFrame(raf);
    frame(performance.now());
  }

  let yaw = 0.24,
    pitch = 0,
    wantYaw = 0.24,
    wantPitch = 0,
    start = 0,
    last = 0,
    raf = 0,
    visible = true;
  const ease = v => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);
  function frame(now) {
    raf = 0;
    if (!start) start = now;
    const gap = now - last,
      dt = Math.max(0, Math.min(50, gap)) / 1000;
    last = now;
    const t = (now - start) / 1000;
    /* slow device: first fewer pixels, then a still picture */
    if (!frozen && !still.matches && gap > 0) {
      seen++;
      if (gap > 45) slow++;
      if (seen === 24) {
        if (slow > 14) {
          if (quality === 1) {
            quality = 0.5;
            setTimeout(resize);
          } else frozen = true;
        }
        seen = slow = 0;
      }
    }
    const calm = still.matches || frozen;
    dusk = calm ? target : dusk + Math.sign(target - dusk) * Math.min(Math.abs(target - dusk), dt / 0.9);
    const k = ease(dusk),
      rise = calm ? 1 : Math.min(1, t / 2.6);
    yaw += (wantYaw - yaw) * Math.min(1, dt * 3);
    pitch += (wantPitch - pitch) * Math.min(1, dt * 3);
    const sway = calm ? 0 : Math.sin(t * 0.5) * 0.07;
    const set = prog =>
      names.forEach((n, i) => {
        const l = prog.u(n);
        if (l)
          gl.uniform3f(
            l,
            A[i][0] + (B[i][0] - A[i][0]) * k,
            A[i][1] + (B[i][1] - A[i][1]) * k,
            A[i][2] + (B[i][2] - A[i][2]) * k,
          );
      });
    const mixed = n => {
      const i = names.indexOf(n);
      return A[i].map((v, a) => v + (B[i][a] - v) * k);
    };

    gl.viewport(0, 0, W, H);
    gl.bindFramebuffer(gl.FRAMEBUFFER, multi);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(bear.p);
    set(bear);
    gl.uniform2f(bear.u('uRes'), W, H);
    gl.uniform2f(bear.u('uBase'), place.x * H, (place.water - place.size * 0.035) * H);
    gl.uniform1f(bear.u('uSize'), place.size * H);
    gl.uniform1f(bear.u('uYaw'), yaw + sway);
    gl.uniform1f(bear.u('uPitch'), pitch);
    gl.uniform1f(bear.u('uRise'), rise);
    gl.uniform1f(bear.u('uBob'), calm ? 0 : Math.sin(t * 0.9) * 0.01);
    for (let i = 0; i < 12; i++) mark[i] = GA[(i / 3) | 0][i % 3] * (1 - k) + GB[(i / 3) | 0][i % 3] * k;
    gl.uniform3fv(bear.u('uG'), mark);
    gl.uniform3fv(bear.u('uSkyC'), mixed('uSky1'));
    gl.uniform3fv(bear.u('uSeaC'), mixed('uSea0'));
    gl.bindVertexArray(vao);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multi);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, flat);
    gl.blitFramebuffer(0, 0, W, H, 0, 0, W, H, gl.COLOR_BUFFER_BIT, gl.NEAREST);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(scene.p);
    set(scene);
    gl.uniform2f(scene.u('uRes'), W, H);
    gl.uniform1f(scene.u('uTime'), calm ? 4 : t + 4);
    gl.uniform1f(scene.u('uNight'), k);
    gl.uniform1f(scene.u('uWater'), place.water);
    gl.uniform1f(scene.u('uShore'), place.shore);
    gl.uniform1f(scene.u('uSunR'), place.sunR);
    gl.uniform4f(scene.u('uGrid'), place.mid, place.col, H, place.cols);
    gl.uniform1f(scene.u('uLine'), W / place.w);
    gl.uniform1f(scene.u('uGrow'), calm ? 1 : ease(Math.min(1, t / 1.8)));
    const high = place.water + place.size * 0.62,
      low = place.water + place.sunR * 0.12;
    gl.uniform2f(scene.u('uSun'), place.sunX, high + (low - high) * k - scroll * place.size * 0.5);
    gl.bindVertexArray(empty);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!calm && visible) raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    if (!raf && visible) {
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  };

  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible) wake();
  }).observe(canvas);
  new MutationObserver(() => {
    target = isDark();
    wake();
  }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  addEventListener(
    'pointermove',
    e => {
      wantYaw = 0.16 + (e.clientX / innerWidth - 0.72) * 0.75;
      wantPitch = (e.clientY / innerHeight - 0.5) * 0.22;
    },
    { passive: true },
  );
  addEventListener('scroll', () => { scroll = Math.min(1, scrollY / innerHeight); }, { passive: true });
  still.addEventListener('change', wake);
  /* the bear sits under the text on small screens, so follow the text height */
  document.addEventListener('bearvil:translated', resize);
  document.fonts?.ready.then(resize);
  resize();
  wake();
  return true;
}
