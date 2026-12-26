/* ==========================================================================
   BOOGAS WEB STUDIO - Exact Interactive Header Campfire, Ledge & Nomad Stage
   Verbatim port of CugetX/BoogaLightDark/index.html adapted for Shopify OS 2.0
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_MODE = 'boogas_mode';
  let activeCleanup = null;

  const safeStorage = {
    set(key, val) {
      try { window.localStorage.setItem(key, val); } catch { /* ignore */ }
    }
  };

  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rgb = (h) => h.match(/[a-f\d]{2}/gi).map((x) => parseInt(x, 16));
  const mix = (a, b, t) => {
    const ca = rgb(a);
    const cb = rgb(b);
    return 'rgb(' + ca.map((x, i) => Math.round(x + (cb[i] - x) * t)).join(',') + ')';
  };
  const mixHex = (a, b, t) => {
    const ca = rgb(a);
    const cb = rgb(b);
    return '#' + ca.map((x, i) => clamp(Math.round(x + (cb[i] - x) * t), 0, 255).toString(16).padStart(2, '0')).join('');
  };

  const PUPPET_SCALE = 750 / 1150;
  const svgPivot = (px1150, py1150, deg = 0, dx1150 = 0, dy1150 = 0) => {
    const px = px1150 * PUPPET_SCALE;
    const py = py1150 * PUPPET_SCALE;
    const dx = dx1150 * PUPPET_SCALE;
    const dy = dy1150 * PUPPET_SCALE;
    return `translate(${(px + dx).toFixed(2)} ${(py + dy).toFixed(2)}) rotate(${deg.toFixed(2)}) translate(${(-px).toFixed(2)} ${(-py).toFixed(2)})`;
  };

  const TOKEN_PAIRS = [
    ['--boogas-surface',      'F1F2EC', '151515'],
    ['--boogas-surface-alt',  'E4E9DB', '1E211E'],
    ['--boogas-surface-warm', 'FBEFE1', '232621'],
    ['--boogas-card',         'FFFFFF', '222621'],
    ['--boogas-card-sage',    'DCE8CF', '2E3A29'],
    ['--boogas-ink',          '151515', 'F1F2EC'],
    ['--boogas-ink-muted',    '454940', 'C9CFC3'],
    ['--boogas-border-ink',   '151515', '9AAD91']
  ];

  function syncPageTokens(dark, remember) {
    const root = document.documentElement;
    const isNight = dark > 0.5;
    if (dark <= 0.01 || dark >= 0.99) {
      delete root.dataset.boogasDusk;
      for (const [prop] of TOKEN_PAIRS) root.style.removeProperty(prop);
    } else {
      root.dataset.boogasDusk = 'true';
      for (const [prop, dayHex, nightHex] of TOKEN_PAIRS) {
        root.style.setProperty(prop, mixHex(dayHex, nightHex, dark));
      }
    }

    const modeStr = isNight ? 'night' : 'day';
    if (root.getAttribute('data-boogas-mode') !== modeStr) {
      root.setAttribute('data-boogas-mode', modeStr);
    }
    const metaTheme = document.querySelector('meta[data-boogas-theme-color]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isNight ? '#151515' : '#F1F2EC');
    }
    if (remember) safeStorage.set(STORAGE_MODE, modeStr);
  }

  function mount() {
    if (typeof activeCleanup === 'function') {
      activeCleanup();
      activeCleanup = null;
    }

    const header = document.querySelector('.boogas-header');
    const stage = header ? header.querySelector('[data-sun-stage]') : null;
    const assetsEl = header ? header.querySelector('[data-boogas-sun-assets]') : null;
    if (!header || !stage || !assetsEl) return;

    let assets = {};
    try {
      assets = JSON.parse(assetsEl.textContent || '{}');
    } catch {
      assets = {};
    }
    const sp = (k) => assets[k] || '';

    // Preload all sprites used during animation ticks (hit visemes & scratch forearms)
    ['viseme_Ee', 'viseme_Ah', 'viseme_Surprised', 'rforearm_open', 'rforearm_scratch', 'lforearm_open', 'lforearm_scratch'].forEach((k) => {
      if (assets[k]) {
        const pre = new window.Image();
        pre.src = assets[k];
      }
    });

    stage.innerHTML = `
      <svg class="boogas-stage-svg" viewBox="0 0 142 108" aria-hidden="true">
        <defs>
          <clipPath id="skyStageClip">
            <rect x="-30" y="-80" width="202" height="188"/>
          </clipPath>

          <radialGradient id="daySkyAura" cx="50%" cy="54%" r="54%">
            <stop offset="0%" stop-color="#8fd3ff" stop-opacity="0.44"/>
            <stop offset="52%" stop-color="#cdeaff" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#eee6d6" stop-opacity="0"/>
          </radialGradient>

          <radialGradient id="duskSkyAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ff9a44" stop-opacity="0.52"/>
            <stop offset="58%" stop-color="#e05a36" stop-opacity="0.16"/>
            <stop offset="100%" stop-color="#20221f" stop-opacity="0"/>
          </radialGradient>

          <radialGradient id="nightSkyAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#2b3566" stop-opacity="0.55"/>
            <stop offset="58%" stop-color="#1d2238" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#20221f" stop-opacity="0"/>
          </radialGradient>

          <radialGradient id="sunOuterBloom" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffc83b" stop-opacity="0.50"/>
            <stop offset="45%" stop-color="#ff9a24" stop-opacity="0.20"/>
            <stop offset="78%" stop-color="#ff7b18" stop-opacity="0.06"/>
            <stop offset="100%" stop-color="#ff6200" stop-opacity="0"/>
          </radialGradient>

          <linearGradient id="sunFillGrad" x1="18%" y1="14%" x2="84%" y2="86%">
            <stop offset="0%" stop-color="#FFF275"/>
            <stop offset="48%" stop-color="#FFB929"/>
            <stop offset="100%" stop-color="#FF7619"/>
          </linearGradient>

          <filter id="moonCrescentGlow" x="-70%" y="-70%" width="240%" height="240%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="11" result="moonBlur"/>
            <feComponentTransfer in="moonBlur" result="softMoonBlur">
              <feFuncA type="linear" slope="0.52"/>
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="softMoonBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>

          <linearGradient id="animMoonFill" x1="18%" y1="82%" x2="84%" y2="14%">
            <stop offset="0%" stop-color="#525CC7"/>
            <stop offset="22%" stop-color="#525CC7"/>
            <stop offset="100%" stop-color="#ADEEFF"/>
          </linearGradient>

          <filter id="starGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.45" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>

          <radialGradient id="fireGroundGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ff9d3b" stop-opacity="0.72"/>
            <stop offset="48%" stop-color="#ff651c" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#ff4500" stop-opacity="0"/>
          </radialGradient>

          <linearGradient id="landGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop class="bs-land-stop-0" offset="0%" stop-color="#96b970"/>
            <stop class="bs-land-stop-1" offset="58%" stop-color="#87ab62"/>
            <stop class="bs-land-stop-2" offset="100%" stop-color="#749750"/>
          </linearGradient>

          <linearGradient id="rockBaseGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop class="bs-rock-stop-0" offset="0%" stop-color="#9e8f80"/>
            <stop class="bs-rock-stop-1" offset="100%" stop-color="#847567"/>
          </linearGradient>
        </defs>

        <g clip-path="url(#skyStageClip)">
          <ellipse class="bs-sky-day-aura" cx="71" cy="54" rx="64" ry="40" fill="url(#daySkyAura)"/>
          <ellipse class="bs-sky-dusk-aura" cx="71" cy="68" rx="68" ry="42" fill="url(#duskSkyAura)" opacity="0"/>
          <ellipse class="bs-sky-night-aura" cx="71" cy="55" rx="66" ry="42" fill="url(#nightSkyAura)" opacity="0"/>

          <g class="bs-day-details" opacity="1">
            <g class="bs-day-cloud-1" transform="translate(22, 42)">
              <path d="M -12 3 C -14.2 3, -15.5 1.6, -15.5 -0.2 C -15.5 -2.2, -13.8 -3.6, -11.6 -3.5 C -10.8 -6.8, -7.8 -8.8, -4.4 -8.2 C -2.8 -10.4, 0.8 -10.8, 3.2 -8.6 C 5.8 -9.2, 8.8 -7.4, 9.4 -4.6 C 12.2 -4.5, 14.2 -2.6, 14.2 -0.2 C 14.2 1.8, 12.4 3, 9.8 3 Z" fill="#ffffff" opacity="0.92"/>
              <path d="M -11.5 3 L 9.5 3 C 11.8 3, 13.4 2.0, 13.8 0.8 C 9.2 1.8, 3.0 1.4, -2.5 1.8 C -6.8 2.1, -9.8 1.5, -13.5 0.9 C -13.2 2.2, -12.5 3, -11.5 3 Z" fill="#d9ecfa" opacity="0.75"/>
            </g>
            <g class="bs-day-cloud-2" transform="translate(114, 38) scale(0.84)">
              <path d="M -12 3 C -14.2 3, -15.5 1.6, -15.5 -0.2 C -15.5 -2.2, -13.8 -3.6, -11.6 -3.5 C -10.8 -6.8, -7.8 -8.8, -4.4 -8.2 C -2.8 -10.4, 0.8 -10.8, 3.2 -8.6 C 5.8 -9.2, 8.8 -7.4, 9.4 -4.6 C 12.2 -4.5, 14.2 -2.6, 14.2 -0.2 C 14.2 1.8, 12.4 3, 9.8 3 Z" fill="#ffffff" opacity="0.9"/>
              <path d="M -11.5 3 L 9.5 3 C 11.8 3, 13.4 2.0, 13.8 0.8 C 9.2 1.8, 3.0 1.4, -2.5 1.8 C -6.8 2.1, -9.8 1.5, -13.5 0.9 C -13.2 2.2, -12.5 3, -11.5 3 Z" fill="#d9ecfa" opacity="0.72"/>
            </g>
            <path class="bs-day-bird-1" d="M 101 55 Q 103.5 52.5 106 54.8 Q 108.5 52.5 111 55" fill="none" stroke="#425049" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" opacity="0.75"/>
            <path class="bs-day-bird-2" d="M 114 61 Q 116 59 118 60.8 Q 120 59 122 61" fill="none" stroke="#425049" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round" opacity="0.62"/>
          </g>

          <g class="bs-night-stars" opacity="0" filter="url(#starGlow)">
            <circle class="twinkle-star" data-phase="0.0" cx="22" cy="54" r="0.65" fill="#d8eeff"/>
            <circle class="twinkle-star" data-phase="1.3" cx="31" cy="45" r="0.75" fill="#b8dcff"/>
            <circle class="twinkle-star" data-phase="2.4" cx="18" cy="68" r="0.55" fill="#d8eeff"/>
            <circle class="twinkle-star" data-phase="0.8" cx="54" cy="48" r="0.60" fill="#a8d8ff"/>
            <circle class="twinkle-star" data-phase="1.9" cx="92" cy="44" r="0.70" fill="#d8eeff"/>
            <circle class="twinkle-star" data-phase="3.1" cx="110" cy="48" r="0.80" fill="#b8dcff"/>
            <circle class="twinkle-star" data-phase="0.5" cx="122" cy="58" r="0.65" fill="#d8eeff"/>
            <circle class="twinkle-star" data-phase="2.1" cx="114" cy="70" r="0.55" fill="#a8d8ff"/>
          </g>

          <g class="bs-sun-orb" transform="translate(71, 42)">
            <g class="bs-sun-shape">
              <circle class="bs-sun-bloom" cx="0" cy="0" r="28" fill="url(#sunOuterBloom)"/>
              <circle class="bs-sun-corona" cx="0" cy="0" r="15.8" fill="#ffd95e" opacity="0.28"/>
              <circle cx="0" cy="0" r="12.5" fill="url(#sunFillGrad)"/>
            </g>
          </g>

          <g class="bs-moon-orb" transform="translate(71, 142)">
            <g class="bs-moon-shape">
              <g transform="scale(0.32) translate(-74.8, -78.5)" filter="url(#moonCrescentGlow)">
                <path d="M 104.95 50.80 Q 105.35 51.00 105.80 50.85 Q 106.30 50.70 106.50 50.30 Q 106.85 49.65 106.40 49.05 Q 100.35 41.80 91.35 38.45 Q 82.65 35.25 73.20 36.35 Q 63.60 37.45 55.50 42.75 Q 46.85 48.40 41.65 57.70 Q 33.10 72.80 37.75 89.55 Q 42.40 106.25 57.50 114.80 Q 65.00 119.05 73.65 119.95 Q 88.15 121.65 99.80 114.20 Q 110.95 107.05 113.90 95.20 Q 114.10 94.45 113.70 93.80 Q 113.30 93.15 112.55 92.95 Q 111.60 92.65 110.80 93.40 Q 106.65 97.45 100.25 99.95 Q 94.45 102.25 88.15 102.85 Q 73.05 104.25 65.85 96.60 Q 59.85 90.30 59.70 78.35 Q 59.65 69.45 64.25 62.25 Q 68.45 55.65 75.70 51.70 Q 82.70 47.85 90.45 47.55 Q 98.50 47.25 104.95 50.80 Z"
                      fill="url(#animMoonFill)"/>
              </g>
            </g>
          </g>

          <g class="bs-land-mound">
            <g class="bs-stone-ledge">
              <path d="M 4.2 108 L 6.8 102.6 L 7.2 98.2 L 134.2 98.5 L 134.8 102.8 L 137.8 108 Z" fill="url(#rockBaseGrad)"/>
              <path class="rock-dark" d="M 4.2 108 L 6.8 102.6 L 7.2 98.2 L 13.0 98.2 L 11.2 103.2 L 12.2 108 Z" fill="#78695b"/>
              <path class="rock-dark" d="M 16.5 98.2 L 22.8 98.5 L 28.5 108 L 19.2 108 L 15.8 102.5 Z" fill="#7c6d5f"/>
              <path class="rock-light" d="M 13.0 98.2 L 16.5 98.2 L 15.8 102.5 L 19.2 108 L 12.2 108 L 11.2 103.2 Z" fill="#a8998a"/>
              <path class="rock-light" d="M 27.5 101.2 L 54.8 101.8 L 53.5 104.2 L 32.0 103.6 Z" fill="#aea090"/>
              <path class="rock-dark" d="M 55.2 101.8 L 82.0 102.2 L 77.5 108 L 55.8 108 Z" fill="#7e6f61"/>
              <path class="rock-light" d="M 82.0 102.2 L 114.2 101.2 L 112.6 108 L 77.5 108 Z" fill="#a59687"/>
              <path class="rock-bevel" d="M 56.5 102.0 L 114.2 101.0 L 113.5 102.8 L 81.5 104.2 L 57.2 103.4 Z" fill="#b6a798"/>
              <path class="rock-dark" d="M 112.6 108 L 114.8 101.2 L 121.0 101.5 L 118.2 108 Z" fill="#7a6b5d"/>
              <path class="rock-light" d="M 119.5 101.5 L 126.5 101.2 L 123.5 108 L 118.2 108 Z" fill="#a69788"/>
              <path class="rock-dark" d="M 125.0 100.8 L 134.2 98.5 L 134.8 102.8 L 130.5 108 L 123.5 108 Z" fill="#766759"/>
              <path class="rock-light" d="M 134.8 102.8 L 137.8 108 L 130.5 108 Z" fill="#9c8d7e"/>
              <path class="bs-rock-overhang-shadow" d="M 7.0 98.0 L 134.3 98.4 L 134.5 100.2 C 130.5 100.5, 127.0 102.6, 123.5 103.4 C 119.5 103.8, 116.5 101.6, 113.0 101.5 C 102.0 103.2, 85.0 104.0, 66.0 104.2 C 59.5 104.4, 55.0 102.8, 46.0 103.0 C 37.5 103.2, 31.5 104.0, 25.0 103.4 C 21.0 102.6, 19.0 99.6, 14.5 99.4 C 11.0 99.2, 8.8 99.8, 7.0 99.4 Z" fill="#5e5145" opacity="0.65"/>
              <path class="rock-crevice" d="M 54.8 101.6 L 56.3 105.0 L 55.9 108 L 54.6 108 L 55.1 105.2 L 54.0 102.2 Z" fill="#4f4339"/>
              <path class="rock-crevice" d="M 115.2 100.8 L 114.2 104.6 L 112.9 108 L 111.7 108 L 113.0 104.4 L 114.1 101.2 Z" fill="#4f4339"/>
            </g>

            <path class="moss-lip" d="M 13.8 95.8 L 12.2 92.2 L 14.9 94.4 L 15.8 91.3 L 16.7 94.3 L 18.9 92.4 L 17.6 95.8 Z" fill="#688846"/>
            <path class="moss-lip" d="M 121.2 96.2 L 119.8 92.8 L 122.3 94.8 L 123.2 91.8 L 124.1 94.8 L 126.2 93.0 L 125.0 96.2 Z" fill="#688846"/>
            <path class="moss-lip" d="M 6.8 98.2 C 11.5 95.0, 24.0 92.2, 42.0 91.0 C 56.0 90.2, 86.0 90.2, 100.0 91.0 C 118.0 92.2, 130.0 95.2, 134.5 98.5 C 133.2 99.6, 131.5 99.4, 129.8 100.4 L 128.2 101.6 L 127.2 100.8 L 125.5 102.5 L 124.2 101.5 L 122.6 103.0 L 121.2 101.8 L 119.5 102.4 L 118.2 101.0 C 116.5 100.2, 114.5 99.8, 112.2 100.4 C 104.5 102.0, 92.0 102.8, 76.0 102.8 C 70.5 102.8, 67.2 103.5, 65.2 103.8 L 63.8 102.9 L 62.2 103.9 L 60.6 102.8 L 59.0 103.4 L 57.5 102.3 C 53.0 101.8, 44.5 101.8, 36.5 102.2 L 34.8 102.9 L 33.4 102.0 L 31.6 103.2 L 30.0 102.1 L 28.2 103.1 L 26.8 101.8 L 25.0 102.4 L 23.8 100.8 C 21.8 99.5, 19.8 98.4, 16.5 98.2 C 13.0 98.0, 9.5 98.8, 6.8 98.2 Z" fill="#688846"/>
            <path d="M 7.2 97.5 C 12.0 94.5, 24.5 91.8, 42.0 90.6 C 56.0 89.8, 86.0 89.8, 100.0 90.6 C 117.5 91.8, 129.5 94.6, 134.0 97.8 C 132.5 98.7, 130.8 98.6, 129.0 99.6 L 127.6 100.6 L 126.6 99.9 L 125.0 101.4 L 123.8 100.5 L 122.2 101.8 L 120.8 100.8 L 119.2 101.3 L 118.0 100.0 C 116.2 99.2, 114.2 98.9, 111.8 99.5 C 104.0 101.0, 91.8 101.8, 76.0 101.8 C 70.5 101.8, 67.2 102.4, 65.2 102.7 L 63.8 101.9 L 62.2 102.8 L 60.6 101.8 L 59.0 102.3 L 57.5 101.3 C 53.0 100.8, 44.5 100.8, 36.5 101.2 L 34.8 101.8 L 33.4 101.0 L 31.6 102.1 L 30.0 101.1 L 28.2 102.0 L 26.8 100.8 L 25.0 101.3 L 23.8 99.8 C 21.8 98.6, 19.8 97.6, 16.5 97.4 C 13.0 97.2, 9.8 98.0, 7.2 97.5 Z" fill="url(#landGrad)"/>

            <ellipse cx="89.5" cy="98.2" rx="15.5" ry="3.0" fill="#1d2814" opacity="0.18"/>
            <ellipse cx="89.5" cy="98.0" rx="11.8" ry="2.0" fill="#141c0d" opacity="0.28"/>
            <ellipse class="bs-fire-ground-glow" cx="89.5" cy="97.8" rx="20" ry="5.5" fill="url(#fireGroundGlow)" opacity="0"/>
          </g>

          <g transform="translate(48.5, 99.6) scale(0.094) translate(-355, -691)">
            <ellipse class="bs-np-shadow-outer" cx="362" cy="684" rx="136" ry="24" fill="#1d2814" opacity="0.20"/>
            <ellipse class="bs-np-shadow" cx="362" cy="683" rx="106" ry="16" fill="#141c0d" opacity="0.30"/>

            <g class="bs-np-body-mover">
              <g class="bs-np-torso-back">
                <g class="bs-np-rarm">
                  <g class="bs-np-relbow">
                    <image class="bs-np-rforearm-fist" href="${sp('rforearm')}" x="370" y="375" width="148" height="184"/>
                    <image class="bs-np-rforearm-open" href="${sp('rforearm_open')}" x="370" y="375" width="162" height="207" opacity="0"/>
                    <image class="bs-np-rforearm-scratch" href="${sp('rforearm_scratch')}" x="370" y="375" width="151" height="193" opacity="0"/>
                  </g>
                  <image href="${sp('urarm')}" x="353" y="270" width="120" height="178"/>
                </g>
              </g>

              <g class="bs-np-legs">
                <image href="${sp('lower_body')}" x="236" y="417" width="239" height="273"/>
              </g>

              <g class="bs-np-torso">
                <image href="${sp('body')}" x="200" y="236" width="288" height="291"/>
                <g class="bs-np-larm">
                  <g class="bs-np-lelbow">
                    <image class="bs-np-lforearm-fist" href="${sp('lforearm')}" x="201" y="374" width="119" height="201"/>
                    <image class="bs-np-lforearm-open" href="${sp('lforearm_open')}" x="201" y="374" width="133" height="225" opacity="0"/>
                    <image class="bs-np-lforearm-scratch" href="${sp('lforearm_scratch')}" x="201" y="374" width="126" height="207" opacity="0"/>
                  </g>
                  <image href="${sp('ularm')}" x="202" y="270" width="150" height="176"/>
                </g>

                <g class="bs-np-head">
                  <image href="${sp('head_base')}" x="328" y="170" width="143" height="180"/>
                  <image class="bs-np-eyes-open" href="${sp('eyes_open')}" x="396" y="213" width="52" height="31"/>
                  <g class="bs-np-pupils">
                    <image href="${sp('pupils')}" x="405" y="224" width="37" height="17"/>
                  </g>
                  <image class="bs-np-eyes-closed" href="${sp('eyes_closed')}" x="396" y="213" width="52" height="31" opacity="0"/>
                  <image href="${sp('nose')}" x="416" y="234" width="39" height="32"/>
                  <image class="bs-np-mouth" href="${sp('viseme_Closed')}" x="389" y="257" width="71" height="20"/>
                  <g class="bs-np-brows">
                    <image href="${sp('brows')}" x="381" y="200" width="76" height="24"/>
                  </g>
                  <image href="${sp('hair_front')}" x="309" y="130" width="165" height="250"/>
                  <g class="bs-np-earring">
                    <image href="${sp('earring')}" x="344" y="197" width="42" height="136"/>
                  </g>
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
      <canvas class="boogas-fireplace-canvas" width="120" height="202" aria-hidden="true"></canvas>
      <span class="boogas-sun-hint" aria-hidden="true">Tap or drag</span>
    `;

    const q = (sel) => stage.querySelector(sel);
    const qAll = (sel) => stage.querySelectorAll(sel);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const VISEMES = {
      Closed:    { key: 'viseme_Closed',    x: 389, y: 257, w: 71, h: 20 },
      Ee:        { key: 'viseme_Ee',        x: 399, y: 265, w: 58, h: 27 },
      Ah:        { key: 'viseme_Ah',        x: 393, y: 263, w: 67, h: 33 },
      Surprised: { key: 'viseme_Surprised', x: 422, y: 268, w: 22, h: 23 }
    };

    let currentViseme = 'Closed';
    const mouthEl = q('.bs-np-mouth');
    function setViseme(name) {
      if (currentViseme === name || !VISEMES[name]) return;
      currentViseme = name;
      const v = VISEMES[name];
      mouthEl.setAttribute('href', sp(v.key));
      mouthEl.setAttribute('x', v.x);
      mouthEl.setAttribute('y', v.y);
      mouthEl.setAttribute('width', v.w);
      mouthEl.setAttribute('height', v.h);
    }

    // 1. Fireplace Spritesheet Player (Fireplace0001..0098)
    const fireCanvas = q('.boogas-fireplace-canvas');
    const fireCtx = fireCanvas.getContext('2d');
    const fireSheet = new window.Image();
    let fireSheetLoaded = false;
    let fireClip = 'smoke_idle';
    let fireFrameIndex = 40;
    let lastFireStep = performance.now();
    const FIRE_FPS = 30;

    function drawFireFrame(frameIdx) {
      if (!fireSheetLoaded) return;
      const cols = 10;
      const fw = Math.round(fireSheet.naturalWidth / cols) || 120;
      const fh = Math.round(fireSheet.naturalHeight / cols) || 202;
      const col = frameIdx % cols;
      const row = Math.floor(frameIdx / cols);
      fireCtx.clearRect(0, 0, fireCanvas.width, fireCanvas.height);
      fireCtx.drawImage(fireSheet, col * fw, row * fh, fw, fh, 0, 0, fireCanvas.width, fireCanvas.height);
    }

    fireSheet.onload = () => {
      fireSheetLoaded = true;
      drawFireFrame(fireFrameIndex);
    };
    fireSheet.src = sp('fireplace_sheet');

    function setFireTargetNight(isNight, immediate = false) {
      if (immediate) {
        fireClip = isNight ? 'fire_idle' : 'smoke_idle';
        fireFrameIndex = isNight ? 0 : 40;
        drawFireFrame(fireFrameIndex);
        return;
      }
      if (isNight && (fireClip === 'smoke_idle' || fireClip === 'extinguish')) {
        fireClip = 'ignite';
        fireFrameIndex = 90;
      } else if (!isNight && (fireClip === 'fire_idle' || fireClip === 'ignite')) {
        fireClip = 'extinguish';
        fireFrameIndex = 30;
      }
    }

    function stepFireplace(now) {
      if (now - lastFireStep >= 1000 / FIRE_FPS) {
        lastFireStep = now;
        if (fireClip === 'fire_idle') {
          fireFrameIndex = (fireFrameIndex + 1) % 30;
        } else if (fireClip === 'extinguish') {
          fireFrameIndex++;
          if (fireFrameIndex > 38) {
            fireClip = 'smoke_idle';
            fireFrameIndex = 39;
          }
        } else if (fireClip === 'smoke_idle') {
          fireFrameIndex++;
          if (fireFrameIndex > 89 || fireFrameIndex < 39) fireFrameIndex = 39;
        } else if (fireClip === 'ignite') {
          fireFrameIndex++;
          if (fireFrameIndex > 97) {
            fireClip = 'fire_idle';
            fireFrameIndex = 0;
          }
        }
        drawFireFrame(fireFrameIndex);
      }
    }

    // 2. Celestial Orbit Wheel & Theme Synchronization
    let wheelDeg = 0;
    let targetStopIndex = 0;
    let actionState = null;
    let dragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartDeg = 0;
    let dragUx = 0;
    let dragUy = 1;
    let dragDir = 1;
    let pointerMoved = false;
    let isHovered = false;
    let hoverWeight = 0;
    let rafId = null;
    let destroyed = false;

    const ORBIT_CX = 71;
    const ORBIT_CY = 92;
    const ORBIT_RX = 31;
    const ORBIT_RY = 50;

    function getNightFactorFromWheel(deg) {
      const rad = (deg * Math.PI) / 180;
      return (1 - Math.cos(rad)) * 0.5;
    }

    const els = {
      dayAura: q('.bs-sky-day-aura'),
      duskAura: q('.bs-sky-dusk-aura'),
      nightAura: q('.bs-sky-night-aura'),
      dayDetails: q('.bs-day-details'),
      dayCloud1: q('.bs-day-cloud-1'),
      dayCloud2: q('.bs-day-cloud-2'),
      dayBird1: q('.bs-day-bird-1'),
      dayBird2: q('.bs-day-bird-2'),
      nightStars: q('.bs-night-stars'),
      landStop0: q('.bs-land-stop-0'),
      landStop1: q('.bs-land-stop-1'),
      landStop2: q('.bs-land-stop-2'),
      rockStop0: q('.bs-rock-stop-0'),
      rockStop1: q('.bs-rock-stop-1'),
      rockOverhang: q('.bs-rock-overhang-shadow'),
      sunOrb: q('.bs-sun-orb'),
      moonOrb: q('.bs-moon-orb'),
      sunShape: q('.bs-sun-shape'),
      sunCorona: q('.bs-sun-corona'),
      moonShape: q('.bs-moon-shape'),
      fireGlow: q('.bs-fire-ground-glow'),
      stars: Array.from(qAll('.twinkle-star')),
      mossLips: Array.from(qAll('.moss-lip')),
      rockDark: Array.from(qAll('.rock-dark')),
      rockLight: Array.from(qAll('.rock-light')),
      rockBevel: Array.from(qAll('.rock-bevel')),
      rockCrevice: Array.from(qAll('.rock-crevice')),
      bodyMover: q('.bs-np-body-mover'),
      shadowOuter: q('.bs-np-shadow-outer'),
      shadow: q('.bs-np-shadow'),
      torsoBack: q('.bs-np-torso-back'),
      torso: q('.bs-np-torso'),
      head: q('.bs-np-head'),
      rarm: q('.bs-np-rarm'),
      relbow: q('.bs-np-relbow'),
      legs: q('.bs-np-legs'),
      larm: q('.bs-np-larm'),
      lelbow: q('.bs-np-lelbow'),
      brows: q('.bs-np-brows'),
      pupils: q('.bs-np-pupils'),
      earring: q('.bs-np-earring'),
      eyesOpen: q('.bs-np-eyes-open'),
      eyesClosed: q('.bs-np-eyes-closed'),
      lFist: q('.bs-np-lforearm-fist'),
      lOpen: q('.bs-np-lforearm-open'),
      lScratch: q('.bs-np-lforearm-scratch'),
      rFist: q('.bs-np-rforearm-fist'),
      rOpen: q('.bs-np-rforearm-open'),
      rScratch: q('.bs-np-rforearm-scratch')
    };

    function applyWorldTheme(deg, remember = false) {
      wheelDeg = deg;
      const t = getNightFactorFromWheel(deg);
      const fade = clamp((t - 0.12) / 0.88);
      const dark = fade * fade * (3 - 2 * fade);
      const dusk = Math.sin(t * Math.PI);

      syncPageTokens(dark, remember);
      stage.setAttribute('aria-pressed', String(dark > 0.5));

      els.dayAura.setAttribute('opacity', (1 - dark).toFixed(3));
      els.dayDetails.setAttribute('opacity', clamp(1 - dark * 1.85).toFixed(3));
      els.duskAura.setAttribute('opacity', (dusk * 0.92).toFixed(3));
      els.nightAura.setAttribute('opacity', dark.toFixed(3));
      els.nightStars.setAttribute('opacity', clamp((dark - 0.25) / 0.75).toFixed(3));

      els.landStop0.setAttribute('stop-color', mix('96B970', '4B5F3B', dark));
      els.landStop1.setAttribute('stop-color', mix('87AB62', '3B4C2E', dark));
      els.landStop2.setAttribute('stop-color', mix('749750', '2D3B22', dark));
      const mossLipColor = mix('688846', '24301B', dark);
      els.mossLips.forEach((el) => el.setAttribute('fill', mossLipColor));

      els.rockStop0.setAttribute('stop-color', mix('9E8F80', '4D463F', dark));
      els.rockStop1.setAttribute('stop-color', mix('847567', '38322D', dark));
      const rockDarkColor = mix('7A6B5D', '332E29', dark);
      const rockLightColor = mix('A8998A', '585048', dark);
      const rockBevelColor = mix('B6A798', '645B52', dark);
      const rockCreviceColor = mix('4F4339', '1E1A17', dark);
      els.rockDark.forEach((el) => el.setAttribute('fill', rockDarkColor));
      els.rockLight.forEach((el) => el.setAttribute('fill', rockLightColor));
      els.rockBevel.forEach((el) => el.setAttribute('fill', rockBevelColor));
      els.rockCrevice.forEach((el) => el.setAttribute('fill', rockCreviceColor));
      els.rockOverhang.setAttribute('fill', mix('5E5145', '221E1A', dark));

      const sunAngleRad = ((deg - 90) * Math.PI) / 180;
      const moonAngleRad = ((deg + 90) * Math.PI) / 180;
      const sunX = ORBIT_CX + Math.cos(sunAngleRad) * ORBIT_RX;
      const sunY = ORBIT_CY + Math.sin(sunAngleRad) * ORBIT_RY;
      const moonX = ORBIT_CX + Math.cos(moonAngleRad) * ORBIT_RX;
      const moonY = ORBIT_CY + Math.sin(moonAngleRad) * ORBIT_RY;

      els.sunOrb.setAttribute('transform', `translate(${sunX.toFixed(2)}, ${sunY.toFixed(2)})`);
      els.moonOrb.setAttribute('transform', `translate(${moonX.toFixed(2)}, ${moonY.toFixed(2)})`);
    }

    // 3. Standing Nomad Rig Animation (Idle + Fun Quirks + Jump-Uppercut Hit)
    let idleQuirk = null;
    let nextQuirkTime = performance.now() + 3400;
    let lastQuirkType = 'scratch_head';
    window.triggerBoogaQuirk = (type) => {
      idleQuirk = {
        type,
        startTime: performance.now(),
        duration: type === 'scratch_butt' ? 1750 : 1850
      };
    };

    function triggerBoogaHit() {
      idleQuirk = null;
      const nextStop = targetStopIndex + 1;
      const toNight = (nextStop % 2) === 1;
      targetStopIndex = nextStop;

      if (reduceMotion.matches) {
        setFireTargetNight(toNight, true);
        applyWorldTheme(targetStopIndex * 180, true);
        renderFrame(performance.now(), false);
        return;
      }

      actionState = {
        mode: 'hit',
        startTime: performance.now(),
        fromDeg: wheelDeg,
        toDeg: targetStopIndex * 180,
        toNight,
        sparkTriggered: false
      };
    }

    function renderFrame(now, scheduleNext = true) {
      if (destroyed) return;
      if (scheduleNext && !document.hidden) stepFireplace(now);

      const sec = now * 0.001;
      const motionOk = !reduceMotion.matches;
      hoverWeight += ((isHovered && !dragging ? 1 : 0) - hoverWeight) * (motionOk ? 0.18 : 1);

      if (motionOk) {
        const c1x = 22 + Math.sin(sec * 0.35) * 3.2;
        const c2x = 114 + Math.sin(sec * 0.28 + 1.8) * 3.5;
        const b1y = Math.sin(sec * 2.1) * 1.1;
        const b2y = Math.sin(sec * 2.4 + 1.4) * 0.9;
        els.dayCloud1.setAttribute('transform', `translate(${c1x.toFixed(2)}, 42)`);
        els.dayCloud2.setAttribute('transform', `translate(${c2x.toFixed(2)}, 38) scale(0.84)`);
        els.dayBird1.setAttribute('transform', `translate(0, ${b1y.toFixed(2)})`);
        els.dayBird2.setAttribute('transform', `translate(0, ${b2y.toFixed(2)})`);
        els.sunCorona.setAttribute('r', (15.6 + Math.sin(sec * 2.0) * 1.1).toFixed(2));
        els.sunCorona.setAttribute('opacity', (0.26 + 0.08 * Math.sin(sec * 2.0)).toFixed(3));
      }

      els.stars.forEach((st) => {
        const ph = parseFloat(st.getAttribute('data-phase') || '0');
        const op = motionOk
          ? 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(sec * 2.4 + ph * 2.1))
          : 0.72;
        st.setAttribute('opacity', op.toFixed(2));
      });

      const isFireLit = fireClip === 'fire_idle' || fireClip === 'ignite';
      const tNight = getNightFactorFromWheel(wheelDeg);
      const flicker = motionOk ? 0.84 + 0.16 * Math.sin(sec * 19) * Math.cos(sec * 11) : 1;
      const glowOpacity = (isFireLit ? Math.max(0.35, tNight) : tNight * 0.3) * flicker;
      els.fireGlow.setAttribute('opacity', glowOpacity.toFixed(3));

      const breath = motionOk ? Math.sin(sec * 2.3) : 0;
      let torsoRot = breath * 0.5;
      let torsoDx = 0;
      let torsoDy = breath * 1.4;
      let headRot = motionOk ? Math.sin(sec * 1.6 - 0.4) * 1.2 : 0;
      let rarmRot = breath * 0.8;
      let rarmDx = 0;
      let rarmDy = 0;
      let relbowRot = motionOk ? Math.cos(sec * 2.3) * 1.0 : 0;
      let larmRot = -breath * 0.7;
      let larmDx = 0;
      let larmDy = 0;
      let lelbowRot = motionOk ? Math.sin(sec * 2.3) * 0.8 : 0;
      let lelbowDx = 0;
      let lelbowDy = 0;
      let legsRot = 0;
      let legsDx = 0;
      let browDy = 0;
      let browRot = 0;
      let pupilDx = 0;
      let pupilDy = 0;
      let jumpY = 0;
      let squashX = 1;
      let squashY = 1;
      let orbScaleX = lerp(1, 1.12, hoverWeight);
      let orbScaleY = lerp(1, 1.12, hoverWeight);
      let orbRot = 0;
      let lhandPose = 'fist';
      let rhandPose = 'fist';

      const blinkCycle = (sec + 1.4) % 4.5;
      let isBlinking = motionOk && blinkCycle > 4.32;

      if (actionState && actionState.mode === 'settle') {
        const elapsed = now - actionState.startTime;
        const dur = actionState.duration || 360;
        const u = clamp(elapsed / dur);
        const easeOut = 1 - Math.pow(1 - u, 3);
        const curDeg = lerp(actionState.fromDeg, actionState.toDeg, easeOut);
        applyWorldTheme(curDeg, false);
        if (u >= 1) {
          applyWorldTheme(actionState.toDeg, true);
          actionState = null;
          nextQuirkTime = now + 4200 + Math.random() * 2200;
        }
      } else if (actionState) {
        const elapsed = now - actionState.startTime;
        const windupEnd = 280;
        const hitTime = 410;
        const landTime = 620;
        const totalTime = 1100;

        if (elapsed <= windupEnd) {
          const p = clamp(elapsed / windupEnd);
          const ease = p < 0.55
            ? 0.9 * (1 - Math.pow(1 - (p / 0.55), 2.5))
            : 0.9 + 0.1 * ((p - 0.55) / 0.45);
          jumpY = lerp(0, 15, ease);
          squashX = lerp(1, 1.07, ease);
          squashY = lerp(1, 0.91, ease);
          torsoRot = lerp(torsoRot, 16, ease);
          torsoDx = lerp(0, -22, ease);
          torsoDy = lerp(torsoDy, 9, ease);
          headRot = lerp(headRot, -12, ease);
          rarmRot = lerp(rarmRot, -96, ease);
          rarmDx = lerp(0, 8, ease);
          rarmDy = lerp(0, -8, ease);
          relbowRot = lerp(relbowRot, -76, ease);
          larmRot = lerp(larmRot, 26, ease);
          lelbowRot = lerp(lelbowRot, -14, ease);
          pupilDx = 2.5;
          pupilDy = -6;
          browDy = 4 * ease;
          setViseme('Closed');
        } else if (elapsed <= hitTime) {
          const p = clamp((elapsed - windupEnd) / (hitTime - windupEnd));
          const easeOut = 1 - Math.pow(1 - p, 2.2);
          jumpY = lerp(15, -56, easeOut);
          squashX = lerp(1.07, 0.94, easeOut);
          squashY = lerp(0.91, 1.08, easeOut);
          torsoRot = lerp(16, -11, easeOut);
          torsoDx = lerp(-22, 8, easeOut);
          torsoDy = lerp(9, -6, easeOut);
          headRot = lerp(-12, -16, easeOut);
          rarmRot = lerp(-96, -110, easeOut);
          rarmDx = lerp(8, 2, easeOut);
          rarmDy = lerp(-8, 2, easeOut);
          relbowRot = lerp(-76, -10, easeOut);
          larmRot = lerp(26, 32, easeOut);
          lelbowRot = lerp(-14, 18, easeOut);
          pupilDx = 3.5;
          pupilDy = -8;
          browDy = lerp(4, -7, easeOut);
          setViseme(p > 0.3 ? 'Ah' : 'Closed');
        } else {
          if (!actionState.sparkTriggered) {
            actionState.sparkTriggered = true;
            setFireTargetNight(actionState.toNight, false);
          }

          const orbitElapsed = elapsed - hitTime;
          const orbitDur = totalTime - hitTime;
          const u = clamp(orbitElapsed / orbitDur);

          const c1 = 1.15;
          const c3 = c1 + 1;
          const springOut = 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
          const easeOrbit = 0.22 * u + 0.78 * springOut;
          const curDeg = lerp(actionState.fromDeg, actionState.toDeg, easeOrbit);
          applyWorldTheme(curDeg, false);

          if (orbitElapsed < 210) {
            const k = 1 - orbitElapsed / 210;
            orbScaleX = 1 + 0.16 * k;
            orbScaleY = 1 - 0.12 * k;
            orbRot = 18 * k;
          }

          if (elapsed <= landTime) {
            const lp = clamp((elapsed - hitTime) / (landTime - hitTime));
            const fall = lp * lp;
            jumpY = lerp(-56, 10, fall);
            squashX = lerp(0.94, 1.06, fall);
            squashY = lerp(1.08, 0.93, fall);
            torsoRot = lerp(-11, 4, fall);
            torsoDx = lerp(8, 0, fall);
            headRot = lerp(-16, 2, fall);
            rarmRot = lerp(-110, 2, fall);
            rarmDx = lerp(2, 0, fall);
            relbowRot = lerp(-10, 4, fall);
            larmRot = lerp(32, 10, fall);
            lelbowRot = lerp(18, -2, fall);
          } else {
            const rp = clamp((elapsed - landTime) / (totalTime - landTime));
            const settle = 1 - Math.pow(1 - rp, 2.4);
            jumpY = lerp(10, 0, settle);
            squashX = lerp(1.06, 1, settle);
            squashY = lerp(0.93, 1, settle);
            torsoRot = lerp(4, 0, settle);
            headRot = lerp(2, 0, settle);
            rarmRot = lerp(2, 0, settle);
            relbowRot = lerp(4, 0, settle);
            larmRot = lerp(10, 0, settle);
            lelbowRot = lerp(-2, 0, settle);
          }

          pupilDx = Math.cos(u * Math.PI) * 5.5;
          pupilDy = Math.sin(u * Math.PI) * 3.5;
          setViseme(u < 0.38 ? 'Ee' : 'Closed');

          if (u >= 1) {
            applyWorldTheme(actionState.toDeg, true);
            actionState = null;
            nextQuirkTime = now + 4200 + Math.random() * 2200;
            setViseme('Closed');
          }
        }
      } else {
        if (!dragging && !reduceMotion.matches && !idleQuirk && now >= nextQuirkTime) {
          const nextType = lastQuirkType === 'scratch_butt' ? 'scratch_head' : 'scratch_butt';
          lastQuirkType = nextType;
          idleQuirk = {
            type: nextType,
            startTime: now,
            duration: nextType === 'scratch_butt' ? 1750 : 1850
          };
        }

        if (idleQuirk) {
          const qElapsed = now - idleQuirk.startTime;
          const qp = clamp(qElapsed / idleQuirk.duration);
          if (qp >= 1) {
            idleQuirk = null;
            nextQuirkTime = now + 5200 + Math.random() * 3200;
            setViseme('Closed');
          } else {
            const env = qp < 0.22
              ? (qp / 0.22) * (qp / 0.22) * (3 - 2 * (qp / 0.22))
              : qp < 0.78
              ? 1
              : 1 - ((qp - 0.78) / 0.22) * ((qp - 0.78) / 0.22) * (3 - 2 * ((qp - 0.78) / 0.22));
            const scratchActive = qp >= 0.18 && qp <= 0.82
              ? Math.sin(((qp - 0.18) / 0.64) * Math.PI)
              : 0;
            const wave = Math.sin(qp * Math.PI * 9.5) * scratchActive;

            if (idleQuirk.type === 'scratch_butt') {
              torsoRot = lerp(torsoRot, -7.0 + wave * 2.2, env);
              torsoDx = lerp(0, 6, env);
              torsoDy = lerp(torsoDy, 3.5 + Math.abs(wave) * 2.4, env);
              legsRot = lerp(0, -5.0 + wave * 2.8, env);
              legsDx = lerp(0, -9 + wave * 3.5, env);
              headRot = lerp(headRot, 7.5 - wave * 2.8, env);
              larmRot = lerp(larmRot, 13 + wave * 8.5, env);
              larmDx = lerp(0, 4, env);
              larmDy = lerp(0, -6 + wave * 6, env);
              lelbowRot = lerp(lelbowRot, 14 - wave * 18, env);
              lelbowDx = lerp(0, 6 - wave * 5, env);
              lelbowDy = lerp(0, -34 + wave * 28, env);
              if (qp >= 0.14 && qp <= 0.86) lhandPose = 'scratch';
              jumpY = Math.abs(wave) * 4.0 * env;
              squashX = 1 + 0.022 * wave * env;
              squashY = 1 - 0.022 * wave * env;
              browDy = -4.5 * env;
              pupilDx = -4.2 * env;
              pupilDy = 1.0 * env;
              if (qp > 0.3 && qp < 0.7) isBlinking = true;
              setViseme(qp > 0.24 && qp < 0.76 ? 'Ee' : 'Closed');
            } else {
              torsoRot = lerp(torsoRot, 2.5 + wave * 1.0, env);
              headRot = lerp(headRot, 9.5 + wave * 3.4, env);
              rarmRot = lerp(rarmRot, -94 - wave * 3.5, env);
              rarmDx = lerp(0, 6, env);
              rarmDy = lerp(0, -8 + wave * 5.5, env);
              relbowRot = lerp(relbowRot, -82 + wave * 9.5, env);
              larmRot = lerp(larmRot, 5, env);
              if (qp >= 0.14 && qp <= 0.86) rhandPose = 'scratch';
              browDy = -3.8 * env;
              browRot = -3 * env;
              pupilDx = 2.2 * env;
              pupilDy = -5.5 * env;
              setViseme(qp > 0.28 && qp < 0.72 ? 'Surprised' : 'Closed');
            }
          }
        } else if (dragging && pointerMoved) {
          headRot = lerp(headRot, -8, 0.7);
          pupilDx = 2.0;
          pupilDy = -5.0;
          browDy = -3.0;
          setViseme('Surprised');
        } else {
          if (hoverWeight > 0.01) {
            torsoRot = lerp(torsoRot, -4.5, hoverWeight);
            torsoDy = lerp(torsoDy, -2.5, hoverWeight);
            headRot = lerp(headRot, -16.5, hoverWeight);
            rarmRot = lerp(rarmRot, -16, hoverWeight);
            relbowRot = lerp(relbowRot, -14, hoverWeight);
            pupilDx = lerp(pupilDx, 4.0, hoverWeight);
            pupilDy = lerp(pupilDy, -9.5, hoverWeight);
            browDy = lerp(browDy, -7.5, hoverWeight);
            browRot = lerp(browRot, -4.5, hoverWeight);
          }
          setViseme(hoverWeight > 0.35 ? 'Ee' : 'Closed');
        }
      }

      els.lFist.setAttribute('opacity', lhandPose === 'fist' ? '1' : '0');
      els.lOpen.setAttribute('opacity', lhandPose === 'open' ? '1' : '0');
      els.lScratch.setAttribute('opacity', lhandPose === 'scratch' ? '1' : '0');
      els.rFist.setAttribute('opacity', rhandPose === 'fist' ? '1' : '0');
      els.rOpen.setAttribute('opacity', rhandPose === 'open' ? '1' : '0');
      els.rScratch.setAttribute('opacity', rhandPose === 'scratch' ? '1' : '0');

      const orbDeform = `rotate(${orbRot.toFixed(1)}) scale(${orbScaleX.toFixed(3)} ${orbScaleY.toFixed(3)})`;
      els.sunShape.setAttribute('transform', orbDeform);
      els.moonShape.setAttribute('transform', orbDeform);

      els.bodyMover.setAttribute(
        'transform',
        `translate(360 ${(685 + jumpY).toFixed(1)}) scale(${squashX.toFixed(3)} ${squashY.toFixed(3)}) translate(-360 -685)`
      );

      const airFactor = clamp(-jumpY / 56);
      els.shadowOuter.setAttribute('rx', (138 * (1 - 0.32 * airFactor)).toFixed(1));
      els.shadowOuter.setAttribute('opacity', (0.13 * (1 - 0.52 * airFactor)).toFixed(3));
      els.shadow.setAttribute('rx', (108 * (1 - 0.32 * airFactor)).toFixed(1));
      els.shadow.setAttribute('opacity', (0.22 * (1 - 0.52 * airFactor)).toFixed(3));

      const torsoXf = svgPivot(540, 740, torsoRot, torsoDx, torsoDy);
      els.torsoBack.setAttribute('transform', torsoXf);
      els.torso.setAttribute('transform', torsoXf);
      els.head.setAttribute('transform', svgPivot(575, 460, headRot, 0, 0));
      els.rarm.setAttribute('transform', svgPivot(600, 480, rarmRot, rarmDx, rarmDy));
      els.relbow.setAttribute('transform', svgPivot(635, 620, relbowRot, 0, 0));
      els.legs.setAttribute('transform', svgPivot(550, 1040, legsRot, legsDx, 0));
      els.larm.setAttribute('transform', svgPivot(395, 470, larmRot, larmDx, larmDy));
      els.lelbow.setAttribute('transform', svgPivot(380, 630, lelbowRot, lelbowDx, lelbowDy));
      els.brows.setAttribute('transform', svgPivot(645, 324, browRot, 0, browDy));
      els.pupils.setAttribute('transform', `translate(${(pupilDx * PUPPET_SCALE).toFixed(2)} ${(pupilDy * PUPPET_SCALE).toFixed(2)})`);
      els.earring.setAttribute('transform', svgPivot(548, 315, -headRot * 0.65 + (motionOk ? Math.sin(sec * 2.5) * 2.2 : 0), 0, 0));

      els.eyesOpen.setAttribute('opacity', isBlinking ? '0' : '1');
      els.eyesClosed.setAttribute('opacity', isBlinking ? '1' : '0');

      if (scheduleNext && !document.hidden && !reduceMotion.matches) {
        rafId = window.requestAnimationFrame(tickScene);
      } else {
        rafId = null;
      }
    }

    function tickScene(now) {
      renderFrame(now, true);
    }

    function ensureLoop() {
      if (destroyed || document.hidden || reduceMotion.matches) return;
      if (!rafId) rafId = window.requestAnimationFrame(tickScene);
    }

    // 4. Pointer & Keyboard Interaction (Tap to Hit Orbit, or Drag Side/Down)
    const FULL_SWIPE_PX = 62;

    const clearNudge = () => stage.classList.remove('is-nudge');

    const onPointerDown = (e) => {
      if (e.button && e.button !== 0) return;
      clearNudge();
      dragging = true;
      pointerMoved = false;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartDeg = wheelDeg;
      dragUx = 0;
      dragUy = 1;
      dragDir = 1;
      stage.classList.add('dragging');
      try { stage.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      const dist = Math.hypot(dx, dy);

      if (!pointerMoved && dist > 5) {
        pointerMoved = true;
        actionState = null;
        idleQuirk = null;
        dragUx = dx / dist;
        dragUy = dy / dist;
        dragDir = dx < -3 ? -1 : 1;
      }

      if (pointerMoved) {
        const alongAxis = dx * dragUx + dy * dragUy;
        const signedPx = alongAxis >= 0 ? Math.max(alongAxis, dist * 0.85) : alongAxis;
        const deltaDeg = dragDir * (signedPx / FULL_SWIPE_PX) * 180;
        const nextDeg = dragStartDeg + deltaDeg;
        const nightNow = getNightFactorFromWheel(nextDeg) > 0.5;
        setFireTargetNight(nightNow, false);
        applyWorldTheme(nextDeg, false);
      }
    };

    const onTouchMove = (e) => {
      if (dragging) e.preventDefault();
    };

    const onPointerEnd = (e) => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('dragging');
      if (e && e.pointerId !== undefined) {
        try {
          if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
        } catch { /* ignore */ }
      }

      if (!pointerMoved) {
        triggerBoogaHit();
      } else {
        const movedDeg = wheelDeg - dragStartDeg;
        const startStop = Math.round(dragStartDeg / 180);
        if (Math.abs(movedDeg) > 36 && Math.abs(movedDeg) < 144) {
          targetStopIndex = startStop + (movedDeg > 0 ? 1 : -1);
        } else {
          targetStopIndex = Math.round(wheelDeg / 180);
        }
        const toDeg = targetStopIndex * 180;
        const toNight = (Math.abs(targetStopIndex) % 2) === 1;
        setFireTargetNight(toNight, false);

        const remaining = Math.abs(toDeg - wheelDeg);
        if (remaining < 1.5 || reduceMotion.matches) {
          applyWorldTheme(toDeg, true);
        } else {
          actionState = {
            mode: 'settle',
            startTime: performance.now(),
            duration: clamp(remaining * 2.2, 160, 380),
            fromDeg: wheelDeg,
            toDeg,
            toNight
          };
        }
      }
    };

    const onKeyDown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        clearNudge();
        triggerBoogaHit();
      }
    };

    const onPointerEnter = () => {
      isHovered = true;
    };

    const onPointerLeave = () => {
      isHovered = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      } else {
        ensureLoop();
      }
    };

    stage.addEventListener('pointerdown', onPointerDown);
    stage.addEventListener('pointermove', onPointerMove);
    stage.addEventListener('touchmove', onTouchMove, { passive: false });
    stage.addEventListener('pointerup', onPointerEnd);
    stage.addEventListener('pointercancel', onPointerEnd);
    stage.addEventListener('pointerenter', onPointerEnter);
    stage.addEventListener('pointerleave', onPointerLeave);
    stage.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibilityChange);

    let hasSavedMode = false;
    try { hasSavedMode = Boolean(window.localStorage.getItem(STORAGE_MODE)); } catch { /* ignore */ }
    if (!hasSavedMode && !reduceMotion.matches) stage.classList.add('is-nudge');

    const startNight = document.documentElement.getAttribute('data-boogas-mode') === 'night';
    targetStopIndex = startNight ? 1 : 0;
    setFireTargetNight(startNight, true);
    applyWorldTheme(targetStopIndex * 180, false);
    if (reduceMotion.matches || document.hidden) {
      renderFrame(performance.now(), false);
    } else {
      ensureLoop();
    }

    activeCleanup = () => {
      destroyed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      stage.removeEventListener('pointerdown', onPointerDown);
      stage.removeEventListener('pointermove', onPointerMove);
      stage.removeEventListener('touchmove', onTouchMove);
      stage.removeEventListener('pointerup', onPointerEnd);
      stage.removeEventListener('pointercancel', onPointerEnd);
      stage.removeEventListener('pointerenter', onPointerEnter);
      stage.removeEventListener('pointerleave', onPointerLeave);
      stage.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }

  window.BoogasSun = { mount };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount, { once: true });
  } else {
    mount();
  }
})();
