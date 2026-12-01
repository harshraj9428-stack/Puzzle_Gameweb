/* =========================================================================
   FULL-BLEED ANIMATED HERO BACKGROUND CANVAS (AUTONOMOUS PASTEL ARROWS)
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.HeroBg = (() => {
  const { DIR, Canvas } = window.ArrowDrift;
  const bgPalette = [
    'rgba(37, 99, 235, 0.13)',
    'rgba(13, 148, 136, 0.13)',
    'rgba(224, 90, 71, 0.12)',
  ];

  let bgCanvas = null;
  let bgCtx = null;
  let bgW = 1200;
  let bgH = 700;
  let mouseParX = 0;
  let mouseParY = 0;
  const bgRunners = [];
  let isVisible = true;
  let rafId = null;

  function spawnRunner() {
    const step = 36;
    const cols = Math.max(8, Math.floor(bgW / step));
    const rows = Math.max(6, Math.floor(bgH / step));
    const startC = Math.floor(Math.random() * cols);
    const startR = Math.floor(Math.random() * rows);
    const horizontal = Math.random() > 0.5;
    const dir1 = horizontal
      ? Math.random() > 0.5 ? 'RIGHT' : 'LEFT'
      : Math.random() > 0.5 ? 'DOWN' : 'UP';
    const dir2 = horizontal
      ? Math.random() > 0.5 ? 'DOWN' : 'UP'
      : Math.random() > 0.5 ? 'RIGHT' : 'LEFT';
    const len1 = 2 + Math.floor(Math.random() * 4);
    const len2 = 2 + Math.floor(Math.random() * 4);

    let cx = startC * step;
    let cy = startR * step;
    const pts = [{ x: cx, y: cy }];
    cx += DIR[dir1].dc * len1 * step;
    cy += DIR[dir1].dr * len1 * step;
    pts.push({ x: cx, y: cy });
    cx += DIR[dir2].dc * len2 * step;
    cy += DIR[dir2].dr * len2 * step;
    pts.push({ x: cx, y: cy });

    return {
      pts,
      dir: dir2,
      color: bgPalette[Math.floor(Math.random() * bgPalette.length)],
      progress: 0,
      speed: 0.0028 + Math.random() * 0.0022,
    };
  }

  function resize() {
    if (!bgCanvas || window.innerWidth <= 640) return;
    const res = Canvas.setupHiDPI(bgCanvas);
    bgCtx = res.ctx;
    bgW = res.w;
    bgH = res.h;
    const targetCount = window.innerWidth < 1024 ? 5 : 9;
    while (bgRunners.length < targetCount) {
      const runner = spawnRunner();
      runner.progress = Math.random();
      bgRunners.push(runner);
    }
    if (bgRunners.length > targetCount) {
      bgRunners.length = targetCount;
    }
  }

  function startLoop() {
    if (rafId || !bgCanvas || window.innerWidth <= 640 || document.hidden || !isVisible) return;
    rafId = requestAnimationFrame(render);
  }

  function render() {
    rafId = null;
    if (!bgCtx || window.innerWidth <= 640 || document.hidden || !isVisible) return;

    bgCtx.clearRect(0, 0, bgW, bgH);
    bgRunners.forEach((r, idx) => {
      r.progress += r.speed;
      if (r.progress >= 1) {
        bgRunners[idx] = spawnRunner();
        return;
      }
      const alpha = Math.sin(r.progress * Math.PI);
      const shift = r.progress * 65;
      const shiftedPts = r.pts.map((p) => ({
        x: p.x + DIR[r.dir].dc * shift + mouseParX * 0.6,
        y: p.y + DIR[r.dir].dr * shift + mouseParY * 0.6,
      }));
      Canvas.drawRoundedArrow(bgCtx, shiftedPts, r.dir, r.color, 5, 11, alpha);
    });

    rafId = requestAnimationFrame(render);
  }

  function init() {
    bgCanvas = document.getElementById('heroBgCanvas');
    if (!bgCanvas) return;

    window.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 900) return;
      mouseParX = (e.clientX / window.innerWidth - 0.5) * 14;
      mouseParY = (e.clientY / window.innerHeight - 0.5) * 14;
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) startLoop();
    });

    Canvas.observeVisibility(bgCanvas, (visible) => {
      isVisible = visible;
      if (visible) startLoop();
    });

    resize();
    startLoop();
  }

  return { init, resize: () => { resize(); startLoop(); } };
})();
