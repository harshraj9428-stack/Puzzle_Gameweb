/* =========================================================================
   INTERACTIVE SOUNDBOARD & ON-DEMAND WAVEFORM VISUALIZER
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.Soundboard = (() => {
  const { Audio, Canvas } = window.ArrowDrift;

  let canvas = null;
  let ctx = null;
  let width = 400;
  let height = 110;
  let waveEnergy = 0.08;
  let waveFreq = 0.04;
  let waveColor = '#2563EB';
  let wavePhase = 0;
  let rafId = null;

  function requestDraw() {
    if (!rafId && ctx) {
      rafId = requestAnimationFrame(render);
    }
  }

  function resize() {
    if (!canvas) return;
    const res = Canvas.setupHiDPI(canvas);
    ctx = res.ctx;
    width = res.w;
    height = res.h;
    requestDraw();
  }

  function trigger(type) {
    if (type === 'tap') {
      Audio.playTapSweep(2, true);
      waveEnergy = 0.95;
      waveFreq = 0.075;
      waveColor = '#2563EB';
    } else if (type === 'fail') {
      Audio.playFailBuzz(true);
      waveEnergy = 0.85;
      waveFreq = 0.03;
      waveColor = '#E05A47';
    } else if (type === 'win') {
      Audio.playWinArpeggio(true);
      waveEnergy = 1.0;
      waveFreq = 0.095;
      waveColor = '#0D9488';
    }
    requestDraw();
  }

  function render() {
    rafId = null;
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    wavePhase += 0.14;
    waveEnergy = Math.max(0.08, waveEnergy * 0.95);

    ctx.beginPath();
    ctx.strokeStyle = waveColor;
    ctx.lineWidth = 2.5;
    for (let x = 0; x <= width; x += 4) {
      const env = Math.sin((x / width) * Math.PI);
      const y = height / 2 + Math.sin(x * waveFreq + wavePhase) * (height * 0.36 * waveEnergy * env);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    if (waveEnergy > 0.085 && !document.hidden) {
      requestDraw();
    }
  }

  function init() {
    canvas = document.getElementById('waveformCanvas');
    if (!canvas) return;

    resize();
    document.querySelectorAll('[data-sound]').forEach((btn) => {
      btn.addEventListener('click', () => trigger(btn.getAttribute('data-sound')));
    });
  }

  return { init, resize, trigger };
})();
