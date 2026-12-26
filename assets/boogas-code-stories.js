/* BOOGAS Code Stories - Clothesline Polaroid Track + 100–500 Scale Archive & Mandatory Photo Submit */
(function () {
  if (window.customElements && customElements.get('boogas-code-stories')) return;

  var STORAGE_KEY = 'boogas_code_stories_v1';
  var MAX_TRACK_CARDS = 18;
  var ARCHIVE_PAGE_SIZE = 12;

  var RULE_LABELS = {
    'RULE 01': 'Quality comes first',
    'RULE 02': "Don't outsource joy",
    'RULE 03': 'Use the good stuff',
    'RULE 04': 'Bounce in your step'
  };

  var RULE_KEYS = ['ALL', 'RULE 01', 'RULE 02', 'RULE 03', 'RULE 04'];
  var RULE_CHIP_LABELS = {
    ALL: 'All',
    'RULE 01': 'Rule 01',
    'RULE 02': 'Rule 02',
    'RULE 03': 'Rule 03',
    'RULE 04': 'Rule 04'
  };

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    return node;
  }

  function makeArrowSvg(size) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', String(size || 13));
    svg.setAttribute('height', String(size || 13));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2.2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    var line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', '5');
    line.setAttribute('y1', '12');
    line.setAttribute('x2', '19');
    line.setAttribute('y2', '12');
    var poly = document.createElementNS(ns, 'polyline');
    poly.setAttribute('points', '12 5 19 12 12 19');
    svg.appendChild(line);
    svg.appendChild(poly);
    return svg;
  }

  function getInitials(name) {
    var parts = String(name || '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!parts.length) return 'B';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  function normalizeRule(raw) {
    var s = String(raw || '').trim().toUpperCase();
    if (RULE_LABELS[s]) return s;
    var match = s.match(/RULE\s*0?([1-4])/);
    if (match) return 'RULE 0' + match[1];
    return 'RULE 01';
  }

  function normalizeStory(raw, fallbackId) {
    if (!raw || typeof raw !== 'object') return null;
    var photo = String(raw.photo || raw.image || '').trim();
    if (!photo) return null;
    var ruleBadge = normalizeRule(raw.rule_badge || raw.rule || 'RULE 01');
    var authorName = String(raw.author_name || raw.author || 'Anonymous').trim();
    return {
      id: String(raw.id || fallbackId || ('story-' + Math.random().toString(36).slice(2, 9))),
      photo: photo,
      rule_badge: ruleBadge,
      rule_label: String(raw.rule_label || RULE_LABELS[ruleBadge] || 'Living The Code').trim(),
      headline: String(raw.headline || raw.title || 'LIVING THE CODE.').trim(),
      quote: String(raw.quote || raw.body || '').trim(),
      initials: String(raw.initials || getInitials(authorName)).trim(),
      avatar_image: String(raw.avatar_image || '').trim(),
      author_name: authorName,
      author_meta: String(raw.author_meta || raw.location || '').trim(),
      habit: String(raw.habit || '').trim()
    };
  }

  function shuffleArray(list) {
    var copy = list.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function downscaleImageFile(file) {
    return new Promise(function (resolve, reject) {
      if (!file || !file.type || file.type.indexOf('image/') !== 0) {
        reject(new Error('Please choose a valid image file (JPG, PNG, or WebP).'));
        return;
      }

      var reader = new FileReader();
      reader.onerror = function () {
        reject(new Error('Could not read the selected photo. Please try another file.'));
      };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () {
          reject(new Error('Selected file could not be loaded as an image.'));
        };
        img.onload = function () {
          var maxW = 720;
          var scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
          var w = Math.max(1, Math.round(img.naturalWidth * scale));
          var h = Math.max(1, Math.round(img.naturalHeight * scale));
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(String(reader.result || ''));
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL('image/jpeg', 0.82));
          } catch (_err) {
            resolve(String(reader.result || ''));
          }
        };
        img.src = String(reader.result || '');
      };
      reader.readAsDataURL(file);
    });
  }

  class BoogasCodeStories extends HTMLElement {
    connectedCallback() {
      this.track = this.querySelector('[data-stories-track]');
      this.primarySet = this.querySelector('[data-stories-set="primary"]');
      this.emptyEl = this.querySelector('[data-stories-empty]');
      this.prevBtn = this.querySelector('[data-stories-prev]');
      this.nextBtn = this.querySelector('[data-stories-next]');
      this.pauseBtn = this.querySelector('[data-stories-pause]');
      this.browseBtn = this.querySelector('[data-stories-browse-open]');
      this.countPill = this.querySelector('[data-stories-count]');
      this.totalSpan = this.querySelector('[data-stories-total]');
      this.windowNote = this.querySelector('[data-stories-window-note]');
      this.shuffleBtn = this.querySelector('[data-stories-shuffle]');
      this.filterBtns = Array.prototype.slice.call(this.querySelectorAll('[data-story-filter]'));

      this.drawer = this.querySelector('[data-story-drawer]');
      this.drawerTitle = this.querySelector('[data-story-drawer-title]');
      this.drawerBody = this.querySelector('[data-story-drawer-body]');

      this.modal = this.querySelector('[data-story-modal]');
      this.form = this.querySelector('[data-story-form]');
      this.formWrap = this.querySelector('[data-story-form-wrap]');
      this.successBox = this.querySelector('[data-story-success]');
      this.dropzone = this.querySelector('[data-story-dropzone]');
      this.photoInput = this.querySelector('[data-story-photo-input]');
      this.photoPreview = this.querySelector('[data-story-photo-preview]');
      this.photoStatus = this.querySelector('[data-story-photo-status]');
      this.photoRemoveBtn = this.querySelector('[data-story-photo-remove]');
      this.submitBtn = this.querySelector('[data-story-submit]');
      this.errorBox = this.querySelector('[data-story-error]');
      this.viewBtn = this.querySelector('[data-story-view-btn]');

      this.ruleSelect = this.querySelector('[data-story-rule]');
      this.headlineInput = this.querySelector('[data-story-headline]');
      this.quoteInput = this.querySelector('[data-story-quote]');
      this.nameInput = this.querySelector('[data-story-name]');
      this.metaInput = this.querySelector('[data-story-meta]');
      this.habitInput = this.querySelector('[data-story-habit]');

      this.autoGlide = this.getAttribute('data-auto-glide') !== 'false';
      this.feedUrl = String(this.getAttribute('data-feed-url') || '').trim();
      this.reducedMotion = Boolean(
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      );

      this.allStories = [];
      this.displayOrder = [];
      this.activeRule = 'ALL';
      this.archiveRule = 'ALL';
      this.archiveQuery = '';
      this.archiveLimit = ARCHIVE_PAGE_SIZE;

      this.userPaused = false;
      this.isHovered = false;
      this.isDragging = false;
      this.isTouching = false;
      this._touchResumeTimer = null;
      this.dragMoved = false;
      this.floatScroll = 0;
      this._lastTs = performance.now();
      this.photoDataUrl = '';
      this._lastTrigger = null;
      this._lastDrawerTrigger = null;

      this.loadInitialStories();
      this.updateCounts();
      this.renderTrack();
      this.bindEvents();
      this.startGlide();

      if (this.feedUrl) {
        this.fetchExternalFeed(this.feedUrl);
      }
    }

    disconnectedCallback() {
      if (this._rafId) cancelAnimationFrame(this._rafId);
      if (this._onMouseUp) window.removeEventListener('mouseup', this._onMouseUp);
      if (this._onKeyDown) document.removeEventListener('keydown', this._onKeyDown);
      document.body.style.overflow = '';
    }

    loadInitialStories() {
      var list = [];
      var payloadScript = this.querySelector('[data-stories-payload]');
      if (payloadScript) {
        try {
          var parsed = JSON.parse(payloadScript.textContent || '[]');
          if (Array.isArray(parsed)) {
            parsed.forEach(function (item, idx) {
              var norm = normalizeStory(item, 'block-' + idx);
              if (norm) list.push(norm);
            });
          }
        } catch (_err) {
          /* ignore invalid payload */
        }
      }

      try {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          var saved = JSON.parse(raw);
          if (Array.isArray(saved)) {
            for (var i = saved.length - 1; i >= 0; i--) {
              var normSaved = normalizeStory(saved[i], 'local-' + i);
              if (normSaved) list.unshift(normSaved);
            }
          }
        }
      } catch (_err) {
        /* ignore storage errors */
      }

      this.allStories = list;
      this.displayOrder = list.slice();
    }

    fetchExternalFeed(url) {
      var self = this;
      fetch(url, { headers: { Accept: 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error('Feed fetch failed');
          return res.json();
        })
        .then(function (data) {
          var items = Array.isArray(data) ? data : (data && Array.isArray(data.stories) ? data.stories : []);
          if (!items.length) return;
          var existingIds = Object.create(null);
          self.allStories.forEach(function (s) { existingIds[s.id] = true; });
          var added = 0;
          items.forEach(function (raw, idx) {
            var norm = normalizeStory(raw, 'feed-' + idx);
            if (norm && !existingIds[norm.id]) {
              existingIds[norm.id] = true;
              self.allStories.push(norm);
              self.displayOrder.push(norm);
              added++;
            }
          });
          if (added > 0) {
            self.updateCounts();
            self.renderTrack();
          }
        })
        .catch(function () {
          /* silently keep SSR + local stories */
        });
    }

    getFilteredStories(rule, orderList) {
      var source = orderList || this.displayOrder;
      if (!rule || rule === 'ALL') return source.slice();
      return source.filter(function (s) { return s.rule_badge === rule; });
    }

    getArchiveFilteredStories() {
      var list = this.getFilteredStories(this.archiveRule, this.allStories);
      var q = String(this.archiveQuery || '').trim().toLowerCase();
      if (!q) return list;
      return list.filter(function (s) {
        var hay = [
          s.headline,
          s.quote,
          s.author_name,
          s.author_meta,
          s.habit,
          s.rule_badge,
          s.rule_label
        ].join(' ').toLowerCase();
        return hay.indexOf(q) !== -1;
      });
    }

    updateCounts() {
      var total = this.allStories.length;
      if (this.countPill) {
        this.countPill.textContent = total + ' ' + (total === 1 ? 'STORY' : 'STORIES') + ' · LIVING THE CODE';
      }
      if (this.totalSpan) {
        this.totalSpan.textContent = String(total);
      }

      var ruleCounts = { ALL: total, 'RULE 01': 0, 'RULE 02': 0, 'RULE 03': 0, 'RULE 04': 0 };
      this.allStories.forEach(function (s) {
        if (ruleCounts[s.rule_badge] !== undefined) ruleCounts[s.rule_badge]++;
      });

      this.filterBtns.forEach(function (btn) {
        var key = btn.getAttribute('data-story-filter') || 'ALL';
        var label = RULE_CHIP_LABELS[key] || key;
        var count = ruleCounts[key] !== undefined ? ruleCounts[key] : 0;
        btn.textContent = label + ' (' + count + ')';
      });
    }

    setActiveRule(rule) {
      this.activeRule = rule || 'ALL';
      var self = this;
      this.filterBtns.forEach(function (btn) {
        var isActive = (btn.getAttribute('data-story-filter') || 'ALL') === self.activeRule;
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });
      this.renderTrack();
    }

    isPausedOrBlocked() {
      var drawerOpen = Boolean(this.drawer && !this.drawer.hidden);
      var modalOpen = Boolean(this.modal && !this.modal.hidden);
      return (
        this.reducedMotion ||
        this.userPaused ||
        this.isHovered ||
        this.isDragging ||
        this.isTouching ||
        drawerOpen ||
        modalOpen ||
        this.matches(':focus-within')
      );
    }

    startGlide() {
      var self = this;
      if (!this.autoGlide || this.reducedMotion || !this.track || !this.primarySet) return;
      this.floatScroll = this.track.scrollLeft;
      this._lastTs = performance.now();

      var stepGlide = function (now) {
        if (!self.isConnected) return;
        var dt = Math.min(48, now - self._lastTs);
        self._lastTs = now;
        var hasClone = Boolean(self.track.querySelector('[data-stories-set="clone"]'));
        if (self.autoGlide && hasClone && !self.isPausedOrBlocked()) {
          var half = self.primarySet.getBoundingClientRect().width;
          if (half > 0) {
            self.floatScroll += 0.42 * (dt / 16.67);
            if (self.floatScroll >= half) self.floatScroll -= half;
            self.track.scrollLeft = self.floatScroll;
          }
        } else {
          self.floatScroll = self.track.scrollLeft;
        }
        self._rafId = window.requestAnimationFrame(stepGlide);
      };

      this._rafId = window.requestAnimationFrame(stepGlide);
    }

    bindEvents() {
      var self = this;

      if (this.prevBtn && this.track) {
        this.prevBtn.addEventListener('click', function () {
          self.track.scrollBy({ left: -350, behavior: self.reducedMotion ? 'auto' : 'smooth' });
          window.setTimeout(function () { self.floatScroll = self.track.scrollLeft; }, 350);
        });
      }

      if (this.nextBtn && this.track) {
        this.nextBtn.addEventListener('click', function () {
          self.track.scrollBy({ left: 350, behavior: self.reducedMotion ? 'auto' : 'smooth' });
          window.setTimeout(function () { self.floatScroll = self.track.scrollLeft; }, 350);
        });
      }

      if (this.pauseBtn) {
        this.pauseBtn.addEventListener('click', function () {
          self.userPaused = !self.userPaused;
          self.pauseBtn.setAttribute('aria-pressed', String(self.userPaused));
          self.pauseBtn.setAttribute('aria-label', self.userPaused ? 'Resume auto-glide' : 'Pause auto-glide');
          self.pauseBtn.textContent = self.userPaused ? '▶' : '❚❚';
        });
      }

      this.filterBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.setActiveRule(btn.getAttribute('data-story-filter') || 'ALL');
        });
      });

      if (this.shuffleBtn) {
        this.shuffleBtn.addEventListener('click', function () {
          self.displayOrder = shuffleArray(self.displayOrder);
          self.renderTrack();
        });
      }

      if (this.browseBtn) {
        this.browseBtn.addEventListener('click', function () {
          self.openArchiveDrawer(self.browseBtn);
        });
      }

      this.addEventListener('click', function (e) {
        var resetBtn = e.target.closest('[data-story-filter-reset]');
        if (resetBtn) {
          self.setActiveRule('ALL');
          return;
        }
      });

      if (this.track) {
        this.track.addEventListener('mouseenter', function () { self.isHovered = true; });
        this.track.addEventListener('mouseleave', function () { self.isHovered = false; });

        var wrapScroll = function (val) {
          if (!self.track.querySelector('[data-stories-set="clone"]')) return Math.max(0, val);
          var half = self.primarySet ? self.primarySet.getBoundingClientRect().width : 0;
          if (!half || half <= 0) return Math.max(0, val);
          var next = val;
          while (next < 0) next += half;
          while (next >= half) next -= half;
          return next;
        };

        var dragStartX = 0;
        var scrollStart = 0;
        this.track.addEventListener('mousedown', function (e) {
          if (e.button !== 0) return;
          if (e.target.closest('a[href]')) return;
          self.isDragging = true;
          self.dragMoved = false;
          self.track.classList.add('is-dragging');
          dragStartX = e.pageX;
          scrollStart = self.track.scrollLeft;
        });

        this._onMouseUp = function () {
          if (!self.isDragging) return;
          self.isDragging = false;
          self.track.classList.remove('is-dragging');
          self.floatScroll = self.track.scrollLeft;
          window.setTimeout(function () { self.dragMoved = false; }, 60);
        };
        window.addEventListener('mouseup', this._onMouseUp);

        this.track.addEventListener('mousemove', function (e) {
          if (!self.isDragging) return;
          if (Math.abs(e.pageX - dragStartX) > 6) self.dragMoved = true;
          e.preventDefault();
          self.track.scrollLeft = wrapScroll(scrollStart - (e.pageX - dragStartX));
          self.floatScroll = self.track.scrollLeft;
        });

        var tStartX = 0;
        var tStartY = 0;
        var tScrollStart = 0;
        var tLastX = 0;
        var tLastTime = 0;
        var tVx = 0;
        var tAxis = null;
        var tActive = false;

        this.track.addEventListener('touchstart', function (e) {
          if (e.touches.length !== 1) return;
          if (self._touchResumeTimer) {
            window.clearTimeout(self._touchResumeTimer);
            self._touchResumeTimer = null;
          }
          self.isTouching = true;
          tActive = true;
          tAxis = null;
          self.dragMoved = false;
          tStartX = e.touches[0].clientX;
          tStartY = e.touches[0].clientY;
          tLastX = tStartX;
          tLastTime = performance.now();
          tVx = 0;
          tScrollStart = self.track.scrollLeft;
        }, { passive: true });

        this.track.addEventListener('touchmove', function (e) {
          if (!tActive || !e.touches.length) return;
          var cx = e.touches[0].clientX;
          var cy = e.touches[0].clientY;
          var dx = cx - tStartX;
          var dy = cy - tStartY;
          if (!tAxis) {
            if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
            tAxis = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
            if (tAxis === 'y') {
              tActive = false;
              self.isTouching = false;
              return;
            }
          }
          if (e.cancelable) e.preventDefault();
          self.isDragging = true;
          self.dragMoved = true;
          self.track.classList.add('is-dragging');
          var now = performance.now();
          var dt = Math.max(1, now - tLastTime);
          tVx = (cx - tLastX) / dt;
          tLastX = cx;
          tLastTime = now;
          self.track.scrollLeft = wrapScroll(tScrollStart - dx);
          self.floatScroll = self.track.scrollLeft;
        }, { passive: false });

        var endTouch = function () {
          if (!tActive) return;
          var wasHorizontal = tAxis === 'x';
          tActive = false;
          tAxis = null;
          self.isDragging = false;
          self.track.classList.remove('is-dragging');
          self.floatScroll = self.track.scrollLeft;
          if (wasHorizontal && Math.abs(tVx) > 0.25 && !self.reducedMotion) {
            var boost = Math.max(-220, Math.min(220, -tVx * 150));
            try {
              self.track.scrollBy({ left: boost, behavior: 'smooth' });
            } catch (_err) { /* ignore */ }
          }
          window.setTimeout(function () { self.dragMoved = false; }, 80);
          if (self._touchResumeTimer) window.clearTimeout(self._touchResumeTimer);
          self._touchResumeTimer = window.setTimeout(function () {
            self.floatScroll = self.track.scrollLeft;
            self.isTouching = false;
            self._touchResumeTimer = null;
          }, 1400);
        };
        this.track.addEventListener('touchend', endTouch, { passive: true });
        this.track.addEventListener('touchcancel', endTouch, { passive: true });

        this.track.addEventListener('dragstart', function (e) {
          e.preventDefault();
        });

        this.track.addEventListener('click', function (e) {
          if (self.dragMoved) {
            e.preventDefault();
            e.stopPropagation();
            return;
          }
          var trigger = e.target.closest('[data-story-open]');
          if (!trigger) return;
          var storyId = trigger.getAttribute('data-story-open');
          if (storyId) self.openStoryReader(storyId, trigger);
        });
      }

      this.querySelectorAll('[data-story-drawer-close]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.closeDrawer();
        });
      });

      if (this.drawer) {
        this.drawer.addEventListener('click', function (e) {
          if (e.target === self.drawer) self.closeDrawer();
        });
      }

      this.querySelectorAll('[data-story-modal-open]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.openModal(btn);
        });
      });

      this.querySelectorAll('[data-story-modal-close]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.closeModal();
        });
      });

      if (this.modal) {
        this.modal.addEventListener('click', function (e) {
          if (e.target === self.modal) self.closeModal();
        });
      }

      this._onKeyDown = function (e) {
        if (e.key !== 'Escape') return;
        if (self.modal && !self.modal.hidden) {
          self.closeModal();
        } else if (self.drawer && !self.drawer.hidden) {
          self.closeDrawer();
        }
      };
      document.addEventListener('keydown', this._onKeyDown);

      if (this.photoInput) {
        this.photoInput.addEventListener('change', function () {
          var file = self.photoInput.files && self.photoInput.files[0];
          if (file) self.handlePhotoFile(file);
        });
      }

      if (this.dropzone) {
        this.dropzone.addEventListener('dragover', function (e) {
          e.preventDefault();
          self.dropzone.classList.add('is-dragover');
        });
        this.dropzone.addEventListener('dragleave', function () {
          self.dropzone.classList.remove('is-dragover');
        });
        this.dropzone.addEventListener('drop', function (e) {
          e.preventDefault();
          self.dropzone.classList.remove('is-dragover');
          var file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
          if (file) self.handlePhotoFile(file);
        });
      }

      if (this.photoRemoveBtn) {
        this.photoRemoveBtn.addEventListener('click', function (e) {
          e.preventDefault();
          e.stopPropagation();
          self.clearPhoto();
        });
      }

      if (this.form) {
        this.form.addEventListener('submit', function (e) {
          e.preventDefault();
          self.handleSubmit();
        });
      }

      if (this.viewBtn) {
        this.viewBtn.addEventListener('click', function () {
          self.closeModal();
          if (self.track) {
            self.track.scrollLeft = 0;
            self.floatScroll = 0;
            if (self.track.scrollIntoView) {
              self.track.scrollIntoView({ behavior: self.reducedMotion ? 'auto' : 'smooth', block: 'center' });
            }
          }
        });
      }
    }

    buildPolaroidSlide(story, idx) {
      var slide = el('div', 'boogas-wild-slide');
      slide.setAttribute('data-story-slide', String(idx));

      var tilt = (idx + 1) % 2 === 0 ? 'boogas-tilt-r' : 'boogas-tilt-l';
      var article = el('article', 'boogas-card boogas-polaroid boogas-story-polaroid ' + tilt);
      article.setAttribute('data-story-card', String(idx));

      var trigger = el('button', 'boogas-polaroid__trigger');
      trigger.type = 'button';
      trigger.setAttribute('data-story-open', story.id);
      trigger.setAttribute('aria-label', 'Read story by ' + story.author_name + ': ' + story.headline);

      var media = el('div', 'boogas-polaroid__media');
      var img = el('img', 'boogas-polaroid__img');
      img.src = story.photo;
      img.alt = (story.author_name ? story.author_name + ' - ' : '') + story.headline;
      img.width = 960;
      img.height = 720;
      img.loading = 'lazy';
      img.setAttribute('draggable', 'false');
      media.appendChild(img);

      var photoPillText = story.habit || story.rule_label || story.rule_badge;
      if (photoPillText) {
        var tag = el('span', 'boogas-pill-tag boogas-pill-tag--yellow boogas-polaroid__tag', photoPillText);
        media.appendChild(tag);
      }

      var hoverPill = el('span', 'boogas-polaroid__hover-pill', 'Read story ↗');
      hoverPill.setAttribute('aria-hidden', 'true');
      media.appendChild(hoverPill);

      trigger.appendChild(media);

      var swap = el('div', 'boogas-polaroid__swap');
      swap.appendChild(el('h3', 'boogas-display boogas-display--md boogas-m0', story.headline));
      if (story.quote) {
        swap.appendChild(el('blockquote', 'boogas-polaroid__quote boogas-story-polaroid__quote', '"' + story.quote + '"'));
      }
      trigger.appendChild(swap);

      article.appendChild(trigger);

      var foot = el('div', 'boogas-polaroid__foot');
      var author = el('div', 'boogas-story-polaroid__author');
      if (story.avatar_image) {
        var avImg = el('img', 'boogas-story-polaroid__avatar-img');
        avImg.src = story.avatar_image;
        avImg.alt = story.author_name;
        avImg.width = 28;
        avImg.height = 28;
        avImg.loading = 'lazy';
        avImg.setAttribute('draggable', 'false');
        author.appendChild(avImg);
      } else {
        var av = el('span', 'boogas-story-polaroid__avatar', story.initials || getInitials(story.author_name));
        av.setAttribute('aria-hidden', 'true');
        author.appendChild(av);
      }

      var copy = el('div', 'boogas-story-polaroid__author-copy');
      copy.appendChild(el('span', 'boogas-polaroid__author', story.author_name));
      if (story.author_meta) {
        copy.appendChild(el('span', 'boogas-story-polaroid__meta', story.author_meta));
      }
      author.appendChild(copy);
      foot.appendChild(author);

      var readBtn = el('button', 'boogas-polaroid__sku-link');
      readBtn.type = 'button';
      readBtn.setAttribute('data-story-open', story.id);
      readBtn.appendChild(el('span', '', 'Read'));
      readBtn.appendChild(makeArrowSvg(13));
      foot.appendChild(readBtn);

      article.appendChild(foot);
      slide.appendChild(article);
      return slide;
    }

    renderTrack() {
      if (!this.track || !this.primarySet) return;
      var oldClone = this.track.querySelector('[data-stories-set="clone"]');
      if (oldClone) oldClone.remove();

      var matched = this.getFilteredStories(this.activeRule, this.displayOrder);
      var visible = matched.slice(0, MAX_TRACK_CARDS);

      this.primarySet.innerHTML = '';

      if (this.emptyEl) {
        this.emptyEl.hidden = matched.length > 0;
      }
      this.track.hidden = matched.length === 0;

      var self = this;
      visible.forEach(function (story, idx) {
        self.primarySet.appendChild(self.buildPolaroidSlide(story, idx));
      });

      if (this.windowNote) {
        if (matched.length > MAX_TRACK_CARDS) {
          this.windowNote.textContent =
            'Showing ' + visible.length + ' of ' + matched.length + ' · Shuffle for more';
          this.windowNote.hidden = false;
        } else {
          this.windowNote.textContent = '';
          this.windowNote.hidden = true;
        }
      }

      if (this.autoGlide && !this.reducedMotion && visible.length >= 3) {
        var clone = this.primarySet.cloneNode(true);
        clone.setAttribute('data-stories-set', 'clone');
        clone.setAttribute('aria-hidden', 'true');
        clone.querySelectorAll('a, button').forEach(function (node) {
          node.setAttribute('tabindex', '-1');
        });
        this.track.appendChild(clone);
      }

      this.track.scrollLeft = 0;
      this.floatScroll = 0;
    }

    openDrawerShell(trigger) {
      if (!this.drawer) return;
      if (this.drawer.hidden) {
        this._lastDrawerTrigger = trigger || document.activeElement || null;
      }
      this.drawer.hidden = false;
      document.body.style.overflow = 'hidden';
    }

    closeDrawer() {
      if (!this.drawer || this.drawer.hidden) return;
      this.drawer.hidden = true;
      if (!this.modal || this.modal.hidden) {
        document.body.style.overflow = '';
      }
      if (this._lastDrawerTrigger && this._lastDrawerTrigger.focus) {
        this._lastDrawerTrigger.focus();
        this._lastDrawerTrigger = null;
      }
    }

    openStoryReader(storyId, trigger) {
      if (!this.drawer || !this.drawerBody) return;
      var pool = this.getFilteredStories(this.activeRule, this.allStories);
      var idx = -1;
      for (var i = 0; i < pool.length; i++) {
        if (pool[i].id === storyId) { idx = i; break; }
      }
      if (idx === -1) {
        pool = this.allStories.slice();
        for (var j = 0; j < pool.length; j++) {
          if (pool[j].id === storyId) { idx = j; break; }
        }
      }
      if (idx === -1) return;

      var story = pool[idx];
      var self = this;

      if (this.drawerTitle) {
        this.drawerTitle.textContent = story.author_name + ' - Story';
      }

      this.drawerBody.innerHTML = '';

      var topBar = el('div', 'boogas-story-reader__topbar');
      var backBtn = el('button', 'boogas-text-link boogas-story-reader__back', '← All stories (' + this.allStories.length + ')');
      backBtn.type = 'button';
      backBtn.addEventListener('click', function () {
        self.openArchiveDrawer(backBtn);
      });
      topBar.appendChild(backBtn);
      topBar.appendChild(el('span', 'boogas-story-reader__pos', (idx + 1) + ' / ' + pool.length));
      this.drawerBody.appendChild(topBar);

      var media = el('div', 'boogas-story-reader__media');
      var img = el('img', 'boogas-story-reader__img');
      img.src = story.photo;
      img.alt = story.author_name + ' - ' + story.headline;
      img.width = 960;
      img.height = 720;
      img.setAttribute('draggable', 'false');
      media.appendChild(img);
      media.appendChild(el('span', 'boogas-pill-tag boogas-pill-tag--yellow boogas-story-reader__rule-pill', story.rule_badge));
      this.drawerBody.appendChild(media);

      var metaRow = el('div', 'boogas-story-reader__badges');
      if (story.rule_label) {
        metaRow.appendChild(el('span', 'boogas-polaroid__badge', story.rule_label));
      }
      if (story.habit) {
        metaRow.appendChild(el('span', 'boogas-story-card__habit', story.habit));
      }
      this.drawerBody.appendChild(metaRow);

      this.drawerBody.appendChild(el('h3', 'boogas-display boogas-display--md boogas-story-reader__title', story.headline));
      if (story.quote) {
        this.drawerBody.appendChild(el('blockquote', 'boogas-story-reader__quote', '"' + story.quote + '"'));
      }

      var authorCard = el('div', 'boogas-story-reader__author');
      if (story.avatar_image) {
        var avImg = el('img', 'boogas-story-card__avatar-img');
        avImg.src = story.avatar_image;
        avImg.alt = story.author_name;
        avImg.width = 40;
        avImg.height = 40;
        avImg.setAttribute('draggable', 'false');
        authorCard.appendChild(avImg);
      } else {
        var av = el('span', 'boogas-story-card__avatar', story.initials || getInitials(story.author_name));
        av.setAttribute('aria-hidden', 'true');
        authorCard.appendChild(av);
      }
      var authorCopy = el('div');
      authorCopy.appendChild(el('div', 'boogas-story-card__name', story.author_name));
      if (story.author_meta) {
        authorCopy.appendChild(el('div', 'boogas-story-card__meta', story.author_meta));
      }
      authorCard.appendChild(authorCopy);
      this.drawerBody.appendChild(authorCard);

      if (pool.length > 1) {
        var nav = el('div', 'boogas-story-reader__nav');
        var prevStory = pool[(idx - 1 + pool.length) % pool.length];
        var nextStory = pool[(idx + 1) % pool.length];

        var pBtn = el('button', 'boogas-btn boogas-stories-browse-btn', '← Prev');
        pBtn.type = 'button';
        pBtn.addEventListener('click', function () {
          self.openStoryReader(prevStory.id);
        });

        var nBtn = el('button', 'boogas-btn boogas-stories-browse-btn', 'Next →');
        nBtn.type = 'button';
        nBtn.addEventListener('click', function () {
          self.openStoryReader(nextStory.id);
        });

        nav.appendChild(pBtn);
        nav.appendChild(nBtn);
        this.drawerBody.appendChild(nav);
      }

      if (this.modal) {
        var shareBtn = el('button', 'boogas-btn boogas-btn--yellow boogas-btn--full', 'Share your story');
        shareBtn.type = 'button';
        shareBtn.addEventListener('click', function () {
          self.closeDrawer();
          self.openModal(trigger || self.browseBtn);
        });
        this.drawerBody.appendChild(shareBtn);
      }

      this.openDrawerShell(trigger);
      this.drawerBody.scrollTop = 0;
    }

    openArchiveDrawer(trigger) {
      if (!this.drawer || !this.drawerBody) return;
      var self = this;

      if (this.drawerTitle) {
        this.drawerTitle.textContent = 'All Stories (' + this.allStories.length + ')';
      }

      this.archiveRule = this.activeRule;
      this.archiveLimit = ARCHIVE_PAGE_SIZE;
      this.drawerBody.innerHTML = '';

      var searchWrap = el('div', 'boogas-story-archive__controls');
      var searchInput = el('input', 'boogas-story-archive__search');
      searchInput.type = 'search';
      searchInput.value = this.archiveQuery;
      searchInput.placeholder = 'Search by city, name, habit, or quote...';
      searchInput.setAttribute('aria-label', 'Search stories');
      searchWrap.appendChild(searchInput);

      var chipsRow = el('div', 'boogas-stories-filters boogas-story-archive__filters');
      chipsRow.setAttribute('role', 'group');
      chipsRow.setAttribute('aria-label', 'Filter archive by rule');
      var archiveChipBtns = [];

      var statusLine = el('div', 'boogas-story-archive__status');
      var listWrap = el('div', 'boogas-story-archive__list');
      var loadMoreBtn = el('button', 'boogas-btn boogas-btn--full boogas-story-archive__more');
      loadMoreBtn.type = 'button';

      function renderArchiveList() {
        var matched = self.getArchiveFilteredStories();
        var shown = matched.slice(0, self.archiveLimit);
        statusLine.textContent = 'Showing ' + shown.length + ' of ' + matched.length + ' stories';

        listWrap.innerHTML = '';
        if (!matched.length) {
          var empty = el('p', 'boogas-story-archive__empty', 'No stories match your search. Try another keyword or rule.');
          listWrap.appendChild(empty);
          loadMoreBtn.hidden = true;
          return;
        }

        shown.forEach(function (story) {
          var row = el('button', 'boogas-story-archive-item');
          row.type = 'button';
          row.addEventListener('click', function () {
            self.openStoryReader(story.id, row);
          });

          var thumb = el('img', 'boogas-story-archive-item__img');
          thumb.src = story.photo;
          thumb.alt = story.author_name + ' - ' + story.headline;
          thumb.width = 72;
          thumb.height = 54;
          thumb.loading = 'lazy';
          thumb.setAttribute('draggable', 'false');
          row.appendChild(thumb);

          var content = el('div', 'boogas-story-archive-item__copy');
          var headRow = el('div', 'boogas-story-archive-item__head');
          headRow.appendChild(el('span', 'boogas-pill-tag boogas-pill-tag--yellow boogas-story-archive-item__pill', story.rule_badge));
          if (story.author_meta) {
            headRow.appendChild(el('span', 'boogas-story-archive-item__meta', story.author_name + ' · ' + story.author_meta));
          } else {
            headRow.appendChild(el('span', 'boogas-story-archive-item__meta', story.author_name));
          }
          content.appendChild(headRow);
          content.appendChild(el('h3', 'boogas-story-archive-item__title', story.headline));
          if (story.quote) {
            content.appendChild(el('p', 'boogas-story-archive-item__quote', '"' + story.quote + '"'));
          }
          row.appendChild(content);
          listWrap.appendChild(row);
        });

        var remaining = matched.length - shown.length;
        if (remaining > 0) {
          loadMoreBtn.textContent = 'Load more stories (' + remaining + ' remaining)';
          loadMoreBtn.hidden = false;
        } else {
          loadMoreBtn.hidden = true;
        }
      }

      RULE_KEYS.forEach(function (key) {
        var btn = el('button', 'boogas-stories-chip' + (key === self.archiveRule ? ' is-active' : ''), RULE_CHIP_LABELS[key]);
        btn.type = 'button';
        btn.setAttribute('aria-pressed', String(key === self.archiveRule));
        btn.addEventListener('click', function () {
          self.archiveRule = key;
          self.archiveLimit = ARCHIVE_PAGE_SIZE;
          archiveChipBtns.forEach(function (b) {
            var active = b.getAttribute('data-archive-rule') === key;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });
          renderArchiveList();
        });
        btn.setAttribute('data-archive-rule', key);
        archiveChipBtns.push(btn);
        chipsRow.appendChild(btn);
      });

      searchInput.addEventListener('input', function () {
        self.archiveQuery = searchInput.value;
        self.archiveLimit = ARCHIVE_PAGE_SIZE;
        renderArchiveList();
      });

      loadMoreBtn.addEventListener('click', function () {
        self.archiveLimit += ARCHIVE_PAGE_SIZE;
        renderArchiveList();
      });

      searchWrap.appendChild(chipsRow);
      searchWrap.appendChild(statusLine);
      this.drawerBody.appendChild(searchWrap);
      this.drawerBody.appendChild(listWrap);
      this.drawerBody.appendChild(loadMoreBtn);

      renderArchiveList();
      this.openDrawerShell(trigger);
      this.drawerBody.scrollTop = 0;
    }

    openModal(trigger) {
      if (!this.modal) return;
      this._lastTrigger = trigger || null;
      this.resetFormState();
      this.modal.hidden = false;
      document.body.style.overflow = 'hidden';
      var focusTarget = this.photoInput || this.headlineInput;
      if (focusTarget && focusTarget.focus) {
        focusTarget.focus();
      }
    }

    closeModal() {
      if (!this.modal) return;
      this.modal.hidden = true;
      if (!this.drawer || this.drawer.hidden) {
        document.body.style.overflow = '';
      }
      if (this._lastTrigger && this._lastTrigger.focus) {
        this._lastTrigger.focus();
      }
    }

    resetFormState() {
      if (this.form) this.form.reset();
      this.clearPhoto();
      this.setError('');
      if (this.formWrap) this.formWrap.hidden = false;
      if (this.successBox) this.successBox.hidden = true;
    }

    setError(msg) {
      if (!this.errorBox) return;
      if (!msg) {
        this.errorBox.textContent = '';
        this.errorBox.hidden = true;
        return;
      }
      this.errorBox.textContent = msg;
      this.errorBox.hidden = false;
    }

    handlePhotoFile(file) {
      var self = this;
      self.setError('');
      downscaleImageFile(file)
        .then(function (dataUrl) {
          self.photoDataUrl = dataUrl;
          if (self.photoPreview) {
            self.photoPreview.src = dataUrl;
            self.photoPreview.hidden = false;
          }
          if (self.dropzone) self.dropzone.classList.add('has-photo');
          if (self.photoRemoveBtn) self.photoRemoveBtn.hidden = false;
          if (self.photoStatus) {
            self.photoStatus.textContent = '✓ Photo attached (' + (file.name || 'image') + ')';
            self.photoStatus.classList.add('is-ready');
          }
          if (self.submitBtn) self.submitBtn.disabled = false;
        })
        .catch(function (err) {
          self.clearPhoto();
          self.setError((err && err.message) || 'Please attach a valid image file.');
        });
    }

    clearPhoto() {
      this.photoDataUrl = '';
      if (this.photoInput) this.photoInput.value = '';
      if (this.photoPreview) {
        this.photoPreview.removeAttribute('src');
        this.photoPreview.hidden = true;
      }
      if (this.dropzone) this.dropzone.classList.remove('has-photo');
      if (this.photoRemoveBtn) this.photoRemoveBtn.hidden = true;
      if (this.photoStatus) {
        this.photoStatus.textContent = 'Photo required: attach a real ritual photo to unlock posting.';
        this.photoStatus.classList.remove('is-ready');
      }
      if (this.submitBtn) this.submitBtn.disabled = true;
    }

    handleSubmit() {
      if (!this.photoDataUrl) {
        this.setError('A photo is required: attach a photo from your day before posting.');
        if (this.submitBtn) this.submitBtn.disabled = true;
        return;
      }

      var headline = String((this.headlineInput && this.headlineInput.value) || '').trim();
      var quote = String((this.quoteInput && this.quoteInput.value) || '').trim();
      var authorName = String((this.nameInput && this.nameInput.value) || '').trim();
      var authorMeta = String((this.metaInput && this.metaInput.value) || '').trim();
      var habit = String((this.habitInput && this.habitInput.value) || '').trim();
      var ruleBadge = normalizeRule((this.ruleSelect && this.ruleSelect.value) || 'RULE 02');

      if (!headline || !quote || !authorName) {
        this.setError('Please fill in your headline, short story, and name.');
        return;
      }

      var story = {
        id: 'local-' + Date.now(),
        rule_badge: ruleBadge,
        rule_label: RULE_LABELS[ruleBadge] || 'Living The Code',
        headline: headline.toUpperCase(),
        quote: quote,
        author_name: authorName,
        author_meta: authorMeta,
        habit: habit ? habit.toUpperCase() : '',
        initials: getInitials(authorName),
        avatar_image: '',
        photo: this.photoDataUrl
      };

      this.setError('');
      this.allStories.unshift(story);
      this.displayOrder.unshift(story);
      this.saveStory(story);
      this.updateCounts();
      this.setActiveRule('ALL');

      if (this.formWrap) this.formWrap.hidden = true;
      if (this.successBox) this.successBox.hidden = false;
    }

    saveStory(story) {
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        var list = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(list)) list = [];
        list.unshift(story);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 6)));
      } catch (_err) {
        /* ignore quota / privacy-mode errors */
      }
    }
  }

  customElements.define('boogas-code-stories', BoogasCodeStories);
})();
