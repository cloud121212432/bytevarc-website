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
    else { location.href = 'mailto:services@moduleorbit.in?subject=Website enquiry&body=' + encodeURIComponent(msg); }
  });
})();

// ===== Module Orbit theme: hero stars, headline rise, marquee, footer wordmark, reveal =====
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hero = document.querySelector('.page-hero');
  if (hero) {
    var st = document.createElement('div'); st.className = 'mo-stars'; st.setAttribute('aria-hidden', 'true');
    var h = '';
    for (var i = 0; i < 34; i++) h += '<i style="left:' + (Math.random() * 100) + '%;top:' + (Math.random() * 100) + '%;animation-delay:' + (Math.random() * 3) + 's"></i>';
    st.innerHTML = h; hero.insertBefore(st, hero.firstChild);
    var pl = document.createElement('div'); pl.className = 'mo-planet'; pl.setAttribute('aria-hidden', 'true');
    pl.innerHTML = '<b></b><i></i><i></i><i></i>'; hero.appendChild(pl);
    var h1 = hero.querySelector('h1');
    if (h1 && !reduce && !h1.children.length) {
      var words = h1.textContent.trim().split(/\s+/);
      h1.setAttribute('aria-label', h1.textContent.trim());
      h1.classList.add('mo-h');
      h1.innerHTML = words.map(function (w, i) { return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span></span>'; }).join(' ');
    }
    var items = ['Business websites', 'WhatsApp automation', 'QR ordering', 'Slot booking', 'Token systems', 'Online stores', 'Malayalam websites', 'Cloud & DevOps'];
    var mq = document.createElement('div'); mq.className = 'mqw'; mq.setAttribute('aria-hidden', 'true');
    var row = items.concat(items).map(function (t) { return '<span>' + t.replace('&', '&amp;') + '</span>'; }).join('');
    mq.innerHTML = '<div class="mq"><div class="t">' + row + '</div></div>';
    hero.parentNode.insertBefore(mq, hero.nextSibling);
  }
  var ft = document.querySelector('footer');
  if (ft && !ft.querySelector('.mo-huge')) {
    var hg = document.createElement('div'); hg.className = 'mo-huge'; hg.setAttribute('aria-hidden', 'true');
    hg.innerHTML = 'module<span>orbit</span>'; ft.insertBefore(hg, ft.firstChild);
  }
  if (!reduce && 'IntersectionObserver' in window) {
    var sel = '.band-head, .track, .plan, .stack article, .svc-grid a, .values div, .process li, details.faq, .districts, .related, .split > *, .prose > *';
    var els = [].slice.call(document.querySelectorAll(sel));
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(function (el, i) {
      var r = el.getBoundingClientRect();
      if (r.top < innerHeight) return; // already on screen: leave it visible
      el.classList.add('mo-rv'); el.style.transitionDelay = ((i % 3) * 80) + 'ms'; io.observe(el);
    });
  }
})();

// logo: the mint dot orbits again when you hover the logo
document.querySelectorAll('.brand').forEach(function (b) { b.addEventListener('mouseenter', function () { var a = b.querySelector('animateMotion'); if (a && a.beginElement) a.beginElement(); }); });
