// Home page scroll arrows: each one fades out once the section it points to is in view,
// and comes back if the visitor scrolls back up.
(function () {
  var cues = Array.prototype.slice.call(document.querySelectorAll('.scroll-cue'));
  if (!cues.length) return;
  var pairs = cues.map(function (c) {
    return { cue: c, target: document.querySelector(c.getAttribute('href')) };
  }).filter(function (p) { return p.target; });
  function update() {
    var h = window.innerHeight;
    pairs.forEach(function (p) {
      // "In view" = the target section's top has reached the upper half of the screen.
      p.cue.classList.toggle('is-done', p.target.getBoundingClientRect().top < h * 0.5);
    });
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
})();
