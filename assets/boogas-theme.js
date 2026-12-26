/* ==========================================================================
   BOOGAS WEB STUDIO - Progressive Enhancement & Interactive Components
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_MODE = 'boogas_mode';
  const STORAGE_WORLD = 'boogas_world_pref';
  const STORAGE_JOY = 'boogas_daily_joy';

  const safeStorage = {
    get(key) {
      try { return window.localStorage.getItem(key); } catch { return null; }
    },
    set(key, val) {
      try { window.localStorage.setItem(key, val); } catch { /* ignore */ }
    }
  };

  /* ---------- 1. Day / Night Mode Toggle ---------- */
  class BoogasModeToggle extends HTMLElement {
    connectedCallback() {
      this.btn = this.querySelector('[data-mode-btn]');
      this.label = this.querySelector('[data-mode-label]');
      if (!this.btn) return;
      this.syncUI();
      if (this.btn.hasAttribute('data-sun-control') || this.btn.hasAttribute('data-sun-stage')) return;
      this.btn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-boogas-mode') === 'night' ? 'night' : 'day';
        const next = current === 'night' ? 'day' : 'night';
        document.documentElement.setAttribute('data-boogas-mode', next);
        safeStorage.set(STORAGE_MODE, next);
        document.querySelectorAll('boogas-mode-toggle').forEach((el) => el.syncUI && el.syncUI());
      });
    }
    syncUI() {
      if (!this.btn) return;
      const isNight = document.documentElement.getAttribute('data-boogas-mode') === 'night';
      this.btn.setAttribute('aria-pressed', String(isNight));
      if (this.btn.hasAttribute('aria-checked')) {
        this.btn.setAttribute('aria-checked', String(isNight));
      }
      if (!this.btn.hasAttribute('data-sun-control') && !this.btn.hasAttribute('data-sun-stage')) {
        this.btn.setAttribute('aria-label', isNight ? 'Switch to Day mode' : 'Switch to Night mode');
      }
      if (this.label) this.label.textContent = isNight ? 'Night' : 'Day';
      const metaTheme = document.querySelector('meta[data-boogas-theme-color]');
      if (metaTheme) metaTheme.setAttribute('content', isNight ? '#151515' : '#F1F2EC');
    }
  }
  if (!customElements.get('boogas-mode-toggle')) {
    customElements.define('boogas-mode-toggle', BoogasModeToggle);
  }

  /* ---------- 2. Accessible Drawers & Modals (WCAG Focus Trap + Inert) ---------- */
  let lastTriggerEl = null;

  function getFocusable(root) {
    return Array.from(root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'))
      .filter((node) => !node.hasAttribute('hidden') && node.offsetParent !== null);
  }

  function portalNestedOverlays() {
    const wrapper = document.querySelector('[data-boogas-page-wrapper]');
    let root = document.querySelector('[data-boogas-overlay-root]');
    if (!wrapper) return;
    if (!root) {
      root = document.createElement('div');
      root.id = 'BoogasOverlayRoot';
      root.setAttribute('data-boogas-overlay-root', '');
      document.body.appendChild(root);
    }
    wrapper.querySelectorAll('[data-boogas-modal], [data-boogas-drawer]').forEach((overlay) => {
      const hostSection = overlay.closest('.shopify-section');
      if (hostSection && hostSection.id) {
        overlay.setAttribute('data-boogas-portal-section', hostSection.id);
      }
      if (overlay.id) {
        root.querySelectorAll(`#${CSS.escape(overlay.id)}`).forEach((dupe) => dupe.remove());
      }
      root.appendChild(overlay);
    });
  }

  function openOverlay(id, trigger) {
    const el = document.getElementById(id);
    if (!el) return;
    lastTriggerEl = trigger || document.activeElement;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
    const wrapper = document.querySelector('[data-boogas-page-wrapper]');
    if (wrapper) wrapper.inert = true;
    if (trigger && trigger.hasAttribute('aria-expanded')) {
      trigger.setAttribute('aria-expanded', 'true');
    }
    const focusables = getFocusable(el);
    if (focusables[0]) focusables[0].focus();
  }

  function closeOverlay(el) {
    if (!el || el.hidden) return;
    el.hidden = true;
    const anyOpen = document.querySelector('[data-boogas-drawer]:not([hidden]), [data-boogas-modal]:not([hidden])');
    if (!anyOpen) {
      document.body.style.overflow = '';
      const wrapper = document.querySelector('[data-boogas-page-wrapper]');
      if (wrapper) wrapper.inert = false;
    }
    if (el.id) {
      document.querySelectorAll(`[aria-controls="${el.id}"]`).forEach((btn) => {
        btn.setAttribute('aria-expanded', 'false');
      });
    }
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
      lastTriggerEl = null;
    }
  }

  function bindOverlays() {
    document.addEventListener('click', (e) => {
      const openDrawerBtn = e.target.closest('[data-boogas-drawer-open]');
      if (openDrawerBtn) {
        e.preventDefault();
        openOverlay(openDrawerBtn.getAttribute('data-boogas-drawer-open'), openDrawerBtn);
        return;
      }
      const openModalBtn = e.target.closest('[data-boogas-modal-open]');
      if (openModalBtn) {
        e.preventDefault();
        openOverlay(openModalBtn.getAttribute('data-boogas-modal-open'), openModalBtn);
        return;
      }
      const closeBtn = e.target.closest('[data-boogas-drawer-close], [data-boogas-modal-close]');
      if (closeBtn) {
        closeOverlay(closeBtn.closest('[data-boogas-drawer], [data-boogas-modal]'));
        return;
      }
      const backdrop = e.target.matches('[data-boogas-drawer], [data-boogas-modal]') ? e.target : null;
      if (backdrop) closeOverlay(backdrop);
    });

    document.addEventListener('keydown', (e) => {
      const openEls = Array.from(document.querySelectorAll('[data-boogas-drawer]:not([hidden]), [data-boogas-modal]:not([hidden])'));
      const top = openEls[openEls.length - 1];
      if (!top) return;
      if (e.key === 'Escape') {
        closeOverlay(top);
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable(top);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ---------- 3. Their World / Our World Toggle ---------- */
  class BoogasWorldSwitch extends HTMLElement {
    connectedCallback() {
      this.buttons = Array.from(this.querySelectorAll('[data-world-choice]'));
      this.panes = Array.from(this.querySelectorAll('[data-world-pane]'));
      this.liveEl = this.querySelector('[data-world-live]');
      this.stage = this.querySelector('[data-portal-stage]');
      this.handle = this.querySelector('[data-portal-handle]');
      this.isPortal = this.hasAttribute('data-portal-split');
      if (!this.buttons.length) return;

      const syncSession = this.hasAttribute('data-sync-session');
      const initial = (syncSession && safeStorage.get(STORAGE_WORLD)) || this.getAttribute('data-default-world') || 'their';
      this.setWorld(initial, false, true);

      this.buttons.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          const choice = btn.getAttribute('data-world-choice');
          if (choice === 'split') {
            this.setSplitPercent(50, true);
          } else {
            this.setWorld(choice, true);
          }
        });
        btn.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const nextIdx = (idx + (e.key === 'ArrowRight' ? 1 : -1) + this.buttons.length) % this.buttons.length;
            this.buttons[nextIdx].focus();
            const choice = this.buttons[nextIdx].getAttribute('data-world-choice');
            if (choice === 'split') this.setSplitPercent(50, true);
            else this.setWorld(choice, true);
          }
        });
      });

      if (this.isPortal && this.handle && this.stage) {
        let dragging = false;
        let touchActive = false;
        let activePointerId = null;
        let startX = 0;
        let startY = 0;
        let axisLocked = null;
        let startedOnHandle = false;

        const updateFromClientX = (clientX) => {
          const rect = this.stage.getBoundingClientRect();
          if (!rect.width) return;
          const pct = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
          this.setSplitPercent(pct, false);
        };

        const beginDrag = (clientX, clientY, onHandle) => {
          dragging = true;
          startedOnHandle = onHandle;
          startX = clientX;
          startY = clientY;
          axisLocked = onHandle ? 'x' : null;
          if (onHandle) {
            this.classList.add('is-dragging');
            updateFromClientX(clientX);
          }
        };

        const moveDrag = (clientX, clientY, ev) => {
          if (!dragging) return;
          const dx = clientX - startX;
          const dy = clientY - startY;
          if (!axisLocked) {
            if (Math.abs(dx) < 5 && Math.abs(dy) < 5) return;
            axisLocked = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
            if (axisLocked === 'y') {
              dragging = false;
              this.classList.remove('is-dragging');
              return;
            }
            this.classList.add('is-dragging');
          }
          if (ev && ev.cancelable) ev.preventDefault();
          updateFromClientX(clientX);
        };

        const endDrag = () => {
          dragging = false;
          axisLocked = null;
          startedOnHandle = false;
          activePointerId = null;
          this.classList.remove('is-dragging');
        };

        const isInteractivePill = (target) =>
          !target || !target.closest ? false : Boolean(target.closest('.boogas-world-tag, [data-world-choice]'));

        // Explicit Touch handlers (reliable 1:1 drag on iOS Safari & Android Chrome)
        this.handle.addEventListener('touchstart', (e) => {
          if (e.touches.length !== 1) return;
          touchActive = true;
          if (e.cancelable) e.preventDefault();
          beginDrag(e.touches[0].clientX, e.touches[0].clientY, true);
        }, { passive: false });

        this.stage.addEventListener('touchstart', (e) => {
          if (e.touches.length !== 1) return;
          if (e.target.closest && e.target.closest('[data-portal-handle]')) return;
          if (isInteractivePill(e.target)) return;
          touchActive = true;
          beginDrag(e.touches[0].clientX, e.touches[0].clientY, false);
        }, { passive: true });

        this.stage.addEventListener('touchmove', (e) => {
          if (!touchActive || !dragging || !e.touches.length) return;
          moveDrag(e.touches[0].clientX, e.touches[0].clientY, e);
        }, { passive: false });

        const onTouchEnd = () => {
          if (!touchActive) return;
          touchActive = false;
          endDrag();
        };
        this.stage.addEventListener('touchend', onTouchEnd, { passive: true });
        this.stage.addEventListener('touchcancel', onTouchEnd, { passive: true });

        // Pointer handlers (mouse / trackpad / pen)
        this.handle.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'touch' || touchActive) return;
          if (e.button && e.button !== 0) return;
          activePointerId = e.pointerId;
          beginDrag(e.clientX, e.clientY, true);
          if (this.handle.setPointerCapture) {
            try { this.handle.setPointerCapture(e.pointerId); } catch { /* ignore */ }
          }
        });

        this.stage.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'touch' || touchActive) return;
          if (e.button && e.button !== 0) return;
          if (e.target.closest && e.target.closest('[data-portal-handle]')) return;
          if (isInteractivePill(e.target)) return;
          activePointerId = e.pointerId;
          beginDrag(e.clientX, e.clientY, false);
          if (this.stage.setPointerCapture) {
            try { this.stage.setPointerCapture(e.pointerId); } catch { /* ignore */ }
          }
        });

        const onPointerMove = (e) => {
          if (!dragging || touchActive) return;
          if (activePointerId !== null && e.pointerId !== activePointerId) return;
          moveDrag(e.clientX, e.clientY, e);
        };
        const onPointerEnd = (e) => {
          if (activePointerId !== null && e.pointerId !== activePointerId) return;
          if (startedOnHandle && !touchActive && !dragging) return;
          endDrag();
        };
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerEnd);
        window.addEventListener('pointercancel', onPointerEnd);

        this.handle.addEventListener('keydown', (e) => {
          const cur = Number(this.handle.getAttribute('aria-valuenow') || 50);
          if (e.key === 'ArrowLeft') { e.preventDefault(); this.setSplitPercent(Math.max(0, cur - 10), true); }
          if (e.key === 'ArrowRight') { e.preventDefault(); this.setSplitPercent(Math.min(100, cur + 10), true); }
        });
      }
    }

    setSplitPercent(pct, announce) {
      const clamped = Math.max(0, Math.min(100, pct));
      this.style.setProperty('--portal-split', `${clamped}%`);
      if (clamped > 4 && clamped < 96) this.setAttribute('data-portal-mid', '');
      else this.removeAttribute('data-portal-mid');
      if (this.handle) this.handle.setAttribute('aria-valuenow', String(clamped));
      const world = clamped < 50 ? 'our' : 'their';
      const isMidSplit = clamped > 10 && clamped < 90;
      this.applyWorldState(world, isMidSplit ? 'split' : world, announce);
    }

    setWorld(world, announce, initialMount) {
      const target = world === 'our' ? 'our' : 'their';
      if (this.isPortal) {
        const pct = target === 'our' ? 0 : (initialMount ? 62 : 100);
        this.style.setProperty('--portal-split', `${pct}%`);
        if (pct > 4 && pct < 96) this.setAttribute('data-portal-mid', '');
        else this.removeAttribute('data-portal-mid');
        if (this.handle) this.handle.setAttribute('aria-valuenow', String(pct));
      }
      this.applyWorldState(target, this.isPortal && initialMount ? 'split' : target, announce);
    }

    applyWorldState(target, pressedChoice, announce) {
      this.setAttribute('data-active-world', target);
      this.buttons.forEach((btn) => {
        const active = btn.getAttribute('data-world-choice') === pressedChoice;
        btn.setAttribute('aria-pressed', String(active));
      });
      this.panes.forEach((pane) => {
        const match = pane.getAttribute('data-world-pane') === target;
        pane.classList.toggle('is-active', match);
        pane.setAttribute('aria-hidden', String(!match));
      });
      if (this.hasAttribute('data-sync-session')) {
        safeStorage.set(STORAGE_WORLD, target);
      }
      if (announce && this.liveEl) {
        const activeBtn = this.buttons.find((b) => b.getAttribute('data-world-choice') === pressedChoice);
        this.liveEl.textContent = `Switched to ${activeBtn ? activeBtn.textContent.trim() : target}`;
      }
      const host = this.closest('[data-world-copy-host]');
      if (host) {
        const hEl = host.querySelector('[data-world-heading]');
        const dEl = host.querySelector('[data-world-desc]');
        const nEl = host.querySelector('[data-world-note]');
        const nLbl = host.querySelector('[data-world-note-label]');
        if (hEl) {
          const overrideH = hEl.getAttribute(`data-heading-${target}`);
          hEl.textContent = overrideH || hEl.getAttribute('data-heading-default') || hEl.textContent;
        }
        if (dEl) {
          const overrideD = dEl.getAttribute(`data-desc-${target}`);
          dEl.textContent = overrideD || dEl.getAttribute('data-desc-default') || dEl.textContent;
        }
        if (nEl) {
          nEl.textContent = nEl.getAttribute(`data-note-${target}`) || nEl.textContent;
          if (nLbl) {
            const lbl = nEl.getAttribute(`data-label-${target}`) || target;
            nLbl.textContent = `${lbl}:`;
          }
        }
      }
    }
  }
  if (!customElements.get('boogas-world-switch')) {
    customElements.define('boogas-world-switch', BoogasWorldSwitch);
  }

  /* ---------- 4. Daily Joy Component ---------- */
  class BoogasDailyJoy extends HTMLElement {
    connectedCallback() {
      this.tiles = Array.from(this.querySelectorAll('[data-joy-index]'));
      this.headlineEl = this.querySelector('[data-joy-headline]');
      this.detailEl = this.querySelector('[data-joy-detail]');
      this.characterEl = this.querySelector('[data-joy-character]');
      this.illustrationEl = this.querySelector('img[data-joy-illustration]');
      this.shuffleBtn = this.querySelector('[data-joy-shuffle]');
      if (!this.tiles.length) return;

      const todayKey = new Date().toISOString().slice(0, 10);
      let saved = null;
      try {
        const parsed = JSON.parse(safeStorage.get(STORAGE_JOY) || 'null');
        if (parsed && parsed.date === todayKey && typeof parsed.index === 'number') {
          saved = parsed.index;
        }
      } catch { /* ignore */ }

      const startIndex = saved !== null && this.tiles[saved] ? saved : 0;
      this.selectPrompt(startIndex, false);

      this.tiles.forEach((tile, idx) => {
        tile.addEventListener('click', () => this.selectPrompt(idx, true));
      });

      if (this.shuffleBtn) {
        this.shuffleBtn.addEventListener('click', () => {
          if (this.tiles.length <= 1) return;
          const current = this.tiles.findIndex((t) => t.getAttribute('aria-pressed') === 'true');
          let next = Math.floor(Math.random() * this.tiles.length);
          if (next === current) next = (current + 1) % this.tiles.length;
          this.selectPrompt(next, true);
        });
      }
    }

    selectPrompt(index, persist) {
      const tile = this.tiles[index];
      if (!tile) return;
      this.tiles.forEach((t, i) => t.setAttribute('aria-pressed', String(i === index)));
      if (this.headlineEl) {
        this.headlineEl.textContent = tile.getAttribute('data-joy-prompt') || '';
        if (persist) {
          this.headlineEl.classList.remove('is-popping');
          void this.headlineEl.offsetWidth;
          this.headlineEl.classList.add('is-popping');
        }
      }
      if (this.detailEl) this.detailEl.textContent = tile.getAttribute('data-joy-note') || '';
      if (this.characterEl) this.characterEl.textContent = tile.getAttribute('data-joy-messenger') || 'Nomad';
      if (this.illustrationEl) {
        const imgUrl = tile.getAttribute('data-joy-illustration');
        if (imgUrl) {
          this.illustrationEl.src = imgUrl;
          this.illustrationEl.hidden = false;
        } else {
          this.illustrationEl.hidden = true;
        }
      }
      if (persist) {
        safeStorage.set(STORAGE_JOY, JSON.stringify({
          date: new Date().toISOString().slice(0, 10),
          index
        }));
      }
    }
  }
  if (!customElements.get('boogas-daily-joy')) {
    customElements.define('boogas-daily-joy', BoogasDailyJoy);
  }

  /* ---------- 5. Carousel (Hero & Relic Vault) ---------- */
  class BoogasCarousel extends HTMLElement {
    connectedCallback() {
      this.slides = Array.from(this.querySelectorAll('[data-carousel-slide]'));
      this.dots = Array.from(this.querySelectorAll('[data-carousel-dot]'));
      this.counter = this.querySelector('[data-carousel-counter]');
      this.labelEl = this.querySelector('[data-carousel-label]');
      this.prevBtn = this.querySelector('[data-carousel-prev]');
      this.nextBtn = this.querySelector('[data-carousel-next]');
      if (!this.slides.length) return;
      this.index = 0;
      this.show(0);
      if (this.prevBtn) this.prevBtn.addEventListener('click', () => this.show(this.index - 1));
      if (this.nextBtn) this.nextBtn.addEventListener('click', () => this.show(this.index + 1));

      let startX = 0;
      let startY = 0;
      let startTime = 0;
      let axisLocked = null;
      let dragActive = false;
      let touchActive = false;
      let activeSlide = null;

      const ignoreTarget = (t) => !t || !t.closest ? false : Boolean(t.closest('.boogas-hero__controls, a, button'));

      const clearSlideOffset = () => {
        if (activeSlide) {
          activeSlide.style.transform = '';
          activeSlide.style.transition = '';
          activeSlide = null;
        }
      };

      const startDrag = (clientX, clientY, target) => {
        if (ignoreTarget(target)) return false;
        dragActive = true;
        startX = clientX;
        startY = clientY;
        startTime = performance.now();
        axisLocked = null;
        activeSlide = this.querySelector('.boogas-hero__slide.is-active');
        return true;
      };

      const moveDrag = (clientX, clientY, ev) => {
        if (!dragActive) return;
        const dx = clientX - startX;
        const dy = clientY - startY;
        if (!axisLocked) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          axisLocked = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
          if (axisLocked === 'y') {
            dragActive = false;
            clearSlideOffset();
            return;
          }
        }
        if (ev && ev.cancelable) ev.preventDefault();
        if (activeSlide) {
          activeSlide.style.transition = 'none';
          activeSlide.style.transform = `translate3d(${(dx * 0.18).toFixed(1)}px, 0, 0)`;
        }
      };

      const endDrag = (clientX) => {
        if (!dragActive) {
          clearSlideOffset();
          return;
        }
        const dx = clientX - startX;
        const dt = performance.now() - startTime;
        const wasHorizontal = axisLocked === 'x';
        dragActive = false;
        axisLocked = null;
        clearSlideOffset();
        if (wasHorizontal && (Math.abs(dx) > 36 || (Math.abs(dx) > 18 && dt < 260))) {
          this.show(this.index + (dx < 0 ? 1 : -1));
        }
      };

      this.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        touchActive = startDrag(e.touches[0].clientX, e.touches[0].clientY, e.target);
      }, { passive: true });
      this.addEventListener('touchmove', (e) => {
        if (!touchActive || !e.touches.length) return;
        moveDrag(e.touches[0].clientX, e.touches[0].clientY, e);
      }, { passive: false });
      this.addEventListener('touchend', (e) => {
        if (!touchActive) return;
        touchActive = false;
        endDrag(e.changedTouches[0]?.clientX ?? startX);
      }, { passive: true });
      this.addEventListener('touchcancel', () => {
        touchActive = false;
        dragActive = false;
        axisLocked = null;
        clearSlideOffset();
      }, { passive: true });

      this.addEventListener('pointerdown', (e) => {
        if (e.pointerType === 'touch' || touchActive) return;
        if (e.button && e.button !== 0) return;
        startDrag(e.clientX, e.clientY, e.target);
      });
      window.addEventListener('pointermove', (e) => {
        if (touchActive || !dragActive) return;
        moveDrag(e.clientX, e.clientY, e);
      });
      window.addEventListener('pointerup', (e) => {
        if (touchActive || !dragActive) return;
        endDrag(e.clientX);
      });
      window.addEventListener('pointercancel', () => {
        if (touchActive) return;
        dragActive = false;
        axisLocked = null;
        clearSlideOffset();
      });
    }
    show(i) {
      this.index = (i + this.slides.length) % this.slides.length;
      this.slides.forEach((s, idx) => s.classList.toggle('is-active', idx === this.index));
      this.dots.forEach((d, idx) => d.classList.toggle('is-active', idx === this.index));
      if (this.counter) {
        const cur = String(this.index + 1).padStart(2, '0');
        const tot = String(this.slides.length).padStart(2, '0');
        this.counter.textContent = `${cur} / ${tot}`;
      }
      if (this.labelEl) {
        const label = this.slides[this.index]?.getAttribute('data-slide-label') || '';
        this.labelEl.textContent = label ? `· ${label}` : '';
      }
    }
  }
  if (!customElements.get('boogas-carousel')) {
    customElements.define('boogas-carousel', BoogasCarousel);
  }

  /* ---------- 6. Category Discovery (Mobile Tabs) & Story Cinema & Up Close ---------- */
  class BoogasTabs extends HTMLElement {
    connectedCallback() {
      this.tabs = Array.from(this.querySelectorAll('[data-tab-target]'));
      this.panels = Array.from(this.querySelectorAll('[data-tab-panel]'));
      if (!this.tabs.length) return;
      this.tabs.forEach((tab, idx) => {
        tab.addEventListener('click', () => this.activate(tab.getAttribute('data-tab-target')));
        tab.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const next = this.tabs[(idx + (e.key === 'ArrowRight' ? 1 : -1) + this.tabs.length) % this.tabs.length];
            next.focus();
            this.activate(next.getAttribute('data-tab-target'));
          }
        });
      });
    }
    activate(target) {
      this.tabs.forEach((t) => t.setAttribute('aria-selected', String(t.getAttribute('data-tab-target') === target)));
      this.panels.forEach((p) => {
        const match = p.getAttribute('data-tab-panel') === target;
        if (this.hasAttribute('data-mobile-only-hide')) {
          p.setAttribute('data-mobile-hidden', String(!match));
        } else {
          p.hidden = !match;
          p.classList.toggle('is-active', match);
        }
      });
    }
  }
  if (!customElements.get('boogas-tabs')) {
    customElements.define('boogas-tabs', BoogasTabs);
  }

  /* ---------- 7. Native Shopify Ajax Cart + Local Preview Sync ---------- */
  function formatMoneyCents(cents) {
    const num = Number(cents || 0) / 100;
    const dotVal = num.toFixed(2);
    const noDecVal = String(Math.round(num));
    const commaVal = dotVal.replace('.', ',');
    const fmt = window.BOOGAS_MONEY_FORMAT || '';
    if (/\{\{\s*amount_no_decimals_with_comma_separator\s*\}\}/.test(fmt)) {
      return fmt.replace(/\{\{\s*amount_no_decimals_with_comma_separator\s*\}\}/g, noDecVal);
    }
    if (/\{\{\s*amount_with_comma_separator\s*\}\}/.test(fmt)) {
      return fmt.replace(/\{\{\s*amount_with_comma_separator\s*\}\}/g, commaVal);
    }
    if (/\{\{\s*amount_no_decimals\s*\}\}/.test(fmt)) {
      return fmt.replace(/\{\{\s*amount_no_decimals\s*\}\}/g, noDecVal);
    }
    if (/\{\{\s*amount\s*\}\}/.test(fmt)) {
      return fmt.replace(/\{\{\s*amount\s*\}\}/g, dotVal);
    }
    return dotVal;
  }

  function renderCartState(cart) {
    const count = Number(cart.item_count || 0);
    document.querySelectorAll('[data-boogas-cart-count]').forEach((el) => {
      el.textContent = String(count);
    });
    const drawer = document.querySelector('[data-boogas-cart-drawer]');
    if (!drawer) return;
    const body = drawer.querySelector('[data-boogas-cart-body]');
    const foot = drawer.querySelector('[data-boogas-cart-foot]');
    const subtotalEl = drawer.querySelector('[data-boogas-cart-subtotal]');
    const liveEl = drawer.querySelector('[data-boogas-cart-live]');
    if (!body) return;

    const existingItems = body.querySelector('[data-boogas-cart-items]');
    const existingEmpty = body.querySelector('[data-boogas-cart-empty]');
    const upsellEl = body.querySelector('.boogas-cart-upsell');
    const placeholderSrc = body.getAttribute('data-placeholder-src') || '';
    if (existingItems) existingItems.remove();
    if (existingEmpty) existingEmpty.remove();

    if (!cart.items || cart.items.length === 0) {
      const emptyDiv = document.createElement('div');
      emptyDiv.setAttribute('data-boogas-cart-empty', '');
      emptyDiv.style.cssText = 'padding:2.5rem 1rem;text-align:center;';
      emptyDiv.innerHTML = `<p class="boogas-lead" style="margin:0 auto 1.25rem;">Your bag is waiting for your first piece.</p><a href="/collections/all" class="boogas-btn boogas-btn--primary" data-boogas-drawer-close>Explore collection</a><div class="boogas-cart-empty-links"><a href="/collections/boogas-daily" class="boogas-pill-tag boogas-pill-link" data-boogas-drawer-close>BOOGAS Daily</a><a href="/collections/ooga-booga-clothing" class="boogas-pill-tag boogas-pill-link" data-boogas-drawer-close>OOGA BOOGA</a><a href="/collections/boogas-caveman-accessories" class="boogas-pill-tag boogas-pill-link" data-boogas-drawer-close>Caveman Gear</a></div>`;
      if (upsellEl) body.insertBefore(emptyDiv, upsellEl);
      else body.appendChild(emptyDiv);
      if (foot) foot.hidden = true;
    } else {
      const list = document.createElement('div');
      list.setAttribute('data-boogas-cart-items', '');
      list.style.cssText = 'display:flex;flex-direction:column;gap:0.85rem;';
      cart.items.forEach((item, idx) => {
        const line = idx + 1;
        const card = document.createElement('div');
        card.className = 'boogas-card';
        card.style.cssText = 'padding:0.85rem;display:grid;grid-template-columns:72px 1fr;gap:0.85rem;align-items:center;';
        const imgSrc = item.image || item.featured_image?.url || placeholderSrc;
        const variantLine = item.variant_title && item.variant_title !== 'Default Title'
          ? `<span class="boogas-eyebrow">${escapeHtml(item.variant_title)}</span>`
          : '';
        card.innerHTML = `
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(item.product_title || item.title)}" width="72" height="72" style="border-radius:6px;border:1.5px solid var(--boogas-border-ink);object-fit:cover;">
          <div style="display:flex;flex-direction:column;gap:0.35rem;">
            <a href="${escapeHtml(item.url || '#')}" style="font-family:var(--boogas-font-ui-title);font-weight:800;font-size:0.95rem;letter-spacing:0.01em;text-transform:uppercase;color:inherit;text-decoration:none;">${escapeHtml(item.product_title || item.title)}</a>
            ${variantLine}
            <span style="font-family:var(--boogas-font-mono);font-weight:700;font-size:0.85rem;">${escapeHtml(item.final_line_price_formatted || formatMoneyCents(item.final_line_price))}</span>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-top:0.25rem;">
              <div class="boogas-qty-stepper">
                <button type="button" aria-label="Decrease quantity" data-cart-qty-change="${line}" data-qty="${item.quantity - 1}">-</button>
                <input type="text" readonly value="${item.quantity}" aria-label="Quantity">
                <button type="button" aria-label="Increase quantity" data-cart-qty-change="${line}" data-qty="${item.quantity + 1}">+</button>
              </div>
              <button type="button" class="boogas-text-link" data-cart-qty-change="${line}" data-qty="0">Remove</button>
            </div>
          </div>`;
        list.appendChild(card);
      });
      if (upsellEl) body.insertBefore(list, upsellEl);
      else body.appendChild(list);
      if (foot) foot.hidden = false;
      if (subtotalEl) {
        subtotalEl.textContent = cart.total_price_formatted || formatMoneyCents(cart.total_price);
      }
    }
    const shipBar = drawer.querySelector('[data-boogas-shipping-bar]');
    if (shipBar) {
      const threshold = Number(shipBar.getAttribute('data-threshold-cents') || 0);
      if (threshold > 0) {
        const total = Number(cart.total_price || 0);
        const rem = Math.max(0, threshold - total);
        const pct = Math.min(100, Math.round((total / threshold) * 100));
        const fill = shipBar.querySelector('[data-shipping-fill]');
        const msg = shipBar.querySelector('[data-shipping-msg]');
        if (fill) fill.style.width = `${pct}%`;
        if (msg) msg.textContent = rem === 0 ? 'Free shipping unlocked' : `${formatMoneyCents(rem)} away from free shipping`;
      }
    }
    const luckBar = drawer.querySelector('[data-boogas-luck-bar]');
    if (luckBar) {
      const luckMsg = luckBar.querySelector('[data-luck-msg]');
      const luckBadge = luckBar.querySelector('[data-luck-badge]');
      const luckFill = luckBar.querySelector('[data-luck-fill]');
      let pct = 0;
      let msgText = 'Every item includes a digital Relic: add 2 for Luck Boost';
      let badgeText = 'Base Odds';
      luckBar.classList.remove('is-boosted', 'is-max');
      if (count === 1) {
        pct = 50;
        msgText = 'Add 1 more item to unlock 2-Item Relic Luck Boost';
        badgeText = '1 / 3';
      } else if (count === 2) {
        pct = 78;
        msgText = '2-Item Luck Boost active! Add 1 more for Max 3+ Odds';
        badgeText = '2x Boost';
        luckBar.classList.add('is-boosted');
      } else if (count >= 3) {
        pct = 100;
        msgText = 'Max 3+ Item Relic Luck Boost unlocked on this order';
        badgeText = 'Max Luck ✓';
        luckBar.classList.add('is-max');
      }
      if (luckMsg) luckMsg.textContent = msgText;
      if (luckBadge) luckBadge.textContent = badgeText;
      if (luckFill) luckFill.style.width = `${pct}%`;
    }
    renderLuckUpsells(drawer, cart);
    if (liveEl) liveEl.textContent = `Bag updated: ${count} item${count === 1 ? '' : 's'}.`;
  }

  function renderLuckUpsells(drawer, cart) {
    const host = drawer ? drawer.querySelector('[data-boogas-luck-upsell]') : null;
    const catEl = drawer ? drawer.querySelector('[data-boogas-upsell-catalog]') : null;
    if (!host || !catEl) return;
    const count = Number(cart?.item_count || 0);
    if (count <= 0 || count >= 3) {
      host.hidden = true;
      host.innerHTML = '';
      return;
    }
    let catalog = [];
    try {
      catalog = JSON.parse(catEl.textContent || '[]');
    } catch {
      catalog = [];
    }
    const inCartIds = new Set();
    const inCartProdIds = new Set();
    (cart.items || []).forEach((it) => {
      if (it.id != null) inCartIds.add(String(it.id));
      if (it.variant?.id != null) inCartIds.add(String(it.variant.id));
      if (it.product_id != null) inCartProdIds.add(String(it.product_id));
      if (it.product?.id != null) inCartProdIds.add(String(it.product.id));
    });
    const picks = catalog
      .filter((p) => p && p.id && !inCartIds.has(String(p.id)) && !inCartProdIds.has(String(p.product_id)))
      .sort((a, b) => Number(a.price || 0) - Number(b.price || 0))
      .slice(0, 2);
    if (!picks.length) {
      host.hidden = true;
      host.innerHTML = '';
      return;
    }
    const heading = count === 2 ? 'COMPLETE YOUR 3+ MAX LUCK KIT' : 'ADD 1 TO BOOST YOUR RELIC ODDS';
    host.innerHTML = `
      <span class="boogas-cart-luck-upsell__eyebrow">${heading}</span>
      <div class="boogas-cart-luck-upsell__list">
        ${picks.map((p) => `
          <div class="boogas-cart-luck-upsell__row">
            <img src="${escapeHtml(p.image || '')}" alt="" width="44" height="44" class="boogas-cart-luck-upsell__img">
            <div class="boogas-cart-luck-upsell__meta">
              <a href="${escapeHtml(p.url || '#')}" class="boogas-cart-luck-upsell__title">${escapeHtml(p.title)}</a>
              <span class="boogas-cart-luck-upsell__price">${escapeHtml(p.price_formatted || '')}</span>
            </div>
            <button type="button" class="boogas-btn boogas-btn--primary boogas-cart-luck-upsell__btn" data-boogas-add-to-cart data-variant-id="${escapeHtml(String(p.id))}">+ Add</button>
          </div>
        `).join('')}
      </div>
    `;
    host.hidden = false;
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, (c) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  async function addToCart(variantId, quantity = 1, triggerBtn) {
    const errBox = document.querySelector('[data-boogas-cart-error]');
    if (errBox) errBox.hidden = true;
    const addUrl = (window.Theme && window.Theme.routes && window.Theme.routes.cart_add_url) || '/cart/add.js';
    const cartUrl = '/cart.js';

    if (triggerBtn) {
      triggerBtn.disabled = true;
      triggerBtn.setAttribute('aria-busy', 'true');
    }
    try {
      const res = await fetch(addUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ items: [{ id: Number(variantId), quantity: Number(quantity) }] })
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(payload.description || payload.message || 'Unable to add item to bag.');

      const cartRes = await fetch(cartUrl, { headers: { Accept: 'application/json' } });
      const cart = await cartRes.json();
      renderCartState(cart);
      openOverlay('BoogasCartDrawer', triggerBtn);
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message || 'Unable to add item.';
        errBox.hidden = false;
      }
      openOverlay('BoogasCartDrawer', triggerBtn);
    } finally {
      if (triggerBtn) {
        triggerBtn.disabled = false;
        triggerBtn.removeAttribute('aria-busy');
      }
    }
  }

  async function changeCartLine(line, quantity) {
    const errBox = document.querySelector('[data-boogas-cart-error]');
    if (errBox) errBox.hidden = true;
    const changeUrl = (window.Theme && window.Theme.routes && window.Theme.routes.cart_change_url)
      ? `${window.Theme.routes.cart_change_url}.js`
      : '/cart/change.js';

    try {
      const res = await fetch(changeUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line: Number(line), quantity: Number(quantity) })
      });
      const cart = await res.json();
      if (!res.ok) throw new Error(cart.description || 'Could not update bag.');
      renderCartState(cart);
    } catch (err) {
      if (errBox) {
        errBox.textContent = err.message || 'Could not update bag.';
        errBox.hidden = false;
      }
    }
  }

  function bindCartActions() {
    document.addEventListener('click', (e) => {
      const sizeBtn = e.target.closest('[data-card-size-btn]');
      if (sizeBtn && !sizeBtn.disabled) {
        const card = sizeBtn.closest('.boogas-product-card');
        if (card) {
          card.querySelectorAll('[data-card-size-btn]').forEach((btn) => {
            btn.setAttribute('aria-pressed', btn === sizeBtn ? 'true' : 'false');
          });
          const addBtn = card.querySelector('[data-card-add-btn]');
          const vid = sizeBtn.getAttribute('data-variant-id');
          if (addBtn && vid) {
            addBtn.setAttribute('data-variant-id', vid);
            addBtn.disabled = false;
            addBtn.removeAttribute('title');
          }
        }
        return;
      }
      const quickAdd = e.target.closest('[data-boogas-add-to-cart]');
      if (quickAdd) {
        if (quickAdd.disabled) return;
        e.preventDefault();
        const variantId = quickAdd.getAttribute('data-variant-id');
        if (variantId) addToCart(variantId, 1, quickAdd);
        return;
      }
      const qtyChange = e.target.closest('[data-cart-qty-change]');
      if (qtyChange) {
        e.preventDefault();
        changeCartLine(qtyChange.getAttribute('data-cart-qty-change'), qtyChange.getAttribute('data-qty'));
      }
    });

    const drawer = document.querySelector('[data-boogas-cart-drawer]');
    if (drawer && drawer.querySelector('[data-boogas-luck-upsell]') && drawer.querySelector('[data-cart-line]')) {
      fetch('/cart.js', { headers: { Accept: 'application/json' } })
        .then((r) => (r.ok ? r.json() : null))
        .then((cart) => { if (cart) renderLuckUpsells(drawer, cart); })
        .catch(() => {});
    }
  }

  /* ---------- 8. Product Form & Gallery ---------- */
  class BoogasProductForm extends HTMLElement {
    connectedCallback() {
      const jsonEl = this.querySelector('[data-product-variants]');
      if (!jsonEl) return;
      try {
        this.variants = JSON.parse(jsonEl.textContent || '[]');
      } catch {
        this.variants = [];
      }
      this.form = this.querySelector('form[data-pdp-form], form');
      this.idInput = this.querySelector('[data-pdp-variant-id]');
      this.priceEl = this.querySelector('[data-pdp-price]');
      this.submitBtn = this.querySelector('[data-pdp-submit]');
      this.qtyInput = this.querySelector('[data-pdp-qty]');
      this.qtyWrap = this.querySelector('[data-pdp-qty-wrap]');
      this.waitlistBox = this.querySelector('[data-pdp-waitlist]');
      this.waitlistLabel = this.querySelector('[data-waitlist-label]');
      this.waitlistNote = this.querySelector('[data-waitlist-note]');
      this.waitlistDone = this.querySelector('[data-waitlist-done]');
      this.waitlistForm = this.waitlistBox ? this.waitlistBox.querySelector('form') : null;
      this.mainImg = this.querySelector('[data-pdp-main-img]');
      this.nightImg = this.querySelector('.boogas-pdp-media-card .boogas-product-card__img--night');
      if (this.waitlistForm) {
        this.waitlistForm.addEventListener('submit', (e) => {
          const emailInput = this.waitlistForm.querySelector('input[type="email"]');
          const email = (emailInput?.value || '').trim();
          if (!email) return;
          if (this.waitlistForm.getAttribute('action') === '/preview-noop') {
            e.preventDefault();
            try {
              const saved = JSON.parse(window.localStorage.getItem('boogas_waitlist_v1') || '[]');
              saved.push({
                email,
                item: this.waitlistLabel?.textContent || '',
                ts: Date.now()
              });
              window.localStorage.setItem('boogas_waitlist_v1', JSON.stringify(saved));
            } catch { /* ignore */ }
            if (this.waitlistDone) {
              this.waitlistDone.textContent = `You are on the list! We will email ${email} as soon as it drops.`;
              this.waitlistDone.hidden = false;
            }
            if (emailInput) emailInput.value = '';
          }
        });
      }
      this.syncVariant();

      this.querySelectorAll('[data-pdp-option-btn]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const group = btn.closest('[data-pdp-option-group]');
          if (!group) return;
          group.querySelectorAll('[data-pdp-option-btn]').forEach((b) => b.setAttribute('aria-checked', 'false'));
          btn.setAttribute('aria-checked', 'true');
          this.syncVariant();
        });
      });

      this.querySelectorAll('[data-pdp-qty-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (!this.qtyInput) return;
          const delta = Number(btn.getAttribute('data-pdp-qty-step') || 0);
          const next = Math.max(1, Number(this.qtyInput.value || 1) + delta);
          this.qtyInput.value = String(next);
        });
      });

      this.querySelectorAll('[data-pdp-thumb]').forEach((thumb, idx) => {
        thumb.addEventListener('click', () => {
          this.querySelectorAll('[data-pdp-thumb]').forEach((t) => t.setAttribute('aria-current', 'false'));
          thumb.setAttribute('aria-current', 'true');
          const nextSrc = thumb.getAttribute('data-media-src');
          if (this.mainImg && nextSrc) this.mainImg.src = nextSrc;
          if (this.nightImg) this.nightImg.hidden = idx > 0;
          const zoomImg = document.querySelector('[data-pdp-zoom-img]');
          if (zoomImg && nextSrc) zoomImg.src = nextSrc;
        });
      });

      if (this.form) {
        this.form.addEventListener('submit', (e) => {
          e.preventDefault();
          const variantId = this.idInput ? this.idInput.value : '';
          const qty = this.qtyInput ? Number(this.qtyInput.value || 1) : 1;
          if (variantId) addToCart(variantId, qty, this.submitBtn);
        });
      }
    }

    syncVariant() {
      const groups = Array.from(this.querySelectorAll('[data-pdp-option-group]'));
      const selectedOptions = groups.map((group) => {
        const checked = group.querySelector('[aria-checked="true"]');
        return checked ? checked.getAttribute('data-option-value') : null;
      });
      groups.forEach((group, groupIdx) => {
        group.querySelectorAll('[data-pdp-option-btn]').forEach((btn) => {
          const val = btn.getAttribute('data-option-value');
          const probe = selectedOptions.map((s, idx) => (idx === groupIdx ? val : s));
          const candidate = this.variants.find((v) =>
            probe.every((p, idx) => !p || (v.options && v.options[idx] === p))
          );
          const unavail = !candidate || !candidate.available;
          btn.classList.toggle('is-unavailable', unavail);
          btn.setAttribute('aria-disabled', String(unavail));
        });
      });

      const match = this.variants.find((v) =>
        selectedOptions.every((val, idx) => !val || (v.options && v.options[idx] === val))
      );
      if (!match) return;
      if (this.idInput) this.idInput.value = String(match.id);
      if (this.priceEl && match.price_formatted) this.priceEl.textContent = match.price_formatted;
      if (this.mainImg && match.featured_image) this.mainImg.src = match.featured_image;
      const zoomImg = document.querySelector('[data-pdp-zoom-img]');
      if (zoomImg && match.featured_image) zoomImg.src = match.featured_image;
      try {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', String(match.id));
        window.history.replaceState({}, '', url.toString());
      } catch { /* ignore */ }
      if (this.submitBtn) {
        this.submitBtn.disabled = !match.available;
        this.submitBtn.textContent = match.available ? 'Add to bag' : 'Sold out';
      }
      if (this.qtyWrap) {
        this.qtyWrap.hidden = !match.available;
        this.qtyWrap.querySelectorAll('button').forEach((b) => { b.disabled = !match.available; });
      }
      if (this.waitlistBox) {
        this.waitlistBox.hidden = Boolean(match.available);
        const prodTitle = this.waitlistBox.getAttribute('data-product-title') || '';
        const fullLabel = match.title && match.title !== 'Default Title'
          ? `${prodTitle} (${match.title})`
          : prodTitle;
        if (this.waitlistLabel) this.waitlistLabel.textContent = fullLabel;
        if (this.waitlistNote) this.waitlistNote.value = `Waitlist request: ${fullLabel}`;
        if (this.waitlistDone) this.waitlistDone.hidden = true;
      }
      document.dispatchEvent(new CustomEvent('boogas:variant:change', { detail: match }));
    }
  }
  if (!customElements.get('boogas-product-form')) {
    customElements.define('boogas-product-form', BoogasProductForm);
  }

  /* ---------- 8b. Horizontal Touch Swipe Rail (Mobile Collections) ---------- */
  class BoogasSwipeRail extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-swipe-track]');
      this.cards = Array.from(this.querySelectorAll('[data-swipe-card]'));
      this.dots = Array.from(this.querySelectorAll('[data-swipe-dot]'));
      this.prevBtn = this.querySelector('[data-swipe-prev]');
      this.nextBtn = this.querySelector('[data-swipe-next]');
      if (!this.track || !this.cards.length) return;
      this.activeIdx = 0;

      const goTo = (idx) => {
        const clamped = Math.max(0, Math.min(this.cards.length - 1, idx));
        const card = this.cards[clamped];
        if (!card) return;
        this.track.scrollTo({ left: card.offsetLeft - this.track.offsetLeft, behavior: 'smooth' });
        this.updateDots(clamped);
      };

      if (this.prevBtn) this.prevBtn.addEventListener('click', () => goTo(this.activeIdx - 1));
      if (this.nextBtn) this.nextBtn.addEventListener('click', () => goTo(this.activeIdx + 1));
      this.dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

      let scrollTick = null;
      this.track.addEventListener('scroll', () => {
        clearTimeout(scrollTick);
        scrollTick = setTimeout(() => {
          const left = this.track.scrollLeft + 40;
          let best = 0;
          this.cards.forEach((c, idx) => {
            if (c.offsetLeft - this.track.offsetLeft <= left) best = idx;
          });
          this.updateDots(best);
        }, 60);
      }, { passive: true });
    }
    updateDots(idx) {
      this.activeIdx = idx;
      this.dots.forEach((d, i) => {
        d.classList.toggle('is-active', i === idx);
        d.setAttribute('aria-selected', String(i === idx));
      });
    }
  }
  if (!customElements.get('boogas-swipe-rail')) {
    customElements.define('boogas-swipe-rail', BoogasSwipeRail);
  }

  /* ---------- 8b-2. Wild Field Notes Clothesline Track & Review Drawer ---------- */
  class BoogasWildTrack extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-wild-track]');
      this.primarySet = this.querySelector('[data-wild-set="primary"]');
      this.prevBtn = this.querySelector('[data-wild-prev]');
      this.nextBtn = this.querySelector('[data-wild-next]');
      this.pauseBtn = this.querySelector('[data-wild-pause]');
      const payloadScript = this.querySelector('[data-wild-payload]');
      if (!this.track || !this.primarySet || !payloadScript) return;

      try {
        this.items = JSON.parse(payloadScript.textContent || '[]');
      } catch {
        this.items = [];
      }
      if (!this.items.length) return;

      this.drawerId = this.getAttribute('data-drawer-id');
      this.autoGlide = this.getAttribute('data-auto-glide') !== 'false';
      this.showStars = this.getAttribute('data-show-stars') !== 'false';
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.activeNotes = this.items.map(() => 0);
      this.userPaused = false;
      this.isHovered = false;
      this.isDragging = false;
      this.isTouching = false;
      this._touchResumeTimer = null;
      this.dragMoved = false;
      this.rotTick = 0;

      if (this.autoGlide && this.items.length >= 3 && !this.track.querySelector('[data-wild-set="clone"]')) {
        const clone = this.primarySet.cloneNode(true);
        clone.setAttribute('data-wild-set', 'clone');
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a, button').forEach((el) => el.setAttribute('tabindex', '-1'));
        this.track.appendChild(clone);
      }

      if (this.prevBtn) {
        this.prevBtn.addEventListener('click', () => {
          this.track.scrollBy({ left: -350, behavior: this.reducedMotion ? 'auto' : 'smooth' });
          setTimeout(() => { this.floatScroll = this.track.scrollLeft; }, 350);
        });
      }
      if (this.nextBtn) {
        this.nextBtn.addEventListener('click', () => {
          this.track.scrollBy({ left: 350, behavior: this.reducedMotion ? 'auto' : 'smooth' });
          setTimeout(() => { this.floatScroll = this.track.scrollLeft; }, 350);
        });
      }
      if (this.pauseBtn) {
        this.pauseBtn.addEventListener('click', () => {
          this.userPaused = !this.userPaused;
          this.pauseBtn.setAttribute('aria-pressed', String(this.userPaused));
          this.pauseBtn.setAttribute('aria-label', this.userPaused ? 'Resume auto-glide' : 'Pause auto-glide');
          this.pauseBtn.textContent = this.userPaused ? '▶' : '❚❚';
        });
      }

      this.track.addEventListener('mouseenter', () => { this.isHovered = true; });
      this.track.addEventListener('mouseleave', () => { this.isHovered = false; });

      const wrapScroll = (val) => {
        if (!this.track.querySelector('[data-wild-set="clone"]')) return Math.max(0, val);
        const half = this.primarySet.getBoundingClientRect().width;
        if (!half || half <= 0) return Math.max(0, val);
        let next = val;
        while (next < 0) next += half;
        while (next >= half) next -= half;
        return next;
      };

      // Mouse drag
      let dragStartX = 0;
      let scrollStart = 0;
      this.track.addEventListener('mousedown', (e) => {
        if (e.button !== 0 || e.target.closest('a[href]')) return;
        this.isDragging = true;
        this.dragMoved = false;
        this.track.classList.add('is-dragging');
        dragStartX = e.pageX;
        scrollStart = this.track.scrollLeft;
      });
      this._onMouseUp = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.track.classList.remove('is-dragging');
        this.floatScroll = this.track.scrollLeft;
        setTimeout(() => { this.dragMoved = false; }, 60);
      };
      window.addEventListener('mouseup', this._onMouseUp);
      this.track.addEventListener('mousemove', (e) => {
        if (!this.isDragging) return;
        if (Math.abs(e.pageX - dragStartX) > 6) this.dragMoved = true;
        e.preventDefault();
        this.track.scrollLeft = wrapScroll(scrollStart - (e.pageX - dragStartX));
        this.floatScroll = this.track.scrollLeft;
      });

      // Touch drag (1:1 finger tracking + seamless wrap + gentle resume pause)
      let tStartX = 0;
      let tStartY = 0;
      let tScrollStart = 0;
      let tLastX = 0;
      let tLastTime = 0;
      let tVx = 0;
      let tAxis = null;
      let tActive = false;

      this.track.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        if (this._touchResumeTimer) {
          clearTimeout(this._touchResumeTimer);
          this._touchResumeTimer = null;
        }
        this.isTouching = true;
        tActive = true;
        tAxis = null;
        this.dragMoved = false;
        tStartX = e.touches[0].clientX;
        tStartY = e.touches[0].clientY;
        tLastX = tStartX;
        tLastTime = performance.now();
        tVx = 0;
        tScrollStart = this.track.scrollLeft;
      }, { passive: true });

      this.track.addEventListener('touchmove', (e) => {
        if (!tActive || !e.touches.length) return;
        const cx = e.touches[0].clientX;
        const cy = e.touches[0].clientY;
        const dx = cx - tStartX;
        const dy = cy - tStartY;
        if (!tAxis) {
          if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
          tAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
          if (tAxis === 'y') {
            tActive = false;
            this.isTouching = false;
            return;
          }
        }
        if (e.cancelable) e.preventDefault();
        this.isDragging = true;
        this.dragMoved = true;
        this.track.classList.add('is-dragging');
        const now = performance.now();
        const dt = Math.max(1, now - tLastTime);
        tVx = (cx - tLastX) / dt;
        tLastX = cx;
        tLastTime = now;
        this.track.scrollLeft = wrapScroll(tScrollStart - dx);
        this.floatScroll = this.track.scrollLeft;
      }, { passive: false });

      const endTouch = () => {
        if (!tActive) return;
        const wasHorizontal = tAxis === 'x';
        tActive = false;
        tAxis = null;
        this.isDragging = false;
        this.track.classList.remove('is-dragging');
        this.floatScroll = this.track.scrollLeft;
        if (wasHorizontal && Math.abs(tVx) > 0.25 && !this.reducedMotion) {
          const boost = Math.max(-220, Math.min(220, -tVx * 150));
          try {
            this.track.scrollBy({ left: boost, behavior: 'smooth' });
          } catch { /* ignore */ }
        }
        window.setTimeout(() => { this.dragMoved = false; }, 80);
        if (this._touchResumeTimer) clearTimeout(this._touchResumeTimer);
        this._touchResumeTimer = window.setTimeout(() => {
          this.floatScroll = this.track.scrollLeft;
          this.isTouching = false;
          this._touchResumeTimer = null;
        }, 1400);
      };
      this.track.addEventListener('touchend', endTouch, { passive: true });
      this.track.addEventListener('touchcancel', endTouch, { passive: true });

      this.track.addEventListener('click', (e) => {
        if (this.dragMoved) return;
        const trigger = e.target.closest('[data-wild-open-drawer]');
        if (!trigger) return;
        const idx = Number(trigger.getAttribute('data-wild-open-drawer'));
        const item = this.items[idx];
        if (item) this.openFieldNotesDrawer(item, trigger);
      });

      this._rotTimer = window.setInterval(() => {
        if (this.isPausedOrBlocked()) return;
        const pIdx = this.rotTick % this.items.length;
        this.rotTick++;
        if ((this.items[pIdx]?.reviews?.length || 0) > 1) {
          this.advanceNote(pIdx);
        }
      }, 3600);

      this.floatScroll = this.track.scrollLeft;
      this._lastTs = performance.now();
      const stepGlide = (now) => {
        if (!this.isConnected) return;
        const dt = Math.min(48, now - this._lastTs);
        this._lastTs = now;
        if (this.autoGlide && this.items.length >= 3 && !this.isPausedOrBlocked()) {
          const half = this.primarySet.getBoundingClientRect().width;
          if (half > 0) {
            this.floatScroll += 0.42 * (dt / 16.67);
            if (this.floatScroll >= half) this.floatScroll -= half;
            this.track.scrollLeft = this.floatScroll;
          }
        } else {
          this.floatScroll = this.track.scrollLeft;
        }
        this._rafId = window.requestAnimationFrame(stepGlide);
      };
      if (this.autoGlide && !this.reducedMotion && this.items.length >= 3) {
        this._rafId = window.requestAnimationFrame(stepGlide);
      }
    }

    disconnectedCallback() {
      if (this._rotTimer) clearInterval(this._rotTimer);
      if (this._touchResumeTimer) clearTimeout(this._touchResumeTimer);
      if (this._rafId) cancelAnimationFrame(this._rafId);
      if (this._onMouseUp) window.removeEventListener('mouseup', this._onMouseUp);
    }

    isPausedOrBlocked() {
      const drawer = this.drawerId ? document.getElementById(this.drawerId) : null;
      const drawerOpen = Boolean(drawer && !drawer.hidden);
      return this.reducedMotion || this.userPaused || this.isHovered || this.isDragging || this.isTouching || drawerOpen || this.matches(':focus-within');
    }

    renderStars(rating) {
      if (!this.showStars || !rating) return '';
      return Array.from({ length: Number(rating) }, () =>
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="var(--boogas-yellow, #F5D254)" stroke="var(--boogas-coal, #151515)" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2.5 15 8.6 21.7 9.6 16.8 14.3 18 21 12 17.8 6 21 7.2 14.3 2.3 9.6 9 8.6 12 2.5"/></svg>'
      ).join('');
    }

    advanceNote(pIdx) {
      const item = this.items[pIdx];
      if (!item || !item.reviews || item.reviews.length <= 1) return;
      this.activeNotes[pIdx] = (this.activeNotes[pIdx] + 1) % item.reviews.length;
      const rev = item.reviews[this.activeNotes[pIdx]];
      this.track.querySelectorAll(`[data-wild-swap="${pIdx}"]`).forEach((el) => el.classList.add('is-fading'));
      window.setTimeout(() => {
        this.track.querySelectorAll(`[data-wild-headline="${pIdx}"]`).forEach((el) => { el.textContent = rev.headline || ''; });
        this.track.querySelectorAll(`[data-wild-quote="${pIdx}"]`).forEach((el) => { el.textContent = rev.quote ? `"${rev.quote}"` : ''; });
        this.track.querySelectorAll(`[data-wild-author="${pIdx}"]`).forEach((el) => { el.textContent = rev.author ? `- ${rev.author}` : ''; });
        const activeNoteIdx = this.activeNotes[pIdx];
        this.track.querySelectorAll(`[data-wild-dots="${pIdx}"]`).forEach((dotsEl) => {
          dotsEl.querySelectorAll('[data-wild-dot]').forEach((dot) => {
            dot.classList.toggle('is-active', Number(dot.getAttribute('data-wild-dot')) === activeNoteIdx);
          });
        });
        this.track.querySelectorAll(`[data-wild-counter="${pIdx}"]`).forEach((el) => {
          el.textContent = `0${activeNoteIdx + 1} / 0${item.reviews.length}`;
        });
        this.track.querySelectorAll(`[data-wild-swap="${pIdx}"]`).forEach((el) => el.classList.remove('is-fading'));
      }, 150);
    }

    openFieldNotesDrawer(item, trigger) {
      const drawer = this.drawerId ? document.getElementById(this.drawerId) : null;
      if (!drawer) return;
      const titleEl = drawer.querySelector('[data-wild-drawer-title]');
      const bodyEl = drawer.querySelector('[data-wild-drawer-body]');
      if (titleEl) titleEl.textContent = `${item.productTitle}: Field Notes`;
      if (bodyEl) {
        const count = item.reviews.length;
        const starsHtml = this.renderStars(item.reviews[0]?.rating || 5);
        bodyEl.innerHTML = `
          <div class="boogas-wild-drawer-summary">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.productTitle)}" class="boogas-wild-drawer-summary__img">
            <div>
              ${starsHtml ? `<div class="boogas-polaroid__stars" role="img" aria-label="Rated 5 out of 5">${starsHtml}</div>` : ''}
              <span class="boogas-eyebrow">${count} ${escapeHtml(item.badge || 'Early Tester')} Note${count === 1 ? '' : 's'}</span>
            </div>
          </div>
          ${item.reviews.map((r) => `
            <article class="boogas-wild-review-item">
              <div class="boogas-wild-review-item__head">
                <span class="boogas-polaroid__badge">${escapeHtml(item.badge || 'Early Tester')}</span>
                ${this.showStars ? `<span class="boogas-polaroid__stars" aria-hidden="true">${this.renderStars(r.rating || 5)}</span>` : ''}
              </div>
              <h3 class="boogas-wild-review-item__title">${escapeHtml(r.headline)}</h3>
              ${r.quote ? `<p class="boogas-wild-review-item__quote">"${escapeHtml(r.quote)}"</p>` : ''}
              ${r.author ? `<span class="boogas-polaroid__author">- ${escapeHtml(r.author)}</span>` : ''}
            </article>
          `).join('')}
          <a href="${escapeHtml(item.productUrl)}" class="boogas-btn boogas-btn--yellow boogas-btn--full">
            <span>Shop ${escapeHtml(item.productTitle)}</span>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </a>
        `;
      }
      openOverlay(this.drawerId, trigger);
    }
  }
  if (!customElements.get('boogas-wild-track')) {
    customElements.define('boogas-wild-track', BoogasWildTrack);
  }

  /* ---------- 8c. Mobile Sticky Add-to-Cart Bar ---------- */
  class BoogasStickyAtc extends HTMLElement {
    connectedCallback() {
      const formHost = document.querySelector('boogas-product-form');
      const primarySubmit = formHost?.querySelector('[data-pdp-submit]');
      const stickySubmit = this.querySelector('[data-sticky-submit]');
      const stickyPrice = this.querySelector('[data-sticky-price]');
      if (!formHost || !primarySubmit || !stickySubmit) return;

      stickySubmit.addEventListener('click', () => {
        const variantId = formHost.querySelector('[data-pdp-variant-id]')?.value;
        const qty = Number(formHost.querySelector('[data-pdp-qty]')?.value || 1);
        if (variantId) addToCart(variantId, qty, stickySubmit);
      });

      document.addEventListener('boogas:variant:change', (e) => {
        const v = e.detail;
        if (!v) return;
        if (stickyPrice && v.price_formatted) stickyPrice.textContent = v.price_formatted;
        stickySubmit.disabled = !v.available;
        stickySubmit.textContent = v.available ? 'Add to bag' : 'Sold out';
      });

      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          const entry = entries[0];
          const passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
          this.hidden = !passed;
          document.body.classList.toggle('has-sticky-atc', passed);
        }, { threshold: 0 });
        io.observe(primarySubmit);
      }
    }
  }
  if (!customElements.get('boogas-sticky-atc')) {
    customElements.define('boogas-sticky-atc', BoogasStickyAtc);
  }

  /* ---------- 8d. Live Predictive Search Modal ---------- */
  class BoogasPredictiveSearch extends HTMLElement {
    connectedCallback() {
      this.input = this.querySelector('[data-search-input]');
      this.results = this.querySelector('[data-search-results]');
      if (!this.input || !this.results) return;
      let timer = null;
      this.input.addEventListener('input', () => {
        clearTimeout(timer);
        const q = this.input.value.trim();
        if (q.length < 2) {
          this.results.innerHTML = '<p class="boogas-eyebrow" style="margin:1rem 0 0;">Try: Ooga Booga Tee, Boogas Mug B.01, Boogas Tablet, Nomad Figurine</p>';
          return;
        }
        timer = setTimeout(() => this.fetchResults(q), 200);
      });
    }
    async fetchResults(q) {
      const base = (window.Theme && window.Theme.routes && window.Theme.routes.predictive_search_url) || '/search/suggest';
      const url = `${base}.json?q=${encodeURIComponent(q)}&resources[type]=product,collection,page&resources[limit]=4`;
      try {
        const res = await fetch(url, { headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('Search unavailable');
        const data = await res.json();
        const products = data.resources?.results?.products || [];
        const collections = data.resources?.results?.collections || [];
        if (!products.length && !collections.length) {
          this.results.innerHTML = `<p style="margin:1rem 0 0;color:var(--boogas-ink-muted);">No quick matches for "${escapeHtml(q)}". Press Enter for full search.</p>`;
          return;
        }
        let html = '<div class="boogas-stack" style="margin-top:1rem;">';
        collections.forEach((c) => {
          html += `<a href="${escapeHtml(c.url)}" class="boogas-card boogas-row--between" style="padding:0.75rem 1rem;text-decoration:none;"><span><strong>${escapeHtml(c.title)}</strong></span><span class="boogas-pill-tag boogas-pill-tag--green">Collection</span></a>`;
        });
        products.forEach((p) => {
          html += `<a href="${escapeHtml(p.url)}" class="boogas-card boogas-row--between" style="padding:0.75rem 1rem;text-decoration:none;"><span><strong>${escapeHtml(p.title)}</strong></span><span class="boogas-eyebrow">${escapeHtml(p.price || '')}</span></a>`;
        });
        html += '</div>';
        this.results.innerHTML = html;
      } catch {
        this.results.innerHTML = '<p style="margin:1rem 0 0;color:var(--boogas-ink-muted);">Press Enter to view full search results.</p>';
      }
    }
  }
  if (!customElements.get('boogas-predictive-search')) {
    customElements.define('boogas-predictive-search', BoogasPredictiveSearch);
  }

  /* ---------- 9. Toast, Scroll Header Shadow & Restrained Reveals ---------- */
  let toastTimer = null;
  function showToast(msg) {
    let el = document.querySelector('.boogas-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'boogas-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2400);
  }

  function initHeaderDropdowns() {
    const items = Array.from(document.querySelectorAll('[data-boogas-dropdown]'));
    if (!items.length) return;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    const setItemState = (item, open) => {
      const trigger = item.querySelector('[data-boogas-dropdown-trigger]');
      const panel = item.querySelector('[data-boogas-dropdown-panel]');
      if (!trigger || !panel) return;
      if (open) {
        items.forEach((other) => {
          if (other !== item) setItemState(other, false);
        });
      }
      trigger.setAttribute('aria-expanded', String(open));
      panel.hidden = !open;
      panel.classList.toggle('is-open', open);
    };

    const closeAll = () => items.forEach((item) => setItemState(item, false));

    items.forEach((item) => {
      if (item.dataset.dropdownBound === '1') return;
      item.dataset.dropdownBound = '1';
      const trigger = item.querySelector('[data-boogas-dropdown-trigger]');
      const panel = item.querySelector('[data-boogas-dropdown-panel]');
      if (!trigger || !panel) return;

      let closeTimer = null;
      let hoverOpened = false;

      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        clearTimeout(closeTimer);
        const isOpen = trigger.getAttribute('aria-expanded') === 'true';
        if (isOpen && hoverOpened) {
          hoverOpened = false;
          setItemState(item, true);
          return;
        }
        hoverOpened = false;
        setItemState(item, !isOpen);
      });

      item.addEventListener('mouseenter', () => {
        if (!finePointer.matches) return;
        clearTimeout(closeTimer);
        if (trigger.getAttribute('aria-expanded') !== 'true') {
          hoverOpened = true;
          setItemState(item, true);
        }
      });

      item.addEventListener('mouseleave', () => {
        if (!finePointer.matches) return;
        closeTimer = setTimeout(() => {
          hoverOpened = false;
          setItemState(item, false);
        }, 180);
      });

      panel.querySelectorAll('a[href]').forEach((link) => {
        link.addEventListener('click', () => {
          hoverOpened = false;
          closeAll();
        });
      });
    });

    if (document.documentElement.dataset.boogasDropdownGlobals !== '1') {
      document.documentElement.dataset.boogasDropdownGlobals = '1';
      document.addEventListener('click', (e) => {
        if (!e.target.closest('[data-boogas-dropdown]')) {
          document.querySelectorAll('[data-boogas-dropdown]').forEach((item) => {
            const trigger = item.querySelector('[data-boogas-dropdown-trigger]');
            const panel = item.querySelector('[data-boogas-dropdown-panel]');
            if (trigger) trigger.setAttribute('aria-expanded', 'false');
            if (panel) {
              panel.hidden = true;
              panel.classList.remove('is-open');
            }
          });
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
        document.querySelectorAll('[data-boogas-dropdown]').forEach((item) => {
          const trigger = item.querySelector('[data-boogas-dropdown-trigger]');
          const panel = item.querySelector('[data-boogas-dropdown-panel]');
          const wasOpen = trigger && trigger.getAttribute('aria-expanded') === 'true';
          if (trigger) trigger.setAttribute('aria-expanded', 'false');
          if (panel) {
            panel.hidden = true;
            panel.classList.remove('is-open');
          }
          if (wasOpen && trigger) trigger.focus();
        });
      });
    }

    const mobileDrawer = document.getElementById('BoogasMobileNavDrawer');
    if (mobileDrawer && mobileDrawer.dataset.mobileCloseBound !== '1') {
      mobileDrawer.dataset.mobileCloseBound = '1';
      mobileDrawer.querySelectorAll('a[href]').forEach((link) => {
        link.addEventListener('click', () => closeOverlay(mobileDrawer));
      });
    }
  }

  function initChromePolish() {
    const header = document.querySelector('.boogas-header');
    if (!header || header.dataset.chromeBound === '1') return;
    header.dataset.chromeBound = '1';
    const progressBar = header.querySelector('[data-boogas-scroll-bar]');

    let ticking = false;
    const syncScrollChrome = () => {
      ticking = false;
      const y = window.scrollY || window.pageYOffset || 0;
      header.classList.toggle('is-scrolled', y > 36);
      if (progressBar) {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const ratio = Math.min(1, Math.max(0, y / max));
        progressBar.style.setProperty('--boogas-scroll', ratio.toFixed(4));
      }
    };

    const requestSync = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(syncScrollChrome);
    };

    syncScrollChrome();
    window.addEventListener('scroll', requestSync, { passive: true });
    window.addEventListener('resize', requestSync, { passive: true });
  }

  /* ---------- Init & Shopify Theme Editor Lifecycle ---------- */
  portalNestedOverlays();
  bindOverlays();
  bindCartActions();
  initHeaderDropdowns();
  initChromePolish();

  document.addEventListener('shopify:section:load', () => {
    portalNestedOverlays();
    initHeaderDropdowns();
    initChromePolish();
    if (window.BoogasSun && window.BoogasSun.mount) window.BoogasSun.mount();
    document.querySelectorAll('boogas-mode-toggle').forEach((el) => el.syncUI && el.syncUI());
  });

  document.addEventListener('shopify:section:unload', (event) => {
    const secId = event.target && event.target.id;
    const root = document.querySelector('[data-boogas-overlay-root]');
    if (secId && root) {
      root.querySelectorAll(`[data-boogas-portal-section="${CSS.escape(secId)}"]`).forEach((node) => node.remove());
    }
  });

  document.addEventListener('shopify:block:select', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const carousel = target.closest('boogas-carousel');
    if (carousel && target.hasAttribute('data-carousel-slide')) {
      const idx = Array.from(carousel.querySelectorAll('[data-carousel-slide]')).indexOf(target);
      if (idx >= 0 && carousel.show) carousel.show(idx);
    }
    const joy = target.closest('boogas-daily-joy');
    if (joy && target.hasAttribute('data-joy-index')) {
      const idx = Number(target.getAttribute('data-joy-index') || 0);
      if (joy.selectPrompt) joy.selectPrompt(idx, false);
    }
    const tabPanel = target.closest('[data-tab-panel]');
    const tabsHost = target.closest('boogas-tabs');
    if (tabsHost && tabPanel && tabsHost.activate) {
      tabsHost.activate(tabPanel.getAttribute('data-tab-panel'));
    }
  });
})();
