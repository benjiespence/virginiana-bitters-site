/*
 * Pairings page.
 * 1. Spirit filter: show only the cards that pair with the chosen spirit.
 * 2. Extract cards follow the Inventory sheet (via js/inventory.js): an extract
 *    marked Bespoke shows only while it's in stock, with a "Bespoke" tag.
 *    If the sheet doesn't load, cards keep their defaults from the HTML
 *    (cards with class "bespoke" stay hidden).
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

  function setTag(card, on) {
    var tag = card.querySelector('.bespoke-tag');
    if (on && !tag) {
      tag = document.createElement('p');
      tag.className = 'bespoke-tag';
      tag.textContent = 'Bespoke: available now';
      card.querySelector('h3').insertAdjacentElement('afterend', tag);
    } else if (!on && tag) {
      tag.remove();
    }
  }

  if (window.VB) {
    VB.load().then(function (products) {
      var extracts = products.filter(function (p) { return p.type === 'extract'; });
      document.querySelectorAll('#h-pair-extracts ~ .pair-grid .pair-card').forEach(function (c) {
        var k = key(c.getAttribute('data-product') || c.querySelector('h3').textContent);
        var p = extracts.filter(function (x) {
          var n = key(x.name);
          return n.indexOf(k) === 0 || k.indexOf(n) === 0;
        })[0];
        var bespoke = p ? !!p.bespoke : c.classList.contains('bespoke');
        c.classList.toggle('bespoke', bespoke);
        c.setAttribute('data-available', p ? 'yes' : 'no');
        setTag(c, bespoke && !!p);
      });
      apply();
    }).catch(function () { /* stock didn't load: cards keep their HTML defaults */ });
  }
})();
