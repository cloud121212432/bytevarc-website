(function () {
  var nav = document.querySelector('.nav');
  function navState() { if (nav) nav.classList.toggle('solid', scrollY > 8); }
  navState(); addEventListener('scroll', navState, { passive: true });

  var mb = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
  if (mb && menu) mb.addEventListener('click', function () {
    var open = menu.classList.toggle('open');
    mb.setAttribute('aria-expanded', open);
    mb.textContent = open ? 'Close' : 'Menu';
  });

  document.querySelectorAll('.row button').forEach(function (b) {
    b.addEventListener('click', function () {
      var row = b.parentElement, open = row.hasAttribute('open-row');
      if (open) row.removeAttribute('open-row'); else row.setAttribute('open-row', '');
      b.setAttribute('aria-expanded', !open);
    });
  });

  var form = document.querySelector('form.enquiry');
  var wa = document.body.getAttribute('data-wa');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form), note = form.querySelector('.form-note');
    if (!d.get('name') || !d.get('phone')) { note.textContent = 'Add your name and phone number so we can reply.'; return; }
    var msg = 'Hi Module Orbit, I\'m ' + d.get('name') + (d.get('business') ? ' from ' + d.get('business') : '') +
      '.\nI need: ' + d.get('need') + (d.get('message') ? '\n' + d.get('message') : '') + '\nPhone: ' + d.get('phone');
    if (wa) { window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(msg), '_blank', 'noopener'); note.textContent = 'WhatsApp opened with your message. Press send and we\'ll reply within one working day.'; }
    else { location.href = 'mailto:services@bytevarc.in?subject=Website enquiry&body=' + encodeURIComponent(msg); }
  });
})();
