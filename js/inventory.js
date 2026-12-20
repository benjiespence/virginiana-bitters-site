/*
 * Shared inventory helpers for virginiana Bitters.
 *
 * Reads the "Inventory" tab of the Inventory Google Sheet. The sheet must be
 * shared as "Anyone with the link: Viewer". Expected columns (by header name):
 * Product, Type, 2 oz. in stock, 4 oz. in stock, Total in stock, and optionally
 * Availability ("early January": when the next batch is ready), Made to order
 * ("Yes": I can make more bottles from a concentrate whenever needed), and
 * Bespoke ("Yes": a one-off extract, listed only while in stock or made to order).
 *
 * Extracts with Bespoke = No are always listed, even when sold out.
 * CORE_EXTRACTS below is only a backup, used if the sheet has no Bespoke column.
 */
window.VB = (function () {
  var SHEET_ID = '1gwZtf2W5FsF-CHQZiF0qJPjppsDoci4cfTQnlKMUqgY';
  var TAB = 'Inventory';

  var CORE_EXTRACTS = [
    'Cassia Cinnamon', 'Cranberry', 'Gentian Root', 'Graham Cracker',
    'Green Cardamom', 'Lavender', 'Lemon Verbena', 'Málà Citrus',
    'Passion Fruit', 'Pink Peppercorn', 'Schizandra', 'Vanilla'
  ];

  // How a name should be shown on the site when the sheet spells it differently.
  var DISPLAY_NAMES = { 'mala citrus': 'Málà Citrus', '#3 house': '#3 House Aromatic' };

  // Loaded as a <script> (JSONP), so it works on the live site and when a page is opened from a folder.
  var url = 'https://docs.google.com/spreadsheets/d/' + SHEET_ID +
            '/gviz/tq?headers=1&sheet=' + encodeURIComponent(TAB) + '&tqx=responseHandler:';

  // Lowercase and strip accents, so "Mala Citrus" in the sheet matches "Málà Citrus".
  function key(name) {
    return String(name).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function displayName(name) { return DISPLAY_NAMES[key(name)] || name; }

  function isCore(name) {
    var k = key(name);
    return CORE_EXTRACTS.some(function (c) { return k.indexOf(key(c)) === 0; });
  }

  function num(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    return isNaN(n) ? null : n;
  }

  function parse(json) {
    if (json.status === 'error') throw new Error('Sheet error');
    var labels = json.table.cols.map(function (c) { return (c.label || '').trim().toLowerCase(); });
    function col(name, fallback) {
      var i = labels.indexOf(name);
      return i === -1 ? fallback : i;
    }
    var iName = col('product', 0), iType = col('type', 1),
        i2 = col('2 oz. in stock', 2), i4 = col('4 oz. in stock', 3), iTot = col('total in stock', 4),
        iAvail = col('availability', -1), iMade = col('made to order', -1),
        iBesp = col('bespoke', -1);

    var rows = json.table.rows.map(function (r) {
      var c = r.c || [];
      function val(i) { return c[i] ? c[i].v : null; }
      function yes(i) { return i !== -1 && /^(y|yes|true|x)\b/i.test(String(val(i) || '').trim()); }
      var oz2 = num(val(i2)), oz4 = num(val(i4));
      var total = num(val(iTot));
      if (total === null) total = (oz2 || 0) + (oz4 || 0);
      var name = val(iName) ? String(val(iName)).trim() : '';
      return {
        name: displayName(name),
        type: val(iType) && String(val(iType)).trim().toLowerCase().indexOf('bitter') === 0 ? 'bitters' : 'extract',
        oz2: oz2, oz4: oz4, total: total,
        availability: iAvail === -1 || !val(iAvail) ? '' : String(val(iAvail)).trim().replace(/^\w/, function (ch) { return ch.toLowerCase(); }),
        madeToOrder: yes(iMade),
        bespoke: iBesp === -1 ? !isCore(name) : yes(iBesp)
      };
    }).filter(function (p) { return p.name; });
    rows.hasBespoke = iBesp !== -1;
    return rows;
  }

  // Bitters and regular extracts always show. Bespoke extracts show only while in stock or made to order.
  function visible(products) {
    var shown = products.filter(function (p) {
      return p.type === 'bitters' || !p.bespoke || p.total > 0 || p.madeToOrder;
    });
    // Backup only (no Bespoke column): a core extract missing from the sheet shows as sold out.
    if (!products.hasBespoke) CORE_EXTRACTS.forEach(function (c) {
      var found = products.some(function (p) { return p.type === 'extract' && key(p.name).indexOf(key(c)) === 0; });
      if (!found) shown.push({ name: c, type: 'extract', oz2: 0, oz4: null, total: 0, bespoke: false });
    });
    shown.sort(function (a, b) {
      return a.type === b.type ? key(a.name).localeCompare(key(b.name)) : (a.type === 'bitters' ? -1 : 1);
    });
    // Bespoke extracts I have made before but have none of right now, for the "other flavors" sentence.
    shown.pastExtracts = products.filter(function (p) {
      return p.type === 'extract' && p.bespoke && p.total <= 0 && !p.madeToOrder;
    }).map(function (p) { return p.name; })
      .sort(function (a, b) { return key(a).localeCompare(key(b)); });
    shown.all = products; // every row in the sheet, for the Pairings page
    return shown;
  }

  var pending = null;
  function load() {
    if (pending) return pending; // Home and Stock scripts share one request
    pending = new Promise(function (resolve, reject) {
      var cb = '__vbInventory' + Date.now();
      var s = document.createElement('script');
      var timer = setTimeout(function () { cleanup(); reject(new Error('timeout')); }, 15000);
      function cleanup() { clearTimeout(timer); delete window[cb]; s.remove(); }
      window[cb] = function (json) {
        cleanup();
        try { resolve(visible(parse(json))); } catch (e) { reject(e); }
      };
      s.onerror = function () { cleanup(); reject(new Error('load failed')); };
      s.src = url + cb;
      document.head.appendChild(s);
    });
    return pending;
  }

  return { load: load, CORE_EXTRACTS: CORE_EXTRACTS };
})();
