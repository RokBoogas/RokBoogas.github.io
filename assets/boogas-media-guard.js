/* BOOGAS Global Media Guard - Prevent image drag-to-save and right-click/long-press save menus */
(function () {
  if (window.__BOOGAS_MEDIA_GUARD__) return;
  window.__BOOGAS_MEDIA_GUARD__ = true;

  var MEDIA_MENU_SELECTOR = [
    'picture',
    '.boogas-polaroid__media',
    '.boogas-hero__stage',
    '.boogas-cat-card__media',
    '.boogas-collection-card__media',
    '.boogas-product-card__media',
    '.boogas-story-card__media',
    '.boogas-pdp-media',
    '.boogas-world-split__media',
    '.boogas-world-stage',
    '.boogas-character-card',
    '.boogas-story-cinema',
    '.boogas-wild-slide'
  ].join(', ');

  var DRAG_BLOCK_SELECTOR = [
    'picture',
    '[data-wild-track]',
    '[data-swipe-track]',
    '.boogas-card',
    '.boogas-collection-card',
    '.boogas-collection-card__media',
    '.boogas-hero',
    '.boogas-pdp-media',
    '.boogas-world-stage',
    '.boogas-character-card',
    '.boogas-story-cinema'
  ].join(', ');

  function markNonDraggable(img) {
    img.setAttribute('draggable', 'false');
    var parentLink = img.closest && img.closest('a');
    if (parentLink) {
      parentLink.setAttribute('draggable', 'false');
    }
  }

  function disableImgDrag(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.tagName === 'IMG') {
      markNonDraggable(root);
    }
    if (root.querySelectorAll) {
      root.querySelectorAll('img').forEach(markNonDraggable);
    }
  }

  function init() {
    disableImgDrag(document.documentElement);

    if (typeof MutationObserver === 'function' && document.body) {
      var observer = new MutationObserver(function (mutations) {
        mutations.forEach(function (m) {
          m.addedNodes.forEach(function (node) {
            disableImgDrag(node);
          });
        });
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  var dragOrigin = null;
  var suppressNextClick = false;
  var clearTimer = null;

  document.addEventListener(
    'pointerdown',
    function (e) {
      if (e.button && e.button !== 0) return;
      var target = e.target;
      if (!target || target.nodeType !== 1 || !target.closest) return;
      var mediaLink = target.closest('a[draggable="false"], .boogas-collection-card__media, .boogas-product-card__media');
      if (!mediaLink) {
        dragOrigin = null;
        return;
      }
      if (clearTimer) {
        clearTimeout(clearTimer);
        clearTimer = null;
      }
      suppressNextClick = false;
      dragOrigin = { x: e.clientX, y: e.clientY };
    },
    true
  );

  document.addEventListener(
    'pointermove',
    function (e) {
      if (!dragOrigin) return;
      if (Math.hypot(e.clientX - dragOrigin.x, e.clientY - dragOrigin.y) > 8) {
        suppressNextClick = true;
      }
    },
    true
  );

  function scheduleClear() {
    dragOrigin = null;
    if (!suppressNextClick) return;
    if (clearTimer) clearTimeout(clearTimer);
    clearTimer = window.setTimeout(function () {
      suppressNextClick = false;
      clearTimer = null;
    }, 80);
  }

  document.addEventListener('pointerup', scheduleClear, true);
  document.addEventListener('pointercancel', scheduleClear, true);

  document.addEventListener(
    'click',
    function (e) {
      if (!suppressNextClick) return;
      suppressNextClick = false;
      if (clearTimer) {
        clearTimeout(clearTimer);
        clearTimer = null;
      }
      var target = e.target;
      if (target && target.closest && target.closest('a')) {
        e.preventDefault();
        e.stopPropagation();
      }
    },
    true
  );

  document.addEventListener(
    'dragstart',
    function (e) {
      var target = e.target;
      if (!target || target.nodeType !== 1) return;
      if (
        target.tagName === 'IMG' ||
        (target.tagName === 'A' && target.querySelector && target.querySelector('img')) ||
        (target.closest && target.closest(DRAG_BLOCK_SELECTOR))
      ) {
        e.preventDefault();
      }
    },
    true
  );

  document.addEventListener(
    'contextmenu',
    function (e) {
      var target = e.target;
      if (!target || target.nodeType !== 1) return;
      if (target.tagName === 'IMG' || (target.closest && target.closest(MEDIA_MENU_SELECTOR))) {
        e.preventDefault();
      }
    },
    true
  );

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
