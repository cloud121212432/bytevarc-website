/* Module Orbit sample-site extras: features panel (Malayalam, UPI demo, edit demo) and preview-open tracking.
   Served on every sample at /__bv/demo.js by the middleware. */
(function () {
  "use strict";
  var ML = ["ayurveda3", "grocery5", "jewellery6", "mobile6", "pharmacy3", "restaurant6"];                       // subdomains that have a Malayalam version
  var sub = location.hostname.split(".")[0];
  var isML = location.pathname === "/ml" || location.pathname.indexOf("/ml/") === 0;
  var hasML = ML.indexOf(sub) > -1;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
                del: function (k) { try { localStorage.removeItem(k); } catch (e) {} } };

  /* ---------- tracking: only for personalised previews (cookie set by ?name= links) ---------- */
  function beacon(ev) {
    if (document.cookie.indexOf("bvn=") < 0) return;
    var body = JSON.stringify({ e: ev, p: location.pathname });
    try { if (navigator.sendBeacon && navigator.sendBeacon("/__bv/seen", new Blob([body], { type: "application/json" }))) return; } catch (e) {}
    try { fetch("/__bv/seen", { method: "POST", body: body, headers: { "Content-Type": "application/json" }, keepalive: true }); } catch (e) {}
  }
  function onVisible(fn) {
    if (document.visibilityState === "visible") return fn();
    document.addEventListener("visibilitychange", function h() { if (document.visibilityState === "visible") { document.removeEventListener("visibilitychange", h); fn(); } });
  }
  onVisible(function () { setTimeout(function () { beacon("open"); }, 1500); });
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (a && !a.closest(".bvbar") && !a.closest(".bvx")) beacon("wa");
  }, true);

  /* ---------- styles ---------- */
  var css = ".bvbar .bvt{background:#2EE6A6;color:#0b0b14;border:0;padding:6px 11px;border-radius:999px;font:700 12.5px/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap}" +
    "@media (max-width:480px){.bvbar .bvby{display:none}.bvbar .in{gap:8px}.bvbar .r{gap:8px}}" +
    ".bvx,.bvx *{box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI','Noto Sans Malayalam',sans-serif;letter-spacing:0;text-transform:none}" +
    ".bvx{position:fixed;inset:0;z-index:2147483000;background:rgba(10,10,20,.55);display:flex;align-items:flex-end;justify-content:center}" +
    ".bvx .sh{position:relative;background:#fff;color:#16133D;width:min(520px,100%);max-height:90vh;overflow:auto;border-radius:22px 22px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom))}" +
    "@media (min-width:700px){.bvx{align-items:center}.bvx .sh{border-radius:22px}}" +
    ".bvx h2{font:800 22px/1.2 system-ui,sans-serif;margin:0 0 4px;padding-right:44px}.bvx p{margin:0;color:#55557A;font-size:15px;line-height:1.5}" +
    ".bvx .x{position:absolute;top:14px;right:14px;border:0;background:#F1F1F7;width:36px;height:36px;border-radius:50%;font:700 18px/1 system-ui;cursor:pointer;color:#16133D}" +
    ".bvx .opt{display:flex;gap:14px;align-items:center;width:100%;text-align:left;margin-top:12px;padding:16px;border:1.5px solid #E3E4EF;border-radius:16px;background:#fff;color:#16133D;cursor:pointer;text-decoration:none}" +
    ".bvx .opt:hover{border-color:#5B3DF5}.bvx .opt b{display:block;font-size:16px}.bvx .opt span{display:block;color:#55557A;font-size:14px;line-height:1.4}" +
    ".bvx .opt .ic{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:#ECE8FF}" +
    ".bvx .tag{display:inline-block;background:#FFF4D6;color:#7A5200;font-size:12px;font-weight:700;padding:3px 8px;border-radius:999px;margin-bottom:10px}" +
    ".bvx .pay{width:100%;display:flex!important;flex-direction:column!important;align-items:center!important}.bvx .amt{font:800 40px/1 system-ui;margin:16px 0 4px;color:#16133D;float:none!important}" +
    ".bvx .qr{width:168px!important;height:168px!important;margin:16px auto!important;display:block!important;clear:both;border:10px solid #fff;outline:1.5px solid #E3E4EF;border-radius:12px}" +
    ".bvx .apps{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px;margin-top:8px;width:100%}.bvx .apps button{width:100%}" +
    ".bvx .apps button{padding:14px 10px;border-radius:14px;border:1.5px solid #E3E4EF;background:#fff;font:700 15px system-ui;color:#16133D;cursor:pointer}" +
    ".bvx .note{margin-top:14px;background:#DDFBEF;color:#0b5b40;border-radius:14px;padding:12px 14px;font-size:14px;line-height:1.5;display:none}" +
    ".bvx .cta{display:block!important;width:100%;text-align:center;margin-top:16px;background:#5B3DF5;color:#fff;border-radius:14px;padding:14px;font-weight:700;text-decoration:none}" +
    ".bved [data-bved]{outline:2px dashed rgba(91,61,245,.75);outline-offset:3px;border-radius:4px;cursor:text}" +
    ".bved [data-bved]:focus{outline:2px solid #5B3DF5;background:rgba(91,61,245,.08)}" +
    ".bvtb{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147482000;background:#16133D;color:#fff;border-radius:999px;padding:8px 8px 8px 16px;display:flex;gap:8px;align-items:center;box-shadow:0 10px 30px rgba(0,0,0,.3);font:600 13.5px/1.2 system-ui,sans-serif;max-width:calc(100% - 24px)}" +
    ".bvtb button{border:0;border-radius:999px;padding:9px 14px;font:700 13.5px system-ui;cursor:pointer;white-space:nowrap}" +
    ".bvx h2,.bvx p{text-align:left!important}.bvx .tag{display:table!important;float:none!important}.bvx .amt{text-align:center!important}.bvx .note{width:100%!important;max-width:none!important}.bvx .opt{text-align:left!important}" +
    ".bvtb .ok{background:#2EE6A6;color:#0b0b14}.bvtb .rs{background:rgba(255,255,255,.14);color:#fff}" +
    ".bved .fab{display:none!important}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  /* ---------- helpers ---------- */
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function brand() { var b = document.querySelector(".brand"); if (!b) return "this shop"; var c = b.cloneNode(true); var m = c.querySelector(".mk"); if (m) m.remove(); return c.textContent.trim() || "this shop"; }
  var lastFocus = null;
  function sheet(inner) {
    close();
    lastFocus = document.activeElement;
    var o = el("div", { "class": "bvx", role: "dialog", "aria-modal": "true", "aria-label": "Website features" });
    var s = el("div", { "class": "sh" }, '<button class="x" aria-label="Close">×</button>' + inner);
    o.appendChild(s); document.body.appendChild(o);
    o.addEventListener("click", function (e) { if (e.target === o || e.target.closest(".x")) close(); });
    s.querySelector(".x").focus();
    return s;
  }
  function close() { var o = document.querySelector(".bvx"); if (o) { o.remove(); if (lastFocus && lastFocus.focus) lastFocus.focus(); } }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  /* ---------- language ---------- */
  function otherLangHref() {
    var p = location.pathname;
    if (isML) { p = p.replace(/^\/ml(\/|$)/, "/"); return p || "/"; }
    return "/ml" + (p === "/" ? "/" : p);
  }

  /* ---------- features panel ---------- */
  function openPanel() {
    var lang;
    if (isML) lang = '<a class="opt" href="' + otherLangHref() + '"><span class="ic">EN</span><span><b>Switch to English</b><span>See this same website in English.</span></span></a>';
    else if (hasML) lang = '<a class="opt" href="' + otherLangHref() + '"><span class="ic" style="font-size:15px;font-weight:800">ML</span><span><b>See it in Malayalam</b><span>The full website in Malayalam, with a switch for customers.</span></span></a>';
    else lang = '<a class="opt" href="https://restaurant6.moduleorbit.in/ml/"><span class="ic" style="font-size:15px;font-weight:800">ML</span><span><b>Malayalam version</b><span>Any site can come in Malayalam too. Open an example.</span></span></a>';
    var s = sheet('<h2>Try what your website can do</h2><p>These work on any website we make.</p>' + lang +
      '<button class="opt" data-a="upi"><span class="ic">₹</span><span><b>Take payments by UPI</b><span>Customers pay advance or full amount from GPay, PhonePe or Paytm.</span></span></button>' +
      '<button class="opt" data-a="edit"><span class="ic">✎</span><span><b>Change it yourself</b><span>Edit prices, menu items or offers from your phone. Try it here.</span></span></button>' +
      '<a class="cta" href="https://moduleorbit.in/pricing.html#calculator" target="_blank" rel="noopener">See prices for these features</a>');
    s.addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "upi") upi(); else { close(); startEdit(); }
    });
  }

  /* ---------- UPI demo (never opens a real payment) ---------- */
  function fakeQR(seed) {
    var n = 25, c = 6.4, out = "", r = seed || 7;
    function rnd() { r = (r * 9301 + 49297) % 233280; return r / 233280; }
    function finder(x, y) { return '<rect x="' + x * c + '" y="' + y * c + '" width="' + 7 * c + '" height="' + 7 * c + '" fill="#16133D"/><rect x="' + (x + 1) * c + '" y="' + (y + 1) * c + '" width="' + 5 * c + '" height="' + 5 * c + '" fill="#fff"/><rect x="' + (x + 2) * c + '" y="' + (y + 2) * c + '" width="' + 3 * c + '" height="' + 3 * c + '" fill="#16133D"/>'; }
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if ((x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9)) continue;
      if (rnd() > 0.52) out += '<rect x="' + x * c + '" y="' + y * c + '" width="' + c + '" height="' + c + '" fill="#16133D"/>';
    }
    return '<svg class="qr" viewBox="0 0 ' + n * c + " " + n * c + '" role="img" aria-label="Sample QR code, not a real payment code">' + out + finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + "</svg>";
  }
  function upi() {
    var m = (document.querySelector("main") || document.body).textContent.match(/₹\s?([\d,]{2,7})/);
    var amt = m ? m[1] : "500";
    var s = sheet('<span class="tag">Demo, no real payment</span><h2>Pay ' + esc(brand()) + '</h2><p>This is how customers pay on your website.</p>' +
      '<div class="pay"><p class="amt">₹' + esc(amt) + "</p>" + fakeQR(amt.length * 97 + 13) + "</div>" +
      '<div class="apps"><button>GPay</button><button>PhonePe</button><button>Paytm</button><button>Any UPI app</button></div>' +
      '<p class="note" role="status">On your real website, this opens the customer’s UPI app with your UPI ID and the amount filled in. The money goes straight to your bank account, with no fee.</p>' +
      '<a class="cta" href="https://wa.me/919496770894?text=' + encodeURIComponent("Hi Module Orbit, I tried the UPI payment demo on " + location.hostname + ". I want UPI payments on my website.") + '" target="_blank" rel="noopener">I want UPI payments on my site</a>');
    s.querySelector(".apps").addEventListener("click", function (e) { if (e.target.tagName === "BUTTON") s.querySelector(".note").style.display = "block"; });
  }

  /* ---------- edit-it-yourself demo (saved only in this browser) ---------- */
  var KEY = "bvedit:" + location.host + location.pathname;
  function editable() {
    var sel = "main h1, main h2, main h3, main p, main li, main blockquote, main cite, main .pr, main .big, main .lb, main .cap, main figcaption";
    return [].filter.call(document.querySelectorAll(sel), function (e) {
      if (e.closest("form") || e.closest(".bvx") || e.querySelector("a,button,img,input,select,textarea,h1,h2,h3,p,li")) return false;
      return e.textContent.trim().length > 0;
    });
  }
  function applySaved() {
    var raw = store.get(KEY); if (!raw) return false;
    var saved; try { saved = JSON.parse(raw); } catch (e) { return false; }
    var list = editable(), n = 0;
    for (var i in saved) if (list[i]) { list[i].textContent = saved[i]; n++; }
    return n > 0;
  }
  function toolbar(text, buttons) {
    var old = document.querySelector(".bvtb"); if (old) old.remove();
    var t = el("div", { "class": "bvtb", role: "status" }, "<span>" + text + "</span>" + buttons);
    document.body.appendChild(t); return t;
  }
  function startEdit() {
    var list = editable(), orig = store.get(KEY + ":orig");
    if (!orig) store.set(KEY + ":orig", JSON.stringify(list.map(function (e) { return e.textContent; })));
    document.documentElement.classList.add("bved");
    list.forEach(function (e, i) { e.setAttribute("data-bved", i); e.setAttribute("contenteditable", "plaintext-only"); if (e.contentEditable !== "plaintext-only") e.setAttribute("contenteditable", "true"); e.spellcheck = false; });
    document.addEventListener("click", blockLinks, true);
    var t = toolbar("Tap any text or price to change it", '<button class="ok">Save</button>');
    t.querySelector(".ok").addEventListener("click", function () {
      var o = JSON.parse(store.get(KEY + ":orig") || "[]"), out = {}, changed = 0;
      list.forEach(function (e, i) { e.removeAttribute("contenteditable"); e.removeAttribute("data-bved"); if (o[i] !== undefined && e.textContent !== o[i]) { out[i] = e.textContent; changed++; } });
      document.documentElement.classList.remove("bved");
      document.removeEventListener("click", blockLinks, true);
      if (changed) { store.set(KEY, JSON.stringify(out)); savedBar(); } else { store.del(KEY); t.remove(); }
    });
    if (list[0]) list[0].focus();
  }
  function blockLinks(e) { if (e.target.closest("[data-bved]") && e.target.closest("a")) e.preventDefault(); }
  function savedBar() {
    var t = toolbar("Saved. Only you can see your changes.", '<button class="ok">Edit again</button><button class="rs">Undo all</button>');
    t.querySelector(".ok").addEventListener("click", startEdit);
    t.querySelector(".rs").addEventListener("click", function () {
      var o = JSON.parse(store.get(KEY + ":orig") || "[]"), list = editable();
      list.forEach(function (e, i) { if (o[i] !== undefined) e.textContent = o[i]; });
      store.del(KEY); t.remove();
    });
  }

  /* ---------- wire up ---------- */
  function init() {
    var r = document.querySelector(".bvbar .r");
    if (r) {
      var lt = document.querySelector(".bvbar .in > span");
      if (lt && lt.childNodes[1] && lt.childNodes[1].nodeType === 3) { var by = el("span", { "class": "bvby" }); by.textContent = lt.childNodes[1].textContent; lt.replaceChild(by, lt.childNodes[1]); }
      var b = el("button", { "class": "bvt", type: "button", "aria-haspopup": "dialog" }, isML ? "✦ English" : "✦ Try features");
      b.addEventListener("click", openPanel);
      r.insertBefore(b, r.querySelector(".get"));
    }
    if (store.get(KEY) && applySaved()) savedBar();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
