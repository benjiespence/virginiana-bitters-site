/*
 * Pairings page.
 * 1. Spirit filter: show only the cards that pair with the chosen spirit.
 * 2. Every card always shows, so anyone who bought a bottle can look it up.
 *    Bespoke extracts (Bespoke = Yes in the Inventory sheet, via js/inventory.js)
 *    get a tag saying whether they're available right now.
 *    If the sheet doesn't load, the tags keep their HTML text ("Bespoke").
 */
(function () {
  var buttons = document.querySelectorAll('.pair-filter button');
  var cards = document.querySelectorAll('.pair-card');
  var spirit = 'all';

  function key(s) { return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }

  function apply() {
    cards.forEach(function (c) {
      c.hidden = spirit !== 'all' && c.getAttribute('data-spirits').split(' ').indexOf(spirit) === -1;
    });
  }

  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      spirit = b.getAttribute('data-spirit');
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      apply();
    });
  });

  function setTag(card, text) {
    var tag = card.querySelector('.bespoke-tag');
    if (text && !tag) {
      tag = document.createElement('p');
      tag.className = 'bespoke-tag';
      card.querySelector('h3').insertAdjacentElement('afterend', tag);
    }
    if (text) tag.textContent = text;
    else if (tag) tag.remove();
  }

  if (window.VB) {
    VB.load().then(function (shown) {
      var all = (shown.all || shown).filter(function (p) { return p.type === 'extract'; });
      var listed = shown.filter(function (p) { return p.type === 'extract'; });
      function find(list, k) {
        return list.filter(function (x) { var n = key(x.name); return n.indexOf(k) === 0 || k.indexOf(n) === 0; })[0];
      }
      document.querySelectorAll('#h-pair-extracts ~ .pair-grid .pair-card').forEach(function (c) {
        var k = key(c.getAttribute('data-product') || c.querySelector('h3').textContent);
        var p = find(all, k);
        if (!p) return; // not in the sheet: leave the card as written
        c.classList.toggle('bespoke', !!p.bespoke);
        setTag(c, p.bespoke ? (find(listed, k) ? 'Bespoke: available now' : 'Bespoke: sold out for now') : '');
      });
    }).catch(function () { /* stock didn't load: cards keep their HTML defaults */ });
  }
})();
