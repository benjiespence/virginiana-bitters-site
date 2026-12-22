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
  // "Where to find me": scroll to the very bottom so the footer shows too, unless that would push
  // the top of Find Me off the screen. Phone toolbars can resize the screen mid-scroll, so check
  // again once the scroll settles.
  cue.addEventListener('click', function (e) {
    if (cue.getAttribute('href') !== '#find-me') return;
    var fm = document.getElementById('find-me');
    if (!fm) return;
    e.preventDefault();
    function go() {
      var top = fm.getBoundingClientRect().top + window.scrollY;
      var bottom = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.min(top, bottom), behavior: 'smooth' });
    }
    go();
    var again = function () { window.removeEventListener('scrollend', again); go(); };
    window.addEventListener('scrollend', again);
    if (history.replaceState) history.replaceState(null, '', '#find-me');
  });

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
