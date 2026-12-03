(function () {
  'use strict';

  /* ==========================================================================
     1. STATE & SLIDE NAVIGATION CONTROLLER
     ========================================================================== */
  const appEl = document.getElementById('app');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const footerBar = document.getElementById('footerBar');
  const footerLinks = Array.from(footerBar.querySelectorAll('.footer-link[data-nav-section]'));
  const worksCounter = document.getElementById('worksCounter');
  const prevZone = document.getElementById('navPrevZone');
  const nextZone = document.getElementById('navNextZone');

  let currentIndex = 0;
  const totalSlides = slides.length;

  /**
   * Navigates to a specific slide index, updating theme tokens,
   * active slide visibility, and bottom-left footer highlight state.
   */
  function goToSlide(targetIndex) {
    const normalized = ((targetIndex % totalSlides) + totalSlides) % totalSlides;
    currentIndex = normalized;

    slides.forEach((slide, idx) => {
      slide.classList.toggle('is-active', idx === currentIndex);
    });

    const activeSlide = slides[currentIndex];
    const theme = activeSlide.dataset.theme || 'dark';
    const section = activeSlide.dataset.section || 'home';

    appEl.dataset.theme = theme;
    appEl.dataset.slide = String(currentIndex);

    // Update active state on the 3 main section links in footer
    footerLinks.forEach((link) => {
      link.classList.toggle('is-current', link.dataset.navSection === section);
    });

    // Show sequence indicator when viewing Select Works
    if (section === 'works') {
      const workNum = currentIndex - 2;
      const totalWorks = totalSlides - 3;
      worksCounter.textContent = `${workNum} / ${totalWorks}`;
      worksCounter.classList.add('is-visible');
    } else {
      worksCounter.classList.remove('is-visible');
    }

    // Reset vertical scroll position when switching slides
    appEl.scrollTop = 0;
    window.scrollTo(0, 0);
  }

  // Left / Right screen half click handlers
  prevZone.addEventListener('click', () => {
    if (currentIndex === 0) {
      goToSlide(1);
    } else {
      goToSlide(currentIndex - 1);
    }
  });

  nextZone.addEventListener('click', () => {
    goToSlide(currentIndex + 1);
  });

  // Bottom-left footer navigation click handlers
  footerBar.addEventListener('click', (event) => {
    const btn = event.target.closest('.footer-link');
    if (!btn) return;
    event.stopPropagation();
    const target = Number(btn.dataset.target);
    if (!Number.isNaN(target)) {
      goToSlide(target);
    }
  });

  // Left and Right arrow key navigation
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToSlide(currentIndex + 1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      if (currentIndex === 0) {
        goToSlide(1);
      } else {
        goToSlide(currentIndex - 1);
      }
    }
  });

  // Touch swipe support for mobile/tablet devices
  let touchStartX = null;
  let touchStartY = null;
  window.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchend', (e) => {
    if (touchStartX === null || touchStartY === null || e.changedTouches.length === 0) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    const deltaY = e.changedTouches[0].clientY - touchStartY;
    touchStartX = null;
    touchStartY = null;

    // Require clear horizontal swipe intent (prevents accidental triggers while scrolling vertically)
    if (Math.abs(deltaX) > 48 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      if (deltaX < 0) {
        goToSlide(currentIndex + 1);
      } else if (currentIndex === 0) {
        goToSlide(1);
      } else {
        goToSlide(currentIndex - 1);
      }
    }
  }, { passive: true });

  // Allow tapping anywhere on Home slide to enter portfolio on mobile
  appEl.addEventListener('click', (e) => {
    if (currentIndex === 0 && window.innerWidth < 800 && !e.target.closest('.footer-bar')) {
      goToSlide(1);
    }
  });

  // Initialize first slide state
  goToSlide(0);
})();