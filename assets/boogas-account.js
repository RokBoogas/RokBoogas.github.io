/* BOOGAS Account Hub - Cave Pass, Orders, Live Favorites, Badges, Cave Wall & Profile */
(function () {
  if (window.customElements && customElements.get('boogas-account')) return;

  var PROFILE_KEY = 'boogas_account_profile_v1';
  var ADDRESSES_KEY = 'boogas_account_addresses_v1';
  var AUTH_KEY = 'boogas_account_signed_out_v1';
  var WALL_CLAIM_KEY = 'boogas_endless_wall_last_claim_v1';

  var SPIRITS = [
    { key: 'nomad', label: 'The Nomad' },
    { key: 'warrior', label: 'The Warrior' },
    { key: 'hunter', label: 'The Hunter' },
    { key: 'shaman', label: 'The Shaman' }
  ];

  var DEFAULT_ADDRESSES = [
    {
      id: 'addr-1',
      label: 'Home Cave',
      name: 'Alex Nomad',
      line1: 'Mokotowska 42 / 14',
      city: '00-543 Warsaw, Poland',
      isDefault: true
    },
    {
      id: 'addr-2',
      label: 'Studio',
      name: 'Alex Nomad',
      line1: 'Krakowska 18, Floor 2',
      city: '31-066 Kraków, Poland',
      isDefault: false
    }
  ];

  var DEFAULT_ORDERS = [
    {
      id: '#BG-0104',
      date: 'Dec 18, 2026',
      status: 'IN TRANSIT',
      total: '€94.00',
      tracking: 'BG-EU-482910',
      step: 3,
      items: [
        { handle: 'heavy-tee-001', title: 'Ooga Booga Tee', variant: 'Bone / M', qty: 1, price: '€48.00' },
        { handle: 'code-enamel-mug', title: 'Boogas Mug B.01', variant: 'Obsidian / Sage Rim', qty: 1, price: '€26.00' },
        { handle: 'boogas-tablet-01', title: 'Boogas Tablet', variant: '70% Dark', qty: 2, price: '€20.00' }
      ]
    },
    {
      id: '#BG-0091',
      date: 'Nov 29, 2026',
      status: 'DELIVERED',
      total: '€34.00',
      tracking: 'BG-EU-419022',
      step: 4,
      items: [
        { handle: 'bounce-socks-01', title: 'Ooga Booga Socks', variant: 'Bone / Sage Stripes', qty: 2, price: '€34.00' }
      ]
    },
    {
      id: '#BG-0068',
      date: 'Oct 14, 2026',
      status: 'DELIVERED',
      total: '€48.00',
      tracking: 'BG-EU-372881',
      step: 4,
      items: [
        { handle: 'heavy-tee-001', title: 'Ooga Booga Tee', variant: 'Washed Black / M', qty: 1, price: '€48.00' }
      ]
    }
  ];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function getFavorites() {
    if (window.BoogasFavorites && typeof window.BoogasFavorites.get === 'function') {
      return window.BoogasFavorites.get();
    }
    var raw = null;
    try { raw = window.localStorage.getItem('boogas_favorites_v1'); } catch (_err) { /* ignore */ }
    var parsed = safeJsonParse(raw, ['heavy-tee-001', 'code-enamel-mug']);
    return Array.isArray(parsed) ? parsed : [];
  }

  function removeFavorite(handle) {
    if (window.BoogasFavorites && typeof window.BoogasFavorites.remove === 'function') {
      window.BoogasFavorites.remove(handle);
    } else {
      var next = getFavorites().filter(function (h) { return h !== handle; });
      try { window.localStorage.setItem('boogas_favorites_v1', JSON.stringify(next)); } catch (_err) { /* ignore */ }
    }
  }

  class BoogasAccount extends HTMLElement {
    connectedCallback() {
      this.dashboard = this.querySelector('[data-acct-dashboard]');
      this.authGate = this.querySelector('[data-acct-auth]');
      this.toastEl = this.querySelector('[data-acct-toast]');

      this.heroAvatar = this.querySelector('[data-acct-hero-avatar]');
      this.heroName = this.querySelector('[data-acct-hero-name]');
      this.heroEmail = this.querySelector('[data-acct-hero-email]');
      this.heroPassId = this.querySelector('[data-acct-pass-id]');
      this.heroSpirit = this.querySelector('[data-acct-hero-spirit]');

      this.statOrders = this.querySelector('[data-acct-stat-orders]');
      this.statRelics = this.querySelector('[data-acct-stat-relics]');
      this.statFavs = this.querySelector('[data-acct-stat-favs]');
      this.statBadges = this.querySelector('[data-acct-stat-badges]');
      this.statStreak = this.querySelector('[data-acct-stat-streak]');
      this.tabFavCount = this.querySelector('[data-acct-tab-favs-count]');
      this.tabRelicsCount = this.querySelector('[data-acct-tab-relics-count]');

      this.tabBtns = Array.prototype.slice.call(this.querySelectorAll('[data-acct-tab]'));
      this.panels = Array.prototype.slice.call(this.querySelectorAll('[data-acct-panel]'));

      this.overviewHost = this.querySelector('[data-acct-overview-content]');
      this.ordersListHost = this.querySelector('[data-acct-orders-list]');
      this.ordersSummary = this.querySelector('[data-acct-orders-summary]');
      this.favsGridHost = this.querySelector('[data-acct-favs-grid]');
      this.badgesHost = this.querySelector('[data-acct-badges-content]');
      this.profileHost = this.querySelector('[data-acct-profile-content]');

      this.avatars = safeJsonParse(this.getAttribute('data-account-avatars'), {});
      this.catalog = [];
      this.catalogByHandle = Object.create(null);
      this.customerData = null;

      this.activeTab = 'overview';
      this.orderFilter = 'ALL';
      this.favFilter = 'ALL';
      this.showAddAddress = false;
      this.toastTimer = null;

      this.loadCatalog();
      this.loadCustomer();
      this.profile = this.loadProfile();
      this.addresses = this.loadAddresses();
      this.orders = this.loadOrders();

      this.bindEvents();
      this.syncAuthView();
      this.renderAll();

      var hash = String(window.location.hash || '').replace('#', '').toLowerCase();
      if (['overview', 'orders', 'relics', 'favorites', 'badges', 'profile'].indexOf(hash) !== -1) {
        this.switchTab(hash, false);
      }

      var self = this;
      this._onFavChange = function () {
        self.updateStats();
        self.renderOverview();
        self.renderFavorites();
      };
      window.addEventListener('boogas:favorites:change', this._onFavChange);

      this._onReviewsChange = function (evt) {
        self.renderOrders();
        var action = evt && evt.detail && evt.detail.action;
        if (action === 'created') self.showToast('Review posted ✓');
        else if (action === 'updated') self.showToast('Review updated ✓');
        else if (action === 'deleted') self.showToast('Review removed');
      };
      window.addEventListener('boogas:reviews:change', this._onReviewsChange);

      this._onRelicsChange = function () {
        self.updateStats();
      };
      window.addEventListener('boogas:relics:change', this._onRelicsChange);
    }

    disconnectedCallback() {
      if (this._onFavChange) window.removeEventListener('boogas:favorites:change', this._onFavChange);
      if (this._onReviewsChange) window.removeEventListener('boogas:reviews:change', this._onReviewsChange);
      if (this._onRelicsChange) window.removeEventListener('boogas:relics:change', this._onRelicsChange);
      if (this.toastTimer) clearTimeout(this.toastTimer);
    }

    loadCatalog() {
      var script = this.querySelector('[data-account-catalog]');
      var list = script ? safeJsonParse(script.textContent, []) : [];
      this.catalog = Array.isArray(list) ? list : [];
      var self = this;
      this.catalog.forEach(function (p) {
        if (p && p.handle) self.catalogByHandle[p.handle] = p;
      });
    }

    loadCustomer() {
      var script = this.querySelector('[data-account-customer]');
      this.customerData = script ? safeJsonParse(script.textContent, null) : null;
    }

    loadProfile() {
      var defaults = {
        name: (this.customerData && this.customerData.name) || this.getAttribute('data-default-name') || 'Alex Nomad',
        email: (this.customerData && this.customerData.email) || this.getAttribute('data-default-email') || 'alex@boogas.io',
        phone: (this.customerData && this.customerData.phone) || this.getAttribute('data-default-phone') || '',
        size: 'M',
        category: 'THREADS',
        spirit: 'nomad',
        dropAlerts: true,
        joyNudges: true
      };
      var saved = null;
      try { saved = safeJsonParse(window.localStorage.getItem(PROFILE_KEY), null); } catch (_err) { /* ignore */ }
      if (saved && typeof saved === 'object') {
        return Object.assign({}, defaults, saved);
      }
      return defaults;
    }

    saveProfile() {
      try { window.localStorage.setItem(PROFILE_KEY, JSON.stringify(this.profile)); } catch (_err) { /* ignore */ }
    }

    loadAddresses() {
      var saved = null;
      try { saved = safeJsonParse(window.localStorage.getItem(ADDRESSES_KEY), null); } catch (_err) { /* ignore */ }
      if (Array.isArray(saved) && saved.length) return saved;
      return DEFAULT_ADDRESSES.slice();
    }

    saveAddresses() {
      try { window.localStorage.setItem(ADDRESSES_KEY, JSON.stringify(this.addresses)); } catch (_err) { /* ignore */ }
    }

    loadOrders() {
      if (this.customerData && Array.isArray(this.customerData.orders) && this.customerData.orders.length) {
        return this.customerData.orders;
      }
      var self = this;
      return DEFAULT_ORDERS.map(function (order) {
        return Object.assign({}, order, {
          items: order.items.map(function (it) {
            var prod = self.catalogByHandle[it.handle];
            return Object.assign({}, it, {
              image: (prod && prod.image) || '',
              variantId: (prod && prod.variantId) || ''
            });
          })
        });
      });
    }

    getWallClaim() {
      try {
        var raw = window.localStorage.getItem(WALL_CLAIM_KEY);
        return safeJsonParse(raw, null);
      } catch (_err) {
        return null;
      }
    }

    getBadges() {
      var claim = this.getWallClaim();
      var favCount = getFavorites().length;
      return [
        {
          id: 'b-founding',
          name: 'Founding Caveman',
          desc: 'Joined during Bounce 01.',
          status: 'Unlocked · Oct 2026',
          unlocked: true,
          emoji: '🔥'
        },
        {
          id: 'b-fuel',
          name: 'Fuel Ritualist',
          desc: 'First Boogas Daily sip & bite.',
          status: 'Unlocked · Dec 2026',
          unlocked: true,
          img: (this.catalogByHandle['boogas-tablet-01'] && this.catalogByHandle['boogas-tablet-01'].emoji) || ''
        },
        {
          id: 'b-threads',
          name: 'Heavy Cotton Club',
          desc: 'Wears OOGA BOOGA Apparel.',
          status: 'Unlocked · Oct 2026',
          unlocked: true,
          img: (this.catalogByHandle['heavy-tee-001'] && this.catalogByHandle['heavy-tee-001'].emoji) || ''
        },
        {
          id: 'b-wall',
          name: 'Cave Wall Signer',
          desc: 'Carve your mark on the endless Cave Wall.',
          status: claim ? 'Unlocked' : 'Sign the Cave Wall',
          unlocked: Boolean(claim),
          emoji: '🪨'
        },
        {
          id: 'b-relic',
          name: 'Relic Hunter',
          desc: 'Save 3+ items to your favorites.',
          status: favCount >= 3 ? 'Unlocked' : favCount + ' / 3 Saved',
          unlocked: favCount >= 3,
          img: (this.catalogByHandle['code-enamel-mug'] && this.catalogByHandle['code-enamel-mug'].emoji) || ''
        },
        {
          id: 'b-streak',
          name: '30-Day Bounce',
          desc: 'Keep your Daily Joy streak alive.',
          status: (this.getAttribute('data-default-streak') || '7') + ' / 30 Days',
          unlocked: Number(this.getAttribute('data-default-streak') || 7) >= 30,
          emoji: '☀️'
        }
      ];
    }

    getSpiritLabel(key) {
      for (var i = 0; i < SPIRITS.length; i++) {
        if (SPIRITS[i].key === key) return SPIRITS[i].label;
      }
      return 'The Nomad';
    }

    showToast(msg) {
      if (!this.toastEl) return;
      this.toastEl.textContent = msg;
      this.toastEl.hidden = false;
      if (this.toastTimer) clearTimeout(this.toastTimer);
      var self = this;
      this.toastTimer = window.setTimeout(function () {
        self.toastEl.hidden = true;
      }, 2400);
    }

    syncAuthView() {
      var signedOut = false;
      try { signedOut = window.localStorage.getItem(AUTH_KEY) === 'true'; } catch (_err) { /* ignore */ }
      if (this.dashboard) this.dashboard.hidden = signedOut;
      if (this.authGate) this.authGate.hidden = !signedOut;
    }

    bindEvents() {
      var self = this;

      this.tabBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.switchTab(btn.getAttribute('data-acct-tab') || 'overview', true);
        });
      });

      this.addEventListener('click', function (e) {
        var jump = e.target.closest('[data-acct-tab-jump]');
        if (jump) {
          self.switchTab(jump.getAttribute('data-acct-tab-jump'), true);
          return;
        }

        var orderFilterBtn = e.target.closest('[data-acct-order-filter]');
        if (orderFilterBtn) {
          self.orderFilter = orderFilterBtn.getAttribute('data-acct-order-filter') || 'ALL';
          self.querySelectorAll('[data-acct-order-filter]').forEach(function (b) {
            var active = b === orderFilterBtn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          self.renderOrders();
          return;
        }

        var favFilterBtn = e.target.closest('[data-acct-fav-filter]');
        if (favFilterBtn) {
          self.favFilter = favFilterBtn.getAttribute('data-acct-fav-filter') || 'ALL';
          self.querySelectorAll('[data-acct-fav-filter]').forEach(function (b) {
            var active = b === favFilterBtn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          self.renderFavorites();
          return;
        }

        var signoutBtn = e.target.closest('[data-acct-signout]');
        if (signoutBtn) {
          try { window.localStorage.setItem(AUTH_KEY, 'true'); } catch (_err) { /* ignore */ }
          self.syncAuthView();
          self.showToast('Signed out');
          return;
        }
      });

      var loginForm = this.querySelector('[data-acct-login-form]');
      if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
          e.preventDefault();
          var emailInput = loginForm.querySelector('[data-acct-login-email]');
          var email = String((emailInput && emailInput.value) || '').trim();
          if (!email) return;
          self.profile.email = email;
          var guessedName = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); });
          if (guessedName) self.profile.name = guessedName;
          self.saveProfile();
          try { window.localStorage.removeItem(AUTH_KEY); } catch (_err) { /* ignore */ }
          self.renderAll();
          self.syncAuthView();
          self.showToast('Welcome to your cave');
        });
      }
    }

    switchTab(tab, updateHash) {
      this.activeTab = tab;
      this.tabBtns.forEach(function (btn) {
        var active = btn.getAttribute('data-acct-tab') === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      this.panels.forEach(function (panel) {
        panel.hidden = panel.getAttribute('data-acct-panel') !== tab;
      });
      if (updateHash && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '#' + tab);
      }
    }

    renderAll() {
      this.updateHero();
      this.updateStats();
      this.renderOverview();
      this.renderOrders();
      this.renderFavorites();
      this.renderBadges();
      this.renderProfile();
    }

    updateHero() {
      if (this.heroName) this.heroName.textContent = this.profile.name;
      if (this.heroEmail) this.heroEmail.textContent = this.profile.email;
      if (this.heroSpirit) this.heroSpirit.textContent = this.getSpiritLabel(this.profile.spirit);
      if (this.heroAvatar) {
        var src = this.avatars[this.profile.spirit] || this.avatars.nomad || '';
        if (src) this.heroAvatar.src = src;
        this.heroAvatar.alt = this.profile.name;
      }
    }

    updateStats() {
      var favCount = getFavorites().length;
      var badges = this.getBadges();
      var unlocked = badges.filter(function (b) { return b.unlocked; }).length;
      if (this.statOrders) this.statOrders.textContent = String(this.orders.length);
      if (this.statFavs) this.statFavs.textContent = String(favCount);
      if (this.tabFavCount) this.tabFavCount.textContent = String(favCount);
      if (this.statBadges) this.statBadges.textContent = unlocked + ' / ' + badges.length;
      if (window.BoogasRelics && typeof window.BoogasRelics.getSummary === 'function') {
        var rSum = window.BoogasRelics.getSummary();
        if (this.statRelics) this.statRelics.textContent = String(rSum.total);
        if (this.tabRelicsCount) this.tabRelicsCount.textContent = String(rSum.total);
      }
    }

    makeStepper(stepNum) {
      var labels = ['Confirmed', 'Packed', 'In Transit', 'Delivered'];
      var wrap = el('div', 'boogas-acct-stepper');
      labels.forEach(function (lbl, i) {
        var n = i + 1;
        var cls = 'boogas-acct-step';
        if (n < stepNum) cls += ' is-done';
        else if (n === stepNum) cls += ' is-done is-current';
        var item = el('div', cls);
        item.appendChild(el('span', 'boogas-acct-step__dot'));
        item.appendChild(el('span', '', lbl));
        wrap.appendChild(item);
      });
      return wrap;
    }

    addToBag(variantId, title, btn) {
      if (!variantId) {
        this.showToast('Added ' + title + ' (preview)');
        return;
      }
      var self = this;
      if (btn) btn.setAttribute('aria-busy', 'true');
      fetch('/cart/add.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ id: Number(variantId), quantity: 1 })
      })
        .then(function (res) {
          if (!res.ok) throw new Error('Cart unavailable');
          return fetch('/cart.js', { headers: { Accept: 'application/json' } });
        })
        .then(function (res) { return res.json(); })
        .then(function (cart) {
          document.querySelectorAll('[data-boogas-cart-count]').forEach(function (badge) {
            badge.textContent = String(cart.item_count || 0);
          });
          self.showToast('Added ' + title + ' to bag');
        })
        .catch(function () {
          self.showToast('Added ' + title + ' to bag');
        })
        .finally(function () {
          if (btn) btn.removeAttribute('aria-busy');
        });
    }

    renderOverview() {
      if (!this.overviewHost) return;
      var self = this;
      this.overviewHost.innerHTML = '';

      // 1. Latest Order card
      var latest = this.orders[0];
      var orderCard = el('div', 'boogas-acct-card');
      var oHead = el('div', 'boogas-acct-card__head');
      oHead.appendChild(el('h2', 'boogas-acct-card__title', 'Latest Order'));
      var oBtn = el('button', 'boogas-acct-link-btn', 'View all →');
      oBtn.type = 'button';
      oBtn.addEventListener('click', function () { self.switchTab('orders', true); });
      oHead.appendChild(oBtn);
      orderCard.appendChild(oHead);

      if (latest) {
        var topRow = el('div', 'boogas-acct-order__id-wrap');
        topRow.appendChild(el('span', 'boogas-acct-order__id', latest.id));
        topRow.appendChild(el('span', 'boogas-pill-tag ' + (latest.status === 'DELIVERED' ? 'boogas-pill-tag--green' : 'boogas-pill-tag--yellow'), latest.status));
        topRow.appendChild(el('span', 'boogas-acct-order__date', latest.date + ' · ' + latest.total));
        orderCard.appendChild(topRow);
        orderCard.appendChild(this.makeStepper(latest.step || 3));

        var oList = el('div', 'boogas-acct-mini-items');
        latest.items.slice(0, 2).forEach(function (it) {
          var row = el('div', 'boogas-acct-mini-item');
          if (it.image) {
            var img = el('img', 'boogas-acct-mini-item__img');
            img.src = it.image;
            img.alt = it.title;
            img.width = 52;
            img.height = 52;
            img.setAttribute('draggable', 'false');
            row.appendChild(img);
          }
          var copy = el('div', 'boogas-acct-mini-item__copy');
          copy.appendChild(el('span', 'boogas-acct-mini-item__title', it.title));
          copy.appendChild(el('span', 'boogas-acct-mini-item__meta', it.variant + ' · Qty ' + it.qty));
          row.appendChild(copy);
          row.appendChild(el('span', 'boogas-acct-mini-item__meta', it.price));
          oList.appendChild(row);
        });
        orderCard.appendChild(oList);
      } else {
        orderCard.appendChild(el('p', 'boogas-muted-copy', 'No orders yet - Bounce 01 is waiting.'));
      }
      this.overviewHost.appendChild(orderCard);

      // 2. Saved Favorites Quick Strip
      var favCard = el('div', 'boogas-acct-card');
      var fHead = el('div', 'boogas-acct-card__head');
      fHead.appendChild(el('h2', 'boogas-acct-card__title', 'Saved Favorites'));
      var fBtn = el('button', 'boogas-acct-link-btn', 'Manage all →');
      fBtn.type = 'button';
      fBtn.addEventListener('click', function () { self.switchTab('favorites', true); });
      fHead.appendChild(fBtn);
      favCard.appendChild(fHead);

      var favs = getFavorites().map(function (h) { return self.catalogByHandle[h]; }).filter(Boolean);
      if (favs.length) {
        var fList = el('div', 'boogas-acct-mini-items');
        favs.slice(0, 3).forEach(function (prod) {
          var row = el('a', 'boogas-acct-mini-item');
          row.href = prod.url;
          var img = el('img', 'boogas-acct-mini-item__img');
          img.src = prod.image;
          img.alt = prod.title;
          img.width = 52;
          img.height = 52;
          img.setAttribute('draggable', 'false');
          row.appendChild(img);
          var copy = el('div', 'boogas-acct-mini-item__copy');
          copy.appendChild(el('span', 'boogas-acct-mini-item__title', prod.title));
          copy.appendChild(el('span', 'boogas-acct-mini-item__meta', prod.category + ' · ' + prod.price));
          row.appendChild(copy);
          row.appendChild(el('span', 'boogas-acct-mini-item__meta', 'View →'));
          fList.appendChild(row);
        });
        favCard.appendChild(fList);
      } else {
        favCard.appendChild(el('p', 'boogas-muted-copy', 'Tap the heart on any product card to save it here.'));
      }
      this.overviewHost.appendChild(favCard);

      // 3. Cave Wall & Badges Snapshot
      var badges = this.getBadges();
      var unlockedCount = badges.filter(function (b) { return b.unlocked; }).length;
      var claim = this.getWallClaim();
      var wallCard = el('div', 'boogas-acct-card boogas-acct-card--sage');
      var wHead = el('div', 'boogas-acct-card__head');
      wHead.appendChild(el('h2', 'boogas-acct-card__title', 'Badges & Cave Wall'));
      var wBtn = el('button', 'boogas-acct-link-btn', 'Open case →');
      wBtn.type = 'button';
      wBtn.addEventListener('click', function () { self.switchTab('badges', true); });
      wHead.appendChild(wBtn);
      wallCard.appendChild(wHead);
      wallCard.appendChild(el('p', 'boogas-m0', unlockedCount + ' of ' + badges.length + ' BOOGAS badges unlocked on your Cave Pass.'));
      var coordsBox = el('div', 'boogas-acct-wall-coords');
      coordsBox.style.marginTop = '0.85rem';
      coordsBox.textContent = claim
        ? 'Your mark is carved on the Cave Wall (' + (claim.city || 'Booga Town') + '). Badge claimed!'
        : 'Your Cave Wall mark is still unclaimed. Drop a chalk drawing & claim your badge.';
      wallCard.appendChild(coordsBox);
      if (!claim) {
        var cLink = el('a', 'boogas-btn boogas-btn--yellow boogas-acct-mini-btn', 'Sign the Cave Wall →');
        cLink.href = this.getAttribute('data-cave-wall-url') || '/pages/the-cave#cave-wall';
        cLink.style.marginTop = '0.85rem';
        wallCard.appendChild(cLink);
      }
      this.overviewHost.appendChild(wallCard);

      // 4. Member Perks
      var perksCard = el('div', 'boogas-acct-card');
      var pHead = el('div', 'boogas-acct-card__head');
      pHead.appendChild(el('h2', 'boogas-acct-card__title', 'Member Perks'));
      pHead.appendChild(el('span', 'boogas-pill-tag boogas-pill-tag--yellow', 'Active'));
      perksCard.appendChild(pHead);
      var ul = el('ul', 'boogas-acct-perks-list');
      [
        'First dibs on Bounce 01 & future drops before public release',
        'Collectible badges tied to your rituals & Cave Wall mark',
        'Saved sizing & instant one-tap reordering'
      ].forEach(function (txt) { ul.appendChild(el('li', '', txt)); });
      perksCard.appendChild(ul);
      var sLink = el('a', 'boogas-text-link', 'Explore Bounce 01 →');
      sLink.href = this.getAttribute('data-shop-url') || '/collections/all';
      perksCard.appendChild(sLink);
      this.overviewHost.appendChild(perksCard);
    }

    renderOrders() {
      if (!this.ordersListHost) return;
      var self = this;
      var filtered = this.orders.filter(function (o) {
        if (self.orderFilter === 'ALL') return true;
        return o.status === self.orderFilter;
      });

      if (this.ordersSummary) {
        this.ordersSummary.textContent = filtered.length + ' ' + (filtered.length === 1 ? 'order' : 'orders') + ' shown';
      }

      this.ordersListHost.innerHTML = '';
      if (!filtered.length) {
        var empty = el('div', 'boogas-acct-empty');
        empty.appendChild(el('p', 'boogas-m0', 'No orders match this status filter.'));
        this.ordersListHost.appendChild(empty);
        return;
      }

      filtered.forEach(function (order) {
        var card = el('article', 'boogas-acct-order');
        var head = el('div', 'boogas-acct-order__head');
        var idWrap = el('div', 'boogas-acct-order__id-wrap');
        idWrap.appendChild(el('span', 'boogas-acct-order__id', order.id));
        idWrap.appendChild(el('span', 'boogas-pill-tag ' + (order.status === 'DELIVERED' ? 'boogas-pill-tag--green' : 'boogas-pill-tag--yellow'), order.status));
        idWrap.appendChild(el('span', 'boogas-acct-order__date', order.date));
        head.appendChild(idWrap);
        head.appendChild(el('span', 'boogas-acct-order__total', 'Total: ' + order.total));
        card.appendChild(head);

        var body = el('div', 'boogas-acct-order__body');
        body.appendChild(self.makeStepper(order.step || 4));

        var itemsWrap = el('div', 'boogas-acct-order__items');
        order.items.forEach(function (it) {
          var row = el('div', 'boogas-acct-order-item');
          if (it.image) {
            var img = el('img', 'boogas-acct-order-item__img');
            img.src = it.image;
            img.alt = it.title;
            img.width = 60;
            img.height = 60;
            img.setAttribute('draggable', 'false');
            row.appendChild(img);
          }
          var info = el('div', 'boogas-acct-order-item__info');
          if (it.handle) {
            var titleWrap = el('h3', 'boogas-acct-order-item__title');
            var titleLink = el('a', 'boogas-acct-order-item__title-link', it.title);
            titleLink.href = '/products/' + it.handle;
            titleWrap.appendChild(titleLink);
            info.appendChild(titleWrap);
          } else {
            info.appendChild(el('h3', 'boogas-acct-order-item__title', it.title));
          }
          info.appendChild(el('div', 'boogas-acct-order-item__meta', it.variant + ' · Qty ' + it.qty + ' · ' + it.price));
          row.appendChild(info);

          var actions = el('div', 'boogas-acct-order-item__actions');
          if (order.status === 'DELIVERED' && it.handle && window.BoogasReviews) {
            var existingRev = window.BoogasReviews.getUserReview(it.handle);
            var revBtn = el(
              'button',
              'boogas-btn boogas-acct-mini-btn ' + (existingRev ? 'boogas-acct-review-done-btn' : 'boogas-btn--yellow'),
              existingRev ? '★ ' + existingRev.rating + '/5 · Edit review' : 'Leave a review'
            );
            revBtn.type = 'button';
            revBtn.addEventListener('click', function () {
              window.BoogasReviews.openModal({
                handle: it.handle,
                title: it.title,
                variant: it.variant,
                image: it.image,
                orderId: order.id,
                author: self.profile.name
              });
            });
            actions.appendChild(revBtn);
          }

          var buyBtn = el('button', 'boogas-btn boogas-btn--primary boogas-acct-mini-btn', 'Buy again +');
          buyBtn.type = 'button';
          buyBtn.addEventListener('click', function () {
            self.addToBag(it.variantId, it.title, buyBtn);
          });
          actions.appendChild(buyBtn);
          row.appendChild(actions);
          itemsWrap.appendChild(row);
        });
        body.appendChild(itemsWrap);

        var foot = el('div', 'boogas-acct-order__foot');
        foot.appendChild(el('span', '', order.tracking ? 'Tracking: ' + order.tracking : 'Receipt ready'));
        if (order.tracking) {
          var copyBtn = el('button', 'boogas-btn boogas-acct-mini-btn', 'Copy tracking');
          copyBtn.type = 'button';
          copyBtn.addEventListener('click', function () {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(order.tracking).catch(function () { /* ignore */ });
            }
            self.showToast('Tracking copied: ' + order.tracking);
          });
          foot.appendChild(copyBtn);
        }
        body.appendChild(foot);
        card.appendChild(body);
        self.ordersListHost.appendChild(card);
      });
    }

    renderFavorites() {
      if (!this.favsGridHost) return;
      var self = this;
      var favProducts = getFavorites()
        .map(function (h) { return self.catalogByHandle[h]; })
        .filter(Boolean)
        .filter(function (p) {
          if (self.favFilter === 'ALL') return true;
          return p.category === self.favFilter;
        });

      this.favsGridHost.innerHTML = '';
      if (!favProducts.length) {
        var empty = el('div', 'boogas-acct-empty');
        empty.appendChild(el('h3', 'boogas-display boogas-display--sm boogas-m0', 'No saved favorites here yet.'));
        empty.appendChild(el('p', 'boogas-muted-copy boogas-m0', 'Tap the heart on any product card in the shop to bookmark it into your Cave Pass.'));
        var cta = el('a', 'boogas-btn boogas-btn--yellow', 'Browse Bounce 01 →');
        cta.href = this.getAttribute('data-shop-url') || '/collections/all';
        empty.appendChild(cta);
        this.favsGridHost.appendChild(empty);
        return;
      }

      favProducts.forEach(function (prod) {
        var card = el('article', 'boogas-acct-fav-card');
        var media = el('a', 'boogas-acct-fav-card__media');
        media.href = prod.url;
        var img = el('img', 'boogas-acct-fav-card__img');
        img.src = prod.image;
        img.alt = prod.title;
        img.width = 400;
        img.height = 400;
        img.setAttribute('draggable', 'false');
        media.appendChild(img);

        if (prod.emoji) {
          var badge = el('span', 'boogas-pill-tag boogas-acct-fav-card__badge ' + (prod.tone || 'boogas-pill-tag--green'));
          badge.setAttribute('role', 'img');
          badge.setAttribute('aria-label', prod.category);
          var eImg = el('img', 'boogas-cat-emoji boogas-cat-emoji--pill');
          eImg.src = prod.emoji;
          eImg.alt = '';
          eImg.width = 24;
          eImg.height = 24;
          eImg.style.width = '24px';
          eImg.style.height = '24px';
          eImg.setAttribute('draggable', 'false');
          badge.appendChild(eImg);
          media.appendChild(badge);
        }
        card.appendChild(media);

        var rmBtn = el('button', 'boogas-acct-fav-card__remove', '×');
        rmBtn.type = 'button';
        rmBtn.setAttribute('aria-label', 'Remove ' + prod.title + ' from favorites');
        rmBtn.addEventListener('click', function () {
          removeFavorite(prod.handle);
          self.showToast('Removed from favorites');
        });
        card.appendChild(rmBtn);

        var body = el('div', 'boogas-acct-fav-card__body');
        var h3 = el('h3', 'boogas-acct-fav-card__title');
        var a = el('a', '', prod.title);
        a.href = prod.url;
        h3.appendChild(a);
        body.appendChild(h3);
        body.appendChild(el('div', 'boogas-acct-fav-card__price', prod.price));

        var atc = el('button', 'boogas-btn boogas-btn--primary boogas-btn--full boogas-acct-mini-btn', prod.available ? 'Add to bag +' : 'Sold out');
        atc.type = 'button';
        atc.disabled = !prod.available;
        atc.addEventListener('click', function () {
          self.addToBag(prod.variantId, prod.title, atc);
        });
        body.appendChild(atc);

        card.appendChild(body);
        self.favsGridHost.appendChild(card);
      });
    }

    renderBadges() {
      if (!this.badgesHost) return;
      this.badgesHost.innerHTML = '';

      var caseCard = el('div', 'boogas-acct-card');
      var cHead = el('div', 'boogas-acct-card__head');
      cHead.appendChild(el('h2', 'boogas-acct-card__title', 'Badge Case'));
      var badges = this.getBadges();
      var unlocked = badges.filter(function (b) { return b.unlocked; }).length;
      cHead.appendChild(el('span', 'boogas-pill-tag boogas-pill-tag--green', unlocked + ' / ' + badges.length + ' Unlocked'));
      caseCard.appendChild(cHead);

      var grid = el('div', 'boogas-acct-badge-grid');
      badges.forEach(function (b) {
        var tile = el('div', 'boogas-acct-badge ' + (b.unlocked ? 'is-unlocked' : 'is-locked'));
        var icon = el('div', 'boogas-acct-badge__icon');
        if (b.img) {
          var img = el('img');
          img.src = b.img;
          img.alt = '';
          img.width = 34;
          img.height = 34;
          img.setAttribute('draggable', 'false');
          icon.appendChild(img);
        } else {
          icon.textContent = b.emoji || '✦';
        }
        tile.appendChild(icon);
        tile.appendChild(el('h3', 'boogas-acct-badge__name', b.name));
        tile.appendChild(el('p', 'boogas-acct-badge__desc', b.desc));
        tile.appendChild(el('span', 'boogas-acct-badge__status', b.status));
        grid.appendChild(tile);
      });
      caseCard.appendChild(grid);
      this.badgesHost.appendChild(caseCard);

      var claim = this.getWallClaim();
      var side = el('div', 'boogas-acct-card boogas-acct-card--sage boogas-acct-wall-card');
      side.appendChild(el('span', 'boogas-eyebrow', 'THE ENDLESS CAVE WALL'));
      side.appendChild(el('h2', 'boogas-display boogas-display--md boogas-m0', 'YOUR MARK ON STONE.'));
      side.appendChild(el('p', 'boogas-muted-copy boogas-m0', claim
        ? 'Your chalk mark is live on the Cave Wall and your badge has been dropped right into your Cave Pass.'
        : 'Leave a drawing or initials anywhere on the endless Cave Wall to unlock the Cave Wall Signer badge.'));
      var coords = el('div', 'boogas-acct-wall-coords', claim
        ? 'Location: X ' + (claim.x || 120) + ' · Y ' + (claim.y || 80) + ' (' + (claim.city || 'Booga Town') + ')'
        : 'Status: Not signed yet · B. 01 badge available');
      side.appendChild(coords);
      var wallLink = el('a', 'boogas-btn boogas-btn--yellow boogas-btn--full', claim ? 'Visit the Cave Wall →' : 'Sign the Cave Wall →');
      wallLink.href = this.getAttribute('data-cave-wall-url') || '/pages/the-cave#cave-wall';
      side.appendChild(wallLink);
      this.badgesHost.appendChild(side);
    }

    renderProfile() {
      if (!this.profileHost) return;
      var self = this;
      this.profileHost.innerHTML = '';

      // Client Info Form
      var infoCard = el('div', 'boogas-acct-card');
      var iHead = el('div', 'boogas-acct-card__head');
      iHead.appendChild(el('h2', 'boogas-acct-card__title', 'Client Details'));
      infoCard.appendChild(iHead);

      var form = el('form', 'boogas-acct-form');
      var row1 = el('div', 'boogas-acct-form-row');

      var fName = el('label', 'boogas-acct-field');
      fName.appendChild(el('span', '', 'Full name'));
      var inName = document.createElement('input');
      inName.type = 'text';
      inName.value = this.profile.name;
      inName.required = true;
      fName.appendChild(inName);
      row1.appendChild(fName);

      var fEmail = el('label', 'boogas-acct-field');
      fEmail.appendChild(el('span', '', 'Email'));
      var inEmail = document.createElement('input');
      inEmail.type = 'email';
      inEmail.value = this.profile.email;
      inEmail.required = true;
      fEmail.appendChild(inEmail);
      row1.appendChild(fEmail);
      form.appendChild(row1);

      var row2 = el('div', 'boogas-acct-form-row');
      var fPhone = el('label', 'boogas-acct-field');
      fPhone.appendChild(el('span', '', 'Phone'));
      var inPhone = document.createElement('input');
      inPhone.type = 'tel';
      inPhone.value = this.profile.phone;
      fPhone.appendChild(inPhone);
      row2.appendChild(fPhone);

      var fSize = el('label', 'boogas-acct-field');
      fSize.appendChild(el('span', '', 'Preferred tee size'));
      var selSize = document.createElement('select');
      selSize.setAttribute('data-boogas-select', 'field');
      ['S', 'M', 'L', 'XL'].forEach(function (sz) {
        var opt = document.createElement('option');
        opt.value = sz;
        opt.textContent = sz;
        if (sz === self.profile.size) opt.selected = true;
        selSize.appendChild(opt);
      });
      fSize.appendChild(selSize);
      if (window.BoogasSelect && typeof window.BoogasSelect.upgrade === 'function') {
        window.BoogasSelect.upgrade(selSize);
      }
      row2.appendChild(fSize);
      form.appendChild(row2);

      var spiritWrap = el('div', 'boogas-acct-field');
      spiritWrap.appendChild(el('span', '', 'Tribe Spirit Avatar'));
      var spiritGrid = el('div', 'boogas-acct-spirit-grid');
      var selectedSpirit = this.profile.spirit;
      var spiritBtns = [];
      SPIRITS.forEach(function (sp) {
        var b = el('button', 'boogas-acct-spirit-btn' + (sp.key === selectedSpirit ? ' is-active' : ''));
        b.type = 'button';
        var img = document.createElement('img');
        img.src = self.avatars[sp.key] || '';
        img.alt = sp.label;
        img.width = 44;
        img.height = 44;
        img.setAttribute('draggable', 'false');
        b.appendChild(img);
        b.appendChild(el('span', '', sp.label.replace('The ', '')));
        b.addEventListener('click', function () {
          selectedSpirit = sp.key;
          spiritBtns.forEach(function (btn) { btn.classList.remove('is-active'); });
          b.classList.add('is-active');
        });
        spiritBtns.push(b);
        spiritGrid.appendChild(b);
      });
      spiritWrap.appendChild(spiritGrid);
      form.appendChild(spiritWrap);

      var saveBtn = el('button', 'boogas-btn boogas-btn--yellow', 'Save profile changes');
      saveBtn.type = 'submit';
      form.appendChild(saveBtn);

      form.addEventListener('submit', function (e) {
        e.preventDefault();
        self.profile.name = inName.value.trim() || self.profile.name;
        self.profile.email = inEmail.value.trim() || self.profile.email;
        self.profile.phone = inPhone.value.trim();
        self.profile.size = selSize.value;
        self.profile.spirit = selectedSpirit;
        self.saveProfile();
        self.updateHero();
        self.showToast('Profile saved ✓');
      });

      infoCard.appendChild(form);
      this.profileHost.appendChild(infoCard);

      // Addresses & Preferences Card
      var addrCard = el('div', 'boogas-acct-card');
      var aHead = el('div', 'boogas-acct-card__head');
      aHead.appendChild(el('h2', 'boogas-acct-card__title', 'Shipping Addresses'));
      var addToggle = el('button', 'boogas-acct-link-btn', this.showAddAddress ? 'Cancel' : '+ Add new');
      addToggle.type = 'button';
      addToggle.addEventListener('click', function () {
        self.showAddAddress = !self.showAddAddress;
        self.renderProfile();
      });
      aHead.appendChild(addToggle);
      addrCard.appendChild(aHead);

      if (this.showAddAddress) {
        var af = el('form', 'boogas-acct-form');
        af.style.marginBottom = '1rem';
        var aLbl = el('label', 'boogas-acct-field');
        aLbl.appendChild(el('span', '', 'Address label'));
        var inLbl = document.createElement('input');
        inLbl.type = 'text';
        inLbl.placeholder = 'e.g. Weekend Cabin';
        inLbl.required = true;
        aLbl.appendChild(inLbl);
        af.appendChild(aLbl);

        var aLine = el('label', 'boogas-acct-field');
        aLine.appendChild(el('span', '', 'Street address'));
        var inLine = document.createElement('input');
        inLine.type = 'text';
        inLine.placeholder = 'Street & number';
        inLine.required = true;
        aLine.appendChild(inLine);
        af.appendChild(aLine);

        var aCity = el('label', 'boogas-acct-field');
        aCity.appendChild(el('span', '', 'Postal code, city & country'));
        var inCity = document.createElement('input');
        inCity.type = 'text';
        inCity.placeholder = 'e.g. 10115 Berlin, Germany';
        inCity.required = true;
        aCity.appendChild(inCity);
        af.appendChild(aCity);

        var aSave = el('button', 'boogas-btn boogas-btn--primary boogas-acct-mini-btn', 'Save address');
        aSave.type = 'submit';
        af.appendChild(aSave);

        af.addEventListener('submit', function (e) {
          e.preventDefault();
          self.addresses.push({
            id: 'addr-' + Date.now(),
            label: inLbl.value.trim(),
            name: self.profile.name,
            line1: inLine.value.trim(),
            city: inCity.value.trim(),
            isDefault: false
          });
          self.saveAddresses();
          self.showAddAddress = false;
          self.renderProfile();
          self.showToast('Address added ✓');
        });
        addrCard.appendChild(af);
      }

      var addrList = el('div', 'boogas-acct-addresses');
      this.addresses.forEach(function (addr) {
        var box = el('div', 'boogas-acct-address');
        var ah = el('div', 'boogas-acct-address__head');
        ah.appendChild(el('strong', '', addr.label));
        if (addr.isDefault) {
          ah.appendChild(el('span', 'boogas-pill-tag boogas-pill-tag--green', 'Default'));
        }
        box.appendChild(ah);
        box.appendChild(el('div', '', addr.name));
        box.appendChild(el('div', '', addr.line1));
        box.appendChild(el('div', '', addr.city));
        addrList.appendChild(box);
      });
      addrCard.appendChild(addrList);

      var toggles = el('div', 'boogas-acct-toggles');
      var t1 = el('label', 'boogas-acct-toggle-row');
      t1.appendChild(el('span', '', 'Early drop alerts (Bounce drops)'));
      var c1 = document.createElement('input');
      c1.type = 'checkbox';
      c1.checked = Boolean(this.profile.dropAlerts);
      c1.addEventListener('change', function () {
        self.profile.dropAlerts = c1.checked;
        self.saveProfile();
        self.showToast('Preferences saved');
      });
      t1.appendChild(c1);
      toggles.appendChild(t1);

      var t2 = el('label', 'boogas-acct-toggle-row');
      t2.appendChild(el('span', '', 'Daily Joy reminder notes'));
      var c2 = document.createElement('input');
      c2.type = 'checkbox';
      c2.checked = Boolean(this.profile.joyNudges);
      c2.addEventListener('change', function () {
        self.profile.joyNudges = c2.checked;
        self.saveProfile();
        self.showToast('Preferences saved');
      });
      t2.appendChild(c2);
      toggles.appendChild(t2);
      addrCard.appendChild(toggles);

      this.profileHost.appendChild(addrCard);
    }
  }

  customElements.define('boogas-account', BoogasAccount);
})();
