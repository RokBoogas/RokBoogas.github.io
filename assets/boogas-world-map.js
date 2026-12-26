/* ==========================================================================
   BOOGAS WORLD MAP - Live Tribe Atlas synced with Cave Wall Signatures
   ========================================================================== */
(() => {
  'use strict';

  const STORAGE_KEY = 'boogas_endless_wall_marks_v1';

  const FALLBACK_SEEDED = [
    { num: 1, name: 'Rok', city: 'Booga Town', pigment: '#eab84e' },
    { num: 2, name: 'Elena M.', city: 'Berlin', pigment: '#ece5d3' },
    { num: 3, name: 'Soren T.', city: 'Copenhagen', pigment: '#9ec07b' },
    { num: 4, name: 'Maya S.', city: 'Zurich', pigment: '#ece5d3' },
    { num: 5, name: 'Kai N.', city: 'Tokyo', pigment: '#d97748' },
    { num: 6, name: 'Mateo V.', city: 'Madrid', pigment: '#eab84e' },
    { num: 7, name: 'Hanna L.', city: 'Hamburg', pigment: '#9ec07b' },
    { num: 8, name: 'Tomasz K.', city: 'Warsaw', pigment: '#ece5d3' },
    { num: 9, name: 'Claire D.', city: 'Lyon', pigment: '#d97748' },
    { num: 10, name: 'Nadia P.', city: 'Amsterdam', pigment: '#eab84e' },
    { num: 11, name: 'Lukas R.', city: 'Lisbon', pigment: '#b8b5ab' },
    { num: 12, name: 'Sofia G.', city: 'Milan', pigment: '#ece5d3' },
    { num: 13, name: 'Benny H.', city: 'London', pigment: '#9ec07b' },
    { num: 14, name: 'Zoe K.', city: 'Melbourne', pigment: '#ece5d3' },
    { num: 15, name: 'Noah B.', city: 'Toronto', pigment: '#eab84e' },
    { num: 16, name: 'Nina V.', city: 'Ljubljana', pigment: '#d97748' },
    { num: 17, name: 'Mina C.', city: 'Seoul', pigment: '#ece5d3' },
    { num: 18, name: 'Hugo R.', city: 'Barcelona', pigment: '#eab84e' },
    { num: 19, name: 'Ada P.', city: 'Vienna', pigment: '#9ec07b' },
    { num: 20, name: 'Theo G.', city: 'Paris', pigment: '#ece5d3' },
    { num: 21, name: 'Ida M.', city: 'Oslo', pigment: '#b8b5ab' },
    { num: 22, name: 'Sam W.', city: 'Austin', pigment: '#d97748' },
    { num: 23, name: 'Liv S.', city: 'Reykjavik', pigment: '#ece5d3' },
    { num: 24, name: 'Max D.', city: 'Brooklyn', pigment: '#eab84e' }
  ];

  // [lat, lon, countryLabel, region]
  const CITY_DB = {
    // HQ & Poland
    'booga town': [54.35, 18.65, 'Poland · HQ', 'Europe', true],
    'gdansk': [54.35, 18.65, 'Poland', 'Europe'],
    'warsaw': [52.23, 21.01, 'Poland', 'Europe'],
    'warszawa': [52.23, 21.01, 'Poland', 'Europe'],
    'krakow': [50.06, 19.94, 'Poland', 'Europe'],
    'cracow': [50.06, 19.94, 'Poland', 'Europe'],
    'wroclaw': [51.11, 17.04, 'Poland', 'Europe'],
    'poznan': [52.41, 16.93, 'Poland', 'Europe'],
    'lodz': [51.76, 19.46, 'Poland', 'Europe'],
    'sopot': [54.44, 18.56, 'Poland', 'Europe'],
    'gdynia': [54.52, 18.53, 'Poland', 'Europe'],
    'katowice': [50.26, 19.02, 'Poland', 'Europe'],
    // Europe
    'berlin': [52.52, 13.41, 'Germany', 'Europe'],
    'hamburg': [53.55, 9.99, 'Germany', 'Europe'],
    'munich': [48.14, 11.58, 'Germany', 'Europe'],
    'munchen': [48.14, 11.58, 'Germany', 'Europe'],
    'cologne': [50.94, 6.96, 'Germany', 'Europe'],
    'frankfurt': [50.11, 8.68, 'Germany', 'Europe'],
    'copenhagen': [55.68, 12.57, 'Denmark', 'Europe'],
    'stockholm': [59.33, 18.07, 'Sweden', 'Europe'],
    'gothenburg': [57.71, 11.97, 'Sweden', 'Europe'],
    'oslo': [59.91, 10.75, 'Norway', 'Europe'],
    'bergen': [60.39, 5.32, 'Norway', 'Europe'],
    'helsinki': [60.17, 24.94, 'Finland', 'Europe'],
    'reykjavik': [64.15, -21.94, 'Iceland', 'Europe'],
    'zurich': [47.37, 8.54, 'Switzerland', 'Europe'],
    'geneva': [46.20, 6.14, 'Switzerland', 'Europe'],
    'basel': [47.56, 7.59, 'Switzerland', 'Europe'],
    'vienna': [48.21, 16.37, 'Austria', 'Europe'],
    'wien': [48.21, 16.37, 'Austria', 'Europe'],
    'ljubljana': [46.05, 14.51, 'Slovenia', 'Europe'],
    'zagreb': [45.81, 15.98, 'Croatia', 'Europe'],
    'prague': [50.08, 14.44, 'Czechia', 'Europe'],
    'praha': [50.08, 14.44, 'Czechia', 'Europe'],
    'budapest': [47.50, 19.04, 'Hungary', 'Europe'],
    'bratislava': [48.15, 17.11, 'Slovakia', 'Europe'],
    'bucharest': [44.43, 26.10, 'Romania', 'Europe'],
    'sofia': [42.70, 23.32, 'Bulgaria', 'Europe'],
    'belgrade': [44.79, 20.45, 'Serbia', 'Europe'],
    'athens': [37.98, 23.73, 'Greece', 'Europe'],
    'madrid': [40.42, -3.70, 'Spain', 'Europe'],
    'barcelona': [41.39, 2.17, 'Spain', 'Europe'],
    'valencia': [39.47, -0.38, 'Spain', 'Europe'],
    'seville': [37.39, -5.98, 'Spain', 'Europe'],
    'lisbon': [38.72, -9.14, 'Portugal', 'Europe'],
    'porto': [41.15, -8.61, 'Portugal', 'Europe'],
    'paris': [48.86, 2.35, 'France', 'Europe'],
    'lyon': [45.76, 4.84, 'France', 'Europe'],
    'marseille': [43.30, 5.37, 'France', 'Europe'],
    'bordeaux': [44.84, -0.58, 'France', 'Europe'],
    'nice': [43.71, 7.26, 'France', 'Europe'],
    'amsterdam': [52.37, 4.90, 'Netherlands', 'Europe'],
    'rotterdam': [51.92, 4.48, 'Netherlands', 'Europe'],
    'utrecht': [52.09, 5.12, 'Netherlands', 'Europe'],
    'brussels': [50.85, 4.35, 'Belgium', 'Europe'],
    'antwerp': [51.22, 4.40, 'Belgium', 'Europe'],
    'milan': [45.46, 9.19, 'Italy', 'Europe'],
    'milano': [45.46, 9.19, 'Italy', 'Europe'],
    'rome': [41.90, 12.50, 'Italy', 'Europe'],
    'roma': [41.90, 12.50, 'Italy', 'Europe'],
    'florence': [43.77, 11.25, 'Italy', 'Europe'],
    'turin': [45.07, 7.69, 'Italy', 'Europe'],
    'venice': [45.44, 12.32, 'Italy', 'Europe'],
    'naples': [40.85, 14.27, 'Italy', 'Europe'],
    'london': [51.51, -0.13, 'United Kingdom', 'Europe'],
    'manchester': [53.48, -2.24, 'United Kingdom', 'Europe'],
    'edinburgh': [55.95, -3.19, 'United Kingdom', 'Europe'],
    'bristol': [51.45, -2.59, 'United Kingdom', 'Europe'],
    'glasgow': [55.86, -4.25, 'United Kingdom', 'Europe'],
    'dublin': [53.35, -6.26, 'Ireland', 'Europe'],
    'tallinn': [59.44, 24.75, 'Estonia', 'Europe'],
    'riga': [56.95, 24.11, 'Latvia', 'Europe'],
    'vilnius': [54.69, 25.28, 'Lithuania', 'Europe'],
    'kyiv': [50.45, 30.52, 'Ukraine', 'Europe'],
    'istanbul': [41.01, 28.98, 'Turkey', 'Europe'],
    // Americas
    'new york': [40.71, -74.01, 'United States', 'Americas'],
    'new york city': [40.71, -74.01, 'United States', 'Americas'],
    'nyc': [40.71, -74.01, 'United States', 'Americas'],
    'brooklyn': [40.68, -73.94, 'United States', 'Americas'],
    'boston': [42.36, -71.06, 'United States', 'Americas'],
    'miami': [25.76, -80.19, 'United States', 'Americas'],
    'chicago': [41.88, -87.63, 'United States', 'Americas'],
    'austin': [30.27, -97.74, 'United States', 'Americas'],
    'dallas': [32.78, -96.80, 'United States', 'Americas'],
    'denver': [39.74, -104.99, 'United States', 'Americas'],
    'seattle': [47.61, -122.33, 'United States', 'Americas'],
    'portland': [45.51, -122.68, 'United States', 'Americas'],
    'san francisco': [37.77, -122.42, 'United States', 'Americas'],
    'sf': [37.77, -122.42, 'United States', 'Americas'],
    'los angeles': [34.05, -118.24, 'United States', 'Americas'],
    'la': [34.05, -118.24, 'United States', 'Americas'],
    'san diego': [32.72, -117.16, 'United States', 'Americas'],
    'nashville': [36.16, -86.78, 'United States', 'Americas'],
    'atlanta': [33.75, -84.39, 'United States', 'Americas'],
    'washington': [38.91, -77.04, 'United States', 'Americas'],
    'philadelphia': [39.95, -75.17, 'United States', 'Americas'],
    'honolulu': [21.31, -157.86, 'United States', 'Americas'],
    'toronto': [43.65, -79.38, 'Canada', 'Americas'],
    'vancouver': [49.28, -123.12, 'Canada', 'Americas'],
    'montreal': [45.50, -73.57, 'Canada', 'Americas'],
    'calgary': [51.05, -114.07, 'Canada', 'Americas'],
    'ottawa': [45.42, -75.70, 'Canada', 'Americas'],
    'mexico city': [19.43, -99.13, 'Mexico', 'Americas'],
    'cdmx': [19.43, -99.13, 'Mexico', 'Americas'],
    'guadalajara': [20.66, -103.35, 'Mexico', 'Americas'],
    'bogota': [4.71, -74.07, 'Colombia', 'Americas'],
    'medellin': [6.25, -75.56, 'Colombia', 'Americas'],
    'lima': [-12.05, -77.04, 'Peru', 'Americas'],
    'sao paulo': [-23.55, -46.63, 'Brazil', 'Americas'],
    'rio de janeiro': [-22.91, -43.17, 'Brazil', 'Americas'],
    'rio': [-22.91, -43.17, 'Brazil', 'Americas'],
    'buenos aires': [-34.60, -58.38, 'Argentina', 'Americas'],
    'santiago': [-33.45, -70.67, 'Chile', 'Americas'],
    'montevideo': [-34.90, -56.16, 'Uruguay', 'Americas'],
    'san jose': [9.93, -84.09, 'Costa Rica', 'Americas'],
    // Asia-Pacific & Africa
    'tokyo': [35.68, 139.65, 'Japan', 'Asia-Pacific'],
    'osaka': [34.69, 135.50, 'Japan', 'Asia-Pacific'],
    'kyoto': [35.01, 135.77, 'Japan', 'Asia-Pacific'],
    'sapporo': [43.06, 141.35, 'Japan', 'Asia-Pacific'],
    'seoul': [37.57, 126.98, 'South Korea', 'Asia-Pacific'],
    'busan': [35.18, 129.08, 'South Korea', 'Asia-Pacific'],
    'taipei': [25.03, 121.57, 'Taiwan', 'Asia-Pacific'],
    'hong kong': [22.32, 114.17, 'Hong Kong', 'Asia-Pacific'],
    'shanghai': [31.23, 121.47, 'China', 'Asia-Pacific'],
    'beijing': [39.90, 116.41, 'China', 'Asia-Pacific'],
    'singapore': [1.35, 103.82, 'Singapore', 'Asia-Pacific'],
    'bangkok': [13.76, 100.50, 'Thailand', 'Asia-Pacific'],
    'chiang mai': [18.79, 98.99, 'Thailand', 'Asia-Pacific'],
    'kuala lumpur': [3.14, 101.69, 'Malaysia', 'Asia-Pacific'],
    'bali': [-8.41, 115.19, 'Indonesia', 'Asia-Pacific'],
    'jakarta': [-6.21, 106.85, 'Indonesia', 'Asia-Pacific'],
    'manila': [14.60, 120.98, 'Philippines', 'Asia-Pacific'],
    'ho chi minh': [10.82, 106.63, 'Vietnam', 'Asia-Pacific'],
    'hanoi': [21.03, 105.85, 'Vietnam', 'Asia-Pacific'],
    'mumbai': [19.08, 72.88, 'India', 'Asia-Pacific'],
    'delhi': [28.61, 77.21, 'India', 'Asia-Pacific'],
    'new delhi': [28.61, 77.21, 'India', 'Asia-Pacific'],
    'bengaluru': [12.97, 77.59, 'India', 'Asia-Pacific'],
    'bangalore': [12.97, 77.59, 'India', 'Asia-Pacific'],
    'dubai': [25.20, 55.27, 'UAE', 'Asia-Pacific'],
    'tel aviv': [32.09, 34.78, 'Israel', 'Europe'],
    'melbourne': [-37.81, 144.96, 'Australia', 'Asia-Pacific'],
    'sydney': [-33.87, 151.21, 'Australia', 'Asia-Pacific'],
    'brisbane': [-27.47, 153.03, 'Australia', 'Asia-Pacific'],
    'perth': [-31.95, 115.86, 'Australia', 'Asia-Pacific'],
    'auckland': [-36.85, 174.76, 'New Zealand', 'Asia-Pacific'],
    'wellington': [-41.29, 174.78, 'New Zealand', 'Asia-Pacific'],
    'cape town': [-33.92, 18.42, 'South Africa', 'Europe'],
    'johannesburg': [-26.20, 28.05, 'South Africa', 'Europe'],
    'cairo': [30.04, 31.24, 'Egypt', 'Europe'],
    'marrakech': [31.63, -7.98, 'Morocco', 'Europe'],
    'nairobi': [-1.29, 36.82, 'Kenya', 'Europe']
  };

  // Fallback land anchors for rare/fictional towns so pins never sit in the ocean
  const FALLBACK_ANCHORS = [
    [51.1, 10.4, 'World Tribe', 'Europe'],
    [46.6, 2.5, 'World Tribe', 'Europe'],
    [52.0, 19.5, 'World Tribe', 'Europe'],
    [40.4, -3.7, 'World Tribe', 'Europe'],
    [39.8, -98.5, 'World Tribe', 'Americas'],
    [45.5, -75.0, 'World Tribe', 'Americas'],
    [22.0, -101.0, 'World Tribe', 'Americas'],
    [-14.2, -51.9, 'World Tribe', 'Americas'],
    [36.2, 138.2, 'World Tribe', 'Asia-Pacific'],
    [15.8, 101.0, 'World Tribe', 'Asia-Pacific'],
    [21.5, 78.9, 'World Tribe', 'Asia-Pacific'],
    [-25.3, 133.8, 'World Tribe', 'Asia-Pacific']
  ];

  const HQ_KEY = 'booga town';
  const HQ_COORDS = CITY_DB[HQ_KEY];

  function normalizeCityKey(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function resolveCity(rawName) {
    const clean = String(rawName || 'Booga Town').trim() || 'Booga Town';
    const key = normalizeCityKey(clean);
    if (CITY_DB[key]) {
      const [lat, lon, country, region, isHq] = CITY_DB[key];
      return { key, name: clean, lat, lon, country, region, isHq: Boolean(isHq) };
    }
    // Partial prefix match (e.g. "Warsaw, Poland" -> "warsaw")
    const beforeComma = normalizeCityKey(clean.split(',')[0]);
    if (beforeComma && CITY_DB[beforeComma]) {
      const [lat, lon, country, region, isHq] = CITY_DB[beforeComma];
      return { key: beforeComma, name: clean.split(',')[0].trim(), lat, lon, country, region, isHq: Boolean(isHq) };
    }
    // Deterministic land-safe anchor
    const h = hashString(key || 'booga');
    const anchor = FALLBACK_ANCHORS[h % FALLBACK_ANCHORS.length];
    const jitterLat = ((h % 13) - 6) * 0.45;
    const jitterLon = (((h >> 4) % 13) - 6) * 0.55;
    return {
      key: key || 'booga-town',
      name: clean,
      lat: anchor[0] + jitterLat,
      lon: anchor[1] + jitterLon,
      country: anchor[2],
      region: anchor[3],
      isHq: false,
      approx: true
    };
  }

  // Matches SVG viewBox="0 36 1000 420" equirectangular projection
  function projectSvg(lat, lon) {
    const x = ((lon + 180) / 360) * 1000;
    const y = ((90 - lat) / 180) * 500;
    return { x, y };
  }

  function projectPct(lat, lon) {
    const { x, y } = projectSvg(lat, lon);
    return {
      xPct: (x / 1000) * 100,
      yPct: ((y - 36) / 420) * 100
    };
  }

  function formatCoords(lat, lon) {
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lon >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(2)}° ${ns} · ${Math.abs(lon).toFixed(2)}° ${ew}`;
  }

  // Region camera focus coordinates [zoom, centerLat, centerLon]
  const REGION_PRESETS = {
    all: { zoom: 1, lat: 18, lon: 10, label: 'World' },
    Europe: { zoom: 2.85, lat: 50.5, lon: 11, label: 'Europe' },
    Americas: { zoom: 1.75, lat: 18, lon: -84, label: 'Americas' },
    'Asia-Pacific': { zoom: 1.85, lat: 8, lon: 122, label: 'Asia-Pacific' },
    yours: { zoom: 1, lat: 18, lon: 10, label: 'Your Pins' }
  };

  class BoogasWorldMap extends HTMLElement {
    connectedCallback() {
      if (this.dataset.bound === 'true') return;
      this.dataset.bound = 'true';

      this.statPeople = this.querySelector('[data-wmap-stat-people]');
      this.statCities = this.querySelector('[data-wmap-stat-cities]');
      this.statRegions = this.querySelector('[data-wmap-stat-regions]');
      this.regionBtns = Array.from(this.querySelectorAll('[data-wmap-region]'));
      this.yoursFilterBtn = this.querySelector('[data-wmap-region="yours"]');
      this.searchInput = this.querySelector('[data-wmap-search]');
      this.openCarveBtn = this.querySelector('[data-wmap-open-carve]');

      this.stage = this.querySelector('[data-wmap-stage]');
      this.viewport = this.querySelector('[data-wmap-viewport]');
      this.canvas = this.querySelector('[data-wmap-canvas]');
      this.arcsSvg = this.querySelector('[data-wmap-arcs]');
      this.pinsLayer = this.querySelector('[data-wmap-pins]');
      this.tooltip = this.querySelector('[data-wmap-tooltip]');
      this.viewLabel = this.querySelector('[data-wmap-view-label]');

      this.zoomInBtn = this.querySelector('[data-wmap-zoom-in]');
      this.zoomOutBtn = this.querySelector('[data-wmap-zoom-out]');
      this.zoomResetBtn = this.querySelector('[data-wmap-zoom-reset]');

      this.dossierMeta = this.querySelector('[data-wmap-city-meta]');
      this.dossierCount = this.querySelector('[data-wmap-city-count]');
      this.dossierName = this.querySelector('[data-wmap-city-name]');
      this.dossierCoords = this.querySelector('[data-wmap-city-coords]');
      this.dossierList = this.querySelector('[data-wmap-city-list]');
      this.carveCityBtn = this.querySelector('[data-wmap-carve-city]');
      this.carveCityLabel = this.querySelector('[data-wmap-carve-city-label]');

      this.dirLabel = this.querySelector('[data-wmap-dir-label]');
      this.dirContainer = this.querySelector('[data-wmap-directory]');

      this.activeRegion = 'all';
      this.searchQuery = '';
      this.selectedKey = HQ_KEY;
      this.zoom = 1;
      this.tx = 0;
      this.ty = 0;
      this.dragging = false;
      this.lastX = 0;
      this.lastY = 0;

      this.cities = [];
      this.reloadAndRender(false);
      this.bindEvents();
    }

    loadMarks() {
      const seeded = Array.isArray(window.BOOGAS_WALL_SEEDED) ? window.BOOGAS_WALL_SEEDED : FALLBACK_SEEDED;
      let custom = [];
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) custom = JSON.parse(raw) || [];
      } catch { custom = []; }
      return [...seeded, ...custom];
    }

    aggregateCities() {
      const marks = this.loadMarks();
      const map = new Map();
      const regionSet = new Set();

      marks.forEach((m) => {
        const meta = resolveCity(m.city || 'Booga Town');
        regionSet.add(meta.region);
        let group = map.get(meta.key);
        if (!group) {
          group = { ...meta, members: [], hasYours: false };
          map.set(meta.key, group);
        }
        group.members.push(m);
        if (m.yours) group.hasYours = true;
      });

      const list = Array.from(map.values()).sort((a, b) => {
        if (a.hasYours !== b.hasYours) return a.hasYours ? -1 : 1;
        if (a.isHq !== b.isHq) return a.isHq ? -1 : 1;
        if (b.members.length !== a.members.length) return b.members.length - a.members.length;
        return a.name.localeCompare(b.name);
      });

      return { totalMarks: marks.length, cities: list, regionsCount: regionSet.size };
    }

    reloadAndRender(focusYoursIfAny) {
      const { totalMarks, cities, regionsCount } = this.aggregateCities();
      this.cities = cities;

      if (this.statPeople) this.statPeople.textContent = String(totalMarks);
      if (this.statCities) this.statCities.textContent = String(cities.length);
      if (this.statRegions) this.statRegions.textContent = String(regionsCount);

      const hasYours = cities.some((c) => c.hasYours);
      if (this.yoursFilterBtn) {
        this.yoursFilterBtn.hidden = !hasYours;
        if (!hasYours && this.activeRegion === 'yours') this.activeRegion = 'all';
      }

      if (focusYoursIfAny) {
        const newestYours = cities.find((c) => c.hasYours);
        if (newestYours) this.selectedKey = newestYours.key;
      }

      if (!cities.some((c) => c.key === this.selectedKey) && cities.length > 0) {
        this.selectedKey = cities[0].key;
      }

      this.renderPins();
      this.renderDirectory();
      this.renderDossier();
      this.renderArc();
    }

    matchesFilter(city) {
      const regionMatch =
        this.activeRegion === 'all' ||
        (this.activeRegion === 'yours' && city.hasYours) ||
        city.region === this.activeRegion;
      if (!regionMatch) return false;
      if (!this.searchQuery) return true;
      const q = this.searchQuery;
      return (
        city.name.toLowerCase().includes(q) ||
        city.country.toLowerCase().includes(q) ||
        city.members.some((m) => String(m.name || '').toLowerCase().includes(q))
      );
    }

    renderPins() {
      if (!this.pinsLayer) return;
      this.pinsLayer.innerHTML = '';

      this.cities.forEach((city) => {
        const { xPct, yPct } = projectPct(city.lat, city.lon);
        const visible = this.matchesFilter(city);
        const isActive = city.key === this.selectedKey;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'boogas-wmap-pin';
        if (city.isHq) btn.classList.add('is-hq');
        if (city.hasYours) btn.classList.add('is-yours');
        if (city.members.length > 1) btn.classList.add('has-multi');
        if (isActive) btn.classList.add('is-active');
        if (!visible) btn.classList.add('is-dimmed');

        btn.style.setProperty('--x', `${xPct.toFixed(3)}%`);
        btn.style.setProperty('--y', `${yPct.toFixed(3)}%`);
        btn.setAttribute('aria-label', `${city.name}, ${city.country}: ${city.members.length} ${city.members.length === 1 ? 'Booga' : 'Boogas'}`);
        btn.dataset.cityKey = city.key;

        const ring = document.createElement('span');
        ring.className = 'boogas-wmap-pin__ring';
        ring.setAttribute('aria-hidden', 'true');
        btn.appendChild(ring);

        const core = document.createElement('span');
        core.className = 'boogas-wmap-pin__core';
        if (city.members.length > 1) core.textContent = String(city.members.length);
        btn.appendChild(core);

        if (isActive) {
          const tag = document.createElement('span');
          tag.className = 'boogas-wmap-pin__tag';
          tag.textContent = city.hasYours ? `YOU · ${city.name}` : city.name;
          btn.appendChild(tag);
        }

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectCity(city.key, false);
        });

        btn.addEventListener('mouseenter', () => this.showTooltip(city, btn));
        btn.addEventListener('mouseleave', () => this.hideTooltip());
        btn.addEventListener('focus', () => this.showTooltip(city, btn));
        btn.addEventListener('blur', () => this.hideTooltip());

        this.pinsLayer.appendChild(btn);
      });
    }

    showTooltip(city, pinEl) {
      if (!this.tooltip || !this.stage) return;
      const stageRect = this.stage.getBoundingClientRect();
      const pinRect = pinEl.getBoundingClientRect();
      const left = pinRect.left - stageRect.left + pinRect.width / 2;
      const top = pinRect.top - stageRect.top;
      this.tooltip.textContent = `${city.name} · ${city.country} (${city.members.length})`;
      this.tooltip.style.left = `${Math.max(76, Math.min(stageRect.width - 76, left))}px`;
      this.tooltip.style.top = `${Math.max(42, top)}px`;
      this.tooltip.hidden = false;
    }

    hideTooltip() {
      if (this.tooltip) this.tooltip.hidden = true;
    }

    renderArc() {
      if (!this.arcsSvg) return;
      this.arcsSvg.innerHTML = '';
      const city = this.cities.find((c) => c.key === this.selectedKey);
      if (!city || city.isHq) return;

      const start = projectSvg(HQ_COORDS[0], HQ_COORDS[1]);
      const end = projectSvg(city.lat, city.lon);
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const dist = Math.hypot(dx, dy);
      const lift = Math.min(115, Math.max(22, dist * 0.28));
      const mx = (start.x + end.x) / 2;
      const my = (start.y + end.y) / 2 - lift;
      const d = `M${start.x.toFixed(1)},${start.y.toFixed(1)} Q${mx.toFixed(1)},${Math.max(42, my).toFixed(1)} ${end.x.toFixed(1)},${end.y.toFixed(1)}`;

      const ns = 'http://www.w3.org/2000/svg';
      const glow = document.createElementNS(ns, 'path');
      glow.setAttribute('d', d);
      glow.setAttribute('class', 'boogas-wmap-arc-glow');
      const arc = document.createElementNS(ns, 'path');
      arc.setAttribute('d', d);
      arc.setAttribute('class', 'boogas-wmap-arc-path');
      this.arcsSvg.appendChild(glow);
      this.arcsSvg.appendChild(arc);
    }

    renderDossier() {
      const city = this.cities.find((c) => c.key === this.selectedKey) || this.cities[0];
      if (!city) return;

      if (this.dossierMeta) {
        this.dossierMeta.textContent = `${city.country} · ${city.region}`.toUpperCase();
      }
      if (this.dossierCount) {
        this.dossierCount.textContent = `${city.members.length} ${city.members.length === 1 ? 'BOOGA' : 'BOOGAS'}`;
      }
      if (this.dossierName) {
        this.dossierName.textContent = city.name.toUpperCase();
      }
      if (this.dossierCoords) {
        this.dossierCoords.textContent = city.approx
          ? `${formatCoords(city.lat, city.lon)} (Approx.)`
          : formatCoords(city.lat, city.lon);
      }
      if (this.carveCityLabel) {
        this.carveCityLabel.textContent = `Carve from ${city.name} →`;
      }

      if (!this.dossierList) return;
      this.dossierList.innerHTML = '';

      const sortedMembers = [...city.members].sort((a, b) => {
        if (Boolean(a.yours) !== Boolean(b.yours)) return a.yours ? -1 : 1;
        return (a.num || 0) - (b.num || 0);
      });

      sortedMembers.forEach((m) => {
        const row = document.createElement('div');
        row.className = `boogas-wmap-member${m.yours ? ' is-yours' : ''}`;

        const swatch = document.createElement('div');
        swatch.className = 'boogas-wmap-member__swatch';
        if (m.imgData) {
          const img = document.createElement('img');
          img.src = m.imgData;
          img.alt = '';
          swatch.appendChild(img);
        } else {
          const dot = document.createElement('span');
          dot.className = 'boogas-wmap-member__swatch-dot';
          dot.style.backgroundColor = m.pigment || '#ece5d3';
          swatch.appendChild(dot);
        }

        const info = document.createElement('div');
        info.className = 'boogas-wmap-member__info';
        const nameEl = document.createElement('div');
        nameEl.className = 'boogas-wmap-member__name';
        nameEl.textContent = m.name || 'Chalk Sketch';
        const subEl = document.createElement('div');
        subEl.className = 'boogas-wmap-member__sub';
        subEl.textContent = `MARK #${String(m.num || 1).padStart(3, '0')} · CAVE WALL`;
        info.appendChild(nameEl);
        info.appendChild(subEl);

        const badge = document.createElement('span');
        badge.className = 'boogas-wmap-member__badge';
        badge.textContent = m.yours ? 'YOUR PIN' : city.isHq && m.num === 1 ? 'FOUNDER' : 'B. 01';

        row.appendChild(swatch);
        row.appendChild(info);
        row.appendChild(badge);
        this.dossierList.appendChild(row);
      });
    }

    renderDirectory() {
      if (!this.dirContainer) return;
      const filtered = this.cities.filter((c) => this.matchesFilter(c));
      if (this.dirLabel) {
        this.dirLabel.textContent = this.searchQuery || this.activeRegion !== 'all'
          ? `Showing ${filtered.length} of ${this.cities.length} Cities`
          : `All Mapped Cities (${this.cities.length})`;
      }

      this.dirContainer.innerHTML = '';
      if (filtered.length === 0) {
        const empty = document.createElement('span');
        empty.style.cssText = 'font-size:0.84rem;color:var(--boogas-ink-muted);';
        empty.textContent = 'No matching cities yet. Carve your mark above to be the first.';
        this.dirContainer.appendChild(empty);
        return;
      }

      filtered.forEach((city) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.setAttribute('role', 'listitem');
        btn.className = 'boogas-wmap-chip';
        if (city.key === this.selectedKey) btn.classList.add('is-active');
        if (city.hasYours) btn.classList.add('is-yours');

        const label = document.createElement('span');
        label.textContent = city.hasYours ? `★ ${city.name}` : city.name;
        const count = document.createElement('span');
        count.className = 'boogas-wmap-chip__count';
        count.textContent = String(city.members.length);
        btn.appendChild(label);
        btn.appendChild(count);

        btn.addEventListener('click', () => this.selectCity(city.key, false));
        this.dirContainer.appendChild(btn);
      });
    }

    selectCity(cityKey, focusCamera = false) {
      const city = this.cities.find((c) => c.key === cityKey);
      if (!city) return;
      this.selectedKey = city.key;
      this.renderPins();
      this.renderDirectory();
      this.renderDossier();
      this.renderArc();
      if (focusCamera) {
        this.focusOnLatLon(city.lat, city.lon, Math.max(this.zoom, city.region === 'Europe' ? 2.4 : 1.7));
      }
    }

    focusOnLatLon(lat, lon, zoom) {
      if (!this.canvas) return;
      this.zoom = Math.min(4.2, Math.max(1, zoom));
      const { xPct, yPct } = projectPct(lat, lon);
      const cw = this.canvas.offsetWidth || 800;
      const ch = this.canvas.offsetHeight || 336;
      const dx = (50 - xPct) / 100 * cw * this.zoom;
      const dy = (50 - yPct) / 100 * ch * this.zoom;
      this.tx = dx;
      this.ty = dy;
      this.clampPan();
      this.applyTransform();
    }

    clampPan() {
      if (!this.canvas || !this.viewport) return;
      const vw = this.viewport.offsetWidth || 800;
      const vh = this.viewport.offsetHeight || 380;
      const cw = this.canvas.offsetWidth || vw;
      const ch = this.canvas.offsetHeight || vh;
      const maxX = Math.max(0, (cw * this.zoom - vw) / 2 + 40);
      const maxY = Math.max(0, (ch * this.zoom - vh) / 2 + 40);
      if (this.zoom <= 1.01) {
        this.tx = 0;
        this.ty = 0;
      } else {
        this.tx = Math.max(-maxX, Math.min(maxX, this.tx));
        this.ty = Math.max(-maxY, Math.min(maxY, this.ty));
      }
    }

    applyTransform() {
      if (!this.canvas) return;
      this.canvas.style.setProperty('--map-zoom', this.zoom.toFixed(3));
      this.canvas.style.setProperty('--map-tx', `${this.tx.toFixed(1)}px`);
      this.canvas.style.setProperty('--map-ty', `${this.ty.toFixed(1)}px`);
      if (this.viewport) {
        this.viewport.classList.toggle('is-zoomed', this.zoom > 1.02);
      }
    }

    applyRegionPreset(regionKey) {
      this.activeRegion = regionKey;
      this.regionBtns.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.wmapRegion === regionKey));
      });
      const preset = REGION_PRESETS[regionKey] || REGION_PRESETS.all;
      if (this.viewLabel) this.viewLabel.textContent = `Live Tribe Atlas · ${preset.label}`;

      if (regionKey === 'all') {
        this.zoom = 1;
        this.tx = 0;
        this.ty = 0;
        this.applyTransform();
      } else if (regionKey === 'yours') {
        const mine = this.cities.find((c) => c.hasYours);
        if (mine) {
          this.selectedKey = mine.key;
          this.focusOnLatLon(mine.lat, mine.lon, mine.region === 'Europe' ? 2.5 : 1.9);
        }
      } else {
        this.focusOnLatLon(preset.lat, preset.lon, preset.zoom);
      }

      this.renderPins();
      this.renderDirectory();
      this.renderDossier();
      this.renderArc();
    }

    bindEvents() {
      this.regionBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.applyRegionPreset(btn.dataset.wmapRegion || 'all');
        });
      });

      if (this.searchInput) {
        this.searchInput.addEventListener('input', () => {
          this.searchQuery = this.searchInput.value.trim().toLowerCase();
          this.renderPins();
          this.renderDirectory();
        });
      }

      if (this.openCarveBtn) {
        this.openCarveBtn.addEventListener('click', () => {
          window.dispatchEvent(new CustomEvent('boogas:wall:open-carve', { detail: {} }));
        });
      }

      if (this.carveCityBtn) {
        this.carveCityBtn.addEventListener('click', () => {
          const city = this.cities.find((c) => c.key === this.selectedKey);
          window.dispatchEvent(new CustomEvent('boogas:wall:open-carve', {
            detail: { city: city?.name || '' }
          }));
        });
      }

      if (this.zoomInBtn) {
        this.zoomInBtn.addEventListener('click', () => {
          this.zoom = Math.min(4.2, this.zoom * 1.45);
          this.clampPan();
          this.applyTransform();
        });
      }

      if (this.zoomOutBtn) {
        this.zoomOutBtn.addEventListener('click', () => {
          this.zoom = Math.max(1, this.zoom / 1.45);
          this.clampPan();
          this.applyTransform();
        });
      }

      if (this.zoomResetBtn) {
        this.zoomResetBtn.addEventListener('click', () => {
          this.searchQuery = '';
          if (this.searchInput) this.searchInput.value = '';
          this.applyRegionPreset('all');
        });
      }

      if (this.viewport) {
        let touchPan = false;
        this.viewport.addEventListener('touchstart', (e) => {
          if (e.touches.length !== 1 || e.target.closest('.boogas-wmap-pin') || this.zoom <= 1.02) return;
          touchPan = true;
          this.dragging = true;
          this.lastX = e.touches[0].clientX;
          this.lastY = e.touches[0].clientY;
          this.viewport.classList.add('is-dragging');
        }, { passive: true });

        this.viewport.addEventListener('touchmove', (e) => {
          if (!touchPan || !this.dragging || !e.touches.length) return;
          if (e.cancelable) e.preventDefault();
          this.tx += e.touches[0].clientX - this.lastX;
          this.ty += e.touches[0].clientY - this.lastY;
          this.lastX = e.touches[0].clientX;
          this.lastY = e.touches[0].clientY;
          this.clampPan();
          this.applyTransform();
        }, { passive: false });

        const endTouchPan = () => {
          if (!touchPan) return;
          touchPan = false;
          this.dragging = false;
          this.viewport.classList.remove('is-dragging');
        };
        this.viewport.addEventListener('touchend', endTouchPan, { passive: true });
        this.viewport.addEventListener('touchcancel', endTouchPan, { passive: true });

        this.viewport.addEventListener('pointerdown', (e) => {
          if (e.pointerType === 'touch' || touchPan) return;
          if (e.target.closest('.boogas-wmap-pin') || this.zoom <= 1.02) return;
          this.dragging = true;
          this.lastX = e.clientX;
          this.lastY = e.clientY;
          this.viewport.classList.add('is-dragging');
          try { this.viewport.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        });

        this.viewport.addEventListener('pointermove', (e) => {
          if (!this.dragging || touchPan) return;
          this.tx += e.clientX - this.lastX;
          this.ty += e.clientY - this.lastY;
          this.lastX = e.clientX;
          this.lastY = e.clientY;
          this.clampPan();
          this.applyTransform();
        });

        const endDrag = () => {
          if (!this.dragging) return;
          this.dragging = false;
          this.viewport.classList.remove('is-dragging');
        };
        this.viewport.addEventListener('pointerup', endDrag);
        this.viewport.addEventListener('pointercancel', endDrag);
      }

      window.addEventListener('boogas:wall:change', (e) => {
        const lastCity = e.detail?.lastMark?.city;
        this.reloadAndRender(false);
        if (lastCity) {
          const meta = resolveCity(lastCity);
          this.selectedKey = meta.key;
          this.renderPins();
          this.renderDirectory();
          this.renderDossier();
          this.renderArc();
        }
      });

      window.addEventListener('boogas:map:focus-city', (e) => {
        this.reloadAndRender(Boolean(e.detail?.highlightYours));
        const rawCity = e.detail?.city;
        if (!rawCity) return;
        const meta = resolveCity(rawCity);
        this.activeRegion = 'all';
        this.regionBtns.forEach((b) => {
          b.setAttribute('aria-pressed', String(b.dataset.wmapRegion === 'all'));
        });
        if (this.viewLabel) this.viewLabel.textContent = 'Live Tribe Atlas · World';
        this.selectCity(meta.key, true);
      });

      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) this.reloadAndRender(false);
      });
    }
  }

  if (!customElements.get('boogas-world-map')) {
    customElements.define('boogas-world-map', BoogasWorldMap);
  }
})();
