/* =========================================================================
   bear/footer.js — the same bear alone behind the footer glass, on a
   transparent canvas. It turns toward the pointer and is drawn only when it
   moves.
   ========================================================================= */
import { LINE_NIGHT, calmMotion as still, kit, load, reader } from './gl.js';
import { BEAR_FS, BEAR_VS } from './shaders.js';

export function startFooterBear(canvas) {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power',
  });
  if (!gl) return;
  const bear = kit(gl)(BEAR_VS, BEAR_FS),
    { count } = load(gl),
    rgb = reader();
  const line = new Float32Array(LINE_NIGHT.map(rgb).flat());
  let W = 1,
    H = 1,
    yaw = 0.55,
    pitch = 0.05,
    wantYaw = 0.55,
    wantPitch = 0.05,
    raf = 0,
    visible = false;
  gl.useProgram(bear.p);
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.uniform3fv(bear.u('uG'), line);
  gl.uniform3fv(bear.u('uDeep'), rgb('--turquoise-900'));
  gl.uniform3fv(bear.u('uSkyC'), rgb('--turquoise-600'));
  gl.uniform3fv(bear.u('uSeaC'), rgb('--turquoise-900'));
  gl.uniform3fv(bear.u('uSunC'), rgb('--orange-300'));
  gl.uniform1f(bear.u('uDraw'), 1);
  function draw() {
    raf = 0;
    yaw += (wantYaw - yaw) * 0.07;
    pitch += (wantPitch - pitch) * 0.07;
    const wide = canvas.clientWidth >= 900,
      size = wide ? Math.min(H * 0.87, W * 0.48) : W * 0.92;
    gl.viewport(0, 0, W, H);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(bear.u('uRes'), W, H);
    gl.uniform2f(bear.u('uBase'), W * (wide ? 0.7 : 0.52), H * 0.02);
    gl.uniform1f(bear.u('uSize'), size);
    gl.uniform1f(bear.u('uYaw'), yaw);
    gl.uniform1f(bear.u('uPitch'), pitch);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
    if (Math.abs(wantYaw - yaw) + Math.abs(wantPitch - pitch) > 0.002) wake();
  }
  const wake = () => {
    if (!raf && visible) raf = requestAnimationFrame(draw);
  };
  new ResizeObserver(() => {
    const d = Math.min(devicePixelRatio || 1, 1.75);
    W = canvas.width = Math.max(1, (canvas.clientWidth * d) | 0);
    H = canvas.height = Math.max(1, (canvas.clientHeight * d) | 0);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    wake();
  }).observe(canvas);
  addEventListener(
    'pointermove',
    e => {
      if (still.matches) return;
      wantYaw = 0.5 + (e.clientX / innerWidth - 0.5) * 0.7;
      wantPitch = (e.clientY / innerHeight - 0.5) * 0.25;
      wake();
    },
    { passive: true },
  );
}
