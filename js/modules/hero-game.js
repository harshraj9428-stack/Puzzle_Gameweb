/* =========================================================================
   HERO ANDROID PHONE: AUTO-PLAY SHOWCASE + LIVE PLAYABLE PUZZLE ENGINE
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.HeroGame = (() => {
  const { DIR, HERO_PUZZLES, Audio, Canvas } = window.ArrowDrift;

  let canvas = null;
  let hCtx = null;
  let hSize = 300;
  let hCell = 60;
  let puzzleIdx = 0;
  let customLevelTitle = null;
  let isAutoMode = true;
  let hArrows = [];
  let hRemoved = [];
  let hAnimating = [];
  let hParticles = [];
  let hFloats = [];
  let hTapRipples = [];
  let hShake = null;
  let hLives = 3;
  let hMistakes = 0;
  let hHints = 0;
  let hCombo = 0;
  let hHighlightId = null;
  let hShowGuides = false;
  let hStatus = 'IN_PROGRESS';
  let autoStepTimer = null;
  let autoBlockedDemonstrated = false;
  let rafId = null;
  let isVisible = true;

  function requestDraw() {
    if (!rafId && hCtx && !document.hidden && isVisible) {
      rafId = requestAnimationFrame(render);
    }
  }

  function cellCenter(r, c) {
    return { x: (c + 0.5) * hCell, y: (r + 0.5) * hCell };
  }

  function resize() {
    if (!canvas) return;
    const res = Canvas.setupHiDPI(canvas);
    hCtx = res.ctx;
    hSize = res.w;
    hCell = hSize / HERO_PUZZLES[puzzleIdx].size;
  }

  function updateLevelPills() {
    document.querySelectorAll('[data-hero-level]').forEach((btn) => {
      const idx = Number(btn.getAttribute('data-hero-level'));
      btn.classList.toggle('active', idx === puzzleIdx);
    });
  }

  function updateHud() {
    const puz = HERO_PUZZLES[puzzleIdx];
    const levelNameEl = document.getElementById('hudLevelName');
    const tag = document.getElementById('hudModeTag');
    const remainingEl = document.getElementById('hudRemaining');
    const fillEl = document.getElementById('hudProgressFill');
    const heartsEl = document.getElementById('hudHearts');

    if (levelNameEl) levelNameEl.textContent = customLevelTitle || puz.name;
    if (tag) {
      tag.textContent = isAutoMode ? 'AUTO DEMO' : 'PLAY MODE';
      tag.classList.toggle('play-active', !isAutoMode);
    }
    if (remainingEl) {
      remainingEl.textContent = `${hArrows.length} arrow${hArrows.length === 1 ? '' : 's'} left`;
    }
    if (fillEl) {
      const pct = ((puz.arrows.length - hArrows.length) / puz.arrows.length) * 100;
      fillEl.style.width = `${pct}%`;
    }
    if (heartsEl) {
      heartsEl.innerHTML = '';
      for (let i = 0; i < 3; i++) {
        const active = i < hLives;
        heartsEl.innerHTML += `<svg width="16" height="16" viewBox="0 0 20 20" fill="${active ? '#E05A47' : '#E2E8F0'}"><path fill-rule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clip-rule="evenodd"/></svg>`;
      }
    }
    updateLevelPills();
  }

  function loadPuzzle(idx, titleOverride = null) {
    puzzleIdx = ((idx % HERO_PUZZLES.length) + HERO_PUZZLES.length) % HERO_PUZZLES.length;
    customLevelTitle = titleOverride;
    const puz = HERO_PUZZLES[puzzleIdx];

    hArrows = puz.arrows.map((a) => ({ ...a, cells: a.cells.map((c) => ({ ...c })) }));
    hRemoved = [];
    hAnimating = [];
    hParticles = [];
    hFloats = [];
    hTapRipples = [];
    hShake = null;
    hLives = 3;
    hMistakes = 0;
    hHints = 0;
    hCombo = 0;
    hHighlightId = null;
    hStatus = 'IN_PROGRESS';
    autoBlockedDemonstrated = false;

    const ov = document.getElementById('phoneOverlay');
    const st = document.getElementById('phoneStatus');
    if (ov) ov.classList.remove('show');
    if (st) {
      st.textContent = isAutoMode
        ? 'Watching live gameplay — tap any arrow to play!'
        : 'Your turn! Tap an arrow with a clear forward path.';
    }

    resize();
    updateHud();
    requestDraw();

    if (isAutoMode) scheduleAutoStep(850);
  }

  function switchToAutoMode() {
    isAutoMode = true;
    document.getElementById('btnModeAuto')?.classList.add('active');
    document.getElementById('btnModePlay')?.classList.remove('active');
    clearTimeout(autoStepTimer);
    loadPuzzle(puzzleIdx);
  }

  function switchToPlayMode(scrollToPhone = false) {
    isAutoMode = false;
    clearTimeout(autoStepTimer);
    document.getElementById('btnModeAuto')?.classList.remove('active');
    document.getElementById('btnModePlay')?.classList.add('active');
    const st = document.getElementById('phoneStatus');
    if (st) st.textContent = 'Your turn! Tap an arrow with a clear forward path.';
    updateHud();
    if (scrollToPhone) {
      document.getElementById('phoneStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  function playDailySeed(idx, levelNum) {
    isAutoMode = false;
    clearTimeout(autoStepTimer);
    document.getElementById('btnModeAuto')?.classList.remove('active');
    document.getElementById('btnModePlay')?.classList.add('active');
    loadPuzzle(idx, `Daily #${levelNum.toLocaleString()}`);
    document.getElementById('phoneStage')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function resetPuzzle() {
    clearTimeout(autoStepTimer);
    if (hStatus === 'LEVEL_COMPLETE' && !isAutoMode) {
      loadPuzzle(puzzleIdx + 1);
    } else {
      loadPuzzle(puzzleIdx, customLevelTitle);
    }
  }

  function showOverlay(isWin) {
    const ov = document.getElementById('phoneOverlay');
    const starsEl = document.getElementById('overlayStars');
    const title = document.getElementById('overlayTitle');
    const sub = document.getElementById('overlaySub');
    const btn = document.getElementById('overlayBtn');
    if (!ov) return;

    ov.classList.add('show');
    if (isWin) {
      const stars = hMistakes === 0 && hHints === 0 ? 3 : hMistakes <= 1 ? 2 : 1;
      starsEl.innerHTML = [0, 1, 2]
        .map(
          (i) =>
            `<svg width="26" height="26" viewBox="0 0 20 20" fill="${i < stars ? '#D97706' : '#E2E8F0'}"><path d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.07 3.29a1 1 0 00.95.69h3.46c.97 0 1.37 1.24.59 1.81l-2.8 2.03a1 1 0 00-.36 1.12l1.07 3.29c.3.92-.76 1.69-1.54 1.12l-2.8-2.03a1 1 0 00-1.18 0l-2.8 2.03c-.78.57-1.84-.2-1.54-1.12l1.07-3.29a1 1 0 00-.36-1.12L2.98 8.72c-.78-.57-.38-1.81.59-1.81h3.46a1 1 0 00.95-.69l1.07-3.29z"/></svg>`
        )
        .join('');
      title.textContent = 'Level Cleared!';
      sub.textContent = isAutoMode ? 'Loading next puzzle...' : `${stars} Stars • Tap to try next board`;
      btn.style.display = isAutoMode ? 'none' : 'inline-block';
      btn.textContent = 'Next Puzzle';

      if (isAutoMode) {
        clearTimeout(autoStepTimer);
        autoStepTimer = setTimeout(() => {
          if (isAutoMode) loadPuzzle(puzzleIdx + 1);
        }, 1550);
      }
    } else {
      starsEl.innerHTML = '<span style="font-size:1.5rem; color:var(--terracotta); font-weight:800;">✕</span>';
      title.textContent = 'Out of Lives!';
      sub.textContent = 'Use Sightlines or Hint to plan your moves.';
      btn.style.display = 'inline-block';
      btn.textContent = 'Try Again';
    }
  }

  function executeTap(arrow, fromAuto = false) {
    if (hStatus !== 'IN_PROGRESS') return;
    const gridN = HERO_PUZZLES[puzzleIdx].size;
    const head = arrow.cells[arrow.cells.length - 1];
    const pt = cellCenter(head.r, head.c);
    hTapRipples.push({ x: pt.x, y: pt.y, r: 6, alpha: 0.9 });

    if (Canvas.isArrowFree(arrow, hArrows, gridN)) {
      hArrows = hArrows.filter((a) => a.id !== arrow.id);
      hRemoved.push(arrow);
      hHighlightId = null;
      hCombo++;
      hAnimating.push({ arrow, startTime: performance.now() });

      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + (Math.random() - 0.5) * 0.25;
        const spd = 1.4 + Math.random() * 2.4;
        hParticles.push({
          x: pt.x,
          y: pt.y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: arrow.color,
          alpha: 1,
          size: 2.2 + Math.random() * 2.2,
        });
      }
      hFloats.push({ x: pt.x, y: pt.y - 8, text: hCombo > 1 ? `×${hCombo}` : '+1', alpha: 1 });

      if (!fromAuto) Audio.playTapSweep(hCombo);
      updateHud();
      requestDraw();

      if (hArrows.length === 0) {
        hStatus = 'LEVEL_COMPLETE';
        if (!fromAuto) Audio.playWinArpeggio();
        setTimeout(() => showOverlay(true), 320);
      } else if (isAutoMode) {
        scheduleAutoStep(780);
      }
    } else {
      if (!fromAuto) {
        hLives = Math.max(0, hLives - 1);
        hMistakes++;
        Audio.playFailBuzz();
      }
      hCombo = 0;
      hShake = { id: arrow.id, startTime: performance.now() };
      const st = document.getElementById('phoneStatus');
      if (st) {
        st.textContent = fromAuto
          ? 'Blocked arrow! Watch it clear the blocker next...'
          : 'Blocked! Clear the arrow in its forward path first.';
      }
      updateHud();
      requestDraw();

      if (hLives === 0 && !fromAuto) {
        hStatus = 'GAME_OVER';
        setTimeout(() => showOverlay(false), 350);
      } else if (isAutoMode) {
        scheduleAutoStep(900);
      }
    }
  }

  function scheduleAutoStep(delay) {
    clearTimeout(autoStepTimer);
    autoStepTimer = setTimeout(() => {
      if (!isAutoMode || hStatus !== 'IN_PROGRESS' || hArrows.length === 0) return;
      const gridN = HERO_PUZZLES[puzzleIdx].size;

      if (!autoBlockedDemonstrated && hArrows.length > 3) {
        const blocked = hArrows.find((a) => !Canvas.isArrowFree(a, hArrows, gridN));
        if (blocked) {
          autoBlockedDemonstrated = true;
          executeTap(blocked, true);
          return;
        }
      }

      const free = hArrows.find((a) => Canvas.isArrowFree(a, hArrows, gridN));
      if (free) executeTap(free, true);
    }, delay);
  }

  function undo() {
    if (isAutoMode) switchToPlayMode(false);
    if (hStatus !== 'IN_PROGRESS' || hRemoved.length === 0) return;
    hArrows.push(hRemoved.pop());
    hHighlightId = null;
    updateHud();
    requestDraw();
  }

  function hint() {
    if (isAutoMode) switchToPlayMode(false);
    if (hStatus !== 'IN_PROGRESS') return;
    const gridN = HERO_PUZZLES[puzzleIdx].size;
    const free = hArrows.find((a) => Canvas.isArrowFree(a, hArrows, gridN));
    if (free) {
      hHighlightId = free.id;
      hHints++;
      const st = document.getElementById('phoneStatus');
      if (st) st.textContent = 'Hint active — tap the glowing arrow!';
      requestDraw();
    }
  }

  function toggleGuides() {
    hShowGuides = !hShowGuides;
    document.getElementById('btnHeroGuides')?.classList.toggle('active', hShowGuides);
    requestDraw();
  }

  function toggleSound() {
    const enabled = Audio.setEnabled(!Audio.isEnabled());
    document.getElementById('btnHeroSound')?.classList.toggle('active', enabled);
    const onIcon = document.getElementById('heroSoundOn');
    const offIcon = document.getElementById('heroSoundOff');
    if (onIcon) onIcon.style.display = enabled ? 'block' : 'none';
    if (offIcon) offIcon.style.display = enabled ? 'none' : 'block';
  }

  function render(now) {
    rafId = null;
    if (!hCtx || document.hidden || !isVisible) return;
    hCtx.clearRect(0, 0, hSize, hSize);
    const puz = HERO_PUZZLES[puzzleIdx];
    const gridN = puz.size;

    // 1. GridDots
    hCtx.fillStyle = '#CBD5E1';
    for (let r = 0; r < gridN; r++) {
      for (let c = 0; c < gridN; c++) {
        if (puz.mask && !puz.mask[r][c]) continue;
        const pt = cellCenter(r, c);
        hCtx.beginPath();
        hCtx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
        hCtx.fill();
      }
    }

    // 2. Dashed Sightlines
    if (hShowGuides) {
      hCtx.save();
      hCtx.setLineDash([4, 4]);
      hCtx.lineWidth = 1.5;
      hCtx.strokeStyle = 'rgba(37, 99, 235, 0.28)';
      hArrows.forEach((a) => {
        const headCell = a.cells[a.cells.length - 1];
        const head = cellCenter(headCell.r, headCell.c);
        const d = DIR[a.dir];
        hCtx.beginPath();
        hCtx.moveTo(head.x, head.y);
        hCtx.lineTo(head.x + d.dc * hSize, head.y + d.dr * hSize);
        hCtx.stroke();
      });
      hCtx.restore();
    }

    // 3. Active Arrows
    const lw = Math.max(5.5, hCell * 0.14);
    const hl = hCell * 0.24;
    hArrows.forEach((a) => {
      let sx = 0;
      let col = a.color;
      if (hShake && hShake.id === a.id) {
        const el = now - hShake.startTime;
        if (el < 320) {
          sx = Math.sin(el * 0.07) * 6 * (1 - el / 320);
          col = '#EF4444';
        } else {
          hShake = null;
        }
      }
      const pts = a.cells.map((c) => {
        const pt = cellCenter(c.r, c.c);
        return { x: pt.x + sx, y: pt.y };
      });
      const glow = hHighlightId === a.id && Math.sin(now * 0.008) > -0.3;
      Canvas.drawRoundedArrow(hCtx, pts, a.dir, col, lw, hl, 1, glow);
    });

    // 4. Glide-out Animating Arrows
    hAnimating = hAnimating.filter((item) => {
      const t = Math.min(1, (now - item.startTime) / 280);
      const ease = t * t;
      const d = DIR[item.arrow.dir];
      const dist = ease * hSize * 1.15;
      const pts = item.arrow.cells.map((c) => {
        const pt = cellCenter(c.r, c.c);
        return { x: pt.x + d.dc * dist, y: pt.y + d.dr * dist };
      });
      Canvas.drawRoundedArrow(hCtx, pts, item.arrow.dir, item.arrow.color, lw, hl, 1 - t);
      return t < 1;
    });

    // 5. Tap Ripples
    hTapRipples = hTapRipples.filter((rp) => {
      rp.r += 1.6;
      rp.alpha -= 0.045;
      if (rp.alpha <= 0) return false;
      hCtx.save();
      hCtx.strokeStyle = `rgba(37, 99, 235, ${rp.alpha})`;
      hCtx.lineWidth = 2;
      hCtx.beginPath();
      hCtx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      hCtx.stroke();
      hCtx.restore();
      return true;
    });

    // 6. 16-Particle Bursts
    hParticles = hParticles.filter((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.alpha -= 0.032;
      if (p.alpha <= 0) return false;
      hCtx.save();
      hCtx.globalAlpha = p.alpha;
      hCtx.fillStyle = p.color;
      hCtx.beginPath();
      hCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      hCtx.fill();
      hCtx.restore();
      return true;
    });

    // 7. Floating Combo Popups
    hFloats = hFloats.filter((f) => {
      f.y -= 0.8;
      f.alpha -= 0.025;
      if (f.alpha <= 0) return false;
      hCtx.save();
      hCtx.globalAlpha = f.alpha;
      hCtx.fillStyle = '#0F172A';
      hCtx.font = '700 13px "Space Grotesk", sans-serif';
      hCtx.textAlign = 'center';
      hCtx.fillText(f.text, f.x, f.y);
      hCtx.restore();
      return true;
    });

    const needsNextFrame =
      hAnimating.length > 0 ||
      hParticles.length > 0 ||
      hFloats.length > 0 ||
      hTapRipples.length > 0 ||
      hShake !== null ||
      hHighlightId !== null;

    if (needsNextFrame) {
      requestDraw();
    }
  }

  function init() {
    canvas = document.getElementById('heroGameCanvas');
    if (!canvas) return;

    canvas.addEventListener('pointerdown', (e) => {
      if (isAutoMode) switchToPlayMode(false);
      if (hStatus !== 'IN_PROGRESS') return;
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      let best = null;
      let bestD = hCell * (Canvas.isCoarsePointer() ? 0.68 : 0.56);
      for (const a of hArrows) {
        for (const c of a.cells) {
          const pt = cellCenter(c.r, c.c);
          const d = Math.hypot(x - pt.x, y - pt.y);
          if (d < bestD) {
            bestD = d;
            best = a;
          }
        }
      }
      if (best) executeTap(best, false);
    });

    document.getElementById('btnModeAuto')?.addEventListener('click', switchToAutoMode);
    document.getElementById('btnModePlay')?.addEventListener('click', () => switchToPlayMode(false));
    document.getElementById('heroPlayDemoBtn')?.addEventListener('click', () => switchToPlayMode(true));
    document.getElementById('overlayBtn')?.addEventListener('click', resetPuzzle);
    document.getElementById('btnHeroUndo')?.addEventListener('click', undo);
    document.getElementById('btnHeroHint')?.addEventListener('click', hint);
    document.getElementById('btnHeroGuides')?.addEventListener('click', toggleGuides);
    document.getElementById('btnHeroSound')?.addEventListener('click', toggleSound);
    document.getElementById('btnHeroReset')?.addEventListener('click', resetPuzzle);

    document.querySelectorAll('[data-hero-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-hero-level'));
        clearTimeout(autoStepTimer);
        loadPuzzle(idx);
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && isVisible) requestDraw();
    });

    Canvas.observeVisibility(canvas, (visible) => {
      isVisible = visible;
      if (visible) requestDraw();
    });

    loadPuzzle(0);
  }

  return { init, resize: () => { resize(); requestDraw(); }, playDailySeed };
})();
