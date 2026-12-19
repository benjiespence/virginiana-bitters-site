// Home page extract list: core extracts plus any other extract currently in stock.
// If the sheet can't be reached, the core list that's already in the page stays.
(function () {
  var list = document.getElementById('extract-list');
  if (!list || !window.VB) return;
  VB.load().then(function (products) {
    var names = products.filter(function (p) { return p.type === 'extract'; })
                        .map(function (p) { return p.name; });
    list.replaceChildren();
    names.forEach(function (n) {
      var li = document.createElement('li');
      li.textContent = n;
      list.appendChild(li);
    });
  }).catch(function () {});
})();
