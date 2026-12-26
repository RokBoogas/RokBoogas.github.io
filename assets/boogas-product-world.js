/* BOOGAS Product World Deck - syncs Daily-Joy-style lens tiles with the Portal Split switcher */
(function () {
  if (!window.customElements || customElements.get('boogas-product-world')) return;

  class BoogasProductWorld extends HTMLElement {
    connectedCallback() {
      this.host = this.closest('[data-world-copy-host]') || this.parentElement;
      this.worldSwitch = this.host ? this.host.querySelector('boogas-world-switch') : null;
      this.tiles = Array.prototype.slice.call(this.querySelectorAll('[data-pw-lens]'));
      this.dualCards = Array.prototype.slice.call(this.querySelectorAll('[data-pw-world-jump]'));

      this.headlineEl = this.querySelector('[data-pw-headline]');
      this.detailEl = this.querySelector('[data-pw-detail]');
      this.theirCopyEl = this.querySelector('[data-pw-their-copy]');
      this.ourCopyEl = this.querySelector('[data-pw-our-copy]');
      this.statusTagEl = this.querySelector('[data-pw-status-tag]');

      var self = this;

      this.tiles.forEach(function (tile) {
        tile.addEventListener('click', function () {
          self.selectLens(tile, true);
        });
      });

      this.dualCards.forEach(function (card) {
        card.addEventListener('click', function () {
          var target = card.getAttribute('data-pw-world-jump');
          if (!target || !self.worldSwitch) return;
          if (typeof self.worldSwitch.setWorld === 'function') {
            self.worldSwitch.setWorld(target, true);
          } else {
            var btn = self.worldSwitch.querySelector('[data-world-choice="' + target + '"]');
            if (btn) btn.click();
          }
          self.syncFromWorldSwitch();
        });
      });

      this.syncFromWorldSwitch();

      if (this.worldSwitch && typeof MutationObserver === 'function') {
        this._observer = new MutationObserver(function () {
          self.syncFromWorldSwitch();
        });
        this._observer.observe(this.worldSwitch, {
          attributes: true,
          attributeFilter: ['data-active-world', 'data-portal-mid']
        });
      }
    }

    disconnectedCallback() {
      if (this._observer) {
        this._observer.disconnect();
        this._observer = null;
      }
    }

    selectLens(tile, animate) {
      this.tiles.forEach(function (btn) {
        btn.setAttribute('aria-pressed', String(btn === tile));
      });
      var headline = tile.getAttribute('data-pw-headline-val') || '';
      var detail = tile.getAttribute('data-pw-detail-val') || '';
      var theirCopy = tile.getAttribute('data-pw-their-val') || '';
      var ourCopy = tile.getAttribute('data-pw-our-val') || '';

      if (this.headlineEl) {
        this.headlineEl.textContent = headline;
        if (animate) {
          this.headlineEl.classList.remove('is-popping');
          void this.headlineEl.offsetWidth;
          this.headlineEl.classList.add('is-popping');
        }
      }
      if (this.detailEl) this.detailEl.textContent = detail;
      if (this.theirCopyEl) this.theirCopyEl.textContent = theirCopy;
      if (this.ourCopyEl) this.ourCopyEl.textContent = ourCopy;
    }

    syncFromWorldSwitch() {
      if (!this.worldSwitch) return;
      var active = this.worldSwitch.getAttribute('data-active-world') || 'their';
      var isMid = this.worldSwitch.hasAttribute('data-portal-mid');

      if (this.statusTagEl) {
        if (isMid) {
          this.statusTagEl.textContent = '50 / 50 SPLIT';
        } else if (active === 'our') {
          this.statusTagEl.textContent = 'OUR WORLD';
        } else {
          this.statusTagEl.textContent = 'THEIR WORLD';
        }
      }

      this.dualCards.forEach(function (card) {
        var target = card.getAttribute('data-pw-world-jump');
        var isActive = isMid || target === active;
        card.classList.toggle('is-active', isActive);
        card.setAttribute('aria-pressed', String(!isMid && target === active));
      });
    }
  }

  customElements.define('boogas-product-world', BoogasProductWorld);
})();
