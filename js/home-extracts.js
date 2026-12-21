// Home page extract lists, from the Inventory sheet (via js/inventory.js):
// - The Extracts: every extract not marked Bespoke.
// - Bespoke Extracts: bespoke extracts in stock now or made to order (on hand). Hidden if there are none.
// If the sheet can't be reached, the regular list already in the page stays and the bespoke block stays hidden.
(function () {
  var list = document.getElementById('extract-list');
  var bespokeBox = document.getElementById('bespoke-now');
  var bespokeList = document.getElementById('bespoke-list');
  if (!list || !window.VB) return;
  function fill(ul, names) {
    ul.replaceChildren();
    names.forEach(function (n) {
      var li = document.createElement('li');
      li.textContent = n;
      ul.appendChild(li);
    });
  }
  function names(arr) { return arr.map(function (p) { return p.name; }); }
  VB.load().then(function (shown) {
    var regular = (shown.all || shown).filter(function (p) { return p.type === 'extract' && !p.bespoke; });
    var bespoke = shown.filter(function (p) { return p.type === 'extract' && p.bespoke; }); // in stock or made to order
    if (regular.length) fill(list, names(regular));
    if (bespokeBox && bespoke.length) { fill(bespokeList, names(bespoke)); bespokeBox.hidden = false; }
  }).catch(function () {});
})();
