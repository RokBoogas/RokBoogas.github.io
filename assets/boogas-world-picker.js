/* BOOGAS World Picker - swaps Their World / Our World imagery, stamps, copy & CTA live */
(function () {
  if (!window.customElements || customElements.get('boogas-world-picker')) return;

  function padTwo(n) {
    return n < 10 ? '0' + n : String(n);
  }

  class BoogasWorldPicker extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound === 'true') return;
      this.dataset.bound = 'true';

      this.host = this.closest('[data-world-copy-host]') || this.parentElement;
      if (!this.host) return;

      this.stage = this.querySelector('[data-picker-stage]');
      this.rail = this.querySelector('[data-picker-rail]') || this.querySelector('.boogas-world-picker__rail');
      this.buttons = Array.prototype.slice.call(this.querySelectorAll('[data-world-pick]'));
      if (!this.buttons.length) return;

      this.nav = this.querySelector('[data-picker-nav]');
      this.prevBtn = this.querySelector('[data-picker-prev]');
      this.nextBtn = this.querySelector('[data-picker-next]');
      this.counterEl = this.querySelector('[data-picker-counter]');
      this.expandBtn = this.querySelector('[data-picker-expand]');
      this.expandLabelEl = this.querySelector('[data-picker-expand-label]');

      this.worldSwitch = this.host.querySelector('boogas-world-switch');
      this.theirImg = this.host.querySelector('[data-world-pane="their"] img');
      this.ourImg = this.host.querySelector('[data-world-pane="our"] img');
      this.theirStamp = this.host.querySelector('[data-world-pane="their"] .boogas-world-stage__stamp');
      this.ourStamp = this.host.querySelector('[data-world-pane="our"] .boogas-world-stage__stamp');
      this.headingEl = this.host.querySelector('[data-world-heading]');
      this.descEl = this.host.querySelector('[data-world-desc]');
      this.noteEl = this.host.querySelector('[data-world-note]');
      this.noteLabelEl = this.host.querySelector('[data-world-note-label]');
      this.ctaEl = this.host.querySelector('[data-world-cta]');
      this.ctaLabelEl = this.host.querySelector('[data-world-cta-label]');

      this.activeIndex = Math.max(0, this.buttons.findIndex(function (b) {
        return b.getAttribute('aria-pressed') === 'true';
      }));

      var self = this;

      this.buttons.forEach(function (btn, idx) {
        btn.addEventListener('click', function () {
          self.selectButton(btn, true);
        });
        btn.addEventListener('keydown', function (e) {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            var step = e.key === 'ArrowRight' ? 1 : -1;
            var nextIdx = (idx + step + self.buttons.length) % self.buttons.length;
            var nextBtn = self.buttons[nextIdx];
            nextBtn.focus();
            self.selectButton(nextBtn, true);
          }
        });
      });

      if (this.prevBtn) {
        this.prevBtn.addEventListener('click', function () {
          self.stepSelection(-1);
        });
      }

      if (this.nextBtn) {
        this.nextBtn.addEventListener('click', function () {
          self.stepSelection(1);
        });
      }

      if (this.expandBtn) {
        this.expandBtn.addEventListener('click', function () {
          var willExpand = !self.classList.contains('is-expanded');
          self.classList.toggle('is-expanded', willExpand);
          self.expandBtn.setAttribute('aria-expanded', String(willExpand));
          if (self.expandLabelEl) {
            self.expandLabelEl.textContent = willExpand
              ? 'Collapse'
              : 'All (' + self.buttons.length + ')';
          }
          window.requestAnimationFrame(function () {
            self.updateScrollIndicators();
            if (!willExpand && self.buttons[self.activeIndex]) {
              self.centerButtonInRail(self.buttons[self.activeIndex], false);
            }
          });
        });
      }

      if (this.rail) {
        this.rail.addEventListener('scroll', function () {
          self.updateScrollIndicators();
        }, { passive: true });

        var dragActive = false;
        var dragMoved = false;
        var dragAxis = null;
        var dragStartX = 0;
        var dragStartY = 0;
        var dragStartScroll = 0;
        var touchActive = false;

        var suppressDragClick = false;
        this.rail.addEventListener('click', function (e) {
          if (suppressDragClick) {
            suppressDragClick = false;
            e.preventDefault();
            e.stopPropagation();
          }
        }, true);

        var canDragRail = function () {
          if (self.isCompactGridActive()) return false;
          return !self.classList.contains('is-expanded') && self.rail.scrollWidth - self.rail.clientWidth > 6;
        };

        var startRailDrag = function (cx, cy) {
          if (!canDragRail()) return false;
          dragActive = true;
          dragMoved = false;
          dragAxis = null;
          dragStartX = cx;
          dragStartY = cy;
          dragStartScroll = self.rail.scrollLeft;
          return true;
        };

        var moveRailDrag = function (cx, cy, ev) {
          if (!dragActive) return;
          var dx = cx - dragStartX;
          var dy = cy - dragStartY;
          if (!dragAxis) {
            if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
            dragAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
            if (dragAxis === 'y') {
              dragActive = false;
              return;
            }
          }
          dragMoved = true;
          if (ev && ev.cancelable) ev.preventDefault();
          self.rail.scrollLeft = dragStartScroll - dx;
        };

        var endRailDrag = function () {
          if (dragMoved) {
            suppressDragClick = true;
            window.setTimeout(function () { suppressDragClick = false; }, 120);
          }
          dragActive = false;
          dragMoved = false;
          dragAxis = null;
        };

        this.rail.addEventListener('touchstart', function (e) {
          if (e.touches.length !== 1) return;
          touchActive = startRailDrag(e.touches[0].clientX, e.touches[0].clientY);
        }, { passive: true });
        this.rail.addEventListener('touchmove', function (e) {
          if (!touchActive || !e.touches.length) return;
          moveRailDrag(e.touches[0].clientX, e.touches[0].clientY, e);
        }, { passive: false });
        this.rail.addEventListener('touchend', function () {
          if (!touchActive) return;
          touchActive = false;
          endRailDrag();
        }, { passive: true });
        this.rail.addEventListener('touchcancel', function () {
          touchActive = false;
          endRailDrag();
        }, { passive: true });

        this.rail.addEventListener('pointerdown', function (e) {
          if (e.pointerType === 'touch' || touchActive || e.button !== 0) return;
          startRailDrag(e.clientX, e.clientY);
        });
        window.addEventListener('pointermove', function (e) {
          if (touchActive || !dragActive) return;
          moveRailDrag(e.clientX, e.clientY, e);
        });
        window.addEventListener('pointerup', function () {
          if (touchActive) return;
          endRailDrag();
        });
      }

      this._onResize = function () {
        self.updateScrollIndicators();
      };
      window.addEventListener('resize', this._onResize, { passive: true });

      if (typeof window.ResizeObserver === 'function' && this.rail) {
        this._ro = new window.ResizeObserver(function () {
          self.updateScrollIndicators();
        });
        this._ro.observe(this.rail);
      }

      var recenterOverflowRail = function () {
        if (self.isCompactGridActive()) {
          self.updateScrollIndicators();
          return;
        }
        self.updateScrollIndicators();
        if (self.buttons[self.activeIndex]) {
          self.centerButtonInRail(self.buttons[self.activeIndex], false);
        }
      };

      this._onLoad = recenterOverflowRail;
      window.addEventListener('load', this._onLoad, { once: true });

      if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
        document.fonts.ready.then(recenterOverflowRail);
      }

      this.syncNavState(this.activeIndex);
      window.requestAnimationFrame(recenterOverflowRail);
    }

    isCompactGridActive() {
      return this.getAttribute('data-picker-compact-grid') === 'true'
        && window.matchMedia('(max-width: 959px)').matches;
    }

    disconnectedCallback() {
      if (this._onResize) {
        window.removeEventListener('resize', this._onResize);
      }
      if (this._onLoad) {
        window.removeEventListener('load', this._onLoad);
      }
      if (this._ro) {
        this._ro.disconnect();
      }
    }

    stepSelection(delta) {
      var nextIdx = (this.activeIndex + delta + this.buttons.length) % this.buttons.length;
      if (this.buttons[nextIdx]) {
        this.selectButton(this.buttons[nextIdx], true);
      }
    }

    syncNavState(activeIdx) {
      this.activeIndex = activeIdx;
      if (this.counterEl) {
        this.counterEl.textContent = padTwo(activeIdx + 1) + ' / ' + padTwo(this.buttons.length);
      }
    }

    centerButtonInRail(btn, smooth) {
      if (!this.rail || !btn || this.classList.contains('is-expanded') || this.isCompactGridActive()) return;
      var maxScroll = this.rail.scrollWidth - this.rail.clientWidth;
      if (maxScroll <= 4) return;
      var targetLeft = btn.offsetLeft - (this.rail.clientWidth - btn.offsetWidth) / 2;
      var clamped = Math.max(0, Math.min(maxScroll, targetLeft));
      try {
        this.rail.scrollTo({ left: clamped, behavior: smooth ? 'smooth' : 'auto' });
      } catch (_err) {
        this.rail.scrollLeft = clamped;
      }
    }

    updateScrollIndicators() {
      if (!this.rail) return;
      if (this.isCompactGridActive()) {
        if (this.nav) this.nav.hidden = true;
        if (this.stage) {
          this.stage.setAttribute('data-can-scroll-left', 'false');
          this.stage.setAttribute('data-can-scroll-right', 'false');
        }
        return;
      }
      var isExpanded = this.classList.contains('is-expanded');
      var maxScroll = Math.max(0, this.rail.scrollWidth - this.rail.clientWidth);
      var overflows = maxScroll > 6;

      if (this.nav) {
        this.nav.hidden = !overflows && !isExpanded;
      }

      if (this.stage) {
        if (isExpanded || !overflows) {
          this.stage.setAttribute('data-can-scroll-left', 'false');
          this.stage.setAttribute('data-can-scroll-right', 'false');
        } else {
          this.stage.setAttribute('data-can-scroll-left', String(this.rail.scrollLeft > 4));
          this.stage.setAttribute('data-can-scroll-right', String(this.rail.scrollLeft < maxScroll - 4));
        }
      }
    }

    swapImage(imgEl, nextSrc, nextAlt) {
      if (!imgEl || !nextSrc) return;
      if (imgEl.getAttribute('src') === nextSrc) {
        if (nextAlt) imgEl.alt = nextAlt;
        return;
      }
      imgEl.classList.add('is-swapping');
      imgEl.removeAttribute('srcset');
      imgEl.removeAttribute('sizes');
      var onDone = function () {
        imgEl.classList.remove('is-swapping');
        imgEl.removeEventListener('load', onDone);
        imgEl.removeEventListener('error', onDone);
      };
      imgEl.addEventListener('load', onDone);
      imgEl.addEventListener('error', onDone);
      imgEl.src = nextSrc;
      if (nextAlt) imgEl.alt = nextAlt;
      if (imgEl.complete) imgEl.classList.remove('is-swapping');
    }

    selectButton(btn, animate) {
      if (!btn) return;
      var nextIdx = this.buttons.indexOf(btn);
      this.buttons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      if (nextIdx >= 0) this.syncNavState(nextIdx);
      this.centerButtonInRail(btn, Boolean(animate));

      var title = btn.getAttribute('data-pick-title') || '';
      var url = btn.getAttribute('data-pick-url') || '';
      var available = btn.getAttribute('data-pick-available') !== 'false';
      var theirSrc = btn.getAttribute('data-pick-their-img') || '';
      var ourSrc = btn.getAttribute('data-pick-our-img') || '';
      var theirStamp = btn.getAttribute('data-pick-their-stamp') || '';
      var ourStamp = btn.getAttribute('data-pick-our-stamp') || '';
      var theirHeading = btn.getAttribute('data-pick-their-heading') || '';
      var ourHeading = btn.getAttribute('data-pick-our-heading') || '';
      var theirDesc = btn.getAttribute('data-pick-their-desc') || '';
      var ourDesc = btn.getAttribute('data-pick-our-desc') || '';
      var theirNote = btn.getAttribute('data-pick-their-note') || '';
      var ourNote = btn.getAttribute('data-pick-our-note') || '';

      this.swapImage(this.theirImg, theirSrc, title + ' - Their World');
      this.swapImage(this.ourImg, ourSrc, title + ' - Our World');

      if (this.theirStamp && theirStamp) this.theirStamp.textContent = theirStamp;
      if (this.ourStamp && ourStamp) this.ourStamp.textContent = ourStamp;

      var activeWorld = (this.worldSwitch && this.worldSwitch.getAttribute('data-active-world')) || 'their';
      var isOur = activeWorld === 'our';

      if (this.headingEl) {
        if (theirHeading) this.headingEl.setAttribute('data-heading-their', theirHeading);
        if (ourHeading) this.headingEl.setAttribute('data-heading-our', ourHeading);
        var nextH = isOur ? (ourHeading || theirHeading) : (theirHeading || ourHeading);
        if (nextH) {
          this.headingEl.textContent = nextH;
          if (animate) {
            this.headingEl.classList.remove('is-popping');
            void this.headingEl.offsetWidth;
            this.headingEl.classList.add('is-popping');
          }
        }
      }

      if (this.descEl) {
        if (theirDesc) this.descEl.setAttribute('data-desc-their', theirDesc);
        if (ourDesc) this.descEl.setAttribute('data-desc-our', ourDesc);
        var nextD = isOur ? (ourDesc || theirDesc) : (theirDesc || ourDesc);
        if (nextD) this.descEl.textContent = nextD;
      }

      if (this.noteEl) {
        if (theirNote) this.noteEl.setAttribute('data-note-their', theirNote);
        if (ourNote) this.noteEl.setAttribute('data-note-our', ourNote);
        var nextN = isOur ? (ourNote || theirNote) : (theirNote || ourNote);
        if (nextN) this.noteEl.textContent = nextN;
        if (this.noteLabelEl) {
          var lbl = this.noteEl.getAttribute('data-label-' + activeWorld) || (isOur ? 'Our World' : 'Their World');
          this.noteLabelEl.textContent = lbl + ':';
        }
      }

      if (this.ctaEl && url) {
        this.ctaEl.href = url;
        var nextCta = (available ? 'Shop ' : 'View ') + title;
        if (this.ctaLabelEl) {
          this.ctaLabelEl.textContent = nextCta;
        }
      }
    }
  }

  customElements.define('boogas-world-picker', BoogasWorldPicker);
})();
