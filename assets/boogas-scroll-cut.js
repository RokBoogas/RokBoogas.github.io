/* ==========================================================================
   BOOGAS WEB STUDIO - Dynamic Ground Cutout Under Sticky Scroll Progress Line
   Cleanly erases Nomad's rocky ledge strictly below the passing scroll line.
   ========================================================================== */
(() => {
  'use strict';

  let boundCleanup = null;

  function initScrollCut() {
    if (typeof boundCleanup === 'function') {
      boundCleanup();
      boundCleanup = null;
    }

    const header = document.querySelector('.boogas-header');
    const progressBar = header ? header.querySelector('[data-boogas-scroll-bar]') : null;
    const progressTrack = progressBar ? progressBar.closest('.boogas-scroll-progress') : null;
    const stage = header ? header.querySelector('[data-sun-stage]') : null;
    if (!header || !progressTrack || !stage) return;

    let rafId = 0;

    const updateCut = () => {
      rafId = 0;
      if (!header.classList.contains('is-scrolled')) {
        stage.style.setProperty('--boogas-ground-cut', '-220px');
        return;
      }

      const trackRect = progressTrack.getBoundingClientRect();
      const stageRect = stage.getBoundingClientRect();
      if (!trackRect.width || !stageRect.width) return;

      const doc = document.documentElement;
      const y = window.scrollY || window.pageYOffset || 0;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / max));
      const barRight = trackRect.left + trackRect.width * ratio;

      // Cut up to the vertical midline of the slim floating progress line
      const cutH = Math.max(0, stageRect.bottom - (trackRect.top + trackRect.height * 0.5));
      stage.style.setProperty('--boogas-ground-cut-h', cutH.toFixed(2) + 'px');

      if (barRight <= stageRect.left) {
        stage.style.setProperty('--boogas-ground-cut', '-220px');
      } else if (barRight >= stageRect.right) {
        stage.style.setProperty('--boogas-ground-cut', 'calc(100% + 220px)');
      } else {
        stage.style.setProperty('--boogas-ground-cut', (barRight - stageRect.left).toFixed(2) + 'px');
      }
    };

    const schedule = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateCut);
    };

    const onTransitionEnd = (e) => {
      if (e.propertyName === 'width' || e.propertyName === 'height' || e.propertyName === 'margin-top' || e.propertyName === 'min-height') {
        schedule();
      }
    };

    // Sync immediately and watch scroll/resize/header transition changes
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    stage.addEventListener('transitionend', onTransitionEnd);
    header.addEventListener('transitionend', onTransitionEnd);

    // Extra settle frame for CSS header shrink transition (260ms)
    const settleTimer = window.setTimeout(schedule, 300);

    boundCleanup = () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      stage.removeEventListener('transitionend', onTransitionEnd);
      header.removeEventListener('transitionend', onTransitionEnd);
      window.clearTimeout(settleTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollCut, { once: true });
  } else {
    initScrollCut();
  }
  document.addEventListener('shopify:section:load', initScrollCut);
})();
