/* =========================================================================
   ARROWDRIFT APPLICATION BOOTSTRAPPER
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

(() => {
  const {
    Navigation,
    Download,
    HeroBg,
    HeroGame,
    ShapedShowcase,
    ThemeStudio,
    DailyChallenge,
    Soundboard,
  } = window.ArrowDrift;

  function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    if (window.innerWidth <= 768 || !('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('visible'));
      return;
    }

    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '60px 0px', threshold: 0.04 }
    );
    items.forEach((el) => obs.observe(el));
  }

  function initPhoneTilt() {
    if (window.ArrowDrift.Canvas?.isCoarsePointer()) return;
    const phoneStage = document.getElementById('phoneStage');
    const phoneTilt = document.getElementById('phoneTiltWrap');
    if (!phoneStage || !phoneTilt) return;

    phoneStage.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 900) return;
      const rect = phoneStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      phoneTilt.style.transform = `rotateY(${nx * 10}deg) rotateX(${-ny * 10}deg)`;
    });

    phoneStage.addEventListener('mouseleave', () => {
      phoneTilt.style.transform = 'rotateY(0deg) rotateX(0deg)';
    });
  }

  function bootstrap() {
    initScrollReveal();
    initPhoneTilt();
    Navigation.init();
    Download.init();
    HeroBg.init();
    HeroGame.init();
    ShapedShowcase.init();
    ThemeStudio.init();
    DailyChallenge.init();
    Soundboard.init();

    window.addEventListener('resize', () => {
      HeroBg.resize();
      HeroGame.resize();
      ShapedShowcase.resize();
      ThemeStudio.render();
      Soundboard.resize();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }
})();
