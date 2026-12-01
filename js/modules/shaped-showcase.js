/* =========================================================================
   INTERACTIVE 6 SHAPED BOARDS SHOWCASE (ON-DEMAND RENDERING)
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.ShapedShowcase = (() => {
  const { DIR, SHAPED_DATA, Audio, Canvas } = window.ArrowDrift;

  let canvas = null;
  let sCtx = null;
  let sW = 400;
  let sH = 300;
  let currentKey = 'PADLOCK';
  let shapedArrows = [];
  let shapedAnimating = [];
  let shapedShake = null;
  let clearTimer = null;
  let rafId = null;

  function getLayout() {
    const gridSize = Math.min(sW, sH) * 0.84;
    const cell = gridSize / 7;
    const ox = (sW - gridSize) / 2;
    const oy = (sH - gridSize) / 2;
    return { gridSize, cell, ox, oy };
  }

  function requestDraw() {
    if (!rafId && sCtx) {
      rafId = requestAnimationFrame(render);
    }
  }

  function resize() {
    if (!canvas) return;
    const res = Canvas.setupHiDPI(canvas);
    sCtx = res.ctx;
    sW = res.w;
    sH = res.h;
    requestDraw();
  }

  function selectBoard(key) {
    clearTimeout(clearTimer);
    currentKey = key;
    document.querySelectorAll('.shape-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.key === key);
    });
    const data = SHAPED_DATA[key];
    const titleEl = document.getElementById('shapedTitle');
    const descEl = document.getElementById('shapeDesc');
    if (titleEl) titleEl.textContent = data.title;
    if (descEl) descEl.textContent = data.desc;

    shapedArrows = data.arrows.map((a) => ({ ...a, cells: a.cells.map((c) => ({ ...c })) }));
    shapedAnimating = [];
    shapedShake = null;
    requestDraw();
  }

  function animateClear() {
    clearTimeout(clearTimer);
    if (shapedArrows.length === 0) selectBoard(currentKey);

    function popNext() {
      if (shapedArrows.length === 0) {
        clearTimer = setTimeout(() => selectBoard(currentKey), 900);
        return;
      }
      const nextFreeIdx = shapedArrows.findIndex((a) => Canvas.isArrowFree(a, shapedArrows, 7));
      const idx = nextFreeIdx >= 0 ? nextFreeIdx : 0;
      const [arrow] = shapedArrows.splice(idx, 1);
      shapedAnimating.push({ arrow, startTime: performance.now() });
      requestDraw();
      clearTimer = setTimeout(popNext, 260);
    }

    popNext();
  }

  function handlePointerDown(e) {
    if (!canvas) return;
    clearTimeout(clearTimer);
    if (shapedArrows.length === 0) {
      selectBoard(currentKey);
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const { cell, ox, oy } = getLayout();

    let best = null;
    let bestDist = cell * (Canvas.isCoarsePointer() ? 0.68 : 0.56);
    for (const arrow of shapedArrows) {
      for (const c of arrow.cells) {
        const px = ox + (c.c + 0.5) * cell;
        const py = oy + (c.r + 0.5) * cell;
        const d = Math.hypot(x - px, y - py);
        if (d < bestDist) {
          bestDist = d;
          best = arrow;
        }
      }
    }

    if (!best) return;

    if (Canvas.isArrowFree(best, shapedArrows, 7)) {
      shapedArrows = shapedArrows.filter((a) => a.id !== best.id);
      shapedAnimating.push({ arrow: best, startTime: performance.now() });
      Audio.playTapSweep(1);
      requestDraw();
      if (shapedArrows.length === 0) {
        Audio.playWinArpeggio();
        clearTimer = setTimeout(() => selectBoard(currentKey), 1100);
      }
    } else {
      shapedShake = { id: best.id, startTime: performance.now() };
      Audio.playFailBuzz();
      requestDraw();
    }
  }

  function render(now) {
    rafId = null;
    if (!sCtx) return;
    sCtx.clearRect(0, 0, sW, sH);

    const { gridSize, cell, ox, oy } = getLayout();
    const mask = SHAPED_DATA[currentKey].mask;

    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 7; c++) {
        const x = ox + (c + 0.5) * cell;
        const y = oy + (r + 0.5) * cell;
        sCtx.fillStyle = mask[r][c] ? 'rgba(37, 99, 235, 0.28)' : 'rgba(15, 23, 42, 0.05)';
        sCtx.beginPath();
        sCtx.arc(x, y, mask[r][c] ? 3.2 : 1.6, 0, Math.PI * 2);
        sCtx.fill();
      }
    }

    const toPt = (c) => ({ x: ox + (c.c + 0.5) * cell, y: oy + (c.r + 0.5) * cell });
    const lw = Math.max(5, cell * 0.17);
    const hl = cell * 0.28;

    shapedArrows.forEach((a) => {
      let sx = 0;
      let col = a.color;
      if (shapedShake && shapedShake.id === a.id) {
        const el = now - shapedShake.startTime;
        if (el < 300) {
          sx = Math.sin(el * 0.07) * 5 * (1 - el / 300);
          col = '#EF4444';
        } else {
          shapedShake = null;
        }
      }
      const pts = a.cells.map((c) => {
        const p = toPt(c);
        return { x: p.x + sx, y: p.y };
      });
      Canvas.drawRoundedArrow(sCtx, pts, a.dir, col, lw, hl, 1);
    });

    shapedAnimating = shapedAnimating.filter((item) => {
      const t = Math.min(1, (now - item.startTime) / 300);
      const d = DIR[item.arrow.dir];
      const dist = t * t * gridSize * 1.1;
      const pts = item.arrow.cells.map((c) => {
        const p = toPt(c);
        return { x: p.x + d.dc * dist, y: p.y + d.dr * dist };
      });
      Canvas.drawRoundedArrow(sCtx, pts, item.arrow.dir, item.arrow.color, lw, hl, 1 - t);
      return t < 1;
    });

    if (shapedAnimating.length > 0 || shapedShake !== null) {
      requestDraw();
    }
  }

  function initTabs() {
    const wrap = document.getElementById('shapeTabs');
    if (!wrap) return;
    wrap.innerHTML = '';
    Object.keys(SHAPED_DATA).forEach((key, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shape-tab-btn ${idx === 0 ? 'active' : ''}`;
      btn.dataset.key = key;
      btn.innerHTML = `<span>${key.replace('_', ' ')}</span><span class="tag-num">0${idx + 1}</span>`;
      btn.addEventListener('click', () => selectBoard(key));
      wrap.appendChild(btn);
    });
  }

  function init() {
    canvas = document.getElementById('shapedBoardCanvas');
    if (!canvas) return;

    initTabs();
    resize();
    selectBoard('PADLOCK');

    canvas.addEventListener('pointerdown', handlePointerDown);
    document.getElementById('animateShapedBtn')?.addEventListener('click', animateClear);
  }

  return { init, resize };
})();
