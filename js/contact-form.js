// Contact page: send the form in the background and show the result on the page.
(function () {
  var form = document.getElementById('contact-form');
  if (!form || !window.fetch) return;
  var status = document.getElementById('form-status');
  var button = form.querySelector('button[type="submit"]');
  var fallback = 'Sorry, your message didn\'t go through. Please email me at <a href="mailto:virginianabitters@gmail.com">virginianabitters@gmail.com</a>.';
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    button.disabled = true; button.textContent = 'Sending…';
    status.className = 'form-status'; status.textContent = '';
    fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data.success) throw new Error(data.message);
        form.reset();
        status.className = 'form-status ok';
        status.textContent = 'Thanks! Your message is on its way, and I\'ll get back to you soon.';
      })
      .catch(function () { status.className = 'form-status bad'; status.innerHTML = fallback; })
      .then(function () { button.disabled = false; button.textContent = 'Send'; });
  });
})();
