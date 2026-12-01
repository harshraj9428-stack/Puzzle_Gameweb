/* =========================================================================
   SHARED HIDPI CANVAS HELPER & SMOOTH BEZIER ARROW RENDERER
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.Canvas = (() => {
  const { DIR } = window.ArrowDrift;

  /**
   * Configures a HiDPI 2D canvas without unnecessarily reallocating its
   * backing store when dimensions and devicePixelRatio have not changed.
   */
  function setupHiDPI(canvas) {
    const rect = canvas.getBoundingClientRect();
    const maxDpr = window.innerWidth < 768 ? 1.5 : 2;
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const targetW = Math.max(1, Math.round(rect.width * dpr));
    const targetH = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  function observeVisibility(element, onChange) {
    if (!element || !('IntersectionObserver' in window)) {
      onChange(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => onChange(entry.isIntersecting));
      },
      { rootMargin: '120px 0px', threshold: 0 }
    );
    obs.observe(element);
  }

  function isCoarsePointer() {
    return Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  }

  function drawRoundedArrow(c, points, dirKey, color, lineWidth, headLen, alpha = 1, glow = false) {
    if (!points || points.length === 0) return;

    c.save();
    c.globalAlpha = alpha;
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = lineWidth;
    c.lineCap = 'round';
    c.lineJoin = 'round';

    if (glow) {
      c.shadowColor = '#2563EB';
      c.shadowBlur = 16;
    }

    if (points.length >= 2) {
      c.beginPath();
      c.moveTo(points[0].x, points[0].y);
      if (points.length === 2) {
        c.lineTo(points[1].x, points[1].y);
      } else {
        for (let i = 1; i < points.length - 1; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          const next = points[i + 1];
          const lenPrev = Math.hypot(curr.x - prev.x, curr.y - prev.y) || 1;
          const lenNext = Math.hypot(next.x - curr.x, next.y - curr.y) || 1;
          const r = Math.min(14, Math.min(lenPrev, lenNext) * 0.45);
          const dx1 = (curr.x - prev.x) / lenPrev;
          const dy1 = (curr.y - prev.y) / lenPrev;
          const dx2 = (next.x - curr.x) / lenNext;
          const dy2 = (next.y - curr.y) / lenNext;
          c.lineTo(curr.x - dx1 * r, curr.y - dy1 * r);
          c.quadraticCurveTo(curr.x, curr.y, curr.x + dx2 * r, curr.y + dy2 * r);
        }
        c.lineTo(points[points.length - 1].x, points[points.length - 1].y);
      }
      c.stroke();
    }

    const head = points[points.length - 1];
    const d = DIR[dirKey];
    const angle = Math.atan2(d.dr, d.dc);
    c.translate(head.x, head.y);
    c.rotate(angle);
    c.beginPath();
    c.moveTo(headLen * 0.9, 0);
    c.lineTo(-headLen * 0.45, -headLen * 0.6);
    c.lineTo(-headLen * 0.45, headLen * 0.6);
    c.closePath();
    c.fill();
    c.restore();
  }

  function isArrowFree(arrow, allArrows, gridSize) {
    const occ = new Set();
    allArrows.forEach((a) => {
      a.cells.forEach((cell) => occ.add(`${cell.r},${cell.c}`));
    });
    const head = arrow.cells[arrow.cells.length - 1];
    const d = DIR[arrow.dir];
    let r = head.r + d.dr;
    let c = head.c + d.dc;
    while (r >= 0 && r < gridSize && c >= 0 && c < gridSize) {
      if (occ.has(`${r},${c}`)) return false;
      r += d.dr;
      c += d.dc;
    }
    return true;
  }

  return {
    setupHiDPI,
    observeVisibility,
    isCoarsePointer,
    drawRoundedArrow,
    isArrowFree,
  };
})();
