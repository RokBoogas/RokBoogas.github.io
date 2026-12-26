/* ==========================================================================
   BOOGAS ENDLESS CAVE WALL - 2D Panning, Chalk Drawing, Placement & Badge
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_KEY = 'boogas_endless_wall_marks_v1';
  const PENDING_CLAIM_KEY = 'boogas_endless_wall_last_claim_v1';

  const ART_SVGS = {
    campfire: (c) => `<svg class="boogas-wall-mark__art" width="52" height="46" viewBox="0 0 64 56" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M31 6c5 7 9 12 8 20-1 6-5 10-10 10-6 0-10-5-9-11 1-5 4-9 6-12 0 4 2 6 4 7 0-5 1-10 1-14Z"/><path d="M13 46l37-8M14 38l35 9"/></svg>`,
    sun: (c) => `<svg class="boogas-wall-mark__art" width="50" height="46" viewBox="0 0 60 56" fill="none" stroke="${c}" stroke-width="2.3" stroke-linecap="round"><circle cx="30" cy="28" r="10"/><path d="M30 6v8M30 42v8M8 28h8M44 28h8M14 13l6 5M40 38l6 5M45 13l-6 6M20 38l-6 5"/></svg>`,
    hand: (c) => `<svg class="boogas-wall-mark__art" width="46" height="52" viewBox="0 0 56 64" fill="none" stroke="${c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M18 54v-16l-6-10c-2-3 2-5 4-2l5 8V14c0-3 4-3 4 0v14V9c0-3 4-3 4 0v19V11c0-3 4-3 4 0v17l1-13c0-3 4-2 4 1l-1 22c0 8-5 16-12 16h-7Z"/></svg>`,
    spiral: (c) => `<svg class="boogas-wall-mark__art" width="46" height="46" viewBox="0 0 56 56" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"><path d="M28 28c0-3 3-5 6-4 4 1.5 5 7 2 10-4 4-11 3-14-2-4-7-1-16 6-19 9-4 19 2 21 12"/></svg>`,
    peaks: (c) => `<svg class="boogas-wall-mark__art" width="64" height="40" viewBox="0 0 76 48" fill="none" stroke="${c}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 40 24 12l13 20 11-16 22 24"/></svg>`,
    booga: (c) => `<svg class="boogas-wall-mark__art" width="52" height="46" viewBox="0 0 64 56" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 26c1-12 10-18 19-18 10 0 17 7 17 18"/><path d="M12 24h40l-4 12H16l-4-12Z"/><path d="M22 44c5 3 14 3 19-1"/></svg>`,
    steps: (c) => `<svg class="boogas-wall-mark__art" width="46" height="44" viewBox="0 0 56 52" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"><ellipse cx="28" cy="33" rx="8" ry="11"/><circle cx="17" cy="17" r="2.2"/><circle cx="25" cy="13" r="2.2"/><circle cx="33" cy="14" r="2.2"/><circle cx="39" cy="19" r="2.2"/></svg>`
  };

  const SEEDED = [
    { num: 1, name: 'Rok', city: 'Booga Town', x: -80, y: -40, art: 'campfire', pigment: '#eab84e', tilt: -3, size: '1.3rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 2, name: 'Elena M.', city: 'Berlin', x: 165, y: -95, art: 'sun', pigment: '#ece5d3', tilt: 2.5, size: '1.1rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 3, name: 'Soren T.', city: 'Copenhagen', x: -290, y: 85, art: 'steps', pigment: '#9ec07b', tilt: -2, size: '1.75rem', font: '"Reenie Beanie", "Caveat", cursive' },
    { num: 4, name: 'Maya S.', city: 'Zurich', x: 145, y: 120, art: 'spiral', pigment: '#ece5d3', tilt: 3.5, size: '1.05rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 5, name: 'Kai N.', city: 'Tokyo', x: -310, y: -150, art: 'hand', pigment: '#d97748', tilt: -4, size: '1.2rem', font: '"Permanent Marker", "Caveat", cursive' },
    { num: 6, name: 'Mateo V.', city: 'Madrid', x: 375, y: 35, art: 'peaks', pigment: '#eab84e', tilt: 1.8, size: '1.7rem', font: '"Reenie Beanie", "Caveat", cursive' },
    { num: 7, name: 'Hanna L.', city: 'Hamburg', x: -45, y: 205, art: 'booga', pigment: '#9ec07b', tilt: -2.4, size: '1.05rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 8, name: 'Tomasz K.', city: 'Warsaw', x: -490, y: -20, art: 'campfire', pigment: '#ece5d3', tilt: 2.9, size: '1.1rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 9, name: 'Claire D.', city: 'Lyon', x: 430, y: -195, art: 'hand', pigment: '#d97748', tilt: -3.2, size: '1.65rem', font: '"Reenie Beanie", "Caveat", cursive' },
    { num: 10, name: 'Nadia P.', city: 'Amsterdam', x: -195, y: -295, art: 'sun', pigment: '#eab84e', tilt: 2.1, size: '1.05rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 11, name: 'Lukas R.', city: 'Lisbon', x: 255, y: 270, art: 'spiral', pigment: '#b8b5ab', tilt: -1.7, size: '1.15rem', font: '"Permanent Marker", "Caveat", cursive' },
    { num: 12, name: 'Sofia G.', city: 'Milan', x: -450, y: 235, art: 'peaks', pigment: '#ece5d3', tilt: 3.1, size: '1.65rem', font: '"Reenie Beanie", "Caveat", cursive' },
    { num: 13, name: 'Benny H.', city: 'London', x: 585, y: 170, art: 'steps', pigment: '#9ec07b', tilt: -2.8, size: '1.05rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 14, name: 'Zoe K.', city: 'Melbourne', x: 85, y: -285, art: 'booga', pigment: '#ece5d3', tilt: 1.6, size: '1.7rem', font: '"Reenie Beanie", "Caveat", cursive' },
    { num: 15, name: 'Noah B.', city: 'Toronto', x: -640, y: -195, art: 'sun', pigment: '#eab84e', tilt: -3.5, size: '1.1rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 16, name: 'Nina V.', city: 'Ljubljana', x: -245, y: 345, art: 'hand', pigment: '#d97748', tilt: 2.2, size: '1.1rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 17, name: 'Mina C.', city: 'Seoul', x: 645, y: -115, art: 'campfire', pigment: '#ece5d3', tilt: -2.1, size: '1.65rem', font: '"Reenie Beanie", "Caveat", cursive' },
    { num: 18, name: 'Hugo R.', city: 'Barcelona', x: 465, y: 365, art: 'peaks', pigment: '#eab84e', tilt: 2.7, size: '1.05rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 19, name: 'Ada P.', city: 'Vienna', x: -670, y: 135, art: 'spiral', pigment: '#9ec07b', tilt: -1.5, size: '1.7rem', font: '"Reenie Beanie", "Caveat", cursive' },
    { num: 20, name: 'Theo G.', city: 'Paris', x: -10, y: -440, art: 'hand', pigment: '#ece5d3', tilt: 3.4, size: '1.15rem', font: '"Permanent Marker", "Caveat", cursive' },
    { num: 21, name: 'Ida M.', city: 'Oslo', x: 315, y: -380, art: 'steps', pigment: '#b8b5ab', tilt: -2.6, size: '1.05rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 22, name: 'Sam W.', city: 'Austin', x: -490, y: -360, art: 'booga', pigment: '#d97748', tilt: 2.0, size: '1.1rem', font: '"Rock Salt", "Caveat", cursive' },
    { num: 23, name: 'Liv S.', city: 'Reykjavik', x: 15, y: 425, art: 'sun', pigment: '#ece5d3', tilt: -2.3, size: '1.65rem', font: '"Reenie Beanie", "Caveat", cursive' },
    { num: 24, name: 'Max D.', city: 'Brooklyn', x: 760, y: 35, art: 'campfire', pigment: '#eab84e', tilt: 1.9, size: '1.05rem', font: '"Rock Salt", "Caveat", cursive' }
  ];
  window.BOOGAS_WALL_SEEDED = SEEDED;

  function ensureCaveFonts() {
    if (document.querySelector('link[href*="Rock+Salt"]')) return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Permanent+Marker&family=Reenie+Beanie&family=Rock+Salt&display=swap';
    document.head.appendChild(link);
  }

  class BoogasEndlessWall extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound === 'true') return;
      this.dataset.bound = 'true';
      ensureCaveFonts();

      this.viewport = this.querySelector('[data-wall-viewport]');
      this.rockLayer = this.querySelector('[data-wall-rock]');
      this.world = this.querySelector('[data-wall-world]');
      this.torch = this.querySelector('[data-wall-torch]');
      this.coordsHud = this.querySelector('[data-wall-coords]');
      this.countHud = this.querySelector('[data-wall-count]');
      this.torchBtn = this.querySelector('[data-wall-torch-btn]');
      this.findOpenBtn = this.querySelector('[data-wall-open-btn]');
      this.centerBtn = this.querySelector('[data-wall-center-btn]');
      this.fullscreenBtn = this.querySelector('[data-wall-fullscreen-btn]');
      this.inspSig = this.querySelector('[data-wall-insp-sig]');
      this.inspMeta = this.querySelector('[data-wall-insp-meta]');
      this.openStudioBtn = this.querySelector('[data-wall-carve-btn]');

      this.backdrop = this.querySelector('[data-wall-backdrop]');
      this.closeStudioBtn = this.querySelector('[data-wall-close]');
      this.stepDraw = this.querySelector('[data-wall-step-draw]');
      this.stepClaim = this.querySelector('[data-wall-step-claim]');
      this.stepDone = this.querySelector('[data-wall-step-done]');
      this.drawCanvas = this.querySelector('[data-wall-canvas]');
      this.canvasHint = this.querySelector('[data-wall-canvas-hint]');
      this.nameInput = this.querySelector('[data-wall-name]');
      this.cityInput = this.querySelector('[data-wall-city]');
      this.pickSpotBtn = this.querySelector('[data-wall-pick]');
      this.undoBtn = this.querySelector('[data-wall-undo]');
      this.clearBtn = this.querySelector('[data-wall-clear]');

      this.placeBanner = this.querySelector('[data-wall-place-banner]');
      this.backToDrawBtn = this.querySelector('[data-wall-back-draw]');
      this.cancelPlaceBtn = this.querySelector('[data-wall-cancel-place]');
      this.ghost = this.querySelector('[data-wall-ghost]');
      this.ghostImg = this.querySelector('[data-wall-ghost-img]');
      this.ghostText = this.querySelector('[data-wall-ghost-text]');

      this.claimForm = this.backdrop ? this.backdrop.querySelector('form') : null;
      this.formState = this.backdrop ? this.backdrop.querySelector('[data-wall-form-state]') : null;
      this.claimEmail = this.querySelector('[data-wall-email]');
      this.claimTags = this.querySelector('[data-wall-tags]');
      this.claimNote = this.querySelector('[data-wall-note]');
      this.placedCoordsText = this.querySelector('[data-wall-placed-copy]');
      this.confirmedSigText = this.querySelector('[data-wall-done-sig]');
      this.confirmedCoordsText = this.querySelector('[data-wall-done-copy]');
      this.viewMapBtn = this.querySelector('[data-wall-view-map]');
      this.exploreBtn = this.querySelector('[data-wall-explore]');

      this.customMarks = this.loadMarks();
      this.panX = 0;
      this.panY = 0;
      this.dragging = false;
      this.dragMoved = 0;
      this.lastClientX = 0;
      this.lastClientY = 0;
      this.placingMode = false;
      this.pendingMark = null;
      this.lastPlacedWorld = null;
      this.lastConfirmedCity = 'Booga Town';

      this.pigment = '#ece5d3';
      this.strokeWeight = 4.5;
      this.strokes = [];
      this.currentStroke = null;
      this.drawing = false;

      if (this.drawCanvas) {
        this.ctx = this.drawCanvas.getContext('2d');
      }

      this.portalBackdrop();
      this.renderMarks(1);
      this.applyCamera();
      this.bindViewport();
      this.bindStudio();
      this.checkShopifyPostedState();
    }

    portalBackdrop() {
      const root = document.querySelector('[data-boogas-overlay-root]');
      if (!root || !this.backdrop) return;
      root.querySelectorAll('[data-wall-backdrop]').forEach((dupe) => dupe.remove());
      root.appendChild(this.backdrop);
    }

    loadMarks() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw) || [];
      } catch { /* ignore */ }
      return [];
    }

    saveMarks() {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.customMarks));
      } catch { /* ignore */ }
      window.dispatchEvent(new CustomEvent('boogas:wall:change', {
        detail: {
          customMarks: this.customMarks,
          lastMark: this.lastPlacedWorld
        }
      }));
    }

    applyCamera() {
      if (!this.world || !this.rockLayer || !this.coordsHud) return;
      this.world.style.transform = `translate3d(${this.panX.toFixed(1)}px, ${this.panY.toFixed(1)}px, 0)`;
      this.rockLayer.style.backgroundPosition = `${this.panX.toFixed(1)}px ${this.panY.toFixed(1)}px`;
      this.coordsHud.textContent = `X: ${Math.round(-this.panX)} · Y: ${Math.round(-this.panY)}`;
    }

    glideTo(targetX, targetY) {
      const startX = this.panX;
      const startY = this.panY;
      const startTime = performance.now();
      const dur = 420;
      const step = (now) => {
        const t = Math.min(1, (now - startTime) / dur);
        const ease = 1 - Math.pow(1 - t, 3);
        this.panX = startX + (targetX - startX) * ease;
        this.panY = startY + (targetY - startY) * ease;
        this.applyCamera();
        if (t < 1) window.requestAnimationFrame(step);
      };
      window.requestAnimationFrame(step);
    }

    inspectMark(entry, el) {
      if (!this.world || !this.inspSig || !this.inspMeta) return;
      this.world.querySelectorAll('.boogas-wall-mark.is-selected').forEach((n) => n.classList.remove('is-selected'));
      if (el) el.classList.add('is-selected');
      this.inspSig.textContent = entry.name || 'Chalk Sketch';
      this.inspSig.style.color = entry.pigment || '#f5d254';
      this.inspMeta.textContent = `#${String(entry.num).padStart(3, '0')} · X: ${Math.round(entry.x)} Y: ${Math.round(entry.y)} · ${(entry.city || 'BOOGA TOWN').toUpperCase()} · B. 01 FOUNDER · BADGE ✓`;
    }

    renderMarks(selectNum) {
      if (!this.world || !this.countHud) return;
      this.world.innerHTML = '';
      const all = [...SEEDED, ...this.customMarks];
      this.countHud.textContent = `${all.length} MARKS ON THE WALL`;

      all.forEach((m) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `boogas-wall-mark${m.yours ? ' is-yours' : ''}`;
        btn.style.left = `${m.x}px`;
        btn.style.top = `${m.y}px`;
        btn.style.setProperty('--tilt', `${m.tilt || 0}deg`);
        btn.style.setProperty('--pigment', m.pigment || '#ece5d3');
        btn.style.setProperty('--font', m.font || '"Rock Salt", "Caveat", cursive');
        btn.style.setProperty('--size', m.size || '1.15rem');

        if (m.imgData) {
          const img = document.createElement('img');
          img.className = 'boogas-wall-mark__art';
          img.src = m.imgData;
          img.alt = '';
          btn.appendChild(img);
        } else if (m.art && ART_SVGS[m.art]) {
          btn.insertAdjacentHTML('beforeend', ART_SVGS[m.art](m.pigment || '#ece5d3'));
        }

        if (m.name) {
          const span = document.createElement('span');
          span.className = 'boogas-wall-mark__sig';
          span.textContent = m.name;
          btn.appendChild(span);
        }

        btn.addEventListener('click', (e) => {
          if (this.placingMode) return;
          e.stopPropagation();
          this.inspectMark(m, btn);
        });
        btn.addEventListener('mouseenter', () => {
          if (!this.placingMode) this.inspectMark(m, btn);
        });

        this.world.appendChild(btn);
        if (selectNum === m.num) this.inspectMark(m, btn);
      });
    }

    bindViewport() {
      if (!this.viewport) return;

      this.viewport.addEventListener('pointerdown', (e) => {
        if (e.target.closest('[data-wall-hud], [data-wall-place-banner]')) return;
        this.dragging = true;
        this.dragMoved = 0;
        this.lastClientX = e.clientX;
        this.lastClientY = e.clientY;
        this.viewport.classList.add('is-dragging');
        this.viewport.setPointerCapture(e.pointerId);
      });

      this.viewport.addEventListener('pointermove', (e) => {
        const rect = this.viewport.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width) * 100;
        const my = ((e.clientY - rect.top) / rect.height) * 100;
        if (this.torch) {
          this.torch.style.setProperty('--mx', `${mx.toFixed(1)}%`);
          this.torch.style.setProperty('--my', `${my.toFixed(1)}%`);
        }

        if (this.placingMode && this.ghost) {
          this.ghost.style.left = `${e.clientX - rect.left}px`;
          this.ghost.style.top = `${e.clientY - rect.top}px`;
        }

        if (!this.dragging) return;
        const dx = e.clientX - this.lastClientX;
        const dy = e.clientY - this.lastClientY;
        this.dragMoved += Math.hypot(dx, dy);
        this.panX += dx;
        this.panY += dy;
        this.lastClientX = e.clientX;
        this.lastClientY = e.clientY;
        this.applyCamera();
      });

      const endPointer = (e) => {
        if (!this.dragging) return;
        this.dragging = false;
        this.viewport.classList.remove('is-dragging');

        if (this.placingMode && this.dragMoved < 8 && this.pendingMark) {
          const rect = this.viewport.getBoundingClientRect();
          const worldX = Math.round(e.clientX - rect.left - rect.width / 2 - this.panX);
          const worldY = Math.round(e.clientY - rect.top - rect.height / 2 - this.panY);
          this.stampMarkAt(worldX, worldY);
        }
      };

      this.viewport.addEventListener('pointerup', endPointer);
      this.viewport.addEventListener('pointercancel', endPointer);

      /* In fullscreen mode wheel pans the wall; otherwise normal scroll lets visitor reach sections below */
      this.viewport.addEventListener('wheel', (e) => {
        if (!this.viewport.classList.contains('is-fullscreen')) return;
        e.preventDefault();
        this.panX -= e.deltaX;
        this.panY -= e.deltaY;
        this.applyCamera();
      }, { passive: false });

      if (this.torchBtn) {
        this.torchBtn.addEventListener('click', () => {
          const on = !this.viewport.classList.contains('is-torch-on');
          this.viewport.classList.toggle('is-torch-on', on);
          this.torchBtn.setAttribute('aria-pressed', String(on));
          this.torchBtn.textContent = on ? 'Torch: ON' : 'Torch: OFF';
        });
      }

      if (this.centerBtn) {
        this.centerBtn.addEventListener('click', () => this.glideTo(0, 0));
      }

      if (this.findOpenBtn) {
        this.findOpenBtn.addEventListener('click', () => {
          const angle = Math.random() * Math.PI * 2;
          const radius = 920 + Math.random() * 260;
          this.glideTo(-Math.cos(angle) * radius, -Math.sin(angle) * radius);
        });
      }

      if (this.fullscreenBtn) {
        this.fullscreenBtn.addEventListener('click', () => {
          const isFs = !this.viewport.classList.contains('is-fullscreen');
          this.viewport.classList.toggle('is-fullscreen', isFs);
          this.fullscreenBtn.setAttribute('aria-pressed', String(isFs));
          this.fullscreenBtn.textContent = isFs ? 'Exit Full' : 'Full Screen';
        });
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          if (this.backdrop && !this.backdrop.hidden) {
            this.backdrop.hidden = true;
          } else if (this.viewport.classList.contains('is-fullscreen')) {
            this.viewport.classList.remove('is-fullscreen');
            if (this.fullscreenBtn) {
              this.fullscreenBtn.setAttribute('aria-pressed', 'false');
              this.fullscreenBtn.textContent = 'Full Screen';
            }
          }
        }
      });
    }

    resizeCanvas() {
      if (!this.drawCanvas || !this.ctx) return;
      const box = this.drawCanvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      this.drawCanvas.width = Math.max(320, Math.round(box.width * dpr));
      this.drawCanvas.height = Math.max(180, Math.round(box.height * dpr));
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.redrawCanvas();
    }

    drawChalkSegment(p1, p2, color, width) {
      if (!this.ctx) return;
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const steps = Math.max(1, Math.ceil(dist / 1.5));
      this.ctx.fillStyle = color;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = p1.x + (p2.x - p1.x) * t;
        const y = p1.y + (p2.y - p1.y) * t;
        this.ctx.globalAlpha = 0.72;
        this.ctx.beginPath();
        this.ctx.arc(x, y, width * 0.45, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.globalAlpha = 0.25;
        for (let g = 0; g < 3; g++) {
          const jx = x + (Math.random() - 0.5) * width * 1.1;
          const jy = y + (Math.random() - 0.5) * width * 1.1;
          this.ctx.fillRect(jx, jy, 1.3, 1.3);
        }
      }
      this.ctx.globalAlpha = 1;
    }

    redrawCanvas() {
      if (!this.ctx || !this.drawCanvas) return;
      this.ctx.clearRect(0, 0, this.drawCanvas.width, this.drawCanvas.height);
      this.strokes.forEach((st) => {
        for (let i = 1; i < st.points.length; i++) {
          this.drawChalkSegment(st.points[i - 1], st.points[i], st.color, st.width);
        }
      });
      if (this.canvasHint) {
        this.canvasHint.style.display = this.strokes.length > 0 ? 'none' : 'grid';
      }
    }

    canvasPt(e) {
      const r = this.drawCanvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    bindStudio() {
      if (!this.backdrop || !this.drawCanvas) return;

      this.drawCanvas.addEventListener('pointerdown', (e) => {
        this.drawing = true;
        this.drawCanvas.setPointerCapture(e.pointerId);
        const pt = this.canvasPt(e);
        this.currentStroke = { color: this.pigment, width: this.strokeWeight, points: [pt, { x: pt.x + 0.2, y: pt.y + 0.2 }] };
        this.strokes.push(this.currentStroke);
        if (this.canvasHint) this.canvasHint.style.display = 'none';
        this.drawChalkSegment(this.currentStroke.points[0], this.currentStroke.points[1], this.pigment, this.strokeWeight);
      });

      this.drawCanvas.addEventListener('pointermove', (e) => {
        if (!this.drawing || !this.currentStroke) return;
        const pt = this.canvasPt(e);
        const prev = this.currentStroke.points[this.currentStroke.points.length - 1];
        this.currentStroke.points.push(pt);
        this.drawChalkSegment(prev, pt, this.currentStroke.color, this.currentStroke.width);
      });

      const stopDraw = () => {
        this.drawing = false;
        this.currentStroke = null;
      };
      this.drawCanvas.addEventListener('pointerup', stopDraw);
      this.drawCanvas.addEventListener('pointercancel', stopDraw);

      this.backdrop.querySelectorAll('[data-wall-pigment]').forEach((b) => {
        b.addEventListener('click', () => {
          this.pigment = b.dataset.wallPigment;
          this.backdrop.querySelectorAll('[data-wall-pigment]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        });
      });

      this.backdrop.querySelectorAll('[data-wall-weight]').forEach((b) => {
        b.addEventListener('click', () => {
          this.strokeWeight = Number(b.dataset.wallWeight || 4.5);
          this.backdrop.querySelectorAll('[data-wall-weight]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
        });
      });

      if (this.undoBtn) {
        this.undoBtn.addEventListener('click', () => {
          this.strokes.pop();
          this.redrawCanvas();
        });
      }

      if (this.clearBtn) {
        this.clearBtn.addEventListener('click', () => {
          this.strokes = [];
          this.redrawCanvas();
        });
      }

      if (this.openStudioBtn) {
        this.openStudioBtn.addEventListener('click', () => {
          this.stepDraw.hidden = false;
          this.stepClaim.hidden = true;
          this.stepDone.hidden = true;
          this.backdrop.hidden = false;
          window.requestAnimationFrame(() => this.resizeCanvas());
        });
      }

      if (this.closeStudioBtn) {
        this.closeStudioBtn.addEventListener('click', () => {
          this.backdrop.hidden = true;
        });
      }

      if (this.pickSpotBtn) {
        this.pickSpotBtn.addEventListener('click', () => {
          const name = (this.nameInput?.value || '').trim().slice(0, 16);
          const city = (this.cityInput?.value || '').trim().slice(0, 28) || 'Booga Town';
          const hasDrawing = this.strokes.length > 0;
          const imgData = hasDrawing ? this.drawCanvas.toDataURL('image/png') : null;

          if (!hasDrawing && !name) {
            if (this.nameInput) {
              this.nameInput.focus();
              this.nameInput.placeholder = 'Draw something or type your name...';
            }
            return;
          }

          this.pendingMark = {
            name,
            city,
            pigment: this.pigment,
            imgData,
            art: hasDrawing ? null : 'campfire',
            font: '"Rock Salt", "Caveat", cursive',
            size: '1.2rem',
            tilt: (Math.random() * 6 - 3).toFixed(1)
          };

          if (this.ghostImg) {
            if (imgData) {
              this.ghostImg.src = imgData;
              this.ghostImg.style.display = 'block';
            } else {
              this.ghostImg.style.display = 'none';
            }
          }
          if (this.ghostText) {
            this.ghostText.textContent = name;
            this.ghostText.style.color = this.pigment;
          }

          this.backdrop.hidden = true;
          this.placingMode = true;
          this.viewport.classList.add('is-placing');
          if (this.placeBanner) this.placeBanner.hidden = false;
          if (this.ghost) {
            this.ghost.hidden = false;
            this.ghost.style.left = '50%';
            this.ghost.style.top = '50%';
          }
        });
      }

      if (this.backToDrawBtn) {
        this.backToDrawBtn.addEventListener('click', () => {
          this.exitPlacement();
          this.backdrop.hidden = false;
          window.requestAnimationFrame(() => this.resizeCanvas());
        });
      }

      if (this.cancelPlaceBtn) {
        this.cancelPlaceBtn.addEventListener('click', () => {
          this.exitPlacement();
          this.pendingMark = null;
        });
      }

      if (this.claimForm) {
        this.claimForm.addEventListener('submit', (e) => {
          const email = (this.claimEmail?.value || '').trim();
          if (!email) return;

          const sigLabel = this.lastPlacedWorld?.name || 'Hand-Drawn Mark';
          const cityLabel = this.lastPlacedWorld?.city || 'Booga Town';
          const coordsX = this.lastPlacedWorld?.x ?? 0;
          const coordsY = this.lastPlacedWorld?.y ?? 0;

          if (this.claimTags) {
            this.claimTags.value = 'boogas-insiders,cave-wall,bounce-01-badge';
          }
          if (this.claimNote) {
            this.claimNote.value = `Cave Wall Mark: ${sigLabel} | City: ${cityLabel} | Coords: X:${coordsX} Y:${coordsY}`;
          }

          try {
            window.localStorage.setItem(PENDING_CLAIM_KEY, JSON.stringify({
              email,
              sig: sigLabel,
              city: cityLabel,
              x: coordsX,
              y: coordsY
            }));
          } catch { /* ignore */ }

          if (this.claimForm.getAttribute('action') === '/preview-noop') {
            e.preventDefault();
            this.showDoneStep(email, sigLabel, coordsX, coordsY, cityLabel);
          }
        });
      }

      if (this.viewMapBtn) {
        this.viewMapBtn.addEventListener('click', () => {
          this.backdrop.hidden = true;
          const mapEl = document.getElementById('boogas-world-map');
          if (mapEl) {
            mapEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          const targetCity = this.lastConfirmedCity || this.lastPlacedWorld?.city || 'Booga Town';
          window.dispatchEvent(new CustomEvent('boogas:map:focus-city', {
            detail: { city: targetCity, highlightYours: true }
          }));
        });
      }

      if (this.exploreBtn) {
        this.exploreBtn.addEventListener('click', () => {
          this.backdrop.hidden = true;
        });
      }

      window.addEventListener('boogas:wall:open-carve', (e) => {
        const wallSection = document.getElementById('cave-wall');
        if (wallSection) {
          wallSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        if (e.detail?.city && this.cityInput) {
          this.cityInput.value = String(e.detail.city).slice(0, 28);
        }
        this.stepDraw.hidden = false;
        this.stepClaim.hidden = true;
        this.stepDone.hidden = true;
        this.backdrop.hidden = false;
        window.requestAnimationFrame(() => {
          this.resizeCanvas();
          if (this.nameInput) this.nameInput.focus();
        });
      });
    }

    exitPlacement() {
      this.placingMode = false;
      if (this.viewport) this.viewport.classList.remove('is-placing');
      if (this.placeBanner) this.placeBanner.hidden = true;
      if (this.ghost) this.ghost.hidden = true;
    }

    stampMarkAt(worldX, worldY) {
      const nextNum = SEEDED.length + this.customMarks.length + 1;
      const finalMark = {
        ...this.pendingMark,
        num: nextNum,
        x: worldX,
        y: worldY,
        yours: true
      };
      this.customMarks.push(finalMark);
      this.lastPlacedWorld = finalMark;
      this.saveMarks();
      this.renderMarks(nextNum);
      this.exitPlacement();

      if (this.placedCoordsText) {
        this.placedCoordsText.textContent = `Carved at X: ${worldX} · Y: ${worldY} (${finalMark.city}). Drop your email to claim your B. 01 Cave Wall Badge and lock your city pin on the World Map.`;
      }
      this.stepDraw.hidden = true;
      this.stepClaim.hidden = false;
      this.stepDone.hidden = true;
      this.backdrop.hidden = false;
      if (this.claimEmail) this.claimEmail.focus();
    }

    showDoneStep(email, sig, x, y, city) {
      this.stepDraw.hidden = true;
      this.stepClaim.hidden = true;
      this.stepDone.hidden = false;
      this.lastConfirmedCity = city || this.lastPlacedWorld?.city || 'Booga Town';
      if (this.confirmedSigText) this.confirmedSigText.textContent = sig || 'Hand-Drawn Mark';
      if (this.confirmedCoordsText) {
        this.confirmedCoordsText.textContent = `BOOGAS account created for ${email}. Your mark is saved at X: ${x} · Y: ${y} and pinned in ${this.lastConfirmedCity} on the BOOGAS World Map.`;
      }
    }

    checkShopifyPostedState() {
      if (!this.formState || this.formState.dataset.posted !== 'true') return;
      let saved = null;
      try {
        const raw = window.localStorage.getItem(PENDING_CLAIM_KEY);
        if (raw) saved = JSON.parse(raw);
      } catch { saved = null; }
      this.showDoneStep(
        saved?.email || 'your email',
        saved?.sig || 'B. 01 Mark',
        saved?.x ?? 0,
        saved?.y ?? 0,
        saved?.city || 'Booga Town'
      );
      this.backdrop.hidden = false;
    }
  }

  if (!customElements.get('boogas-endless-wall')) {
    customElements.define('boogas-endless-wall', BoogasEndlessWall);
  }
})();
