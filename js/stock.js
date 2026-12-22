/*
 * Live stock page for virginiana Bitters.
 * Uses js/inventory.js to read the Inventory Google Sheet on each page load.
 * Which extracts appear is decided in js/inventory.js (core list + anything in stock).
 */
(function () {
  var LOW_STOCK = 2; // this many bottles or fewer shows "Only N left"

  var statusEl = document.getElementById('stock-status');   // bottle total, bottom of page
  var checkedEl = document.getElementById('stock-checked'); // last checked, top of page
  var grids = {
    bitters: document.getElementById('grid-bitters'),
    extract: document.getElementById('grid-extracts')
  };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  function card(p, grouped) {
    var c = el('div', 'stock-card' + (p.total === 0 && !p.madeToOrder ? ' is-out' : ''));
    c.appendChild(el(grouped ? 'h4' : 'h3', null, p.name));
    if (p.type === 'extract' && p.bespoke && !grouped) c.appendChild(el('p', 'bespoke-tag', 'Bespoke'));

    var sizes = el('div', 'sizes');
    [['2 oz.', p.oz2], ['4 oz.', p.oz4]].forEach(function (s) {
      if (s[1] === null) return; // size not offered for this product
      var span = el('span', null, s[0] + ': ');
      span.appendChild(el('b', null, String(s[1])));
      sizes.appendChild(span);
    });
    if (p.madeToOrder && p.total === 0) c.appendChild(el('p', 'sizes', 'Bottled on request')); // none bottled yet: say so instead of showing 0s
    else c.appendChild(sizes);

    var badge, note = '';
    if (p.madeToOrder) { badge = el('span', 'badge ok', 'More on hand'); }
    else if (p.total === 0 && p.availability) badge = el('span', 'badge low', 'Sold out, back in ' + p.availability);
    else if (p.total === 0) badge = el('span', 'badge out', 'Sold out');
    else if (p.total <= LOW_STOCK) badge = el('span', 'badge low', 'Only ' + p.total + ' left');
    else badge = el('span', 'badge ok', 'In stock');
    c.appendChild(badge);
    if (!note && p.availability && p.total > 0) note = 'More coming in ' + p.availability + '.';
    if (note) c.appendChild(el('p', 'card-note', note));
    return c;
  }

  // "A, B, and C" with an Oxford comma.
  function listText(names) {
    if (names.length < 3) return names.join(' and ');
    return names.slice(0, -1).join(', ') + ', and ' + names[names.length - 1];
  }

  function showPastExtracts(names) {
    var span = document.getElementById('past-extracts');
    if (!span) return;
    span.hidden = !names || !names.length;
    if (!span.hidden) span.textContent = 'Other flavors I\'ve made before include ' + listText(names) + '.';
  }

  function render(products) {
    showPastExtracts(products.pastExtracts);
    var groups = { bitters: [], extract: [] };
    products.forEach(function (p) { groups[p.type].push(p); });
    Object.keys(groups).forEach(function (k) {
      var g = grids[k];
      g.replaceChildren();
      if (!groups[k].length) { g.appendChild(el('p', null, 'Nothing listed right now.')); return; }
      if (k === 'extract') {
        // Extracts: regulars first, then bespoke, each under its own subheading (when both are present).
        var reg = groups[k].filter(function (p) { return !p.bespoke; });
        var bes = groups[k].filter(function (p) { return p.bespoke; });
        if (reg.length && bes.length) {
          g.appendChild(el('h3', 'stock-subhead', 'Regular Extracts'));
          reg.forEach(function (p) { g.appendChild(card(p, true)); });
          g.appendChild(el('h3', 'stock-subhead', 'Bespoke Extracts'));
          bes.forEach(function (p) { g.appendChild(card(p, true)); });
          return;
        }
      }
      groups[k].forEach(function (p) { g.appendChild(card(p)); });
    });
    var bottles = products.reduce(function (a, p) { return a + p.total; }, 0);
    statusEl.textContent = bottles + ' bottles in stock.';
    checkedEl.textContent = 'Last checked ' +
      new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) + '.';
  }

  function fail() {
    statusEl.textContent = '';
    checkedEl.textContent = '';
    Object.keys(grids).forEach(function (k) { grids[k].replaceChildren(); });
    var box = el('div', 'error-box');
    box.appendChild(el('p', null, "The stock list couldn't load just now. Please try again in a minute, or email me to ask about a product."));
    grids.bitters.appendChild(box);
    document.getElementById('h-extracts').parentElement.hidden = true;
  }

  VB.load().then(render).catch(fail);
})();
