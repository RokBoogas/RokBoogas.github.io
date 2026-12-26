/* BOOGAS Static Preview Shim : localStorage cart & predictive search for GitHub Pages */
(function () {
  var CART_KEY = 'boogas_static_cart_v1';
  var PRODUCTS = [{"id":1001,"handle":"heavy-tee-001","title":"Ooga Booga Tee","type":"Apparel · Bounce 01","vendor":"OOGA BOOGA","url":"/products/heavy-tee-001","featured_image":"/assets/boogas-ai-sku-tee.jpg","variants":[{"id":10011,"title":"Bone / S","available":true,"price":4800},{"id":10012,"title":"Bone / M","available":true,"price":4800},{"id":10013,"title":"Bone / L","available":true,"price":4800},{"id":10014,"title":"Bone / XL","available":false,"price":4800},{"id":10015,"title":"Washed Black / S","available":true,"price":4800},{"id":10016,"title":"Washed Black / M","available":true,"price":4800},{"id":10017,"title":"Washed Black / L","available":true,"price":4800},{"id":10018,"title":"Washed Black / XL","available":false,"price":4800}]},{"id":1002,"handle":"bounce-socks-01","title":"Ooga Booga Socks","type":"Apparel · Bounce 01","vendor":"OOGA BOOGA","url":"/products/bounce-socks-01","featured_image":"/assets/boogas-ai-sku-socks.jpg","variants":[{"id":10021,"title":"Default Title","available":true,"price":1800}]},{"id":1003,"handle":"code-enamel-mug","title":"Boogas Mug B.01","type":"Caveman Gear · Bounce 01","vendor":"BOOGAS","url":"/products/code-enamel-mug","featured_image":"/assets/boogas-ai-sku-mug.jpg","variants":[{"id":10031,"title":"Default Title","available":true,"price":2800}]},{"id":1004,"handle":"boogas-tablet-01","title":"Boogas Tablet","type":"BOOGAS Daily · Bounce 01","vendor":"BOOGAS","url":"/products/boogas-tablet-01","featured_image":"/assets/boogas-ai-sku-chocolate.jpg","variants":[{"id":10041,"title":"Default Title","available":true,"price":900}]},{"id":1005,"handle":"nomad-figurine","title":"Nomad Figurine","type":"Collectibles · Bounce 02 Planned","vendor":"BOOGAS","url":"/products/nomad-figurine","featured_image":"/assets/boogas-ai-sku-figurine.jpg","variants":[{"id":10051,"title":"Default Title","available":false,"price":6400}]}];
  var COLLECTIONS = [{"handle":"boogas-daily","title":"BOOGAS DAILY","url":"/collections/boogas-daily"},{"handle":"ooga-booga-clothing","title":"OOGA BOOGA APPAREL","url":"/collections/ooga-booga-clothing"},{"handle":"boogas-caveman-accessories","title":"CAVEMAN GEAR","url":"/collections/boogas-caveman-accessories"}];

  function loadCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.items)) return parsed;
      }
    } catch (e) {}
    return { items: [] };
  }

  function saveCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  function formatEur(cents) {
    return '€' + (Number(cents || 0) / 100).toFixed(2);
  }

  function serialize(cart) {
    var count = cart.items.reduce(function (s, i) { return s + (i.quantity || 0); }, 0);
    var total = cart.items.reduce(function (s, i) { return s + (i.final_line_price || 0); }, 0);
    return {
      item_count: count,
      total_price: total,
      total_price_formatted: formatEur(total),
      items: cart.items.map(function (it) {
        return Object.assign({}, it, { final_line_price_formatted: formatEur(it.final_line_price) });
      })
    };
  }

  function findVariant(variantId) {
    var target = String(variantId);
    for (var i = 0; i < PRODUCTS.length; i++) {
      var p = PRODUCTS[i];
      for (var j = 0; j < p.variants.length; j++) {
        if (String(p.variants[j].id) === target) return { product: p, variant: p.variants[j] };
      }
    }
    return null;
  }

  function jsonRes(obj, status) {
    return new Response(JSON.stringify(obj), {
      status: status || 200,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  var origFetch = window.fetch ? window.fetch.bind(window) : null;
  if (!origFetch) return;

  window.fetch = function (input, init) {
    try {
      var urlStr = typeof input === 'string' ? input : (input && input.url) || '';
      var u = new URL(urlStr, window.location.origin);
      if (u.origin !== window.location.origin) return origFetch(input, init);

      if (u.pathname === '/cart.js') {
        return Promise.resolve(jsonRes(serialize(loadCart())));
      }

      if (u.pathname === '/cart/add.js') {
        var body = init && init.body ? JSON.parse(String(init.body)) : {};
        var list = Array.isArray(body.items) ? body.items : [{ id: body.id, quantity: body.quantity || 1 }];
        var cart = loadCart();
        for (var k = 0; k < list.length; k++) {
          var req = list[k];
          var match = findVariant(req.id);
          if (!match) return Promise.resolve(jsonRes({ message: 'Item not found in preview.' }, 404));
          if (!match.variant.available) return Promise.resolve(jsonRes({ description: match.product.title + ' (' + match.variant.title + ') is sold out.' }, 422));
          var qty = Math.max(1, Number(req.quantity || 1));
          var existing = cart.items.find(function (x) { return x.id === match.variant.id; });
          if (existing) {
            existing.quantity += qty;
            existing.final_line_price = existing.quantity * (match.variant.price || 0);
          } else {
            cart.items.push({
              id: match.variant.id,
              title: match.product.title + ' - ' + match.variant.title,
              product_title: match.product.title,
              variant_title: match.variant.title,
              url: match.product.url,
              image: match.product.featured_image,
              quantity: qty,
              final_line_price: qty * (match.variant.price || 0),
              variant: match.variant
            });
          }
        }
        saveCart(cart);
        return Promise.resolve(jsonRes(serialize(cart)));
      }

      if (u.pathname === '/cart/change.js') {
        var cBody = init && init.body ? JSON.parse(String(init.body)) : {};
        var idx = Number(cBody.line) - 1;
        var q = Number(cBody.quantity || 0);
        var cCart = loadCart();
        if (idx >= 0 && idx < cCart.items.length) {
          if (q <= 0) cCart.items.splice(idx, 1);
          else {
            cCart.items[idx].quantity = q;
            cCart.items[idx].final_line_price = q * ((cCart.items[idx].variant && cCart.items[idx].variant.price) || 0);
          }
        }
        saveCart(cCart);
        return Promise.resolve(jsonRes(serialize(cCart)));
      }

      if (u.pathname === '/search/suggest.json') {
        var query = (u.searchParams.get('q') || '').trim().toLowerCase();
        var pm = query ? PRODUCTS.filter(function (p) {
          return (p.title + ' ' + p.type + ' ' + p.vendor).toLowerCase().indexOf(query) !== -1;
        }).slice(0, 4).map(function (p) { return { title: p.title, url: p.url, price: p.price > 0 ? formatEur(p.price) : 'Launching Soon' }; }) : [];
        var cm = query ? COLLECTIONS.filter(function (c) {
          return c.title.toLowerCase().indexOf(query) !== -1;
        }).slice(0, 3) : [];
        return Promise.resolve(jsonRes({ resources: { results: { products: pm, collections: cm } } }));
      }
    } catch (e) {}
    return origFetch(input, init);
  };
})();
