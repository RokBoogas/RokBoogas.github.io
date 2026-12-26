/* ==========================================================================
   BOOGAS SELECT - Custom Accessible Dropdowns for Pill & Field Selects
   ========================================================================== */
(function () {
  'use strict';

  if (window.BoogasSelect) return;

  var CHEVRON_SVG = '<svg class="boogas-select__chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>';
  var CHECK_SVG = '<svg class="boogas-select__check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.2 8.4l3 3 6.6-6.8"/></svg>';

  var openInstance = null;

  function closeOpen() {
    if (openInstance) {
      openInstance.close(false);
      openInstance = null;
    }
  }

  function extractCardTitle(card) {
    var el = card.querySelector('.boogas-product-card__title') ||
      card.querySelector('h2, h3') ||
      card.querySelector('a:not(.boogas-product-card__media)');
    return (el ? el.textContent : card.textContent || '').trim().toLowerCase();
  }

  function extractCardPrice(card) {
    var attr = card.getAttribute('data-price');
    if (attr !== null && attr !== '') {
      var parsedAttr = parseFloat(attr);
      if (!isNaN(parsedAttr)) return parsedAttr;
    }
    var priceEl = card.querySelector('.boogas-product-card__price, .boogas-price, [data-price]');
    var txt = priceEl ? priceEl.textContent : '';
    var match = String(txt || '').replace(/,/g, '.').match(/\d+(?:\.\d+)?/);
    return match ? parseFloat(match[0]) : 0;
  }

  function applyClientSort(sortValue) {
    var grid = document.querySelector('.boogas-product-grid');
    if (!grid) return false;
    var cards = Array.prototype.slice.call(grid.children);
    if (!cards.length) return false;

    cards.forEach(function (card, i) {
      if (!card.hasAttribute('data-boogas-orig-idx')) {
        card.setAttribute('data-boogas-orig-idx', String(i));
      }
    });

    cards.sort(function (a, b) {
      if (sortValue === 'title-ascending') {
        return extractCardTitle(a).localeCompare(extractCardTitle(b));
      }
      if (sortValue === 'title-descending') {
        return extractCardTitle(b).localeCompare(extractCardTitle(a));
      }
      if (sortValue === 'price-ascending') {
        return extractCardPrice(a) - extractCardPrice(b);
      }
      if (sortValue === 'price-descending') {
        return extractCardPrice(b) - extractCardPrice(a);
      }
      var idxA = parseInt(a.getAttribute('data-boogas-orig-idx') || '0', 10);
      var idxB = parseInt(b.getAttribute('data-boogas-orig-idx') || '0', 10);
      return idxA - idxB;
    });

    cards.forEach(function (card) {
      grid.appendChild(card);
    });

    try {
      var url = new URL(window.location.href);
      if (sortValue === 'featured') {
        url.searchParams.delete('sort_by');
      } else {
        url.searchParams.set('sort_by', sortValue);
      }
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    } catch (_err) {
      /* ignore */
    }
    return true;
  }

  function handleSortChange(selectEl) {
    var value = selectEl.value;
    var hasPagination = Boolean(document.querySelector('nav[aria-label="Pagination"]'));
    var isPreviewHost =
      window.location.hostname === '127.0.0.1' ||
      window.location.hostname === 'localhost' ||
      window.location.hostname.slice(-10) === '.github.io';

    if (isPreviewHost && !hasPagination && applyClientSort(value)) {
      return;
    }

    if (selectEl.form) {
      selectEl.form.submit();
    }
  }

  function buildInstance(nativeSelect) {
    var variant = nativeSelect.getAttribute('data-boogas-select') || 'pill';
    if (variant !== 'field') variant = 'pill';

    var wrap = document.createElement('div');
    wrap.className = 'boogas-select boogas-select--' + variant;

    var forceDrop = nativeSelect.getAttribute('data-select-drop') || '';
    var forceAlign = nativeSelect.getAttribute('data-select-align') || '';
    if (forceAlign === 'right') wrap.classList.add('is-align-right');
    if (forceDrop === 'up') wrap.classList.add('is-drop-up');

    nativeSelect.parentNode.insertBefore(wrap, nativeSelect);
    wrap.appendChild(nativeSelect);
    nativeSelect.classList.add('boogas-select__native');
    nativeSelect.setAttribute('tabindex', '-1');
    nativeSelect.setAttribute('aria-hidden', 'true');
    nativeSelect.dataset.boogasSelectUpgraded = 'true';

    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'boogas-select__trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    var labelSpan = document.createElement('span');
    labelSpan.className = 'boogas-select__label';
    trigger.appendChild(labelSpan);
    trigger.insertAdjacentHTML('beforeend', CHEVRON_SVG);

    var menu = document.createElement('div');
    menu.className = 'boogas-select__menu';
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;

    wrap.appendChild(trigger);
    wrap.appendChild(menu);

    var optionBtns = [];
    var isOpen = false;
    var activeOptIdx = 0;

    function getSelectedIndex() {
      return Math.max(0, nativeSelect.selectedIndex);
    }

    function syncFromNative() {
      var selIdx = getSelectedIndex();
      var opt = nativeSelect.options[selIdx];
      labelSpan.textContent = opt ? opt.text.trim() : '';
      optionBtns.forEach(function (btn, i) {
        var isSel = i === selIdx;
        btn.setAttribute('aria-selected', String(isSel));
        btn.classList.toggle('is-selected', isSel);
      });
    }

    function rebuildOptions() {
      menu.innerHTML = '';
      optionBtns = [];
      Array.prototype.slice.call(nativeSelect.options).forEach(function (opt, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'boogas-select__option';
        btn.setAttribute('role', 'option');
        btn.setAttribute('data-value', opt.value);
        btn.setAttribute('aria-selected', String(idx === nativeSelect.selectedIndex));
        if (opt.disabled) btn.disabled = true;

        var textEl = document.createElement('span');
        textEl.textContent = opt.text.trim();
        btn.appendChild(textEl);
        btn.insertAdjacentHTML('beforeend', CHECK_SVG);

        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          if (opt.disabled) return;
          var changed = nativeSelect.value !== opt.value;
          nativeSelect.selectedIndex = idx;
          nativeSelect.value = opt.value;
          syncFromNative();
          instance.close(true);
          if (changed) {
            nativeSelect.dispatchEvent(new Event('change', { bubbles: true }));
            if (nativeSelect.hasAttribute('data-boogas-sort-select')) {
              handleSortChange(nativeSelect);
            }
          }
        });

        btn.addEventListener('mouseenter', function () {
          activeOptIdx = idx;
        });

        btn.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            focusOption((idx + 1) % optionBtns.length);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            focusOption((idx - 1 + optionBtns.length) % optionBtns.length);
          } else if (e.key === 'Home') {
            e.preventDefault();
            focusOption(0);
          } else if (e.key === 'End') {
            e.preventDefault();
            focusOption(optionBtns.length - 1);
          } else if (e.key === 'Escape') {
            e.preventDefault();
            instance.close(true);
          } else if (e.key === 'Tab') {
            instance.close(false);
          }
        });

        menu.appendChild(btn);
        optionBtns.push(btn);
      });
      syncFromNative();
    }

    function focusOption(idx) {
      if (!optionBtns.length) return;
      activeOptIdx = Math.max(0, Math.min(optionBtns.length - 1, idx));
      optionBtns[activeOptIdx].focus();
    }

    function placeMenu() {
      var rect = trigger.getBoundingClientRect();
      if (forceDrop !== 'up') {
        var spaceBelow = window.innerHeight - rect.bottom;
        var spaceAbove = rect.top;
        var dropUp = spaceBelow < 220 && spaceAbove > spaceBelow;
        wrap.classList.toggle('is-drop-up', dropUp);
      }
      if (forceAlign !== 'right') {
        var alignRight = window.innerWidth - rect.left < 220 && rect.right > 220;
        wrap.classList.toggle('is-align-right', alignRight);
      }
    }

    var instance = {
      open: function () {
        if (isOpen) return;
        closeOpen();
        rebuildOptions();
        placeMenu();
        isOpen = true;
        openInstance = instance;
        wrap.classList.add('is-open');
        menu.hidden = false;
        trigger.setAttribute('aria-expanded', 'true');
        activeOptIdx = getSelectedIndex();
        window.requestAnimationFrame(function () {
          if (optionBtns[activeOptIdx]) {
            optionBtns[activeOptIdx].scrollIntoView({ block: 'nearest' });
          }
        });
      },
      close: function (restoreFocus) {
        if (!isOpen) return;
        isOpen = false;
        if (openInstance === instance) openInstance = null;
        wrap.classList.remove('is-open');
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
        if (restoreFocus) trigger.focus();
      },
      sync: syncFromNative
    };

    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (isOpen) {
        instance.close(false);
      } else {
        instance.open();
      }
    });

    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        instance.open();
        window.requestAnimationFrame(function () {
          focusOption(getSelectedIndex());
        });
      }
    });

    if (nativeSelect.id) {
      var assocLabel = document.querySelector('label[for="' + nativeSelect.id + '"]');
      if (assocLabel) {
        var labelText = assocLabel.textContent.trim();
        if (labelText && !trigger.getAttribute('aria-label')) {
          trigger.setAttribute('aria-label', labelText);
        }
        assocLabel.addEventListener('click', function (e) {
          e.preventDefault();
          trigger.focus();
          instance.open();
        });
      }
    }

    nativeSelect.addEventListener('change', syncFromNative);
    rebuildOptions();

    if (nativeSelect.hasAttribute('data-boogas-sort-select')) {
      try {
        var qSort = new URL(window.location.href).searchParams.get('sort_by');
        if (qSort && Array.prototype.some.call(nativeSelect.options, function (o) { return o.value === qSort; })) {
          nativeSelect.value = qSort;
          syncFromNative();
          if (window.location.hostname.slice(-10) === '.github.io') {
            applyClientSort(qSort);
          }
        }
      } catch (_err) {
        /* ignore */
      }
    }

    return instance;
  }

  function upgrade(selectEl) {
    if (!selectEl || selectEl.tagName !== 'SELECT') return null;
    if (selectEl.dataset.boogasSelectUpgraded === 'true') return null;
    return buildInstance(selectEl);
  }

  function upgradeAll(root) {
    var scope = root || document;
    var nodes = scope.querySelectorAll('select[data-boogas-select], select.boogas-variant-pill');
    Array.prototype.slice.call(nodes).forEach(upgrade);
  }

  document.addEventListener('click', function (e) {
    if (!openInstance) return;
    if (!e.target.closest || !e.target.closest('.boogas-select')) {
      closeOpen();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && openInstance) {
      openInstance.close(true);
    }
  });

  window.BoogasSelect = { upgrade: upgrade, upgradeAll: upgradeAll };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      upgradeAll(document);
    });
  } else {
    upgradeAll(document);
  }
})();
