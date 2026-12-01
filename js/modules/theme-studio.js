/* =========================================================================
   LIVE THEME & ACCESSIBILITY STUDIO (LIGHT / DARK / WONG + ZOOM + SIGHTLINES)
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.ThemeStudio = (() => {
  const { DIR, Canvas } = window.ArrowDrift;

  let canvas = null;
  let studioTheme = 'light';
  let studioZoom = 1.0;
  let studioGuides = false;

  const demoArrows = [
    { cells: [{ r: 3, c: 0 }, { r: 2, c: 0 }, { r: 2, c: 1 }], dir: 'RIGHT', wong: '#0072B2' },
    { cells: [{ r: 1, c: 2 }, { r: 0, c: 2 }], dir: 'UP', wong: '#E69F00' },
    { cells: [{ r: 2, c: 4 }, { r: 2, c: 3 }, { r: 3, c: 3 }], dir: 'DOWN', wong: '#009E73' },
    { cells: [{ r: 0, c: 4 }, { r: 0, c: 5 }], dir: 'RIGHT', wong: '#D55E00' },
  ];

  function render() {
    if (!canvas) return;
    const { ctx: c, w, h } = Canvas.setupHiDPI(canvas);
    const wrap = document.getElementById('studioCanvasWrap');
    const bg = studioTheme === 'dark' ? '#0F172A' : '#FFFFFF';
    if (wrap) wrap.style.backgroundColor = bg;

    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);

    c.save();
    c.translate(w / 2, h / 2);
    c.scale(studioZoom, studioZoom);
    c.translate(-w / 2, -h / 2);

    const cols = 6;
    const rows = 4;
    const cell = Math.min(w / (cols + 1), h / (rows + 0.6));
    const ox = (w - cols * cell) / 2;
    const oy = (h - rows * cell) / 2;

    c.fillStyle = studioTheme === 'dark' ? '#334155' : '#CBD5E1';
    for (let r = 0; r < rows; r++) {
      for (let col = 0; col < cols; col++) {
        c.beginPath();
        c.arc(ox + (col + 0.5) * cell, oy + (r + 0.5) * cell, 2.2, 0, Math.PI * 2);
        c.fill();
      }
    }

    const toPt = (cellObj) => ({
      x: ox + (cellObj.c + 0.5) * cell,
      y: oy + (cellObj.r + 0.5) * cell,
    });

    if (studioGuides) {
      c.save();
      c.setLineDash([4, 4]);
      c.lineWidth = 1.4;
      c.strokeStyle = studioTheme === 'dark' ? 'rgba(96, 165, 250, 0.4)' : 'rgba(37, 99, 235, 0.35)';
      demoArrows.forEach((a) => {
        const head = toPt(a.cells[a.cells.length - 1]);
        const d = DIR[a.dir];
        c.beginPath();
        c.moveTo(head.x, head.y);
        c.lineTo(head.x + d.dc * w, head.y + d.dr * h);
        c.stroke();
      });
      c.restore();
    }

    demoArrows.forEach((a) => {
      const col = studioTheme === 'wong' ? a.wong : studioTheme === 'dark' ? '#F8FAFC' : '#111827';
      Canvas.drawRoundedArrow(c, a.cells.map(toPt), a.dir, col, Math.max(4.5, cell * 0.14), cell * 0.25, 1);
    });

    c.restore();
  }

  function init() {
    canvas = document.getElementById('themeStudioCanvas');
    if (!canvas) return;

    document.querySelectorAll('#themeSwitcher [data-theme]').forEach((btn) => {
      btn.addEventListener('click', () => {
        studioTheme = btn.getAttribute('data-theme');
        document.querySelectorAll('#themeSwitcher [data-theme]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        render();
      });
    });

    const zoomSlider = document.getElementById('studioZoomSlider');
    const zoomLabel = document.getElementById('zoomValLabel');
    if (zoomSlider) {
      zoomSlider.addEventListener('input', () => {
        studioZoom = parseFloat(zoomSlider.value);
        if (zoomLabel) zoomLabel.textContent = `${studioZoom.toFixed(1)}×`;
        render();
      });
    }

    const guidesBtn = document.getElementById('studioGuidesBtn');
    if (guidesBtn) {
      guidesBtn.addEventListener('click', () => {
        studioGuides = !studioGuides;
        guidesBtn.textContent = `Sightlines: ${studioGuides ? 'On' : 'Off'}`;
        guidesBtn.classList.toggle('active', studioGuides);
        render();
      });
    }

    render();
  }

  return { init, render };
})();
