/* BOOGAS Verified-Buyer Product Reviews - synced across Account Orders & Product Pages */
(function () {
  if (window.BoogasReviews) return;

  var REVIEWS_KEY = 'boogas_product_reviews_v1';
  var AUTH_KEY = 'boogas_account_signed_out_v1';
  var PROFILE_KEY = 'boogas_account_profile_v1';

  var RATING_LABELS = {
    1: 'Rough',
    2: 'Meh',
    3: 'Solid',
    4: 'Really good',
    5: 'Daily staple'
  };

  /* Mirrors DEFAULT_ORDERS in boogas-account.js so Account & PDP agree in preview */
  var PREVIEW_PURCHASES = {
    'heavy-tee-001': { status: 'delivered', orderId: '#BG-0068', variant: 'Washed Black / M', date: 'Oct 14, 2026' },
    'bounce-socks-01': { status: 'delivered', orderId: '#BG-0091', variant: 'Bone / Sage Stripes', date: 'Nov 29, 2026' },
    'code-enamel-mug': { status: 'in_transit', orderId: '#BG-0104', variant: 'Obsidian / Sage Rim', date: 'Dec 18, 2026' },
    'boogas-tablet-01': { status: 'in_transit', orderId: '#BG-0104', variant: '70% Dark', date: 'Dec 18, 2026' }
  };

  var SEEDED_REVIEWS = {
    'heavy-tee-001': [
      {
        id: 'seed-tee-1',
        handle: 'heavy-tee-001',
        rating: 5,
        headline: 'Boxy drape is spot on.',
        body: 'Heavy enough to hold its shape all day without feeling stiff. Already washed it four times and the collar still sits dead flat.',
        author: 'Marek K.',
        variant: 'Bone / L',
        date: 'Nov 12, 2026',
        verified: true
      },
      {
        id: 'seed-tee-2',
        handle: 'heavy-tee-001',
        rating: 5,
        headline: 'Replaced three thin tees.',
        body: 'Subtle tiny woven mark, clean seams, and zero loud billboard energy. Wore it straight from studio coffee to a late walk.',
        author: 'Nadia P.',
        variant: 'Washed Black / M',
        date: 'Oct 28, 2026',
        verified: true
      }
    ],
    'bounce-socks-01': [
      {
        id: 'seed-socks-1',
        handle: 'bounce-socks-01',
        rating: 5,
        headline: 'Zero slide, proper cushion.',
        body: 'The ribbing grips nicely without squeezing your calf and the sage/yellow stripes look great with trail runners.',
        author: 'Jonas V.',
        variant: 'Bone / Sage Stripes',
        date: 'Dec 04, 2026',
        verified: true
      },
      {
        id: 'seed-socks-2',
        handle: 'bounce-socks-01',
        rating: 4,
        headline: 'Thick everyday rotation pair.',
        body: 'Noticeably plush underfoot compared to standard crew socks. Grabbing a second pair on the next drop.',
        author: 'Clara H.',
        variant: 'Bone / Sage Stripes',
        date: 'Nov 19, 2026',
        verified: true
      }
    ],
    'code-enamel-mug': [
      {
        id: 'seed-mug-1',
        handle: 'code-enamel-mug',
        rating: 5,
        headline: 'Lives on my desk and pack.',
        body: 'The obsidian finish with the sage rim hits the right balance of playful and built-to-last. Easy to clip to a bag for weekend mornings.',
        author: 'Tomasz R.',
        variant: 'Obsidian / Sage Rim',
        date: 'Dec 01, 2026',
        verified: true
      },
      {
        id: 'seed-mug-2',
        handle: 'code-enamel-mug',
        rating: 5,
        headline: 'Makes the morning coffee pause real.',
        body: 'Good weight in the hand and holds heat well while I actually sit down for five minutes instead of checking messages.',
        author: 'Elena S.',
        variant: 'Obsidian / Sage Rim',
        date: 'Nov 22, 2026',
        verified: true
      }
    ],
    'boogas-tablet-01': [
      {
        id: 'seed-tab-1',
        handle: 'boogas-tablet-01',
        rating: 5,
        headline: 'Rich snap, not overly sweet.',
        body: 'Two squares after lunch has become the highlight of my workday. Clean finish with zero chalky aftertaste.',
        author: 'Devon L.',
        variant: '70% Dark',
        date: 'Dec 07, 2026',
        verified: true
      },
      {
        id: 'seed-tab-2',
        handle: 'boogas-tablet-01',
        rating: 4,
        headline: 'Wrapper alone made me smile.',
        body: 'Great break-and-share bar to keep in a backpack for hikes or afternoon slumps. Disappeared fast at the studio.',
        author: 'Sofia M.',
        variant: '70% Dark',
        date: 'Nov 26, 2026',
        verified: true
      }
    ],
    'nomad-figurine': [
      {
        id: 'seed-nomad-1',
        handle: 'nomad-figurine',
        rating: 5,
        headline: 'Sculpt detail beats the photos.',
        body: 'Sits right beside my monitor as a reminder to step outside once in a while. Paint lines are razor clean and the box feels collectible.',
        author: 'Lukas B.',
        variant: 'Standard Edition',
        date: 'Nov 15, 2026',
        verified: true
      }
    ]
  };

  var FALLBACK_REVIEWS = [
    {
      id: 'seed-fb-1',
      rating: 5,
      headline: 'Built to actually use daily.',
      body: 'Thoughtful proportions and honest finish right out of the box. Feels like something you reach for without overthinking.',
      author: 'Hanna W.',
      variant: 'Bounce 01',
      date: 'Nov 30, 2026',
      verified: true
    },
    {
      id: 'seed-fb-2',
      rating: 5,
      headline: 'Quiet personality, solid craft.',
      body: 'Zero gimmicks, just fun prehistoric character paired with everyday utility. Already looking forward to Bounce 02.',
      author: 'David N.',
      variant: 'Bounce 01',
      date: 'Nov 18, 2026',
      verified: true
    }
  ];

  function safeJsonParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function formatToday() {
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var d = new Date();
    return months[d.getMonth()] + ' ' + String(d.getDate()).padStart(2, '0') + ', ' + d.getFullYear();
  }

  function getSavedReviews() {
    try {
      var parsed = safeJsonParse(window.localStorage.getItem(REVIEWS_KEY), []);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_err) {
      return [];
    }
  }

  function writeSavedReviews(list) {
    try {
      window.localStorage.setItem(REVIEWS_KEY, JSON.stringify(list));
    } catch (_err) {
      /* ignore quota / privacy errors */
    }
  }

  function getStoredProfile() {
    try {
      return safeJsonParse(window.localStorage.getItem(PROFILE_KEY), null);
    } catch (_err) {
      return null;
    }
  }

  function isSignedOutPreview() {
    try {
      return window.localStorage.getItem(AUTH_KEY) === 'true';
    } catch (_err) {
      return false;
    }
  }

  function renderStarsNode(rating, className) {
    var wrap = el('span', className || 'boogas-rev-stars');
    var num = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    wrap.setAttribute('aria-label', num + ' out of 5 stars');
    for (var i = 1; i <= 5; i += 1) {
      var s = el('span', 'boogas-rev-star' + (i <= num ? ' is-filled' : ''), i <= num ? '★' : '☆');
      s.setAttribute('aria-hidden', 'true');
      wrap.appendChild(s);
    }
    return wrap;
  }

  function dispatchChange(action, review) {
    try {
      window.dispatchEvent(new CustomEvent('boogas:reviews:change', {
        detail: { action: action, review: review || null }
      }));
    } catch (_err) {
      /* ignore */
    }
  }

  function getUserReview(handle) {
    var clean = String(handle || '').trim();
    if (!clean) return null;
    var list = getSavedReviews();
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].handle === clean) return list[i];
    }
    return null;
  }

  function getAll(handle) {
    var clean = String(handle || '').trim();
    var out = [];
    var mine = getUserReview(clean);
    if (mine) {
      out.push(Object.assign({}, mine, { isMine: true, verified: true }));
    }
    var seeded = SEEDED_REVIEWS[clean] || FALLBACK_REVIEWS;
    seeded.forEach(function (r) {
      out.push(Object.assign({}, r, { handle: clean, isMine: false, verified: true }));
    });
    return out;
  }

  function saveReview(payload) {
    var clean = String((payload && payload.handle) || '').trim();
    if (!clean) return null;
    var list = getSavedReviews();
    var idx = -1;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].handle === clean) {
        idx = i;
        break;
      }
    }
    var isUpdate = idx !== -1;
    var profile = getStoredProfile();
    var record = {
      id: isUpdate ? list[idx].id : 'usr-' + clean + '-' + Date.now(),
      handle: clean,
      title: String(payload.title || clean).trim(),
      variant: String(payload.variant || 'Bounce 01').trim(),
      orderId: String(payload.orderId || '').trim(),
      rating: Math.max(1, Math.min(5, Math.round(Number(payload.rating) || 5))),
      headline: String(payload.headline || '').trim(),
      body: String(payload.body || '').trim(),
      author: String(payload.author || (profile && profile.name) || 'Alex Nomad').trim(),
      date: formatToday(),
      photo: payload.photo ? String(payload.photo) : '',
      verified: true
    };
    if (isUpdate) {
      list[idx] = record;
    } else {
      list.unshift(record);
    }
    writeSavedReviews(list);
    dispatchChange(isUpdate ? 'updated' : 'created', record);
    return record;
  }

  function deleteReview(handle) {
    var clean = String(handle || '').trim();
    if (!clean) return;
    var list = getSavedReviews();
    var removed = null;
    var next = list.filter(function (r) {
      if (r && r.handle === clean) {
        removed = r;
        return false;
      }
      return true;
    });
    if (removed) {
      writeSavedReviews(next);
      dispatchChange('deleted', removed);
    }
  }

  function getPurchaseState(handle, shopifyData) {
    var clean = String(handle || '').trim();
    if (shopifyData && shopifyData.hasCustomer) {
      if (shopifyData.verified) {
        return {
          status: 'delivered',
          orderId: shopifyData.orderId || '',
          variant: shopifyData.variant || '',
          author: shopifyData.customerName || ''
        };
      }
      if (shopifyData.inTransit) {
        return {
          status: 'in_transit',
          orderId: shopifyData.orderId || '',
          variant: shopifyData.variant || ''
        };
      }
      return { status: 'not_purchased' };
    }

    if (isSignedOutPreview()) {
      return { status: 'signed_out' };
    }
    var match = PREVIEW_PURCHASES[clean];
    if (match) {
      return Object.assign({}, match);
    }
    return { status: 'not_purchased' };
  }

  function resizeImageFile(file, callback) {
    if (!file || !file.type || file.type.indexOf('image/') !== 0) {
      callback('');
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () { callback(''); };
    reader.onload = function () {
      var img = new Image();
      img.onerror = function () { callback(''); };
      img.onload = function () {
        var maxSide = 720;
        var w = img.naturalWidth || img.width || 600;
        var h = img.naturalHeight || img.height || 600;
        var scale = Math.min(1, maxSide / Math.max(w, h));
        var cw = Math.max(1, Math.round(w * scale));
        var ch = Math.max(1, Math.round(h * scale));
        var canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        var ctx = canvas.getContext('2d');
        if (!ctx) {
          callback(String(reader.result || ''));
          return;
        }
        ctx.drawImage(img, 0, 0, cw, ch);
        try {
          callback(canvas.toDataURL('image/jpeg', 0.78));
        } catch (_err) {
          callback(String(reader.result || ''));
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  /* ---------- Shared Review Modal (#BoogasReviewModal) ---------- */
  var modalState = {
    root: null,
    opts: null,
    rating: 5,
    photo: '',
    prevFocus: null,
    starBtns: []
  };

  function closeModal() {
    if (!modalState.root) return;
    modalState.root.hidden = true;
    document.body.classList.remove('boogas-rev-modal-open');
    if (modalState.prevFocus && typeof modalState.prevFocus.focus === 'function') {
      try { modalState.prevFocus.focus(); } catch (_err) { /* ignore */ }
    }
    modalState.prevFocus = null;
  }

  function ensureModal() {
    if (modalState.root) return modalState.root;

    var overlay = el('div', 'boogas-rev-modal');
    overlay.id = 'BoogasReviewModal';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'BoogasReviewModalTitle');

    var backdrop = el('div', 'boogas-rev-modal__backdrop');
    backdrop.addEventListener('click', closeModal);
    overlay.appendChild(backdrop);

    var panel = el('div', 'boogas-rev-modal__panel');
    overlay.appendChild(panel);

    var head = el('div', 'boogas-rev-modal__head');
    var headCopy = el('div', 'boogas-rev-modal__head-copy');
    var titleEl = el('h2', 'boogas-display boogas-display--md boogas-m0', 'LEAVE A REVIEW.');
    titleEl.id = 'BoogasReviewModalTitle';
    headCopy.appendChild(titleEl);
    var closeBtn = el('button', 'boogas-icon-btn boogas-rev-modal__close', '×');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close review dialog');
    closeBtn.addEventListener('click', closeModal);
    head.appendChild(headCopy);
    head.appendChild(closeBtn);
    panel.appendChild(head);

    var prodBar = el('div', 'boogas-rev-modal__product');
    prodBar.setAttribute('data-rev-modal-product', '');
    var prodImg = el('img', 'boogas-rev-modal__thumb');
    prodImg.setAttribute('draggable', 'false');
    prodImg.width = 56;
    prodImg.height = 56;
    prodImg.alt = '';
    var prodInfo = el('div', 'boogas-rev-modal__prod-info');
    var prodTitle = el('div', 'boogas-rev-modal__prod-title');
    var prodMeta = el('div', 'boogas-rev-modal__prod-meta');
    prodInfo.appendChild(prodTitle);
    prodInfo.appendChild(prodMeta);
    var verifiedPill = el('span', 'boogas-pill-tag boogas-pill-tag--green boogas-rev-modal__badge', '✓ Verified Buyer');
    prodBar.appendChild(prodImg);
    prodBar.appendChild(prodInfo);
    prodBar.appendChild(verifiedPill);
    panel.appendChild(prodBar);

    var form = el('form', 'boogas-rev-form');

    // Star rating picker
    var ratingWrap = el('div', 'boogas-rev-field');
    var ratingLabelRow = el('div', 'boogas-rev-rating-row');
    ratingLabelRow.appendChild(el('span', 'boogas-rev-field__label', 'Your rating'));
    var ratingHint = el('span', 'boogas-rev-rating-hint', RATING_LABELS[5]);
    ratingLabelRow.appendChild(ratingHint);
    ratingWrap.appendChild(ratingLabelRow);

    var starPicker = el('div', 'boogas-rev-picker');
    starPicker.setAttribute('role', 'group');
    starPicker.setAttribute('aria-label', 'Select star rating from 1 to 5');
    modalState.starBtns = [];
    for (var s = 1; s <= 5; s += 1) {
      (function (val) {
        var btn = el('button', 'boogas-rev-picker__btn is-active', '★');
        btn.type = 'button';
        btn.setAttribute('data-star', String(val));
        btn.setAttribute('aria-label', val + (val === 1 ? ' star' : ' stars') + ' - ' + RATING_LABELS[val]);
        btn.setAttribute('aria-pressed', 'true');
        btn.addEventListener('click', function () {
          setPickerRating(val);
        });
        modalState.starBtns.push(btn);
        starPicker.appendChild(btn);
      })(s);
    }
    ratingWrap.appendChild(starPicker);
    form.appendChild(ratingWrap);

    function setPickerRating(val) {
      modalState.rating = val;
      modalState.starBtns.forEach(function (b, idx) {
        var active = idx + 1 <= val;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(idx + 1 === val));
      });
      ratingHint.textContent = RATING_LABELS[val] || '';
    }

    // Headline
    var hField = el('label', 'boogas-rev-field');
    hField.appendChild(el('span', 'boogas-rev-field__label', 'Headline'));
    var hInput = el('input', 'boogas-rev-input');
    hInput.type = 'text';
    hInput.required = true;
    hInput.maxLength = 90;
    hInput.placeholder = 'Sum it up in a few words...';
    hField.appendChild(hInput);
    form.appendChild(hField);

    // Body
    var bField = el('label', 'boogas-rev-field');
    bField.appendChild(el('span', 'boogas-rev-field__label', 'Your review'));
    var bInput = el('textarea', 'boogas-rev-textarea');
    bInput.rows = 4;
    bInput.required = true;
    bInput.maxLength = 600;
    bInput.placeholder = 'How does it fit, feel, or hold up in daily rotation?';
    bField.appendChild(bInput);
    form.appendChild(bField);

    // Optional photo
    var pField = el('div', 'boogas-rev-field');
    pField.appendChild(el('span', 'boogas-rev-field__label', 'Photo (optional)'));
    var pRow = el('div', 'boogas-rev-upload');
    var pLabel = el('label', 'boogas-rev-upload__drop');
    var pInput = el('input', 'boogas-sr-only');
    pInput.type = 'file';
    pInput.accept = 'image/*';
    pLabel.appendChild(pInput);
    pLabel.appendChild(el('span', '', '+ Add a photo'));
    pRow.appendChild(pLabel);

    var pPreviewWrap = el('div', 'boogas-rev-upload__preview-wrap');
    pPreviewWrap.hidden = true;
    var pPreview = el('img', 'boogas-rev-upload__preview');
    pPreview.alt = 'Selected review photo';
    pPreview.setAttribute('draggable', 'false');
    var pRemove = el('button', 'boogas-rev-upload__remove', 'Remove');
    pRemove.type = 'button';
    pPreviewWrap.appendChild(pPreview);
    pPreviewWrap.appendChild(pRemove);
    pRow.appendChild(pPreviewWrap);
    pField.appendChild(pRow);
    form.appendChild(pField);

    function syncPhotoPreview() {
      if (modalState.photo) {
        pPreview.src = modalState.photo;
        pPreviewWrap.hidden = false;
        pLabel.hidden = true;
      } else {
        pPreview.removeAttribute('src');
        pPreviewWrap.hidden = true;
        pLabel.hidden = false;
        pInput.value = '';
      }
    }

    pInput.addEventListener('change', function () {
      var file = pInput.files && pInput.files[0];
      if (!file) return;
      resizeImageFile(file, function (dataUrl) {
        if (dataUrl) {
          modalState.photo = dataUrl;
          syncPhotoPreview();
        }
      });
    });

    pRemove.addEventListener('click', function () {
      modalState.photo = '';
      syncPhotoPreview();
    });

    // Actions
    var actions = el('div', 'boogas-rev-modal__actions');
    var deleteBtn = el('button', 'boogas-rev-delete-btn', 'Delete review');
    deleteBtn.type = 'button';
    deleteBtn.hidden = true;

    var rightBtns = el('div', 'boogas-rev-modal__actions-right');
    var cancelBtn = el('button', 'boogas-btn boogas-rev-cancel-btn', 'Cancel');
    cancelBtn.type = 'button';
    cancelBtn.addEventListener('click', closeModal);
    var submitBtn = el('button', 'boogas-btn boogas-btn--yellow', 'Post review');
    submitBtn.type = 'submit';
    rightBtns.appendChild(cancelBtn);
    rightBtns.appendChild(submitBtn);
    actions.appendChild(deleteBtn);
    actions.appendChild(rightBtns);
    form.appendChild(actions);

    deleteBtn.addEventListener('click', function () {
      if (!modalState.opts || !modalState.opts.handle) return;
      deleteReview(modalState.opts.handle);
      closeModal();
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!modalState.opts || !modalState.opts.handle) return;
      var headline = hInput.value.trim();
      var body = bInput.value.trim();
      if (!headline || !body) return;
      saveReview({
        handle: modalState.opts.handle,
        title: modalState.opts.title,
        variant: modalState.opts.variant,
        orderId: modalState.opts.orderId,
        author: modalState.opts.author,
        rating: modalState.rating,
        headline: headline,
        body: body,
        photo: modalState.photo
      });
      closeModal();
    });

    panel.appendChild(form);
    document.body.appendChild(overlay);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && overlay && !overlay.hidden) {
        closeModal();
      }
    });

    overlay._refs = {
      titleEl: titleEl,
      prodImg: prodImg,
      prodTitle: prodTitle,
      prodMeta: prodMeta,
      verifiedPill: verifiedPill,
      hInput: hInput,
      bInput: bInput,
      submitBtn: submitBtn,
      deleteBtn: deleteBtn,
      setPickerRating: setPickerRating,
      syncPhotoPreview: syncPhotoPreview
    };
    modalState.root = overlay;
    return overlay;
  }

  function openModal(opts) {
    var options = opts || {};
    if (!options.handle) return;
    var overlay = ensureModal();
    var refs = overlay._refs;
    var existing = getUserReview(options.handle);

    modalState.opts = options;
    modalState.prevFocus = document.activeElement;
    modalState.photo = (existing && existing.photo) || '';

    refs.titleEl.textContent = existing ? 'EDIT YOUR REVIEW.' : 'LEAVE A REVIEW.';
    refs.prodTitle.textContent = options.title || options.handle;
    refs.prodMeta.textContent = options.variant || 'Bounce 01';
    refs.verifiedPill.textContent = options.orderId ? '✓ Verified · ' + options.orderId : '✓ Verified Buyer';

    if (options.image) {
      refs.prodImg.src = options.image;
      refs.prodImg.hidden = false;
    } else {
      refs.prodImg.removeAttribute('src');
      refs.prodImg.hidden = true;
    }

    refs.setPickerRating(existing ? existing.rating : 5);
    refs.hInput.value = existing ? existing.headline : '';
    refs.bInput.value = existing ? existing.body : '';
    refs.submitBtn.textContent = existing ? 'Update review' : 'Post review';
    refs.deleteBtn.hidden = !existing;
    refs.syncPhotoPreview();

    overlay.hidden = false;
    document.body.classList.add('boogas-rev-modal-open');
    window.setTimeout(function () {
      try { refs.hInput.focus(); } catch (_err) { /* ignore */ }
    }, 30);
  }

  window.BoogasReviews = {
    getAll: getAll,
    getUserReview: getUserReview,
    saveReview: saveReview,
    deleteReview: deleteReview,
    getPurchaseState: getPurchaseState,
    openModal: openModal,
    closeModal: closeModal
  };

  /* ---------- Product Page Custom Element: <boogas-product-reviews> ---------- */
  if (window.customElements && !customElements.get('boogas-product-reviews')) {
    class BoogasProductReviews extends HTMLElement {
      connectedCallback() {
        this.handle = this.getAttribute('data-product-handle') || '';
        this.prodTitle = this.getAttribute('data-product-title') || '';
        this.prodImage = this.getAttribute('data-product-image') || '';
        this.accountUrl = this.getAttribute('data-account-url') || '/pages/account';

        this.shopifyData = {
          hasCustomer: this.getAttribute('data-shopify-customer') === 'true',
          verified: this.getAttribute('data-shopify-verified') === 'true',
          inTransit: this.getAttribute('data-shopify-in-transit') === 'true',
          orderId: this.getAttribute('data-shopify-order-id') || '',
          variant: this.getAttribute('data-shopify-variant') || '',
          customerName: this.getAttribute('data-shopify-customer-name') || ''
        };

        this.summaryHost = this.querySelector('[data-reviews-summary]');
        this.ctaHost = this.querySelector('[data-reviews-cta]');
        this.gridHost = this.querySelector('[data-reviews-grid]');

        this.render();

        var self = this;
        this._onChange = function () { self.render(); };
        window.addEventListener('boogas:reviews:change', this._onChange);
      }

      disconnectedCallback() {
        if (this._onChange) window.removeEventListener('boogas:reviews:change', this._onChange);
      }

      render() {
        var self = this;
        var reviews = getAll(this.handle);
        var mine = getUserReview(this.handle);
        var purchase = getPurchaseState(this.handle, this.shopifyData);

        var total = reviews.length;
        var avg = 0;
        if (total > 0) {
          var sum = reviews.reduce(function (acc, r) { return acc + (Number(r.rating) || 0); }, 0);
          avg = sum / total;
        }

        if (this.summaryHost) {
          this.summaryHost.innerHTML = '';
          if (total > 0) {
            this.summaryHost.appendChild(renderStarsNode(Math.round(avg), 'boogas-rev-stars boogas-rev-stars--lg'));
            this.summaryHost.appendChild(el('strong', 'boogas-rev-summary__score', avg.toFixed(1)));
            this.summaryHost.appendChild(el('span', 'boogas-rev-summary__count', '· ' + total + ' Verified ' + (total === 1 ? 'Review' : 'Reviews')));
          } else {
            this.summaryHost.appendChild(el('span', 'boogas-rev-summary__count', 'No reviews yet'));
          }
        }

        if (this.ctaHost) {
          this.ctaHost.innerHTML = '';
          if (purchase.status === 'delivered') {
            var badge = el('span', 'boogas-pill-tag boogas-pill-tag--green', '✓ You bought this');
            this.ctaHost.appendChild(badge);
            var btn = el(
              'button',
              'boogas-btn ' + (mine ? 'boogas-rev-edit-btn' : 'boogas-btn--yellow'),
              mine ? '✓ Reviewed · Edit yours' : 'Write a review'
            );
            btn.type = 'button';
            btn.addEventListener('click', function () {
              var profile = getStoredProfile();
              openModal({
                handle: self.handle,
                title: self.prodTitle,
                variant: purchase.variant || 'Bounce 01',
                image: self.prodImage,
                orderId: purchase.orderId || '',
                author: purchase.author || (profile && profile.name) || 'Alex Nomad'
              });
            });
            this.ctaHost.appendChild(btn);
          } else if (purchase.status === 'in_transit') {
            var transitLabel = purchase.orderId
              ? 'Order ' + purchase.orderId + ' in transit · unlocks on delivery'
              : 'Order in transit · unlocks on delivery';
            this.ctaHost.appendChild(el('span', 'boogas-rev-gate-pill', transitLabel));
          } else if (purchase.status === 'signed_out') {
            var link = el('a', 'boogas-rev-gate-link', 'Bought this? Enter your cave →');
            link.href = this.accountUrl;
            this.ctaHost.appendChild(link);
          } else {
            this.ctaHost.appendChild(el('span', 'boogas-rev-gate-pill', 'Verified buyers only · unlocks after purchase'));
          }
        }

        if (this.gridHost) {
          this.gridHost.innerHTML = '';
          reviews.forEach(function (rev) {
            var card = el('article', 'boogas-card boogas-rev-card' + (rev.isMine ? ' is-mine' : ''));

            var top = el('div', 'boogas-rev-card__top');
            top.appendChild(renderStarsNode(rev.rating));
            var pills = el('div', 'boogas-rev-card__pills');
            if (rev.isMine) {
              pills.appendChild(el('span', 'boogas-pill-tag boogas-pill-tag--yellow', 'Your review'));
            }
            pills.appendChild(el('span', 'boogas-pill-tag boogas-pill-tag--green', '✓ Verified Buyer'));
            top.appendChild(pills);
            card.appendChild(top);

            if (rev.photo) {
              var media = el('div', 'boogas-rev-card__media');
              var img = el('img', 'boogas-rev-card__img');
              img.src = rev.photo;
              img.alt = rev.headline || ('Photo review by ' + rev.author);
              img.loading = 'lazy';
              img.setAttribute('draggable', 'false');
              media.appendChild(img);
              card.appendChild(media);
            }

            if (rev.headline) {
              card.appendChild(el('h3', 'boogas-rev-card__title', rev.headline));
            }
            if (rev.body) {
              card.appendChild(el('p', 'boogas-rev-card__body', rev.body));
            }

            var foot = el('div', 'boogas-rev-card__foot');
            var meta = el('span', 'boogas-rev-card__author', rev.author + (rev.variant ? ' · ' + rev.variant : ''));
            foot.appendChild(meta);
            foot.appendChild(el('span', 'boogas-rev-card__date', rev.date || ''));
            card.appendChild(foot);

            self.gridHost.appendChild(card);
          });
        }
      }
    }

    customElements.define('boogas-product-reviews', BoogasProductReviews);
  }
})();
