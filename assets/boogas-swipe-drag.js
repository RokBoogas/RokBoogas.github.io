/* ==========================================================================
   BOOGAS WEB STUDIO - Smooth Pointer Drag & Touch Swipe for Collection Rail
   Works even when dragging directly on card photos or links; keeps taps clean.
   ========================================================================== */
(() => {
  'use strict';

  const TRACK_SELECTOR = '.boogas-collection-rail, [data-swipe-track]';
  const CARD_SELECTOR = '[data-swipe-card], .boogas-collection-card';

  function getCards(track) {
    return Array.from(track.querySelectorAll(CARD_SELECTOR));
  }

  function getCardOffset(track, card) {
    const trackRect = track.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    return Math.max(0, track.scrollLeft + (cardRect.left - trackRect.left));
  }

  function findNearestIndex(track, cards) {
    const current = track.scrollLeft;
    let bestIdx = 0;
    let bestDist = Infinity;
    cards.forEach((card, idx) => {
      const dist = Math.abs(getCardOffset(track, card) - current);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }

  function syncDots(track, idx) {
    const rail = track.closest('boogas-swipe-rail');
    if (!rail) return;
    rail.activeIdx = idx;
    rail.querySelectorAll('[data-swipe-dot]').forEach((dot, i) => {
      dot.classList.toggle('is-active', i === idx);
      dot.setAttribute('aria-selected', String(i === idx));
    });
  }

  function findActiveIndex(track, cards) {
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    if (track.scrollLeft <= 8) return 0;
    if (maxScroll > 0 && track.scrollLeft >= maxScroll - 8) return cards.length - 1;
    const trackRect = track.getBoundingClientRect();
    const trackCenter = trackRect.left + trackRect.width * 0.5;
    let bestIdx = 0;
    let bestDist = Infinity;
    cards.forEach((card, idx) => {
      const r = card.getBoundingClientRect();
      const dist = Math.abs(r.left + r.width * 0.5 - trackCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }

  function scrollToIndex(track, cards, idx) {
    const clamped = Math.max(0, Math.min(cards.length - 1, idx));
    const card = cards[clamped];
    if (!card) return;
    const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const target = Math.min(maxScroll, getCardOffset(track, card));
    track.scrollTo({ left: target, behavior: 'smooth' });
    syncDots(track, clamped);
  }

  function isScrollable(track) {
    return track.scrollWidth > track.clientWidth + 4;
  }

  function bindTrack(track) {
    if (!track || track.dataset.swipeDragBound === '1') return;
    track.dataset.swipeDragBound = '1';

    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let startScrollLeft = 0;
    let lastX = 0;
    let lastTime = 0;
    let vx = 0;
    let startIdx = 0;
    let isDragging = false;
    let axisLocked = null;
    let suppressClick = false;
    let suppressTimer = null;

    const clearSuppress = () => {
      if (suppressTimer) {
        window.clearTimeout(suppressTimer);
        suppressTimer = null;
      }
      suppressTimer = window.setTimeout(() => {
        suppressClick = false;
        suppressTimer = null;
      }, 150);
    };

    const onPointerMove = (e) => {
      if (pointerId === null || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!axisLocked) {
        if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        axisLocked = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
        if (axisLocked === 'y') {
          pointerId = null;
          return;
        }
      }

      if (!isDragging) {
        isDragging = true;
        track.classList.add('is-dragging');
      }

      const now = performance.now();
      const dt = Math.max(1, now - lastTime);
      vx = (e.clientX - lastX) / dt;
      lastX = e.clientX;
      lastTime = now;

      e.preventDefault();
      track.scrollLeft = startScrollLeft - dx;
    };

    const finishDrag = (e) => {
      if (pointerId === null || (e && e.pointerId !== pointerId)) return;
      const dx = e ? e.clientX - startX : 0;
      const wasDragging = isDragging;
      pointerId = null;
      isDragging = false;
      axisLocked = null;
      track.classList.remove('is-dragging');

      if (!wasDragging) return;

      suppressClick = true;
      clearSuppress();

      const cards = getCards(track);
      if (!cards.length) return;

      let targetIdx = findNearestIndex(track, cards);
      if (dx < -36 || vx < -0.35) {
        targetIdx = Math.min(cards.length - 1, Math.max(targetIdx, startIdx + 1));
      } else if (dx > 36 || vx > 0.35) {
        targetIdx = Math.max(0, Math.min(targetIdx, startIdx - 1));
      }
      scrollToIndex(track, cards, targetIdx);
    };

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      if (e.button !== 0) return;
      if (!isScrollable(track)) return;

      const cards = getCards(track);
      if (!cards.length) return;

      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastTime = performance.now();
      vx = 0;
      startScrollLeft = track.scrollLeft;
      startIdx = findNearestIndex(track, cards);
      isDragging = false;
      axisLocked = null;
    });

    window.addEventListener('pointermove', onPointerMove, { passive: false });
    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);

    // Suppress click only right after a real drag so normal taps navigate cleanly
    track.addEventListener(
      'click',
      (e) => {
        if (!suppressClick) return;
        suppressClick = false;
        if (suppressTimer) {
          window.clearTimeout(suppressTimer);
          suppressTimer = null;
        }
        e.preventDefault();
        e.stopPropagation();
      },
      true
    );

    // 1:1 finger dragging on mobile touch with horizontal axis lock and snap
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartScroll = 0;
    let touchLastX = 0;
    let touchLastTime = 0;
    let touchVx = 0;
    let touchStartIdx = 0;
    let touchAxis = null;
    let touchDragging = false;
    let touchActive = false;

    track.addEventListener(
      'touchstart',
      (e) => {
        if (!isScrollable(track) || e.touches.length !== 1) {
          touchActive = false;
          return;
        }
        const cards = getCards(track);
        if (!cards.length) return;
        touchActive = true;
        touchDragging = false;
        touchAxis = null;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        touchLastX = touchStartX;
        touchLastTime = performance.now();
        touchVx = 0;
        touchStartScroll = track.scrollLeft;
        touchStartIdx = findNearestIndex(track, cards);
      },
      { passive: true }
    );

    track.addEventListener(
      'touchmove',
      (e) => {
        if (!touchActive || !e.touches.length) return;
        const cx = e.touches[0].clientX;
        const cy = e.touches[0].clientY;
        const dx = cx - touchStartX;
        const dy = cy - touchStartY;

        if (!touchAxis) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          touchAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
          if (touchAxis === 'y') {
            touchActive = false;
            return;
          }
        }

        if (!touchDragging) {
          touchDragging = true;
          track.classList.add('is-dragging');
        }

        const now = performance.now();
        const dt = Math.max(1, now - touchLastTime);
        touchVx = (cx - touchLastX) / dt;
        touchLastX = cx;
        touchLastTime = now;

        if (e.cancelable) e.preventDefault();
        track.scrollLeft = touchStartScroll - dx;
      },
      { passive: false }
    );

    const endTouchDrag = (e) => {
      if (!touchActive) return;
      const wasDragging = touchDragging;
      const endX = e && e.changedTouches && e.changedTouches.length ? e.changedTouches[0].clientX : touchLastX;
      const dx = endX - touchStartX;
      touchActive = false;
      touchDragging = false;
      touchAxis = null;
      track.classList.remove('is-dragging');

      if (!wasDragging) return;
      suppressClick = true;
      clearSuppress();

      const cards = getCards(track);
      if (!cards.length) return;
      let targetIdx = findNearestIndex(track, cards);
      if (dx < -32 || touchVx < -0.3) {
        targetIdx = Math.min(cards.length - 1, Math.max(targetIdx, touchStartIdx + 1));
      } else if (dx > 32 || touchVx > 0.3) {
        targetIdx = Math.max(0, Math.min(targetIdx, touchStartIdx - 1));
      }
      scrollToIndex(track, cards, targetIdx);
    };

    track.addEventListener('touchend', endTouchDrag, { passive: true });
    track.addEventListener('touchcancel', endTouchDrag, { passive: true });

    // Override edge-case active dot sync after scroll settles (runs after 60ms theme listener)
    let dotTimer = null;
    track.addEventListener(
      'scroll',
      () => {
        if (!isScrollable(track)) return;
        if (dotTimer) window.clearTimeout(dotTimer);
        dotTimer = window.setTimeout(() => {
          const cards = getCards(track);
          if (!cards.length) return;
          syncDots(track, findActiveIndex(track, cards));
        }, 90);
      },
      { passive: true }
    );
  }

  function initAll() {
    document.querySelectorAll(TRACK_SELECTOR).forEach(bindTrack);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll, { once: true });
  } else {
    initAll();
  }
  document.addEventListener('shopify:section:load', initAll);
})();
