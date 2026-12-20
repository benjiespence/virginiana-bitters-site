/*
 * Recipes page: filter by product.
 * Builds one button for each of my bitters and extracts named in a recipe's
 * ingredients (the bold names), so new recipes are picked up automatically.
 */
(function () {
  var box = document.querySelector('.recipe-filter');
  if (!box) return;
  var recipes = Array.prototype.slice.call(document.querySelectorAll('article.recipe'))
    .filter(function (r) { return r.querySelector('.recipe-body li strong'); });

  function clean(s) { return s.replace(/\s+/g, ' ').trim().replace(/\s+(Bitters|Extract)$/i, ''); }

  var found = {};
  recipes.forEach(function (r) {
    var names = [];
    r.querySelectorAll('.recipe-body li strong').forEach(function (s) {
      var n = clean(s.textContent);
      if (names.indexOf(n) === -1) names.push(n);
      found[n] = true;
    });
    r.setAttribute('data-products', JSON.stringify(names));
  });

  // Bitters (#1, #2, ...) first, then extracts A to Z.
  var products = Object.keys(found).sort(function (a, b) {
    var ab = a.charAt(0) === '#', bb = b.charAt(0) === '#';
    return ab === bb ? a.localeCompare(b, undefined, { numeric: true }) : (ab ? -1 : 1);
  });

  var label = document.createElement('span');
  label.textContent = 'Show recipes with:';
  box.appendChild(label);
  ['Everything'].concat(products).forEach(function (p, i) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = p;
    b.setAttribute('data-product', i === 0 ? 'all' : p);
    b.setAttribute('aria-pressed', String(i === 0));
    box.appendChild(b);
  });
  box.hidden = false;

  var buttons = box.querySelectorAll('button');
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      var pick = b.getAttribute('data-product');
      buttons.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      recipes.forEach(function (r) {
        var show = pick === 'all' || JSON.parse(r.getAttribute('data-products')).indexOf(pick) !== -1;
        r.hidden = !show;
        var link = document.querySelector('.toc a[href="#' + r.id + '"]');
        if (link) link.parentNode.hidden = !show;
      });
    });
  });
})();
