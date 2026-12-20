/* Bytevarc 3D effects: hero scene, card tilt, depth reveal. Respects reduced motion. */
(function () {
  var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var reduce = mq.matches;

  // 3D tilt on cards
  document.querySelectorAll('.tilt').forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (reduce || e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transition = 'transform .12s ease-out, box-shadow .2s ease';
      el.style.transform = 'perspective(900px) rotateX(' + (-y * 8) + 'deg) rotateY(' + (x * 10) + 'deg) translateZ(8px)';
      el.style.boxShadow = '0 28px 56px -20px rgba(13,27,42,.35)';
    });
    el.addEventListener('pointerleave', function () {
      el.style.transition = 'transform .4s ease, box-shadow .4s ease';
      el.style.transform = ''; el.style.boxShadow = '';
    });
  });

  // Depth reveal on scroll
  if (!reduce && 'IntersectionObserver' in window) {
    var els = document.querySelectorAll('.tilt, section h2');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        t.style.transition = 'opacity .7s ease, transform .8s cubic-bezier(.2,.7,.2,1)';
        t.style.opacity = '1'; t.style.transform = '';
        io.unobserve(t);
      });
    }, { threshold: 0.12 });
    els.forEach(function (e) {
      var r = e.getBoundingClientRect();
      if (r.top < innerHeight) return; // already on screen: leave as is
      e.style.opacity = '0';
      e.style.transform = 'perspective(900px) translateY(28px) rotateX(10deg)';
      io.observe(e);
    });
  }

  // Hero 3D scene
  var host = document.getElementById('hero3d');
  if (!host || !window.THREE) return;
  var THREE = window.THREE, renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  var W = function () { return host.clientWidth; }, H = function () { return host.clientHeight; };
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(W(), H());
  host.appendChild(renderer.domElement);

  var scene = new THREE.Scene();
  var cam = new THREE.PerspectiveCamera(38, W() / H(), 0.1, 100);
  cam.position.set(0, 0, 10);
  var group = new THREE.Group(); scene.add(group);

  function mat(c, o) {
    return new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.35, metalness: 0.35, roughness: 0.3, transparent: o < 1, opacity: o });
  }
  var arcs = [];
  [[3.0, 0x5B3DF5, 1, 0.13], [2.25, 0x2EE6A6, 1, 0.11], [1.55, 0x2EE6A6, 0.45, 0.1]].forEach(function (a, i) {
    var m = new THREE.Mesh(new THREE.TorusGeometry(a[0], a[3], 24, 180, Math.PI * 1.15), mat(a[1], a[2]));
    m.rotation.z = Math.PI * 0.95; m.rotation.x = 0.3 * i - 0.2;
    group.add(m); arcs.push(m);
  });
  var cube = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.MeshStandardMaterial({ color: 0x0D1B2A, metalness: 0.7, roughness: 0.2 }));
  cube.add(new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry), new THREE.LineBasicMaterial({ color: 0x2EE6A6 })));
  group.add(cube);
  var bytes = [];
  for (var i = 0; i < 30; i++) {
    var s = 0.08 + Math.random() * 0.16;
    var b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), mat(i % 3 ? 0x5B3DF5 : 0x2EE6A6, 1));
    b.userData = { r: 1.8 + Math.random() * 2.4, a: Math.random() * 6.28, sp: 0.12 + Math.random() * 0.3, y: (Math.random() - 0.5) * 3 };
    group.add(b); bytes.push(b);
  }
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  var dl = new THREE.DirectionalLight(0xffffff, 1.1); dl.position.set(3, 4, 6); scene.add(dl);
  var pl = new THREE.PointLight(0x5B3DF5, 1.4, 25); pl.position.set(-4, -2, 5); scene.add(pl);

  var mx = 0, my = 0;
  addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; });
  addEventListener('resize', function () { renderer.setSize(W(), H()); cam.aspect = W() / H(); cam.updateProjectionMatrix(); });

  var clock = new THREE.Clock(), visible = true, running = !reduce;
  function frame() {
    var t = clock.getElapsedTime();
    group.rotation.y += (mx * 0.7 - group.rotation.y) * 0.05;
    group.rotation.x += (my * 0.45 - group.rotation.x) * 0.05;
    cube.rotation.x = t * 0.4; cube.rotation.y = t * 0.6;
    arcs.forEach(function (a, i) { a.rotation.z = Math.PI * 0.95 + Math.sin(t * 0.5 + i) * 0.15; });
    bytes.forEach(function (b) {
      var u = b.userData, a = u.a + t * u.sp;
      b.position.set(Math.cos(a) * u.r, u.y + Math.sin(t + u.a) * 0.25, Math.sin(a) * u.r);
      b.rotation.x = t; b.rotation.y = t * 0.7;
    });
    renderer.render(scene, cam);
  }
  function loop() { if (running && visible) { frame(); requestAnimationFrame(loop); } }
  frame();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && running) requestAnimationFrame(loop); }).observe(host);
  }
  if (running) requestAnimationFrame(loop);
  if (mq.addEventListener) mq.addEventListener('change', function (e) {
    reduce = e.matches; running = !e.matches; if (running) requestAnimationFrame(loop);
  });
})();
