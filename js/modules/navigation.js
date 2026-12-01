/* =========================================================================
   NAVIGATION BAR, MOBILE DRAWER & SCROLL SPY
   ========================================================================= */
window.ArrowDrift = window.ArrowDrift || {};

window.ArrowDrift.Navigation = (() => {
  function init() {
    const menuBtn = document.getElementById('navMenuBtn');
    const drawer = document.getElementById('mobileDrawer');
    const navLinks = Array.from(document.querySelectorAll('.nav-links a'));

    if (menuBtn && drawer) {
      const closeDrawer = () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      };

      menuBtn.addEventListener('click', () => {
        const isOpen = drawer.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(isOpen));
      });

      drawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeDrawer);
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && drawer.classList.contains('open')) {
          closeDrawer();
          menuBtn.focus();
        }
      });

      document.addEventListener('click', (e) => {
        if (
          drawer.classList.contains('open') &&
          !drawer.contains(e.target) &&
          !menuBtn.contains(e.target)
        ) {
          closeDrawer();
        }
      });
    }

    // Highlight active section in desktop navbar
    const sections = ['features', 'shaped-boards', 'progression', 'download']
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            navLinks.forEach((a) => {
              a.classList.toggle('active', a.getAttribute('href') === `#${id}`);
            });
          });
        },
        { rootMargin: '-35% 0px -55% 0px', threshold: 0 }
      );
      sections.forEach((sec) => spy.observe(sec));
    }
  }

  return { init };
})();
