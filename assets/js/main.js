/* VidyaSetu Foundation — interactions */
document.addEventListener('DOMContentLoaded', function () {
  /* --- Current year --- */
  var y = new Date().getFullYear();
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = y; });

  /* --- Mobile nav --- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  /* --- Scroll reveal --- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* --- Animated counters --- */
  var counters = document.querySelectorAll('[data-count]');
  var animate = function (el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var decimals = (target % 1 !== 0) ? 1 : 0;
    var dur = 1600, start = null;
    var step = function (ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = val.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && counters.length) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animate(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count') + (el.getAttribute('data-suffix') || ''); });
  }

  /* --- Demo form handling (no backend) --- */
  document.querySelectorAll('form[data-demo]').forEach(function (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var msg = form.querySelector('.form-status');
      if (msg) { msg.hidden = false; }
      form.reset();
    });
  });

  /* --- Enrollment form: send email via Formspree (if configured) or mailto fallback --- */
  document.querySelectorAll('form[data-enroll]').forEach(function (form) {
    var recipient = form.getAttribute('data-email') || '';
    var endpoint = (form.getAttribute('data-endpoint') || '').trim();
    var subject = form.getAttribute('data-subject') || 'New Volunteer Enrollment';
    var status = form.querySelector('.form-status');
    var btn = form.querySelector('button[type="submit"]');

    // Human-friendly label for a field, using its <label> text when available.
    var labelFor = function (name) {
      var el = form.querySelector('[name="' + name + '"]');
      if (el && el.id) {
        var l = form.querySelector('label[for="' + el.id + '"]');
        if (l) return l.textContent.trim().replace(/\s*\(optional\)$/i, '');
      }
      return name;
    };

    var showStatus = function (text, ok) {
      if (!status) return;
      status.textContent = text;
      status.classList.toggle('is-error', !ok);
      status.hidden = false;
    };

    var intro = form.getAttribute('data-intro') || 'A new submission was received via the VidyaSetu website:';
    var buildBody = function (data) {
      var lines = [intro, ''];
      data.forEach(function (value, key) {
        if (key.charAt(0) === '_' || !String(value).trim()) return;
        lines.push(labelFor(key) + ': ' + value);
      });
      return lines.join('\n');
    };

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);

      // Preferred path: real server-side delivery to our backend (or Formspree).
      if (endpoint) {
        var payload = {};
        data.forEach(function (value, key) { payload[key] = value; });
        var successMsg = form.getAttribute('data-success') || '✓ Thank you! We’ve received your details and will be in touch soon.';
        if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = 'Sending…'; }
        fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload)
        })
          .then(function (res) {
            return res.json().catch(function () { return {}; }).then(function (json) {
              if (res.ok) {
                showStatus(successMsg, true);
                form.reset();
              } else {
                showStatus((json && json.error) || ('Sorry, something went wrong. Please email us directly at ' + recipient + '.'), false);
              }
            });
          })
          .catch(function () {
            showStatus('Network error — please check your connection, or email us directly at ' + recipient + '.', false);
          })
          .finally(function () {
            if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || 'Submit'; }
          });
        return;
      }

      // Fallback: open the visitor's email client, pre-addressed and pre-filled.
      var mailto = 'mailto:' + encodeURIComponent(recipient) +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(buildBody(data));
      window.location.href = mailto;
      showStatus('✓ Your email app is opening with your enrollment details — just hit send to reach us. If nothing opened, email ' + recipient + ' directly.', true);
      form.reset();
    });
  });
});
