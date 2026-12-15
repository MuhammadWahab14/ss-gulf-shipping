/* SS Gulf Shipping — site behaviour (vanilla JS, no dependencies) */
(function () {
  'use strict';
  var d = document;
  var root = d.documentElement;
  var reduce = root.classList.contains('reduce');
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a === undefined ? 0 : a, v)); };

  /* ---------- Header: solid after scroll ---------- */
  var hdr = d.querySelector('.hdr');
  function headerState() { if (hdr) hdr.classList.toggle('is-solid', window.scrollY > 40); }
  headerState();
  window.addEventListener('scroll', headerState, { passive: true });

  /* ---------- Mobile menu ---------- */
  var burger = d.querySelector('.burger');
  var nav = d.getElementById('site-nav');
  function setMenu(open) {
    root.classList.toggle('menu-open', open);
    if (burger) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
  }
  if (burger && nav) {
    burger.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); burger.focus(); }
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  /* ---------- Reveal on scroll ---------- */
  var rv = [].slice.call(d.querySelectorAll('.rv'));
  if (rv.length) {
    if (reduce || !('IntersectionObserver' in window)) {
      rv.forEach(function (el) { el.classList.add('in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          // reveal when visible, or when already scrolled past (anchor jumps, page reloads mid-scroll)
          if (en.isIntersecting || en.boundingClientRect.bottom < 0) { en.target.classList.add('in'); io.unobserve(en.target); }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      rv.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- Count-up numbers ---------- */
  var counters = [].slice.call(d.querySelectorAll('[data-count]'));
  function runCount(el) {
    var to = parseInt(el.getAttribute('data-count'), 10);
    if (reduce) { el.textContent = to; return; }
    var t0 = null, dur = 1400;
    (function step(t) {
      if (t0 === null) t0 = t;
      var k = clamp((t - t0) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    })(performance.now());
  }
  if (counters.length && 'IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { runCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(function (el) { el.textContent = el.getAttribute('data-count'); });
  }

  /* ---------- Contact form ---------- */
  var form = d.getElementById('contact-form');
  if (form) {
    var status = d.getElementById('form-status');
    var MAIL = 'sos@ssgulfshipping.com';
    var msgs = {
      fname: 'Please enter your first name.',
      lname: 'Please enter your last name.',
      email: 'Please enter a valid email address.',
      message: 'Please tell us a little about your shipment.'
    };
    var fields = [].slice.call(form.querySelectorAll('input, select, textarea'));

    function check(el) {
      var err = d.getElementById(el.id + '-err');
      var bad = !el.checkValidity();
      el.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (err) err.textContent = bad ? (msgs[el.id] || 'This field is required.') : '';
      return !bad;
    }
    fields.forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value || el.getAttribute('aria-invalid') === 'true') check(el); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (el) { if (!check(el) && !firstBad) firstBad = el; });
      if (firstBad) { firstBad.focus(); return; }

      var v = function (id) { return form.elements[id].value.trim(); };
      var body = [
        'Name: ' + v('fname') + ' ' + v('lname'),
        'Email: ' + v('email'),
        'Phone: ' + (v('phone') || '-'),
        'Service: ' + v('service'),
        '',
        v('message')
      ].join('\n');
      var subject = 'Quote request: ' + v('service');
      status.hidden = false;
      status.textContent = 'Opening your email app with your message ready to send to ' + MAIL + '. If nothing opens, email us directly at that address.';
      window.location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();
