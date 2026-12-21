// Home page scroll arrow: one arrow pinned to the bottom of the screen.
// It points to the next section below the visitor (Bitters, then Extracts, then Find Me),
// updates its label as they scroll, and hides once Find Me is in view.
(function () {
  var cue = document.getElementById('scroll-cue');
  if (!cue) return;
  var label = cue.querySelector('.scroll-cue-text');
  var stops = [
    { id: 'bitters', text: 'Meet the bitters' },
    { id: 'extracts', text: 'Explore the extracts' },
    { id: 'find-me', text: 'Where to find me' }
  ].filter(function (s) { s.el = document.getElementById(s.id); return s.el; });

  function update() {
    var h = window.innerHeight;
    // The next stop is the first section whose top is still in the lower part of the screen or below it.
    var next = null;
    for (var i = 0; i < stops.length; i++) {
      if (stops[i].el.getBoundingClientRect().top > h * 0.35) { next = stops[i]; break; }
    }
    cue.classList.toggle('is-done', !next);
    if (next && cue.getAttribute('href') !== '#' + next.id) {
      cue.setAttribute('href', '#' + next.id);
      cue.setAttribute('aria-label', 'Scroll down: ' + next.text);
      label.textContent = next.text;
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
