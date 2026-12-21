// Phones: the page menu is one swipeable row. Scroll it so the current page's link is in view.
(function () {
  var nav = document.querySelector('.nav');
  var cur = nav && nav.querySelector('[aria-current="page"]');
  if (!nav || !cur || nav.scrollWidth <= nav.clientWidth) return;
  nav.scrollLeft = cur.offsetLeft - (nav.clientWidth - cur.offsetWidth) / 2;
})();
