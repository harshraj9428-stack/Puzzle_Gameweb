/* =========================================================================
   WEB AUDIO API SYNTHESIZER (Matches ArrowDrift SoundManager)
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.Audio = (() => {
  let audioCtx = null;
  let heroSoundEnabled = true;

  function getCtx() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function isEnabled() {
    return heroSoundEnabled;
  }

  function setEnabled(val) {
    heroSoundEnabled = Boolean(val);
    return heroSoundEnabled;
  }

  function playTapSweep(combo = 0, force = false) {
    if (!force && !heroSoundEnabled) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const shift = Math.min(combo * 36, 240);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440 + shift, now);
    osc.frequency.exponentialRampToValueAtTime(880 + shift, now + 0.08);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  function playFailBuzz(force = false) {
    if (!force && !heroSoundEnabled) return;
    const ctx = getCtx();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.linearRampToValueAtTime(120, now + 0.12);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.125);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  function playWinArpeggio(force = false) {
    if (!force && !heroSoundEnabled) return;
    const ctx = getCtx();
    if (!ctx) return;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
    });
  }

  return {
    isEnabled,
    setEnabled,
    playTapSweep,
    playFailBuzz,
    playWinArpeggio,
  };
})();
