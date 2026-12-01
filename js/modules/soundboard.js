/* =========================================================================
   INTERACTIVE SOUNDBOARD & LIVE DAMPED WAVEFORM VISUALIZER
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
  let rafStarted = false;

  function resize() {
    if (!canvas) return;
    const res = Canvas.setupHiDPI(canvas);
    ctx = res.ctx;
    width = res.w;
    height = res.h;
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
  }

  function render() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    wavePhase += 0.12;
    waveEnergy = Math.max(0.08, waveEnergy * 0.96);

    ctx.beginPath();
    ctx.strokeStyle = waveColor;
    ctx.lineWidth = 2.5;
    for (let x = 0; x <= width; x += 3) {
      const env = Math.sin((x / width) * Math.PI);
      const y = height / 2 + Math.sin(x * waveFreq + wavePhase) * (height * 0.36 * waveEnergy * env);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    requestAnimationFrame(render);
  }

  function init() {
    canvas = document.getElementById('waveformCanvas');
    if (!canvas) return;

    resize();
    document.querySelectorAll('[data-sound]').forEach((btn) => {
      btn.addEventListener('click', () => trigger(btn.getAttribute('data-sound')));
    });

    if (!rafStarted) {
      rafStarted = true;
      requestAnimationFrame(render);
    }
  }

  return { init, resize, trigger };
})();
