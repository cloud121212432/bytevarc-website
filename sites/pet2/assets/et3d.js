/* ExoticTerras 3D layer: living background, ticker, floating header, 3D tilt, reveal. */
(function () {
  var RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = matchMedia("(pointer: fine)").matches;
  var d = document;

  // background with drifting spores
  var bg = d.createElement("div"); bg.id = "etBg"; bg.setAttribute("aria-hidden", "true");
  var cv = d.createElement("canvas"); cv.id = "etSp"; bg.appendChild(cv); d.body.prepend(bg);
  var pg = d.createElement("div"); pg.id = "etPg"; pg.setAttribute("aria-hidden", "true"); d.body.appendChild(pg);
  if (!RM) {
    var cx = cv.getContext("2d"), W, H, dots = [], dpr = Math.min(2, devicePixelRatio || 1);
    var size = function () { W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr; };
    size(); addEventListener("resize", size);
    var n = innerWidth < 700 ? 22 : 46;
    for (var i = 0; i < n; i++) dots.push({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, v: .00006 + Math.random() * .00018, p: Math.random() * 6.28, g: Math.random() < .25 });
    var run = true; d.addEventListener("visibilitychange", function () { run = !d.hidden; if (run) requestAnimationFrame(loop); });
    var loop = function (t) {
      if (!run) return;
      cx.clearRect(0, 0, W, H);
      for (var k = 0; k < dots.length; k++) {
        var o = dots[k]; o.y -= o.v; if (o.y < -.02) { o.y = 1.02; o.x = Math.random(); }
        var x = (o.x + Math.sin(t / 3000 + o.p) * .01) * W, y = o.y * H, a = .25 + .35 * Math.sin(t / 900 + o.p) ** 2;
        cx.beginPath(); cx.arc(x, y, o.r * dpr, 0, 6.283);
        cx.fillStyle = o.g ? "rgba(240,198,107," + a * .8 + ")" : "rgba(164,224,90," + a + ")";
        cx.shadowBlur = 8 * dpr; cx.shadowColor = o.g ? "#F0C66B" : "#A4E05A"; cx.fill();
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // ticker
  var nt = d.querySelector(".notice");
  if (nt && !RM) {
    var parts = nt.innerHTML.split("·").map(function (s) { return "<span>" + s.trim() + "</span>"; }).join("");
    nt.innerHTML = '<div class="etT">' + (parts + parts + parts + parts) + "</div>";
    nt.setAttribute("aria-label", nt.textContent.slice(0, 120));
  }

  // header hides on scroll down, progress bar
  var hd = d.querySelector("header"), ly = 0;
  addEventListener("scroll", function () {
    var y = scrollY, m = d.documentElement.scrollHeight - innerHeight;
    pg.style.transform = "scaleX(" + (m > 0 ? y / m : 0) + ")";
    if (hd) { var open = d.querySelector(".ddp:not([hidden])") || (d.getElementById("mmenu") && !d.getElementById("mmenu").hidden); hd.classList.toggle("etHide", !open && y > ly && y > 260); }
    ly = y;
  }, { passive: true });

  // 3D tilt with glare
  var SEL = ".rcard,.card,.cat,.gcard,.qcard,.dmedia,.tcard,.etCard";
  function tilt(el) {
    if (el.__et) return; el.__et = 1; el.classList.add("etTilt");
    var gl = d.createElement("span"); gl.className = "etGl"; el.appendChild(gl);
    var max = el.classList.contains("dmedia") ? 10 : 7;
    el.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = "perspective(900px) rotateX(" + ((.5 - y) * max) + "deg) rotateY(" + ((x - .5) * max) + "deg) translateY(-4px)";
      el.style.setProperty("--gx", x * 100 + "%"); el.style.setProperty("--gy", y * 100 + "%");
    });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
  }
  function scan(root) { if (!fine || RM) return; (root.querySelectorAll ? root.querySelectorAll(SEL) : []).forEach(tilt); }

  // reveal
  var io = "IntersectionObserver" in window && !RM ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" }) : null;
  var RSEL = "main>section>.wrap>h2,.related,.dbody,.facts,.glance,.faq details,.etSec .wrap,footer .wrap";
  function reveal(root) { if (!io) return; (root.querySelectorAll ? root.querySelectorAll(RSEL) : []).forEach(function (el) { if (el.__rv) return; var r = el.getBoundingClientRect(); if (r.top < innerHeight) return; el.__rv = 1; el.classList.add("etRv"); io.observe(el); }); }

  scan(d); reveal(d);
  new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches(SEL)) tilt(n); scan(n); } }); }); }).observe(d.body, { childList: true, subtree: true });
})();
