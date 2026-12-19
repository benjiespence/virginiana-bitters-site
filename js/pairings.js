/*
 * Pairings page.
 * 1. Spirit filter: show only the cards that pair with the chosen spirit.
 * 2. Bespoke extract cards (class "bespoke") stay hidden unless the Inventory
 *    sheet shows them in stock or made to order (via js/inventory.js).
 */
(function () {
  var buttons = document.querySelectorAll('.pair-filter button');
  var cards = document.querySelectorAll('.pair-card');
  var spirit = 'all';

  function key(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }

  function apply() {
    cards.forEach(function (c) {
      var off = c.classList.contains('bespoke') && c.getAttribute('data-available') !== 'yes';
      var miss = spirit !== 'all' && c.getAttribute('data-spirits').split(' ').indexOf(spirit) === -1;
      c.hidden = off || miss;
    });
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      spirit = b.getAttribute('data-spirit');
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      apply();
    });
  });

  if (window.VB) {
    VB.load().then(function (products) {
      var shown = products.filter(function (p) { return p.type === 'extract'; }).map(function (p) { return key(p.name); });
      document.querySelectorAll('.pair-card.bespoke').forEach(function (c) {
        var k = key(c.getAttribute('data-product'));
        var yes = shown.some(function (n) { return n.indexOf(k) === 0; });
        c.setAttribute('data-available', yes ? 'yes' : 'no');
      });
      apply();
    }).catch(function () { /* stock didn't load: bespoke cards stay hidden */ });
  }
})();
