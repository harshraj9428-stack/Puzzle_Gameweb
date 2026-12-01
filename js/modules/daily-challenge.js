/* =========================================================================
   DAILY CHALLENGE SEED & LIVE WEEKDAY STREAK CALENDAR
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.DailyChallenge = (() => {
  const { getDailySeedInfo, HeroGame } = window.ArrowDrift;

  function init() {
    const info = getDailySeedInfo(new Date());
    const pillText = document.getElementById('dailySeedText');
    if (pillText) {
      pillText.textContent = `Level #${info.levelNumber.toLocaleString()} • ${info.dateKey}`;
    }

    const strip = document.getElementById('dailyCalendarStrip');
    if (strip) {
      const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
      // JS getDay(): 0 = Sun, 1 = Mon ... 6 = Sat -> convert to Mon=0..Sun=6
      const jsDay = new Date().getDay();
      const todayIdx = jsDay === 0 ? 6 : jsDay - 1;

      strip.innerHTML = '';
      labels.forEach((lbl, idx) => {
        const cell = document.createElement('div');
        if (idx < todayIdx) {
          cell.className = 'cal-day done';
          cell.innerHTML = `<span>${lbl}</span><span>✓</span>`;
        } else if (idx === todayIdx) {
          cell.className = 'cal-day today';
          cell.innerHTML = `<span>${lbl}</span><span>★</span>`;
        } else {
          cell.className = 'cal-day';
          cell.innerHTML = `<span>${lbl}</span><span>•</span>`;
        }
        strip.appendChild(cell);
      });
    }

    const playDailyBtn = document.getElementById('playDailySeedBtn');
    if (playDailyBtn && HeroGame) {
      playDailyBtn.addEventListener('click', () => {
        HeroGame.playDailySeed(info.puzzleIndex, info.levelNumber);
      });
    }
  }

  return { init };
})();
