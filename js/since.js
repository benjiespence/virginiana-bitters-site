// Turns a date like "in August 2024" into "about 2½ years ago", rounded to the nearest half year.
// Without JavaScript, the original text (the exact month) stays on the page.
(function () {
  var spans = document.querySelectorAll('[data-since]');
  Array.prototype.forEach.call(spans, function (span) {
    var start = new Date(span.getAttribute('data-since') + 'T00:00:00');
    if (isNaN(start)) return;
    var years = (Date.now() - start) / (365.25 * 24 * 60 * 60 * 1000);
    var halves = Math.round(years * 2);           // nearest half year
    if (halves < 1) return;                        // too recent: keep the month
    var whole = Math.floor(halves / 2), half = halves % 2 === 1;
    var text;
    if (whole === 0) text = 'about six months ago';
    else if (whole === 1 && !half) text = 'about a year ago';
    else text = 'about ' + whole + (half ? '\u00bd' : '') + ' years ago';
    span.textContent = text;
    span.title = start.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }); // exact month on hover
  });
})();
