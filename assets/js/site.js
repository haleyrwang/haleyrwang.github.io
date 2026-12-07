// Small enhancements only. The site works fully without this file.
(function () {
  // Header gets a subtle border/shadow once the page scrolls.
  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Fade sections in as they scroll into view.
  var items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Contact forms. If a form has a data-endpoint (e.g. a Formspree URL), the
  // message is sent from the page; otherwise the visitor's email app opens
  // with the message filled in.
  var TO = 'haleywang@ucla.edu';
  document.querySelectorAll('.contact-form').forEach(function (form) {
    var status = form.querySelector('.form-status');
    var button = form.querySelector('button[type="submit"]');

    function say(msg, isError) {
      status.textContent = msg;
      status.classList.toggle('error', !!isError);
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.checkValidity()) {
        say('Please fill in your name, a valid email, and a message.', true);
        var bad = form.querySelector(':invalid');
        if (bad) bad.focus();
        return;
      }
      var data = new FormData(form);
      var subject = form.dataset.subject + ': ' + data.get('inquiry');
      var endpoint = form.dataset.endpoint;

      if (endpoint) {
        data.append('_subject', subject);
        button.disabled = true;
        say('Sending…');
        fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
          .then(function (r) {
            if (!r.ok) throw new Error();
            form.reset();
            say('Thank you. Your message has been sent.');
          })
          .catch(function () {
            say('Sorry, the message could not be sent. Please email ' + TO + ' directly.', true);
          })
          .then(function () { button.disabled = false; });
        return;
      }

      var lines = [];
      data.forEach(function (value, key) {
        if (key !== 'message' && value) lines.push(key.charAt(0).toUpperCase() + key.slice(1) + ': ' + value);
      });
      lines.push('', data.get('message'));
      window.location.href = 'mailto:' + TO +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(lines.join('\n'));
      say('Your email app should open with this message ready to send. If it doesn’t, email ' + TO + ' directly.');
    });
  });

})();
