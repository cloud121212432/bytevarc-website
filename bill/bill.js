// Module Orbit GST billing demo. Everything is stored in this browser only (localStorage).
(function () {
  const KEY = "mo_bill_v1";
  const STATES = [["01","Jammu & Kashmir"],["02","Himachal Pradesh"],["03","Punjab"],["04","Chandigarh"],["05","Uttarakhand"],["06","Haryana"],["07","Delhi"],["08","Rajasthan"],["09","Uttar Pradesh"],["10","Bihar"],["11","Sikkim"],["12","Arunachal Pradesh"],["13","Nagaland"],["14","Manipur"],["15","Mizoram"],["16","Tripura"],["17","Meghalaya"],["18","Assam"],["19","West Bengal"],["20","Jharkhand"],["21","Odisha"],["22","Chhattisgarh"],["23","Madhya Pradesh"],["24","Gujarat"],["26","Dadra & Nagar Haveli and Daman & Diu"],["27","Maharashtra"],["29","Karnataka"],["30","Goa"],["31","Lakshadweep"],["32","Kerala"],["33","Tamil Nadu"],["34","Puducherry"],["35","Andaman & Nicobar"],["36","Telangana"],["37","Andhra Pradesh"],["38","Ladakh"]];
  const stateName = c => (STATES.find(s => s[0] === c) || [c, c])[1];

  const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const rs = n => { const v = r2(n); return (v < 0 ? "-₹" : "₹") + Math.abs(v).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  const rs0 = n => "₹" + Math.round(Number(n) || 0).toLocaleString("en-IN");
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
  const fdate = d => new Date(d + "T00:00:00").toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  const fy = d => { const [y, m] = d.split("-").map(Number); const s = m >= 4 ? y : y - 1; return s + "-" + String((s + 1) % 100).padStart(2, "0"); };

  // Indian numbering: lakh / crore
  const ONES = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const TENS = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  function two(n) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? " " + ONES[n % 10] : ""); }
  function three(n) { const h = Math.floor(n / 100), r = n % 100; return (h ? ONES[h] + " Hundred" + (r ? " " : "") : "") + (r ? two(r) : ""); }
  function words(num) {
    let n = Math.floor(num); const p = Math.round((num - n) * 100);
    if (n === 0 && p === 0) return "Rupees Zero Only";
    const parts = []; const cr = Math.floor(n / 1e7); n %= 1e7; const lk = Math.floor(n / 1e5); n %= 1e5; const th = Math.floor(n / 1e3); n %= 1e3;
    if (cr) parts.push(three(cr) + " Crore"); if (lk) parts.push(two(lk) + " Lakh"); if (th) parts.push(two(th) + " Thousand"); if (n) parts.push(three(n));
    return "Rupees " + (parts.join(" ") || "Zero") + (p ? " and " + two(p) + " Paise" : "") + " Only";
  }

  // Tax maths. Line price is per unit; inclusive flag says whether it already has GST in it.
  function calc(inv) {
    const intra = inv.pos === inv.shopState;
    const lines = inv.items.map(it => {
      const qty = Number(it.qty) || 0, price = Number(it.price) || 0, rate = Number(it.gst) || 0, disc = Number(it.disc) || 0;
      let gross = qty * price * (1 - disc / 100);
      const taxable = inv.inclusive ? gross / (1 + rate / 100) : gross;
      const tax = taxable * rate / 100;
      return { ...it, taxable: r2(taxable), tax: r2(tax), cgst: intra ? r2(tax / 2) : 0, sgst: intra ? r2(tax / 2) : 0, igst: intra ? 0 : r2(tax), total: r2(taxable + tax) };
    });
    const sum = k => r2(lines.reduce((a, l) => a + l[k], 0));
    const taxable = sum("taxable"), cgst = sum("cgst"), sgst = sum("sgst"), igst = sum("igst");
    const exact = r2(taxable + cgst + sgst + igst), total = Math.round(exact), round = r2(total - exact);
    const byRate = {};
    lines.forEach(l => { const k = Number(l.gst) || 0; const b = byRate[k] || (byRate[k] = { taxable: 0, cgst: 0, sgst: 0, igst: 0 }); b.taxable = r2(b.taxable + l.taxable); b.cgst = r2(b.cgst + l.cgst); b.sgst = r2(b.sgst + l.sgst); b.igst = r2(b.igst + l.igst); });
    return { intra, lines, taxable, cgst, sgst, igst, round, total, byRate, qty: lines.reduce((a, l) => a + (Number(l.qty) || 0), 0) };
  }

  const SHOP = { name: "Sreenidhi Silks & Readymades", addr: "MG Road, near Round North, Thrissur, Kerala 680001", gstin: "32ABCDE1234F1Z5", state: "32", phone: "9496770894", upi: "yourshop@upi", prefix: "SNS", terms: "Goods once sold can be exchanged within 7 days with bill. No cash refund." };
  const ITEMS = [
    { id: "i1", name: "Kanchipuram silk saree", hsn: "5007", price: 12500, gst: 5, unit: "Nos" },
    { id: "i2", name: "Kerala kasavu set mundu", hsn: "5208", price: 1450, gst: 5, unit: "Nos" },
    { id: "i3", name: "Soft silk saree", hsn: "5007", price: 2350, gst: 5, unit: "Nos" },
    { id: "i4", name: "Cotton kurti", hsn: "6204", price: 899, gst: 5, unit: "Nos" },
    { id: "i5", name: "Designer lehenga", hsn: "6204", price: 8900, gst: 18, unit: "Nos" },
    { id: "i6", name: "Men's cotton shirt", hsn: "6205", price: 1199, gst: 5, unit: "Nos" },
    { id: "i7", name: "Kasavu dhoti", hsn: "5208", price: 650, gst: 5, unit: "Nos" },
    { id: "i8", name: "Silk blouse fabric", hsn: "5007", price: 450, gst: 5, unit: "Mtr" },
  ];

  function seedBills(shop) {
    const names = [["Anjali Menon", "", ""], ["Rahul Nair", "", ""], ["Kalyani Weddings", "", "32AABFK1234M1ZQ"], ["Priya Varghese", "", ""], ["Sree Durga Textiles, Coimbatore", "", "33AAGFS5678L1Z2"], ["Meera Krishnan", "", ""], ["Thomas Joseph", "", ""], ["Lakshmi Boutique", "", "32AAKPL4321Q1ZB"], ["Fathima Rasheed", "", ""], ["Devika Pillai", "", ""]];
    const picks = [[["i1", 1], ["i8", 2]], [["i6", 2], ["i7", 1]], [["i3", 6], ["i2", 4]], [["i4", 3]], [["i1", 2], ["i3", 5]], [["i5", 1]], [["i2", 2], ["i7", 2]], [["i4", 10], ["i8", 6]], [["i3", 1], ["i4", 1]], [["i1", 1]]];
    const bills = []; const t = new Date();
    for (let i = 0; i < names.length; i++) {
      const d = new Date(t); d.setDate(t.getDate() - (names.length - 1 - i) * 2); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      const date = d.toISOString().slice(0, 10); const [cname, phone, gstin] = names[i];
      const inv = { id: "b" + (i + 1), no: "", date, cust: { name: cname, phone, gstin, addr: "" }, pos: gstin ? gstin.slice(0, 2) : shop.state, shopState: shop.state, inclusive: !gstin,
        items: picks[i].map(([iid, q]) => { const it = ITEMS.find(x => x.id === iid); return { name: it.name, hsn: it.hsn, qty: q, price: it.price, gst: it.gst, disc: i === 2 ? 5 : 0, unit: it.unit }; }),
        status: [2, 4, 7].includes(i) ? "unpaid" : "paid", mode: ["UPI", "Cash", "", "UPI", "", "Card", "Cash", "", "UPI", "UPI"][i] };
      inv.no = shop.prefix + "/" + fy(date) + "/" + String(i + 1).padStart(4, "0");
      bills.push(inv);
    }
    return bills;
  }

  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.shop) return s; } catch (e) {} return null; }
  function fresh() { const shop = { ...SHOP }; return { shop, items: ITEMS.map(x => ({ ...x })), bills: seedBills(shop), seq: 10 }; }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // share link: invoice + shop packed into the URL hash (no server needed)
  function pack(inv, shop) {
    const o = { s: [shop.name, shop.addr, shop.gstin, shop.state, shop.phone, shop.upi, shop.terms], i: [inv.no, inv.date, inv.cust.name, inv.cust.phone, inv.cust.gstin, inv.pos, inv.inclusive ? 1 : 0, inv.status, inv.mode || ""], l: inv.items.map(x => [x.name, x.hsn, x.qty, x.price, x.gst, x.disc || 0, x.unit || ""]) };
    const b = new TextEncoder().encode(JSON.stringify(o)); let bin = ""; b.forEach(c => bin += String.fromCharCode(c));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unpack(h) {
    const bin = atob(h.replace(/-/g, "+").replace(/_/g, "/")); const b = Uint8Array.from(bin, c => c.charCodeAt(0)); const o = JSON.parse(new TextDecoder().decode(b));
    const [name, addr, gstin, state, phone, upi, terms] = o.s; const [no, date, cn, cp, cg, pos, inc, status, mode] = o.i;
    return { shop: { name, addr, gstin, state, phone, upi, terms }, inv: { no, date, cust: { name: cn, phone: cp, gstin: cg }, pos, shopState: state, inclusive: !!inc, status, mode, items: o.l.map(([n, h2, q, p, g, d, u]) => ({ name: n, hsn: h2, qty: q, price: p, gst: g, disc: d, unit: u })) } };
  }

  function upiLink(shop, inv, total) { return "upi://pay?pa=" + encodeURIComponent(shop.upi) + "&pn=" + encodeURIComponent(shop.name) + "&am=" + total.toFixed(2) + "&cu=INR&tn=" + encodeURIComponent("Invoice " + inv.no); }
  function qrSvg(text, px) { const q = qrcode(0, "M"); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 2, scalable: true }); }

  // The printable invoice (white paper)
  function paper(inv, shop, opts) {
    opts = opts || {}; const c = calc({ ...inv, shopState: shop.state });
    const b2b = !!(inv.cust.gstin);
    const rows = c.lines.map((l, i) => `<tr><td>${i + 1}</td><td class="nm">${esc(l.name)}${l.disc ? `<small>Discount ${l.disc}%</small>` : ""}</td><td>${esc(l.hsn)}</td><td class="n">${l.qty} ${esc(l.unit || "")}</td><td class="n">${rs(inv.inclusive ? l.price / (1 + l.gst / 100) : l.price)}</td><td class="n">${rs(l.taxable)}</td><td class="n">${l.gst}%</td><td class="n">${rs(l.total)}</td></tr>`).join("");
    const rates = Object.keys(c.byRate).sort((a, b) => a - b).map(k => { const r = c.byRate[k]; return c.intra ? `<tr><td>${k}%</td><td class="n">${rs(r.taxable)}</td><td class="n">${rs(r.cgst)}</td><td class="n">${rs(r.sgst)}</td></tr>` : `<tr><td>${k}%</td><td class="n">${rs(r.taxable)}</td><td class="n">${rs(r.igst)}</td></tr>`; }).join("");
    const pay = inv.status === "paid" ? `<span class="paid">PAID${inv.mode ? " · " + esc(inv.mode) : ""}</span>` : `<span class="due">PAYMENT DUE</span>`;
    const qr = inv.status !== "paid" && shop.upi ? `<div class="qr">${qrSvg(upiLink(shop, inv, c.total))}<span>Scan to pay ${rs0(c.total)} by UPI</span></div>` : "";
    return `<div class="paper">
<div class="ph"><div><h2>${esc(shop.name)}</h2><p>${esc(shop.addr)}<br>Phone ${esc(shop.phone)} · GSTIN <b>${esc(shop.gstin)}</b></p></div><div class="tt"><b>TAX INVOICE</b>${pay}</div></div>
<div class="meta"><div><small>Bill to</small><b>${esc(inv.cust.name || "Walk-in customer")}</b>${inv.cust.phone ? `<span>Phone ${esc(inv.cust.phone)}</span>` : ""}${b2b ? `<span>GSTIN ${esc(inv.cust.gstin)}</span>` : ""}</div>
<div><small>Invoice no.</small><b>${esc(inv.no)}</b><small>Date</small><b>${fdate(inv.date)}</b></div>
<div><small>Place of supply</small><b>${esc(inv.pos)}-${esc(stateName(inv.pos))}</b><small>Supply type</small><b>${b2b ? "B2B" : "B2C"} · ${c.intra ? "Intra-state" : "Inter-state"}</b></div></div>
<table class="it"><thead><tr><th>#</th><th>Item</th><th>HSN</th><th class="n">Qty</th><th class="n">Rate</th><th class="n">Taxable</th><th class="n">GST</th><th class="n">Amount</th></tr></thead><tbody>${rows}</tbody></table>
<div class="sum"><div class="lt"><table class="gt"><thead><tr><th>GST rate</th><th class="n">Taxable</th>${c.intra ? '<th class="n">CGST</th><th class="n">SGST</th>' : '<th class="n">IGST</th>'}</tr></thead><tbody>${rates}</tbody></table>
<p class="words">${words(c.total)}</p>${qr}</div>
<div class="rt"><p><span>Taxable value</span><b>${rs(c.taxable)}</b></p>${c.intra ? `<p><span>CGST</span><b>${rs(c.cgst)}</b></p><p><span>SGST</span><b>${rs(c.sgst)}</b></p>` : `<p><span>IGST</span><b>${rs(c.igst)}</b></p>`}<p><span>Round off</span><b>${rs(c.round)}</b></p><p class="gtot"><span>Total</span><b>${rs(c.total)}</b></p><p class="sm">${c.lines.length} item${c.lines.length === 1 ? "" : "s"}${inv.inclusive ? " · prices include GST" : ""}</p></div></div>
<div class="pf"><p>${esc(shop.terms)}</p><p class="sg">For ${esc(shop.name)}<br><br>Authorised signatory</p></div>
${opts.demo ? '<p class="demo">Demo invoice from a made-up shop. Made with Module Orbit billing.</p>' : ""}
</div>`;
  }

  const PAPER_CSS = `.paper{background:#fff;color:#1a1a1a;font:13px/1.4 "Inter Tight",system-ui,sans-serif;padding:28px;border-radius:6px;max-width:820px;margin:auto}
.paper h2{font-size:22px;margin:0 0 4px}.paper p{margin:0}.ph{display:flex;justify-content:space-between;gap:16px;border-bottom:2px solid #1a1a1a;padding-bottom:12px}
.ph p{color:#444}.tt{text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:6px}.tt b{font-size:16px;letter-spacing:.08em}
.paid{background:#DCFCE7;color:#166534;border-radius:4px;padding:3px 8px;font-weight:700;font-size:12px}.due{background:#FEE2E2;color:#991B1B;border-radius:4px;padding:3px 8px;font-weight:700;font-size:12px}
.meta{display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:12px;padding:12px 0;border-bottom:1px solid #ddd}.meta small{display:block;color:#777;font-size:11px;margin-top:4px}.meta b{display:block}.meta span{display:block;color:#444}
.it{width:100%;border-collapse:collapse;margin:12px 0}.it th{background:#F3F4F6;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.04em;padding:7px 6px}.it td{border-bottom:1px solid #eee;padding:7px 6px;vertical-align:top}
.it .nm small{display:block;color:#777}.n{text-align:right;white-space:nowrap}
.sum{display:grid;grid-template-columns:1.4fr 1fr;gap:18px}.gt{width:100%;border-collapse:collapse;font-size:12px}.gt th{text-align:left;color:#777;font-weight:600;border-bottom:1px solid #ddd;padding:4px}.gt td{padding:4px}
.words{margin-top:10px!important;font-weight:600}.qr{display:flex;align-items:center;gap:10px;margin-top:12px}.qr svg{width:96px;height:96px}.qr span{color:#444;font-size:12px}
.rt p{display:flex;justify-content:space-between;padding:4px 0}.rt .gtot{border-top:2px solid #1a1a1a;margin-top:6px;padding-top:8px;font-size:18px}.rt .sm{color:#777;font-size:12px;justify-content:flex-end}
.pf{display:flex;justify-content:space-between;gap:20px;margin-top:22px;border-top:1px solid #ddd;padding-top:12px;color:#555;font-size:12px}.pf .sg{text-align:right;white-space:nowrap}
.demo{margin-top:14px!important;text-align:center;color:#999;font-size:11px}
@media(max-width:640px){.paper{padding:16px}.meta{grid-template-columns:1fr 1fr}.sum{grid-template-columns:1fr}.it th:nth-child(3),.it td:nth-child(3),.it th:nth-child(5),.it td:nth-child(5),.it th:nth-child(6),.it td:nth-child(6){display:none}}
@media print{@page{size:A4;margin:12mm}body{background:#fff!important}body>*:not(.printzone){display:none!important}.printzone{display:block!important}.paper{max-width:none;padding:0;border-radius:0}}`;

  window.BL = { STATES, stateName, r2, rs, rs0, esc, today, fdate, fy, words, calc, load, fresh, save, pack, unpack, upiLink, qrSvg, paper, PAPER_CSS, KEY };
})();
