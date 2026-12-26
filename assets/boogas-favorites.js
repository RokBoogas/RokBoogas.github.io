/* BOOGAS Cross-Site Favorites - synced across Product Cards, Header dot & Account Hub */
(function () {
  if (window.BoogasFavorites) return;

  var STORAGE_KEY = 'boogas_favorites_v1';
  var DEFAULT_FAVS = ['heavy-tee-001', 'code-enamel-mug'];

  function readList() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw === null) return DEFAULT_FAVS.slice();
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return DEFAULT_FAVS.slice();
      return parsed
        .map(function (h) { return String(h || '').trim(); })
        .filter(Boolean);
    } catch (_err) {
      return DEFAULT_FAVS.slice();
    }
  }

  function writeList(list) {
    var unique = [];
    var seen = Object.create(null);
    list.forEach(function (h) {
      var clean = String(h || '').trim();
      if (clean && !seen[clean]) {
        seen[clean] = true;
        unique.push(clean);
      }
    });
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(unique));
    } catch (_err) {
      /* ignore quota / privacy errors */
    }
    syncUI(unique);
    try {
      window.dispatchEvent(new CustomEvent('boogas:favorites:change', { detail: { items: unique } }));
    } catch (_err) {
      /* ignore */
    }
    return unique;
  }

  function syncUI(list) {
    var items = list || readList();
    var set = Object.create(null);
    items.forEach(function (h) { set[h] = true; });

    document.querySelectorAll('[data-boogas-fav-toggle]').forEach(function (btn) {
      var handle = String(btn.getAttribute('data-boogas-fav-toggle') || '').trim();
      var active = Boolean(handle && set[handle]);
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('is-favorited', active);
    });

    document.querySelectorAll('[data-boogas-account-dot]').forEach(function (dot) {
      dot.hidden = items.length === 0;
    });
  }

  var api = {
    get: function () { return readList(); },
    has: function (handle) { return readList().indexOf(String(handle || '').trim()) !== -1; },
    count: function () { return readList().length; },
    toggle: function (handle) {
      var clean = String(handle || '').trim();
      if (!clean) return readList();
      var list = readList();
      var idx = list.indexOf(clean);
      if (idx === -1) {
        list.unshift(clean);
      } else {
        list.splice(idx, 1);
      }
      return writeList(list);
    },
    remove: function (handle) {
      var clean = String(handle || '').trim();
      var list = readList().filter(function (h) { return h !== clean; });
      return writeList(list);
    },
    sync: function () { syncUI(); }
  };

  window.BoogasFavorites = api;

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-boogas-fav-toggle]');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    var handle = btn.getAttribute('data-boogas-fav-toggle');
    api.toggle(handle);
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { syncUI(); });
  } else {
    syncUI();
  }
})();
