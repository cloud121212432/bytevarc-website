/* Bytevarc — motion & 3D */
(function () {
  'use strict';
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false, addEventListener: function () {} };
  var reduce = mq.matches;
  if (mq.addEventListener) mq.addEventListener('change', function (e) { reduce = e.matches; });

  /* ---------- Nav ---------- */
  var nav = document.querySelector('.nav');
  function navState() { if (nav) nav.classList.toggle('solid', scrollY > 40 || !document.querySelector('.story, .page-hero')); }
  navState(); addEventListener('scroll', navState, { passive: true });
  var mb = document.querySelector('.menu-btn'), menu = document.querySelector('.nav ul');
  if (mb && menu) mb.addEventListener('click', function () {
    var open = menu.classList.toggle('open'); mb.setAttribute('aria-expanded', open); mb.textContent = open ? 'Close' : 'Menu';
    if (open) nav.classList.add('solid'); else navState();
  });

  /* ---------- Service rows ---------- */
  document.querySelectorAll('.row button').forEach(function (b) {
    b.addEventListener('click', function () {
      var row = b.closest('.row'), open = row.hasAttribute('open-row');
      if (open) row.removeAttribute('open-row'); else row.setAttribute('open-row', '');
      b.setAttribute('aria-expanded', !open);
    });
  });

  /* ---------- Magnetic buttons ---------- */
  document.querySelectorAll('.btn').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (reduce || e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      el.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.25) + 'px)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  /* ---------- Spotlight on cloud stack ---------- */
  document.querySelectorAll('.stack article').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px'); el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- 3D tilt on plans ---------- */
  document.querySelectorAll('.plan').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (reduce || e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(1000px) rotateX(' + (-y * 6) + 'deg) rotateY(' + (x * 8) + 'deg)';
      el.style.boxShadow = '0 40px 80px -40px rgba(8,18,33,.45)' + (el.classList.contains('light') ? ', inset 0 0 0 1px #D6DEE9' : '');
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; el.style.boxShadow = ''; });
  });

  /* ---------- Scroll-linked progress ---------- */
  var steps = [].slice.call(document.querySelectorAll('.step'));
  var processEl = document.querySelector('.process');
  function onScroll() {
    var vh = innerHeight;
    steps.forEach(function (s, i) {
      var r = s.getBoundingClientRect(), p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height * 0.4)));
      var idx = s.querySelector('.step-index i'); if (idx) idx.style.setProperty('--p', p.toFixed(3));
      var body = s.querySelector('.step-body'), next = steps[i + 1] && steps[i + 1].querySelector('.step-body');
      if (body && innerWidth <= 900) {
        var br = body.getBoundingClientRect(), pin = vh * (s.classList.contains('hero') ? 0.44 : 0.56);
        var o = 1 - Math.max(0, pin - br.top - 4) / 110;
        if (next) { var overlap = br.bottom - next.getBoundingClientRect().top + 24; if (overlap > 0) o = Math.min(o, 1 - overlap / 90); }
        body.style.opacity = Math.max(0, Math.min(1, o)).toFixed(2);
      } else if (body) body.style.opacity = '';
    });
    if (processEl) {
      var r = processEl.getBoundingClientRect(), p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.6)));
      processEl.style.setProperty('--p', p.toFixed(3));
    }
  }
  onScroll(); addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Enquiry form → WhatsApp ---------- */
  var form = document.querySelector('form.enquiry');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form), wa = (document.body.dataset.wa || '').replace(/\D/g, '');
    var msg = 'Hi Bytevarc, I\'m ' + d.get('name') + (d.get('business') ? ' from ' + d.get('business') : '') + '.\nI need: ' + d.get('need') + '\n' + (d.get('message') || '') + '\nPhone: ' + d.get('phone');
    var status = form.querySelector('.form-note');
    if (!wa) { if (status) status.textContent = 'Our WhatsApp number is being set up. Please email us for now.'; return; }
    window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    if (status) status.textContent = 'WhatsApp opened with your message. Tap send to reach us.';
  });

  /* ---------- 3D: bytes that assemble ---------- */
  if (!window.THREE) return;
  var THREE = window.THREE, N = 220;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function fit(pts) { // resample any point list to exactly N points
    var out = []; if (!pts.length) return out;
    for (var i = 0; i < N; i++) { var p = pts[Math.floor(i * pts.length / N)]; out.push([p[0], p[1], p[2] + (i % 3) * 0.0]); }
    return out;
  }
  function F_scatter() { var a = []; for (var i = 0; i < N; i++) { var t = rnd(0, 6.283), u = rnd(-1, 1), r = rnd(2.2, 5.2), s = Math.sqrt(1 - u * u); a.push([r * s * Math.cos(t) * 0.75 + 0.6, r * u * 0.85, r * s * Math.sin(t)]); } return a; }
  function F_browser() {
    var a = [], g = 0.34, W = 3.4, H = 2.3;
    for (var x = -W; x <= W + 1e-6; x += g) for (var y = -H; y <= H + 1e-6; y += g) {
      var edge = Math.abs(x) > W - g * 0.6 || Math.abs(y) > H - g * 0.6;
      var bar = y > H - g * 2.2;
      var head = y > 1.0 && y < 1.4 && x < 0.2;
      var img = x > 0.9 && x < W - g && y > -1.6 && y < 1.1;
      var lines = (Math.abs(y - 0.45) < 0.1 || Math.abs(y + 0.15) < 0.1 || Math.abs(y + 0.75) < 0.1) && x < 0.4;
      var btn = y > -1.75 && y < -1.25 && x < -1.2;
      if (edge || bar || head || img || lines || btn) a.push([x, y, (bar || btn) ? 0.25 : 0]);
    }
    return fit(a);
  }
  function F_chat() {
    var a = [];
    function bubble(cx, cy, w, h, z, tailDir) {
      for (var x = -w; x <= w + 1e-6; x += 0.3) for (var y = -h; y <= h + 1e-6; y += 0.3) {
        var edge = Math.abs(x) > w - 0.2 || Math.abs(y) > h - 0.2;
        var line = (Math.abs(y - h * 0.3) < 0.1 && x < w * 0.6) || (Math.abs(y + h * 0.3) < 0.1 && x < w * 0.1);
        if (edge || line) a.push([cx + x, cy + y, z]);
      }
      for (var k = 0; k < 4; k++) a.push([cx + tailDir * (w - 0.3 - k * 0.15), cy - h - 0.3 - k * 0.28, z]);
    }
    bubble(-0.7, 1.15, 2.5, 0.95, 0.3, -1);
    bubble(0.9, -1.35, 2.2, 0.8, -0.3, 1);
    return fit(a);
  }
  function F_database() {
    var a = [], levels = [1.9, 0.65, -0.6, -1.85];
    levels.forEach(function (y, li) {
      var n = Math.round(N / levels.length);
      for (var i = 0; i < n; i++) { var t = i / n * 6.283; var r = 2.6 + (i % 2) * 0.0; a.push([r * Math.cos(t), y + (i % 3 === 0 ? 0.18 : 0), r * Math.sin(t)]); }
    });
    return fit(a);
  }
  function F_arc() {
    var a = [], cx = 1.9, cy = -2.0, radii = [4.4, 3.2, 2.0];
    radii.forEach(function (r, k) {
      var n = Math.round(N * (k === 0 ? 0.36 : k === 1 ? 0.28 : 0.18));
      for (var i = 0; i < n; i++) { var t = i / (n - 1) * Math.PI / 2; a.push([cx - r * Math.cos(t), cy + r * Math.sin(t), (i % 2 ? 0.18 : -0.18)]); }
    });
    for (var x = 0; x < 3; x++) for (var y = 0; y < 3; y++) for (var z = 0; z < 3; z++) a.push([cx - 0.3 + x * 0.3, cy - 0.3 + y * 0.3, -0.3 + z * 0.3]);
    while (a.length < N) a.push(a[a.length % 40]);
    return a.slice(0, N);
  }

  function Scene(host, opts) {
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { return null; }
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    host.appendChild(renderer.domElement);
    var scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(38, 1, 0.1, 100); cam.position.set(0, 0, 13);
    var group = new THREE.Group(); scene.add(group);
    var geo = new THREE.BoxGeometry(0.17, 0.17, 0.17);
    var matl = new THREE.MeshStandardMaterial({ metalness: 0.35, roughness: 0.32, emissive: 0x1a0f5c, emissiveIntensity: 0.35 });
    var mesh = new THREE.InstancedMesh(geo, matl, N); group.add(mesh);
    var palette = [0x5B3DF5, 0x5B3DF5, 0x7A63FF, 0x2EE6A6, 0x2EE6A6, 0xFFFFFF];
    var col = new THREE.Color(), seeds = [];
    for (var i = 0; i < N; i++) { col.setHex(palette[i % palette.length]); mesh.setColorAt(i, col); seeds.push([rnd(0, 6.28), rnd(0.4, 1.2)]); }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    var d1 = new THREE.DirectionalLight(0xffffff, 1.15); d1.position.set(4, 6, 8); scene.add(d1);
    var p1 = new THREE.PointLight(0x2EE6A6, 1.2, 30); p1.position.set(-6, -3, 6); scene.add(p1);
    var p2 = new THREE.PointLight(0x5B3DF5, 1.6, 30); p2.position.set(6, 4, 4); scene.add(p2);

    var forms = opts.forms.map(function (f) { return f(); });
    var rotTargets = opts.rot || forms.map(function () { return 0; });
    var dummy = new THREE.Object3D(), mx = 0, my = 0, progress = 0, shown = 0, visible = true;
    var clock = new THREE.Clock();

    function size() {
      var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    size(); addEventListener('resize', size);
    addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });

    function ease(x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
    function frame() {
      var t = reduce ? 0 : clock.getElapsedTime();
      shown += (progress - shown) * (reduce ? 1 : 0.08);
      var max = forms.length - 1, p = Math.min(max, Math.max(0, shown)), i0 = Math.floor(p), i1 = Math.min(max, i0 + 1), f = ease(p - i0);
      var A = forms[i0], B = forms[i1];
      var wide = cam.aspect > 1.1, ox = wide ? (opts.offsetX || 0) : (opts.offsetXMobile || 0), oy = wide ? 0 : (opts.offsetYMobile || 0), sc = wide ? (opts.scale || 1) : (opts.scaleMobile || 0.5), cs = wide ? 1 : 0.8;
      for (var i = 0; i < N; i++) {
        var s = seeds[i], wob = reduce ? 0 : Math.sin(t * s[1] + s[0]) * 0.06;
        dummy.position.set((A[i][0] + (B[i][0] - A[i][0]) * f) * sc + ox, (A[i][1] + (B[i][1] - A[i][1]) * f) * sc + oy + wob, (A[i][2] + (B[i][2] - A[i][2]) * f) * sc);
        var spin = reduce ? 0 : t * 0.6 * s[1];
        dummy.rotation.set(s[0] + spin, s[0] * 0.7 + spin, 0);
        var mid = Math.sin(Math.PI * f); dummy.scale.setScalar(cs * (1 + mid * 0.35));
        dummy.updateMatrix(); mesh.setMatrixAt(i, dummy.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
      var rt = rotTargets[i0] + (rotTargets[i1] - rotTargets[i0]) * f + (reduce ? 0 : Math.sin(t * 0.25) * 0.08);
      group.rotation.y += ((rt + mx * 0.5) - group.rotation.y) * 0.06;
      group.rotation.x += ((my * 0.3) - group.rotation.x) * 0.06;
      renderer.render(scene, cam);
    }
    function loop() { if (visible) frame(); if (!reduce || Math.abs(progress - shown) > 0.001) requestAnimationFrame(loop); else { frame(); stopped = true; } }
    var stopped = false;
    function kick() { if (stopped) { stopped = false; requestAnimationFrame(loop); } }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) kick(); }).observe(host);
    if (mq.addEventListener) mq.addEventListener('change', kick);
    addEventListener('pointermove', kick, { passive: true });
    requestAnimationFrame(loop);
    return { set: function (p) { progress = p; kick(); } };
  }

  // Home: scroll story
  var story = document.querySelector('.story'), stage = story && story.querySelector('.stage');
  if (stage) {
    var sc = Scene(stage, { forms: [F_scatter, F_browser, F_chat, F_database, F_arc], rot: [0.3, -0.28, 0.25, 0.7, -0.35], offsetX: 4.0, scale: 0.84, offsetYMobile: 2.25, scaleMobile: 0.46, offsetXMobile: 0.05 });
    if (sc) {
      var upd = function () {
        var r = story.getBoundingClientRect(), total = r.height - innerHeight;
        sc.set(Math.min(1, Math.max(0, -r.top / total) / 0.82) * 4);
      };
      upd(); addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd);
    }
  }
  // Inner pages & closing band: bytes gather into the arc when seen
  document.querySelectorAll('[data-arc]').forEach(function (host) {
    var s = Scene(host, { forms: [F_scatter, F_arc], rot: [0.2, -0.3], offsetX: 5.4, scale: 0.72, offsetYMobile: 2.6, scaleMobile: 0.4, offsetXMobile: 0.3 });
    if (!s) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { if (es[0].isIntersecting) s.set(1); }, { threshold: 0.3 }).observe(host);
    else s.set(1);
  });
})();
