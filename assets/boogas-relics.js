/* ==========================================================================
   BOOGAS RELICS : Shared Engine (6 Official Badge Materials + Tiered Odds)
   Materials: Wood, Stone, Metal, Gold, Diamond, Lava
   Everyday items exclude top materials at 1 item; multi-item & collector boost luck.
   ========================================================================== */
(function () {
  'use strict';
  if (window.BoogasRelics) return;

  var STORAGE_KEY = 'boogas_relics_vault_v2';
  var TIER_ORDER = ['wood', 'stone', 'metal', 'gold', 'diamond', 'lava'];

  // Exact 100%-sum probability tables by Product Pool Tier & Order Item Count
  var ODDS_MATRIX = {
    everyday: {
      1: { wood: 55, stone: 30, metal: 12, gold: 3, diamond: 0, lava: 0 },
      2: { wood: 42, stone: 32, metal: 18, gold: 6, diamond: 2, lava: 0 },
      3: { wood: 30, stone: 30, metal: 24, gold: 11, diamond: 4, lava: 1 }
    },
    core: {
      1: { wood: 34, stone: 30, metal: 20, gold: 11, diamond: 5, lava: 0 },
      2: { wood: 22, stone: 28, metal: 25, gold: 16, diamond: 8, lava: 1 },
      3: { wood: 12, stone: 24, metal: 26, gold: 21, diamond: 13, lava: 4 }
    },
    collector: {
      1: { wood: 0, stone: 28, metal: 30, gold: 22, diamond: 14, lava: 6 },
      2: { wood: 0, stone: 18, metal: 28, gold: 26, diamond: 19, lava: 9 },
      3: { wood: 0, stone: 10, metal: 24, gold: 28, diamond: 24, lava: 14 }
    }
  };

  var POOL_LABELS = {
    everyday: 'Everyday Pool : Wood to Gold (unlocks Diamond/Lava on bundles)',
    core: 'Core Pool : Wood to Diamond (unlocks Lava on 2+ items)',
    collector: 'Collector Pool : Stone to Lava (Wood skipped)'
  };

  function readAssets() {
    var script = document.querySelector('[data-boogas-relics-assets]');
    if (script) {
      try { return JSON.parse(script.textContent || '{}'); } catch (_e) { /* ignore */ }
    }
    return {};
  }

  function asset(key, fallback) {
    var map = readAssets();
    return map[key] || fallback;
  }

  function getProducts() {
    return [
      {
        id: 'tablet',
        sku: 'SKU-B01-TAB',
        prefix: 'TAB',
        name: 'Boogas Tablet',
        poolTier: 'everyday',
        editionTotal: 500,
        productImg: asset('sku_tablet', '/assets/boogas-ai-sku-chocolate.jpg'),
        artImg: asset('art_tablet', '/assets/boogas-ai-world-their-chocolate.jpg'),
        tagMethod: 'Inner-Wrapper Scratch-Off Claim Code',
        materials: 'Single-Origin 72% Dark Cacao, Organic Cane Sugar',
        origin: 'Crafted in Brussels, Belgium',
        batch: 'B01-TAB-2026-Q4',
        care: 'Store cool and dry between 14C and 18C.'
      },
      {
        id: 'socks',
        sku: 'SKU-B01-SCK',
        prefix: 'SCK',
        name: 'Ooga Booga Socks',
        poolTier: 'everyday',
        editionTotal: 500,
        productImg: asset('sku_socks', '/assets/boogas-ai-sku-socks.jpg'),
        artImg: asset('art_socks', '/assets/boogas-ai-world-their-socks.jpg'),
        tagMethod: 'Tamper-Evident Sleeve Seal QR',
        materials: '82% Organic Cotton, 16% Polyamide, 2% Elastane',
        origin: 'Knitted in Barcelos, Portugal',
        batch: 'B01-SCK-2026-Q4',
        care: 'Machine wash 30C with like tones. Avoid bleach.'
      },
      {
        id: 'tee',
        sku: 'SKU-B01-TEE',
        prefix: 'TEE',
        name: 'Ooga Booga Tee',
        poolTier: 'core',
        editionTotal: 500,
        productImg: asset('sku_tee', '/assets/boogas-ai-sku-tee.jpg'),
        artImg: asset('art_tee', '/assets/boogas-ai-world-their-tee.jpg'),
        tagMethod: 'Woven NTAG 424 DNA NFC + Hangtag QR',
        materials: '100% Heavyweight Combed Cotton · 280 GSM',
        origin: 'Cut & sewn in Porto, Portugal',
        batch: 'B01-TEE-2026-Q4',
        care: 'Wash cold inside out. Hang dry to keep fabric crisp for years.'
      },
      {
        id: 'mug',
        sku: 'SKU-B01-MUG',
        prefix: 'MUG',
        name: 'Boogas Mug B.01',
        poolTier: 'core',
        editionTotal: 500,
        productImg: asset('sku_mug', '/assets/boogas-ai-sku-mug.jpg'),
        artImg: asset('art_mug', '/assets/boogas-ai-world-their.jpg'),
        tagMethod: 'On-Metal Ferrite NFC Base + Box Seal',
        materials: 'Heavy-Gauge Enamel-Coated Carbon Steel · 350ml',
        origin: 'Kiln-finished in Gdansk, Poland',
        batch: 'B01-MUG-2026-Q4',
        care: 'Hand wash recommended to preserve rim luster.'
      },
      {
        id: 'figurine',
        sku: 'SKU-B01-FIG',
        prefix: 'FIG',
        name: 'Nomad Figurine',
        poolTier: 'collector',
        editionTotal: 500,
        productImg: asset('sku_figurine', '/assets/boogas-ai-sku-figurine.jpg'),
        artImg: asset('art_figurine', '/assets/boogas-ai-world-their-figurine.jpg'),
        tagMethod: 'Embedded Base NTAG 424 DNA NFC + Numbered Card',
        materials: 'Hand-Finished Matte Resin · Numbered Edition of 500',
        origin: 'Cast & painted in small studio lots',
        batch: 'B01-FIG-2026-Q4',
        care: 'Dust gently with a dry microfiber cloth.'
      }
    ];
  }

  var TIERS = {
    wood: {
      key: 'wood',
      label: 'Wood',
      shortLabel: 'Wood',
      rank: 'Base',
      perk: 'Numbered Edition Certificate + Proof of Purchase & Originality.'
    },
    stone: {
      key: 'stone',
      label: 'Stone',
      shortLabel: 'Stone',
      rank: 'Common',
      perk: 'Stone-Carved Cave Pass Stamp + Proof of Purchase & Originality.'
    },
    metal: {
      key: 'metal',
      label: 'Metal',
      shortLabel: 'Metal',
      rank: 'Forged',
      perk: 'Forged Metal Cave Wall Badge Flair + Set Progress Boost.'
    },
    gold: {
      key: 'gold',
      label: 'Gold',
      shortLabel: 'Gold',
      rank: 'Rare',
      perk: 'Secret Chapter Lore Entry + 24h Early Access to Bounce 02.'
    },
    diamond: {
      key: 'diamond',
      label: 'Diamond',
      shortLabel: 'Diamond',
      rank: 'Ultra',
      perk: 'VIP Drop Reservation + Early Prototype Sneak Peeks.'
    },
    lava: {
      key: 'lava',
      label: 'Lava',
      shortLabel: 'Lava',
      rank: 'Top Tier',
      perk: 'Signed Founder Studio Note + Physical Bonus Pin Voucher on Next Order.'
    }
  };

  function getProduct(id) {
    var list = getProducts();
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return list[0];
  }

  function getOdds(poolTier, bundleQty) {
    var pool = ODDS_MATRIX[poolTier] || ODDS_MATRIX.core;
    var q = Number(bundleQty) >= 3 ? 3 : (Number(bundleQty) === 2 ? 2 : 1);
    return pool[q];
  }

  function createStarterState() {
    return {
      orderSeq: 105,
      relics: [
        {
          id: 'rel-bg-0104-tee',
          orderId: '#BG-0104',
          productId: 'tee',
          tier: 'gold',
          oddsUsed: '16%',
          bundleQty: 2,
          editionNum: 142,
          serial: 'BGS-B01-TEE-0142',
          status: 'pending',
          sealed: true,
          rollValue: 8140,
          seedHash: 'c8f1a29d40be376511ab',
          signature: 'ed25519:5f29c81a44d0e72b...39af',
          tapCount: 0,
          purchasedAt: 'Dec 18, 2026',
          ownerName: 'Alex Nomad',
          ownerEmail: 'alex@boogas.io',
          history: [
            { label: 'Order #BG-0104 (2 items) paid : Sealed Relic Pack issued', time: 'Dec 18, 10:12' }
          ]
        },
        {
          id: 'rel-bg-0104-mug',
          orderId: '#BG-0104',
          productId: 'mug',
          tier: 'metal',
          oddsUsed: '25%',
          bundleQty: 2,
          editionNum: 87,
          serial: 'BGS-B01-MUG-0087',
          status: 'pending',
          sealed: false,
          rollValue: 6420,
          seedHash: 'a94f3c8e2b7d1045e16c',
          signature: 'ed25519:7c42d9a81f0b3e55...e491',
          tapCount: 0,
          purchasedAt: 'Dec 18, 2026',
          ownerName: 'Alex Nomad',
          ownerEmail: 'alex@boogas.io',
          history: [
            { label: 'Order #BG-0104 (2 items) paid : Certificate issued', time: 'Dec 18, 10:12' },
            { label: 'Sealed pack revealed : Metal (25%)', time: 'Dec 18, 10:14' }
          ]
        },
        {
          id: 'rel-bg-0091-socks',
          orderId: '#BG-0091',
          productId: 'socks',
          tier: 'wood',
          oddsUsed: '55%',
          bundleQty: 1,
          editionNum: 214,
          serial: 'BGS-B01-SCK-0214',
          status: 'verified',
          sealed: false,
          rollValue: 2180,
          seedHash: '4d20e61ab8c53f91d204',
          signature: 'ed25519:9a10b4c772e81140...c82b',
          tapCount: 2,
          purchasedAt: 'Nov 29, 2026',
          ownerName: 'Alex Nomad',
          ownerEmail: 'alex@boogas.io',
          history: [
            { label: 'Order #BG-0091 paid : Certificate issued', time: 'Nov 29, 14:22' },
            { label: 'Sealed pack revealed : Wood (55%)', time: 'Nov 29, 14:23' },
            { label: 'Sleeve QR verified (#001-#002) : Verified Original', time: 'Dec 03, 18:05' }
          ]
        },
        {
          id: 'rel-bg-0068-fig',
          orderId: '#BG-0068',
          productId: 'figurine',
          tier: 'lava',
          oddsUsed: '6%',
          bundleQty: 1,
          editionNum: 19,
          serial: 'BGS-B01-FIG-0019',
          status: 'verified',
          sealed: false,
          rollValue: 9682,
          seedHash: 'f032b8e9a1c46d77510f',
          signature: 'ed25519:2b87e4d109c3a6f8...d104',
          tapCount: 4,
          purchasedAt: 'Oct 14, 2026',
          ownerName: 'Alex Nomad',
          ownerEmail: 'alex@boogas.io',
          history: [
            { label: 'Order #BG-0068 paid : Certificate issued', time: 'Oct 14, 09:40' },
            { label: 'Sealed pack revealed : Lava (6%)', time: 'Oct 14, 09:41' },
            { label: 'Embedded NFC base tapped (#001-#004) : Verified Original', time: 'Oct 18, 12:15' }
          ]
        }
      ]
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.relics) && parsed.relics.length) return parsed;
      }
    } catch (_e) { /* ignore */ }
    return createStarterState();
  }

  var state = loadState();
  var vaultFilter = 'all';
  var toastTimer = null;

  function saveState() {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_e) { /* ignore */ }
  }

  function emitChange(reason, relic) {
    saveState();
    window.dispatchEvent(new CustomEvent('boogas:relics:change', {
      detail: { reason: reason || 'update', relic: relic || null, summary: getSummary() }
    }));
  }

  function showToast(msg) {
    var el = document.querySelector('.boogas-relic-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'boogas-relic-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.hidden = true; }, 2900);
  }

  function formatNow() {
    var d = new Date();
    var mon = d.toLocaleString('en-US', { month: 'short' });
    var day = String(d.getDate()).padStart(2, '0');
    var hh = String(d.getHours()).padStart(2, '0');
    var mm = String(d.getMinutes()).padStart(2, '0');
    return mon + ' ' + day + ', ' + hh + ':' + mm;
  }

  function pseudoHash(str) {
    var h1 = 2166136261;
    var h2 = 33554467;
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 16777619);
      h2 = Math.imul(h2 ^ (c + i), 2246822519);
    }
    var a = Math.abs(h1).toString(16).padStart(8, '0');
    var b = Math.abs(h2).toString(16).padStart(8, '0');
    var cStr = Math.abs(h1 ^ h2).toString(16).padStart(8, '0');
    return (a + b + cStr).slice(0, 20);
  }

  function rollForProduct(productId, bundleQty, rollMode, hashSeed) {
    var p = getProduct(productId);
    var qty = Number(bundleQty) >= 3 ? 3 : (Number(bundleQty) === 2 ? 2 : 1);
    var odds = getOdds(p.poolTier, qty);
    var rawRoll = parseInt(String(hashSeed || '1a2b3c').slice(0, 6), 16) % 10000;

    if (rollMode === 'lava') {
      return {
        tier: 'lava',
        rollValue: 9920 + (rawRoll % 80),
        oddsUsed: (odds.lava > 0 ? odds.lava : getOdds('collector', 3).lava) + '% (Demo)'
      };
    }
    if (rollMode === 'diamond') {
      return {
        tier: 'diamond',
        rollValue: 9200 + (rawRoll % 400),
        oddsUsed: (odds.diamond > 0 ? odds.diamond : getOdds('core', 3).diamond) + '% (Demo)'
      };
    }

    var pctRoll = rawRoll / 100; // 0.00 - 99.99
    var acc = 0;
    for (var i = 0; i < TIER_ORDER.length; i++) {
      var k = TIER_ORDER[i];
      acc += odds[k];
      if (odds[k] > 0 && pctRoll < acc) {
        return { tier: k, rollValue: rawRoll, oddsUsed: odds[k] + '%' };
      }
    }
    return { tier: odds.stone > 0 ? 'stone' : 'wood', rollValue: rawRoll, oddsUsed: (odds.stone || odds.wood) + '%' };
  }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function statusPillHtml(status) {
    if (status === 'verified') return '<span class="boogas-relic-status boogas-relic-status--verified">✓ Verified Original</span>';
    if (status === 'voided') return '<span class="boogas-relic-status boogas-relic-status--voided">✕ Voided / Returned</span>';
    return '<span class="boogas-relic-status boogas-relic-status--pending">◐ Pending Physical Tap</span>';
  }

  function getOddsLabel(relic) {
    if (relic.oddsUsed) return relic.oddsUsed;
    var p = getProduct(relic.productId);
    var odds = getOdds(p.poolTier, relic.bundleQty || 1);
    return (odds[relic.tier] || 0) + '%';
  }

  function buildCardHtml(relic, tilt) {
    var p = getProduct(relic.productId);
    var t = TIERS[relic.tier] || TIERS.stone;
    var ed = '#' + String(relic.editionNum).padStart(4, '0') + ' / ' + p.editionTotal;
    var oddsStr = getOddsLabel(relic);
    return [
      '<div class="boogas-relic-card boogas-relic-card--' + t.key + '"' + (tilt ? ' data-relic-tilt' : '') + '>',
      '  <div class="boogas-relic-card__inner">',
      '    <div class="boogas-relic-card__head">',
      '      <span class="boogas-relic-pill boogas-relic-pill--' + t.key + '">' + esc(t.shortLabel) + (oddsStr !== '0%' ? ' · ' + esc(oddsStr) : '') + '</span>',
      '      <span>' + ed + '</span>',
      '    </div>',
      '    <img src="' + esc(p.artImg) + '" alt="' + esc(p.name) + ' digital relic artwork" class="boogas-relic-card__art" width="480" height="360" loading="lazy" draggable="false">',
      '    <div class="boogas-relic-card__body">',
      '      <h3 class="boogas-relic-card__title">' + esc(p.name.toUpperCase()) + '</h3>',
      '      <div class="boogas-relic-card__serial">' + esc(relic.serial) + '</div>',
      '      <div class="boogas-relic-card__foot">',
      '        <span>' + esc(t.label) + ' Material</span>',
      '        <span>Tap ' + String(relic.tapCount).padStart(3, '0') + '</span>',
      '      </div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('');
  }

  function bindTilt(root) {
    (root || document).querySelectorAll('[data-relic-tilt]').forEach(function (card) {
      if (card.dataset.relicTiltBound === '1') return;
      card.dataset.relicTiltBound = '1';
      card.addEventListener('pointermove', function (ev) {
        var r = card.getBoundingClientRect();
        var px = (ev.clientX - r.left) / r.width;
        var py = (ev.clientY - r.top) / r.height;
        card.style.setProperty('--rx', ((0.5 - py) * 12).toFixed(2) + 'deg');
        card.style.setProperty('--ry', ((px - 0.5) * 14).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', function () {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      });
    });
  }

  function getSummary() {
    var total = state.relics.length;
    var sealed = state.relics.filter(function (r) { return r.sealed; }).length;
    var verified = state.relics.filter(function (r) { return r.status === 'verified' && !r.sealed; }).length;
    var rarePlus = state.relics.filter(function (r) {
      return !r.sealed && r.status !== 'voided' && (r.tier === 'gold' || r.tier === 'diamond' || r.tier === 'lava');
    }).length;
    var setMap = {};
    state.relics.forEach(function (r) {
      if (!r.sealed && r.status !== 'voided') setMap[r.productId] = true;
    });
    return {
      total: total,
      sealed: sealed,
      verified: verified,
      rarePlus: rarePlus,
      uniqueSkus: Object.keys(setMap).length,
      totalSkus: getProducts().length
    };
  }

  function findById(id) {
    for (var i = 0; i < state.relics.length; i++) {
      if (state.relics[i].id === id) return state.relics[i];
    }
    return null;
  }

  function issueDemoOrder(productId, rollMode, bundleQty) {
    var p = getProduct(productId);
    var qty = Number(bundleQty) >= 3 ? 3 : (Number(bundleQty) === 2 ? 2 : 1);
    var num = state.orderSeq++;
    var orderId = '#BG-' + String(num).padStart(4, '0');
    var hash = pseudoHash(orderId + '|' + p.sku + '|' + qty + '|' + Date.now() + '|' + Math.random());
    var res = rollForProduct(p.id, qty, rollMode, hash);
    var edNum = Math.min(p.editionTotal, 100 + num);
    var serial = 'BGS-B01-' + p.prefix + '-' + String(edNum).padStart(4, '0');
    var rec = {
      id: 'rel-' + num + '-' + Date.now(),
      orderId: orderId,
      productId: p.id,
      tier: res.tier,
      oddsUsed: res.oddsUsed,
      bundleQty: qty,
      editionNum: edNum,
      serial: serial,
      status: 'pending',
      sealed: true,
      rollValue: res.rollValue,
      seedHash: hash,
      signature: 'ed25519:' + hash.slice(0, 14) + '...' + hash.slice(-4),
      tapCount: 0,
      purchasedAt: formatNow(),
      ownerName: 'Alex Nomad',
      ownerEmail: 'alex@boogas.io',
      history: [{ label: 'Order ' + orderId + ' (' + qty + (qty === 3 ? '+ items' : (qty === 2 ? ' items' : ' item')) + ') paid : Sealed Pack issued', time: formatNow() }]
    };
    state.relics.unshift(rec);
    emitChange('issued', rec);
    return rec;
  }

  function unseal(id) {
    var r = findById(id);
    if (!r || !r.sealed) return r;
    r.sealed = false;
    var t = TIERS[r.tier] || TIERS.stone;
    r.history.push({ label: 'Sealed pack revealed : ' + t.label + ' (' + getOddsLabel(r) + ')', time: formatNow() });
    emitChange('unsealed', r);
    showToast('Revealed ' + t.label + ' (' + getOddsLabel(r) + ')!');
    return r;
  }

  function tapPhysical(id) {
    var r = findById(id);
    if (!r || r.status === 'voided') return r;
    r.status = 'verified';
    r.tapCount += 1;
    r.history.push({
      label: 'Physical tag tapped (counter #' + String(r.tapCount).padStart(3, '0') + ') : Verified Original',
      time: formatNow()
    });
    emitChange('verified', r);
    showToast('Verified Original! Order + physical tag matched.');
    return r;
  }

  function transfer(id, newName, newEmail) {
    var r = findById(id);
    if (!r || r.status === 'voided') return r;
    r.history.push({ label: 'Transferred from ' + r.ownerName + ' to ' + newName, time: formatNow() });
    r.ownerName = newName;
    r.ownerEmail = newEmail;
    emitChange('transferred', r);
    showToast('Ownership transferred to ' + newName + '.');
    return r;
  }

  function refund(id) {
    var r = findById(id);
    if (!r) return null;
    r.status = 'voided';
    r.history.push({ label: 'Order refunded : Certificate automatically voided', time: formatNow() });
    emitChange('voided', r);
    showToast('Refund simulated : Certificate voided against reuse.');
    return r;
  }

  function reset() {
    state = createStarterState();
    emitChange('reset', null);
    showToast('Relic Vault reset to starter Bounce 01 set.');
  }

  /* ---------- Certificate Modal ---------- */
  function ensureModal() {
    var modal = document.getElementById('BoogasRelicCertModal');
    if (modal) return modal;
    modal = document.createElement('div');
    modal.id = 'BoogasRelicCertModal';
    modal.className = 'boogas-relic-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'BoogasRelicCertTitle');
    modal.hidden = true;
    modal.innerHTML = [
      '<div class="boogas-relic-modal__backdrop" data-relic-modal-close></div>',
      '<div class="boogas-relic-modal__dialog">',
      '  <div class="boogas-relic-modal__topbar">',
      '    <span class="boogas-eyebrow" id="BoogasRelicCertEyebrow">AUTHENTICITY CERTIFICATE</span>',
      '    <button type="button" class="boogas-relic-modal__close" aria-label="Close certificate" data-relic-modal-close>×</button>',
      '  </div>',
      '  <div id="BoogasRelicCertBody"></div>',
      '</div>'
    ].join('');
    document.body.appendChild(modal);
    modal.querySelectorAll('[data-relic-modal-close]').forEach(function (el) {
      el.addEventListener('click', function () { modal.hidden = true; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) modal.hidden = true;
    });
    return modal;
  }

  function openCertificateModal(id) {
    var r = findById(id);
    if (!r) return;
    var modal = ensureModal();
    var p = getProduct(r.productId);
    document.getElementById('BoogasRelicCertEyebrow').textContent = 'AUTHENTICITY CERTIFICATE · ' + r.serial;
    var body = document.getElementById('BoogasRelicCertBody');
    body.innerHTML = [
      '<div class="boogas-relic-modal__grid">',
      '  <div>' + buildCardHtml(r, true) + '</div>',
      '  <div style="display:flex;flex-direction:column;gap:0.85rem;">',
      '    <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap;">',
      '      <h2 class="boogas-display" id="BoogasRelicCertTitle" style="margin:0;font-size:1.45rem;">' + esc(p.name.toUpperCase()) + '</h2>',
             statusPillHtml(r.status),
      '    </div>',
      '    <dl class="boogas-proof-grid">',
      '      <div class="boogas-proof-cell"><dt>Proof of Purchase</dt><dd>' + esc(r.orderId) + ' · ' + esc(r.purchasedAt) + '</dd></div>',
      '      <div class="boogas-proof-cell"><dt>Current Owner</dt><dd>' + esc(r.ownerName) + '</dd></div>',
      '      <div class="boogas-proof-cell"><dt>Physical Tag</dt><dd>' + esc(p.tagMethod) + '</dd></div>',
      '      <div class="boogas-proof-cell"><dt>Security Seal</dt><dd>' + esc(r.signature) + '</dd></div>',
      '    </dl>',
      '    <div>',
      '      <span class="boogas-eyebrow">Provenance Timeline</span>',
      '      <ul class="boogas-relic-timeline">' + r.history.map(function (h) {
               return '<li><span>' + esc(h.label) + '</span><span class="boogas-relic-timeline__time">' + esc(h.time) + '</span></li>';
             }).join('') + '</ul>',
      '    </div>',
      '    <div style="display:flex;align-items:center;gap:0.65rem 1rem;flex-wrap:wrap;">',
             (r.status === 'pending' ? '<button type="button" class="boogas-btn boogas-btn--primary" data-modal-tap>Tap Physical Tag Now</button>' : ''),
      '      <a href="/pages/verify?serial=' + encodeURIComponent(r.serial) + '" class="boogas-btn boogas-btn--yellow">Check in Public Verifier →</a>',
             (r.status !== 'voided' ? '<button type="button" class="boogas-text-link" style="color:var(--boogas-rlc-bad-ink);" data-modal-refund>Simulate Refund</button>' : ''),
      '    </div>',
           (r.status !== 'voided' ? [
             '<div class="boogas-relic-transfer">',
             '  <span class="boogas-eyebrow">Transfer Ownership (Gift or Resale)</span>',
             '  <form class="boogas-relic-transfer__row" data-modal-transfer>',
             '    <input type="text" name="owner_name" placeholder="New owner name" required>',
             '    <input type="email" name="owner_email" placeholder="New owner email" required>',
             '    <button type="submit" class="boogas-btn boogas-btn--primary" style="padding:0.46rem 0.85rem;font-size:0.74rem;">Transfer</button>',
             '  </form>',
             '</div>'
           ].join('') : ''),
      '  </div>',
      '</div>'
    ].join('');

    bindTilt(body);
    modal.hidden = false;

    var tapBtn = body.querySelector('[data-modal-tap]');
    if (tapBtn) tapBtn.addEventListener('click', function () { tapPhysical(r.id); openCertificateModal(r.id); });

    var refBtn = body.querySelector('[data-modal-refund]');
    if (refBtn) refBtn.addEventListener('click', function () { refund(r.id); openCertificateModal(r.id); });

    var form = body.querySelector('[data-modal-transfer]');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var n = form.elements.owner_name.value.trim();
        var em = form.elements.owner_email.value.trim();
        if (!n || !em) return;
        transfer(r.id, n, em);
        openCertificateModal(r.id);
      });
    }
  }

  /* ---------- Mount 1 : Homepage Showcase ---------- */
  function mountHome(host) {
    if (!host) return;
    var activeTier = 'lava';
    var sampleMode = 'card';
    var sampleRelic = null;

    var sampleByTier = {
      lava: { id: 'home-l', orderId: '#BG-0068', productId: 'figurine', tier: 'lava', oddsUsed: '6%', bundleQty: 1, editionNum: 19, serial: 'BGS-B01-FIG-0019', status: 'verified', tapCount: 4 },
      diamond: { id: 'home-d', orderId: '#BG-0082', productId: 'figurine', tier: 'diamond', oddsUsed: '14%', bundleQty: 1, editionNum: 64, serial: 'BGS-B01-FIG-0064', status: 'verified', tapCount: 2 },
      gold: { id: 'home-g', orderId: '#BG-0104', productId: 'tee', tier: 'gold', oddsUsed: '11%', bundleQty: 1, editionNum: 142, serial: 'BGS-B01-TEE-0142', status: 'verified', tapCount: 2 },
      metal: { id: 'home-m', orderId: '#BG-0104', productId: 'mug', tier: 'metal', oddsUsed: '20%', bundleQty: 1, editionNum: 87, serial: 'BGS-B01-MUG-0087', status: 'verified', tapCount: 3 },
      stone: { id: 'home-s', orderId: '#BG-0091', productId: 'socks', tier: 'stone', oddsUsed: '30%', bundleQty: 1, editionNum: 214, serial: 'BGS-B01-SCK-0214', status: 'verified', tapCount: 1 },
      wood: { id: 'home-w', orderId: '#BG-0077', productId: 'tablet', tier: 'wood', oddsUsed: '55%', bundleQty: 1, editionNum: 308, serial: 'BGS-B01-TAB-0308', status: 'verified', tapCount: 1 }
    };

    function render() {
      var sealImg = asset('seal_green', '/assets/boogas-logo-seal-green.webp');
      var visualHtml;
      if (sampleMode === 'sealed') {
        var p = getProduct(sampleRelic.productId);
        visualHtml = [
          '<div class="boogas-relic-pack" data-home-pack>',
          '  <div class="boogas-relic-pack__tape">BOOGAS SEAL · TEAR TO REVEAL</div>',
          '  <img src="' + esc(sealImg) + '" alt="" class="boogas-relic-pack__seal" width="64" height="64" draggable="false">',
          '  <img src="' + esc(p.productImg) + '" alt="' + esc(p.name) + '" class="boogas-relic-pack__thumb" width="124" height="92" draggable="false">',
          '  <h3 class="boogas-relic-pack__title">' + esc(p.name.toUpperCase()) + '</h3>',
          '  <div class="boogas-relic-pack__meta">Sample Unseal · ' + esc(p.poolTier.toUpperCase()) + ' Pool</div>',
          '</div>'
        ].join('');
      } else {
        var shown = sampleMode === 'revealed' && sampleRelic ? sampleRelic : sampleByTier[activeTier];
        visualHtml = '<div class="boogas-relic-pop">' + buildCardHtml(shown, true) + '</div>';
      }

      var actionBtn = sampleMode === 'sealed'
        ? '<button type="button" class="boogas-btn boogas-btn--yellow" data-home-tear>Tear Seal &amp; Reveal →</button>'
        : '<button type="button" class="boogas-btn boogas-btn--primary" data-home-try>Try a Sample Unseal</button>';

      var noteText = sampleMode === 'sealed'
        ? 'Your sample pack is sealed. Tear the studio tape to roll!'
        : (sampleMode === 'revealed' && sampleRelic
            ? 'Sample pulled ' + TIERS[sampleRelic.tier].label + ' (' + sampleRelic.oddsUsed + ') from the ' + getProduct(sampleRelic.productId).poolTier.toUpperCase() + ' pool.'
            : 'Switch between all 6 badge materials above to preview every finish.');

      host.innerHTML = [
        '<div class="boogas-relics-home-stage">',
        '  <div class="boogas-relics-home-stage__bar">',
        '    <div class="boogas-relics-tier-tabs" role="tablist" aria-label="Preview badge material">',
               ['lava', 'diamond', 'gold', 'metal', 'stone', 'wood'].map(function (k) {
                 var isAct = sampleMode === 'card' && activeTier === k;
                 return '<button type="button" class="boogas-relics-tier-btn' + (isAct ? ' is-active' : '') + '" role="tab" aria-selected="' + isAct + '" data-home-tier="' + k + '">' + TIERS[k].shortLabel + '</button>';
               }).join(''),
        '    </div>',
        '  </div>',
        '  <div class="boogas-relics-home-stage__card">' + visualHtml + '</div>',
        '  <div class="boogas-relics-home-stage__cta">' + actionBtn + '</div>',
        '  <p class="boogas-relics-home-note">' + esc(noteText) + '</p>',
        '</div>'
      ].join('');

      bindTilt(host);

      host.querySelectorAll('[data-home-tier]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          activeTier = btn.getAttribute('data-home-tier');
          sampleMode = 'card';
          render();
        });
      });

      var tryBtn = host.querySelector('[data-home-try]');
      if (tryBtn) {
        tryBtn.addEventListener('click', function () {
          var prods = getProducts();
          var pick = prods[Math.floor(Math.random() * prods.length)];
          var hash = pseudoHash(pick.sku + '|' + Date.now() + '|' + Math.random());
          var res = rollForProduct(pick.id, 2, 'honest', hash);
          sampleRelic = {
            id: 'sample-' + Date.now(),
            orderId: 'SAMPLE',
            productId: pick.id,
            tier: res.tier,
            oddsUsed: res.oddsUsed,
            bundleQty: 2,
            editionNum: 100 + Math.floor(Math.random() * 350),
            serial: 'BGS-B01-' + pick.prefix + '-DEMO',
            status: 'verified',
            tapCount: 1
          };
          sampleMode = 'sealed';
          render();
        });
      }

      var tearBtn = host.querySelector('[data-home-tear]');
      if (tearBtn) {
        tearBtn.addEventListener('click', function () {
          var pack = host.querySelector('[data-home-pack]');
          tearBtn.disabled = true;
          tearBtn.textContent = 'Unsealing...';
          if (pack) pack.classList.add('is-tearing');
          window.setTimeout(function () {
            sampleMode = 'revealed';
            render();
            showToast('Sample pull: ' + TIERS[sampleRelic.tier].label + ' (' + sampleRelic.oddsUsed + ')!');
          }, 700);
        });
      }
    }

    render();
  }

  /* ---------- Mount 2 : PDP Interactive Bundle Luck Drawer ---------- */
  function mountPdpRelic(host) {
    if (!host) return;
    var poolTier = host.getAttribute('data-pdp-pool-tier') || 'core';
    var btns = host.querySelectorAll('[data-pdp-bundle-qty]');
    var rowsHost = host.querySelector('[data-pdp-odds-rows]');
    if (!rowsHost) return;

    function lockReason(matKey, qty) {
      if (poolTier === 'collector' && matKey === 'wood') return 'Skipped on Collector items.';
      if (poolTier === 'everyday' && matKey === 'diamond' && qty < 2) return 'Unlocks at 2+ items in order.';
      if (poolTier === 'everyday' && matKey === 'lava' && qty < 3) return 'Unlocks at 3+ items in order.';
      if (poolTier === 'core' && matKey === 'lava' && qty < 2) return 'Unlocks at 2+ items in order.';
      return TIERS[matKey].perk;
    }

    function renderRows(qty) {
      var odds = getOdds(poolTier, qty);
      rowsHost.innerHTML = TIER_ORDER.map(function (k) {
        var pct = odds[k];
        var locked = pct === 0;
        var note = locked ? lockReason(k, qty) : TIERS[k].perk;
        return [
          '<div class="boogas-pdp-relic__row' + (locked ? ' is-locked' : '') + '">',
          '  <strong>' + esc(TIERS[k].label) + '</strong>',
          '  <span class="boogas-pdp-relic__pct">' + pct + '%</span>',
          '  <span class="boogas-pdp-relic__perk">' + esc(note) + '</span>',
          '</div>'
        ].join('');
      }).join('');
    }

    btns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var qty = Number(btn.getAttribute('data-pdp-bundle-qty') || 1);
        btns.forEach(function (b) {
          var act = b === btn;
          b.classList.toggle('is-active', act);
          b.setAttribute('aria-pressed', String(act));
        });
        renderRows(qty);
      });
    });

    renderRows(1);
  }

  /* ---------- Mount 3 : Account Cave Vault Tab ---------- */
  function mountVault(host) {
    if (!host) return;

    function render() {
      var s = getSummary();
      var pct = Math.round((s.uniqueSkus / s.totalSkus) * 100);
      var sealedRelics = state.relics.filter(function (r) { return r.sealed; });

      var sealedBanner = sealedRelics.length
        ? [
            '<div class="boogas-vault-sealed-banner">',
            '  <span><strong>' + sealedRelics.length + ' sealed pack' + (sealedRelics.length === 1 ? '' : 's') + ' ready to open!</strong> Tear the studio tape below to reveal your badge material.</span>',
            '  <a href="/pages/verify#demo-unseal" class="boogas-text-link">+ Simulate New Order →</a>',
            '</div>'
          ].join('')
        : '';

      var filtered = state.relics.filter(function (r) {
        if (vaultFilter === 'verified') return !r.sealed && r.status === 'verified';
        if (vaultFilter === 'pending') return r.sealed || r.status === 'pending';
        if (vaultFilter === 'rare_plus') return !r.sealed && (r.tier === 'gold' || r.tier === 'diamond' || r.tier === 'lava');
        if (vaultFilter === 'voided') return r.status === 'voided';
        return true;
      });

      var cardsHtml = filtered.map(function (r) {
        var p = getProduct(r.productId);
        if (r.sealed) {
          return [
            '<div class="boogas-vault-sealed-slot" data-vault-pack="' + esc(r.id) + '">',
            '  <div class="boogas-relic-pack" style="padding:1.15rem 1rem;">',
            '    <div class="boogas-relic-pack__tape">SEALED · TEAR TO REVEAL</div>',
            '    <img src="' + esc(p.productImg) + '" alt="' + esc(p.name) + '" class="boogas-relic-pack__thumb" width="124" height="92" draggable="false">',
            '    <h3 class="boogas-relic-pack__title" style="font-size:1.25rem;">' + esc(p.name.toUpperCase()) + '</h3>',
            '    <div class="boogas-relic-pack__meta">' + esc(r.orderId) + ' · Sealed Relic Pack</div>',
            '  </div>',
            '  <button type="button" class="boogas-btn boogas-btn--yellow" data-vault-unseal="' + esc(r.id) + '">Tear Seal &amp; Reveal →</button>',
            '</div>'
          ].join('');
        }
        return [
          '<article class="boogas-vault-item" data-vault-cert="' + esc(r.id) + '" tabindex="0" role="button" aria-label="Open certificate for ' + esc(p.name) + '">',
               buildCardHtml(r, true),
          '  <div class="boogas-vault-item__meta">',
          '    <span>' + esc(r.orderId) + '</span>',
               statusPillHtml(r.status),
          '  </div>',
          '</article>'
        ].join('');
      }).join('');

      host.innerHTML = [
        '<div class="boogas-vault-stats">',
        '  <div class="boogas-vault-stat"><span class="boogas-vault-stat__lbl">Total Relics</span><span class="boogas-vault-stat__val">' + s.total + '</span></div>',
        '  <div class="boogas-vault-stat"><span class="boogas-vault-stat__lbl">Verified Originals</span><span class="boogas-vault-stat__val">' + s.verified + '</span></div>',
        '  <div class="boogas-vault-stat"><span class="boogas-vault-stat__lbl">Gold+ Materials</span><span class="boogas-vault-stat__val">' + s.rarePlus + '</span></div>',
        '  <div class="boogas-vault-stat">',
        '    <span class="boogas-vault-stat__lbl">Bounce 01 Set</span>',
        '    <span class="boogas-vault-stat__val">' + s.uniqueSkus + ' / ' + s.totalSkus + '</span>',
        '    <div class="boogas-vault-progress"><div class="boogas-vault-progress__fill" style="width:' + pct + '%;"></div></div>',
        '  </div>',
        '</div>',
        sealedBanner,
        '<div class="boogas-vault-toolbar">',
        '  <div class="boogas-vault-filters" role="group" aria-label="Filter relics">',
             [
               ['all', 'All Relics'],
               ['verified', 'Verified Original'],
               ['pending', 'Sealed / Pending Tap'],
               ['rare_plus', 'Gold, Diamond & Lava'],
               ['voided', 'Voided']
             ].map(function (pair) {
               var act = vaultFilter === pair[0];
               return '<button type="button" class="boogas-vault-chip' + (act ? ' is-active' : '') + '" data-vault-filter="' + pair[0] + '" aria-pressed="' + act + '">' + pair[1] + '</button>';
             }).join(''),
        '  </div>',
        '  <a href="/pages/verify" class="boogas-text-link">Open Public Verifier →</a>',
        '</div>',
        '<div class="boogas-vault-grid">' + (cardsHtml || '<p style="color:var(--boogas-ink-muted);">No relics match this filter.</p>') + '</div>'
      ].join('');

      bindTilt(host);

      host.querySelectorAll('[data-vault-filter]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          vaultFilter = btn.getAttribute('data-vault-filter');
          render();
        });
      });

      host.querySelectorAll('[data-vault-unseal]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var id = btn.getAttribute('data-vault-unseal');
          var slot = btn.closest('[data-vault-pack]');
          var pack = slot ? slot.querySelector('.boogas-relic-pack') : null;
          btn.disabled = true;
          btn.textContent = 'Unsealing...';
          if (pack) pack.classList.add('is-tearing');
          window.setTimeout(function () {
            unseal(id);
            render();
          }, 700);
        });
      });

      host.querySelectorAll('[data-vault-cert]').forEach(function (card) {
        var open = function () { openCertificateModal(card.getAttribute('data-vault-cert')); };
        card.addEventListener('click', open);
        card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
      });
    }

    window.addEventListener('boogas:relics:change', render);
    render();
  }

  /* ---------- Mount 4 : Public Verify Page (/pages/verify) ---------- */
  function mountVerify(host) {
    if (!host) return;
    var input = host.querySelector('[data-verify-input]');
    var resultEl = host.querySelector('[data-verify-result]');
    var form = host.querySelector('[data-verify-form]');
    var simHost = host.querySelector('[data-verify-sim]');

    function renderPassport(r) {
      var p = getProduct(r.productId);
      var t = TIERS[r.tier] || TIERS.stone;
      var cls = 'boogas-passport__banner--warn';
      var verdict = 'PURCHASE VERIFIED · PHYSICAL SEAL PENDING';
      var sub = 'This order is genuine, but the physical item tag has not yet been tapped on delivery.';
      if (r.status === 'verified') {
        cls = 'boogas-passport__banner--ok';
        verdict = 'AUTHENTIC BOOGAS ORIGINAL';
        sub = 'Both the Shopify order record and the physical item tag match.';
      } else if (r.status === 'voided') {
        cls = 'boogas-passport__banner--bad';
        verdict = 'CERTIFICATE VOIDED · ORDER RETURNED';
        sub = 'This order was refunded. The certificate and unlocked perks are permanently revoked.';
      }

      resultEl.innerHTML = [
        '<div class="boogas-passport">',
        '  <div class="boogas-passport__banner ' + cls + '">',
        '    <div><h2 class="boogas-passport__verdict">' + verdict + '</h2><span style="font-size:0.86rem;">' + sub + '</span></div>',
               statusPillHtml(r.status),
        '  </div>',
        '  <div class="boogas-passport__grid">',
        '    <div>' + buildCardHtml(r, true) + '</div>',
        '    <div style="display:flex;flex-direction:column;gap:0.85rem;">',
        '      <dl class="boogas-proof-grid">',
        '        <div class="boogas-proof-cell"><dt>Serial ID</dt><dd>' + esc(r.serial) + '</dd></div>',
        '        <div class="boogas-proof-cell"><dt>Badge Material</dt><dd>' + esc(t.label) + ' (' + esc(getOddsLabel(r)) + ')</dd></div>',
        '        <div class="boogas-proof-cell"><dt>Order Reference</dt><dd>' + esc(r.orderId) + '</dd></div>',
        '        <div class="boogas-proof-cell"><dt>Current Owner</dt><dd>' + esc(r.ownerName) + '</dd></div>',
        '        <div class="boogas-proof-cell"><dt>Security Seal</dt><dd>' + esc(r.signature) + '</dd></div>',
        '        <div class="boogas-proof-cell"><dt>Verified Taps</dt><dd>' + String(r.tapCount).padStart(3, '0') + '</dd></div>',
        '      </dl>',
        '      <div>',
        '        <span class="boogas-eyebrow">Provenance Chain</span>',
        '        <ul class="boogas-relic-timeline">' + r.history.map(function (h) {
                   return '<li><span>' + esc(h.label) + '</span><span class="boogas-relic-timeline__time">' + esc(h.time) + '</span></li>';
                 }).join('') + '</ul>',
        '      </div>',
        '      <details class="boogas-dpp-box" open>',
        '        <summary>EU Digital Product Passport (Materials &amp; Care)</summary>',
        '        <div class="boogas-dpp-grid">',
        '          <div><strong>Materials:</strong><br>' + esc(p.materials) + '</div>',
        '          <div><strong>Origin:</strong><br>' + esc(p.origin) + '</div>',
        '          <div><strong>Batch ID:</strong><br>' + esc(p.batch) + '</div>',
        '          <div><strong>Care &amp; Longevity:</strong><br>' + esc(p.care) + '</div>',
        '        </div>',
        '      </details>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('');
      bindTilt(resultEl);
    }

    function renderClonedAlert() {
      if (input) input.value = 'BGS-B01-FIG-0019 (Counter: 002 <= 004)';
      resultEl.innerHTML = [
        '<div class="boogas-passport">',
        '  <div class="boogas-passport__banner boogas-passport__banner--bad">',
        '    <div>',
        '      <h2 class="boogas-passport__verdict">SECURITY ALERT : CLONED OR REPLAYED TAG</h2>',
        '      <span style="font-size:0.86rem;">The physical chip counter (002) is older than the last verified tap (004).</span>',
        '    </div>',
        '    <span class="boogas-relic-status boogas-relic-status--voided">✕ Counter Replay Detected</span>',
        '  </div>',
        '  <div style="padding:1.35rem;">',
        '    <p style="margin:0 0 0.85rem;line-height:1.55;color:var(--boogas-ink-muted);">Genuine BOOGAS tags increment an encrypted read counter on every single tap. Copied URLs and static stickers cannot match the live counter expected by the verification server.</p>',
        '    <dl class="boogas-proof-grid">',
        '      <div class="boogas-proof-cell"><dt>Received Tap Counter</dt><dd>002 (Stale Replay)</dd></div>',
        '      <div class="boogas-proof-cell"><dt>Expected Next Counter</dt><dd>005 or higher</dd></div>',
        '      <div class="boogas-proof-cell"><dt>SUN CMAC Signature</dt><dd>FAILED REPLAY CHECK</dd></div>',
        '      <div class="boogas-proof-cell"><dt>Recommended Action</dt><dd>Contact support@boogas.io with photo</dd></div>',
        '    </dl>',
        '  </div>',
        '</div>'
      ].join('');
    }

    function lookup(serial) {
      var clean = String(serial || '').trim().toUpperCase();
      if (input) input.value = clean;
      var match = null;
      for (var i = 0; i < state.relics.length; i++) {
        if (state.relics[i].serial.toUpperCase() === clean) { match = state.relics[i]; break; }
      }
      if (!match) {
        resultEl.innerHTML = [
          '<div class="boogas-passport">',
          '  <div class="boogas-passport__banner boogas-passport__banner--bad">',
          '    <h2 class="boogas-passport__verdict">SERIAL NOT FOUND</h2>',
          '    <span class="boogas-relic-status boogas-relic-status--voided">✕ Unknown Record</span>',
          '  </div>',
          '  <div style="padding:1.35rem;color:var(--boogas-ink-muted);">No matching BOOGAS record found for <strong>' + esc(clean) + '</strong>. Check the label or try one of the quick scan scenarios above.</div>',
          '</div>'
        ].join('');
        return;
      }
      renderPassport(match);
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        lookup(input.value);
      });
    }

    host.querySelectorAll('[data-verify-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var kind = btn.getAttribute('data-verify-preset');
        if (kind === 'cloned') { renderClonedAlert(); return; }
        if (kind === 'voided') {
          var v = state.relics.find(function (x) { return x.status === 'voided'; });
          if (!v) {
            v = {
              id: 'rel-demo-voided',
              orderId: '#BG-0052',
              productId: 'tee',
              tier: 'wood',
              oddsUsed: '34%',
              bundleQty: 1,
              editionNum: 42,
              serial: 'BGS-B01-TEE-0042',
              status: 'voided',
              sealed: false,
              rollValue: 1844,
              seedHash: '88f12c0e3a9d41bc7712',
              signature: 'ed25519:3f01a8e44c22d910...91af',
              tapCount: 0,
              purchasedAt: 'Oct 02, 2026',
              ownerName: 'Original Buyer',
              ownerEmail: 'demo@boogas.io',
              history: [
                { label: 'Order #BG-0052 paid : Certificate issued', time: 'Oct 02, 11:05' },
                { label: 'Order returned & refunded : Certificate voided', time: 'Oct 06, 15:18' }
              ]
            };
            state.relics.push(v);
            emitChange('demo-voided', v);
          }
          lookup(v.serial);
          return;
        }
        var hit = state.relics.find(function (x) { return x.status === kind && !x.sealed; }) || state.relics[0];
        if (hit) lookup(hit.serial);
      });
    });

    if (simHost) {
      var simSku = 'figurine';
      var simQty = 1;
      var simRollMode = 'honest';
      var simRelic = null;

      function renderSim() {
        var prods = getProducts();
        var chosen = getProduct(simSku);
        var odds = getOdds(chosen.poolTier, simQty);
        var poolSummary = TIER_ORDER.filter(function (k) { return odds[k] > 0; }).map(function (k) {
          return TIERS[k].shortLabel + ' ' + odds[k] + '%';
        }).join(' · ');

        var visual;
        if (!simRelic) {
          visual = [
            '<div class="boogas-relic-pack">',
            '  <div class="boogas-relic-pack__tape">DEMO PARCEL · READY</div>',
            '  <img src="' + esc(chosen.productImg) + '" alt="' + esc(chosen.name) + '" class="boogas-relic-pack__thumb" width="124" height="92" draggable="false">',
            '  <h3 class="boogas-relic-pack__title" style="font-size:1.3rem;">' + esc(chosen.name.toUpperCase()) + '</h3>',
            '  <div class="boogas-relic-pack__meta">' + esc(POOL_LABELS[chosen.poolTier]) + '</div>',
            '</div>'
          ].join('');
        } else if (simRelic.sealed) {
          var sp = getProduct(simRelic.productId);
          visual = [
            '<div class="boogas-relic-pack" data-sim-pack>',
            '  <div class="boogas-relic-pack__tape">BOOGAS SEAL · TEAR TO REVEAL</div>',
            '  <img src="' + esc(sp.productImg) + '" alt="' + esc(sp.name) + '" class="boogas-relic-pack__thumb" width="124" height="92" draggable="false">',
            '  <h3 class="boogas-relic-pack__title" style="font-size:1.3rem;">' + esc(sp.name.toUpperCase()) + '</h3>',
            '  <div class="boogas-relic-pack__meta">' + esc(simRelic.orderId) + ' · Saved to Cave Vault</div>',
            '</div>'
          ].join('');
        } else {
          visual = '<div class="boogas-relic-pop">' + buildCardHtml(simRelic, true) + '</div>';
        }

        simHost.innerHTML = [
          '<div class="boogas-sim-box">',
          '  <div class="boogas-sim-controls">',
          '    <div><span class="boogas-eyebrow" style="display:block;margin-bottom:0.45rem;">1. Pick a Bounce 01 Piece</span>',
          '      <div class="boogas-sim-row">' + prods.map(function (pr) {
                   return '<button type="button" class="boogas-vault-chip' + (simSku === pr.id ? ' is-active' : '') + '" data-sim-sku="' + pr.id + '">' + esc(pr.name) + '</button>';
                 }).join('') + '</div>',
          '    </div>',
          '    <div><span class="boogas-eyebrow" style="display:block;margin-bottom:0.45rem;">2. Order Size (Multi-Item Luck Boost)</span>',
          '      <div class="boogas-sim-row">' + [[1, '1 Item'], [2, '2 Items'], [3, '3+ Items']].map(function (pair) {
                   return '<button type="button" class="boogas-vault-chip' + (simQty === pair[0] ? ' is-active' : '') + '" data-sim-qty="' + pair[0] + '">' + pair[1] + '</button>';
                 }).join('') + '</div>',
          '      <p style="margin:0.4rem 0 0;font-family:var(--boogas-font-mono);font-size:0.66rem;color:var(--boogas-ink-muted);">Active Odds: ' + esc(poolSummary) + '</p>',
          '    </div>',
          '    <div><span class="boogas-eyebrow" style="display:block;margin-bottom:0.45rem;">3. Roll Mode (Demo Control)</span>',
          '      <div class="boogas-sim-row">' + [['honest', 'Real Odds'], ['diamond', 'Test Diamond'], ['lava', 'Test Lava']].map(function (m) {
                   return '<button type="button" class="boogas-vault-chip' + (simRollMode === m[0] ? ' is-active' : '') + '" data-sim-mode="' + m[0] + '">' + m[1] + '</button>';
                 }).join('') + '</div>',
          '    </div>',
          '    <div class="boogas-sim-row" style="margin-top:0.3rem;">',
          '      <button type="button" class="boogas-btn boogas-btn--yellow" data-sim-go>Simulate Purchase &amp; Tear Seal →</button>',
                 (simRelic && !simRelic.sealed && simRelic.status === 'pending' ? '<button type="button" class="boogas-btn boogas-btn--primary" data-sim-tap>Tap Physical Tag</button>' : ''),
          '      <a href="/pages/account#relics" class="boogas-text-link" style="align-self:center;">Open in Cave Vault →</a>',
          '    </div>',
          '  </div>',
          '  <div>' + visual + '</div>',
          '</div>'
        ].join('');

        bindTilt(simHost);

        simHost.querySelectorAll('[data-sim-sku]').forEach(function (b) {
          b.addEventListener('click', function () { simSku = b.getAttribute('data-sim-sku'); simRelic = null; renderSim(); });
        });
        simHost.querySelectorAll('[data-sim-qty]').forEach(function (b) {
          b.addEventListener('click', function () { simQty = Number(b.getAttribute('data-sim-qty')); simRelic = null; renderSim(); });
        });
        simHost.querySelectorAll('[data-sim-mode]').forEach(function (b) {
          b.addEventListener('click', function () { simRollMode = b.getAttribute('data-sim-mode'); renderSim(); });
        });
        var go = simHost.querySelector('[data-sim-go]');
        if (go) {
          go.addEventListener('click', function () {
            simRelic = issueDemoOrder(simSku, simRollMode, simQty);
            renderSim();
            var pack = simHost.querySelector('[data-sim-pack]');
            if (pack) pack.classList.add('is-tearing');
            window.setTimeout(function () {
              unseal(simRelic.id);
              renderSim();
              lookup(simRelic.serial);
            }, 680);
          });
        }
        var tap = simHost.querySelector('[data-sim-tap]');
        if (tap && simRelic) {
          tap.addEventListener('click', function () {
            tapPhysical(simRelic.id);
            renderSim();
            lookup(simRelic.serial);
          });
        }
      }
      renderSim();
    }

    var params = new URLSearchParams(window.location.search || '');
    var qSerial = params.get('serial');
    if (qSerial) {
      lookup(qSerial);
    } else {
      var initial = state.relics.find(function (x) { return x.status === 'verified' && !x.sealed; }) || state.relics[0];
      if (initial) lookup(initial.serial);
    }
  }

  function autoMount() {
    document.querySelectorAll('[data-boogas-relics-home]').forEach(function (el) {
      if (el.dataset.relicsMounted) return;
      el.dataset.relicsMounted = '1';
      mountHome(el);
    });
    document.querySelectorAll('[data-boogas-pdp-relic]').forEach(function (el) {
      if (el.dataset.relicsMounted) return;
      el.dataset.relicsMounted = '1';
      mountPdpRelic(el);
    });
    document.querySelectorAll('[data-boogas-relics-vault]').forEach(function (el) {
      if (el.dataset.relicsMounted) return;
      el.dataset.relicsMounted = '1';
      mountVault(el);
    });
    document.querySelectorAll('[data-boogas-relics-verify]').forEach(function (el) {
      if (el.dataset.relicsMounted) return;
      el.dataset.relicsMounted = '1';
      mountVerify(el);
    });
  }

  window.BoogasRelics = {
    getAll: function () { return state.relics.slice(); },
    getOdds: getOdds,
    getSummary: getSummary,
    issueDemoOrder: issueDemoOrder,
    unseal: unseal,
    tapPhysical: tapPhysical,
    transfer: transfer,
    refund: refund,
    reset: reset,
    openCertificateModal: openCertificateModal,
    mountHome: mountHome,
    mountPdpRelic: mountPdpRelic,
    mountVault: mountVault,
    mountVerify: mountVerify
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', autoMount);
  } else {
    autoMount();
  }
})();
