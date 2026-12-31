// Module Orbit event hall booking demo. Data stays in this browser (localStorage).
(function () {
  const KEY = "mo_hall_v1";
  const r2 = n => Math.round((Number(n) || 0) * 100) / 100;
  const rs = n => { const v = Math.round(Number(n) || 0); return (v < 0 ? "-₹" : "₹") + Math.abs(v).toLocaleString("en-IN"); };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const iso = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = new Date(s + "T00:00:00"); d.setDate(d.getDate() + n); return iso(d); };
  const fdate = s => new Date(s + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const fshort = s => new Date(s + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" });

  const SLOTS = { am: "Morning (8 am – 2 pm)", pm: "Evening (4 pm – 11 pm)", day: "Full day" };
  const SLOT_SHORT = { am: "Morning", pm: "Evening", day: "Full day" };
  const EVENTS = ["Wedding", "Engagement", "Reception", "Birthday", "Baptism", "Housewarming", "Meeting / seminar", "Other"];
  const HALL = {
    name: "Nila Convention Centre", addr: "Kuttanellur, Thrissur, Kerala", phone: "9496770894", upi: "yourhall@upi", gstin: "32ABCDE1234F1Z5",
    terms: "Advance is not refundable on cancellation within 30 days of the event. Balance to be paid 7 days before the event.",
    halls: [
      { id: "main", name: "Main hall", seats: 1000, rent: { am: 45000, pm: 40000, day: 75000 } },
      { id: "mini", name: "Mini hall", seats: 250, rent: { am: 15000, pm: 12000, day: 25000 } },
    ],
    addons: [
      { id: "ac", name: "Air conditioning", price: 12000, gst: 18 },
      { id: "dining", name: "Dining hall", price: 10000, gst: 18 },
      { id: "stage", name: "Stage decoration", price: 25000, gst: 18 },
      { id: "gen", name: "Generator backup", price: 5000, gst: 18 },
      { id: "room", name: "Bride / groom room", price: 3000, gst: 18 },
    ],
    plate: 380, // catering per plate
  };

  // money for one booking
  function calc(b, h) {
    const hall = h.halls.find(x => x.id === b.hall) || h.halls[0];
    const lines = [{ name: hall.name + " rent · " + SLOT_SHORT[b.slot], amt: Number(b.rent != null ? b.rent : hall.rent[b.slot]) || 0, gst: 18 }];
    (b.addons || []).forEach(id => { const a = h.addons.find(x => x.id === id); if (a) lines.push({ name: a.name, amt: a.price, gst: a.gst }); });
    if (Number(b.plates) > 0) lines.push({ name: "Catering · " + b.plates + " plates × " + rs(b.plate || h.plate), amt: Number(b.plates) * Number(b.plate || h.plate), gst: 5 });
    if (Number(b.discount) > 0) lines.push({ name: "Discount", amt: -Number(b.discount), gst: 18 });
    lines.forEach(l => l.tax = b.gst ? r2(l.amt * l.gst / 100) : 0);
    const sub = lines.reduce((a, l) => a + l.amt, 0), tax = r2(lines.reduce((a, l) => a + l.tax, 0)), total = Math.round(sub + tax);
    const paid = (b.payments || []).reduce((a, p) => a + Number(p.amt || 0), 0);
    return { hall, lines, sub, tax, total, paid, due: total - paid };
  }

  // does a slot clash? full day blocks both halves
  const overlaps = (a, b) => a === "day" || b === "day" || a === b;
  function clash(st, b) {
    return st.bookings.find(x => x.id !== b.id && x.status !== "cancelled" && x.hall === b.hall && x.date === b.date && overlaps(x.slot, b.slot) && !(x.status === "tentative" && x.holdTill && x.holdTill < today()));
  }
  function slotState(st, hall, date, slot) {
    const x = st.bookings.find(b => b.status !== "cancelled" && b.hall === hall && b.date === date && overlaps(b.slot, slot) && !(b.status === "tentative" && b.holdTill && b.holdTill < today()));
    return x ? (x.status === "tentative" ? ["hold", x] : ["booked", x]) : ["free", null];
  }

  function seed() {
    const t = today(), list = [];
    const S = [
      [3, "main", "day", "Wedding", "Arun & Nimisha", 900, ["ac", "dining", "stage", "gen"], "confirmed", 0.5],
      [3, "mini", "pm", "Birthday", "Diya's 1st birthday", 0, ["room"], "confirmed", 1],
      [6, "main", "am", "Engagement", "Joseph family", 400, ["ac", "dining"], "confirmed", 0.3],
      [9, "mini", "am", "Meeting / seminar", "Lions Club Thrissur", 120, [], "confirmed", 1],
      [10, "main", "day", "Wedding", "Vishnu & Aparna", 1100, ["ac", "dining", "stage", "gen", "room"], "confirmed", 0.4],
      [13, "main", "pm", "Reception", "Fasil & Hiba", 700, ["ac", "dining", "stage"], "tentative", 0],
      [16, "mini", "day", "Baptism", "Thomas family", 200, ["dining"], "confirmed", 0.5],
      [17, "main", "am", "Wedding", "Rahul & Sneha", 1000, ["ac", "dining", "stage", "gen"], "confirmed", 0.3],
      [17, "main", "pm", "Reception", "Akhil & Anju", 600, ["ac", "stage"], "confirmed", 0.3],
      [20, "mini", "pm", "Housewarming", "Menon family", 150, [], "tentative", 0],
      [24, "main", "day", "Wedding", "Nithin & Gopika", 1200, ["ac", "dining", "stage", "gen", "room"], "confirmed", 0.25],
      [27, "mini", "am", "Engagement", "Shibu & Reshma", 180, ["room"], "confirmed", 0.5],
      [31, "main", "am", "Wedding", "Ajmal & Shahana", 950, ["ac", "dining", "stage"], "confirmed", 0.3],
      [38, "main", "day", "Wedding", "Sanju & Lekshmi", 1000, ["ac", "dining", "stage", "gen"], "confirmed", 0.2],
      [45, "main", "pm", "Reception", "Jithin & Mariya", 650, ["ac", "stage"], "tentative", 0],
      [52, "mini", "day", "Birthday", "Grandma's 80th", 200, ["dining"], "confirmed", 0.5],
      [-4, "main", "day", "Wedding", "Sarath & Divya", 1100, ["ac", "dining", "stage", "gen"], "confirmed", 1],
      [-9, "mini", "pm", "Reception", "Anoop & Swathi", 220, [], "confirmed", 1],
    ];
    S.forEach((s, i) => {
      const [d, hall, slot, ev, name, plates, addons, status, paidFrac] = s;
      const b = { id: "k" + (i + 1), no: "NCC-" + String(101 + i), date: addDays(t, d), hall, slot, event: ev, name, phone: "", guests: hall === "main" ? Math.min(1000, plates || 600) : Math.min(250, plates || 150), addons, plates, plate: HALL.plate, gst: true, discount: 0, status, note: "", payments: [], created: addDays(t, Math.min(-2, d - 40)) };
      if (status === "tentative") b.holdTill = addDays(t, 3 + i % 4);
      const c = calc(b, HALL);
      if (paidFrac > 0) {
        const adv = paidFrac >= 1 ? c.total : Math.round(c.total * paidFrac / 1000) * 1000;
        b.payments.push({ date: b.created, amt: adv, mode: i % 3 ? "UPI" : "Bank transfer", note: paidFrac >= 1 ? "Full payment" : "Advance" });
      }
      list.push(b);
    });
    return list;
  }
  function fresh() { return { hall: JSON.parse(JSON.stringify(HALL)), bookings: seed(), seq: 118 }; }
  function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.hall) return s; } catch (e) {} return null; }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // receipt link: booking + hall packed in the URL hash
  function pack(b, h) {
    const c = calc(b, h);
    const o = { h: [h.name, h.addr, h.phone, h.upi, h.gstin, h.terms], b: [b.no, b.date, SLOTS[b.slot], c.hall.name, b.event, b.name, b.guests, b.status], l: c.lines.map(l => [l.name, l.amt, l.tax]), p: (b.payments || []).map(p => [p.date, p.amt, p.mode]) };
    const u = new TextEncoder().encode(JSON.stringify(o)); let bin = ""; u.forEach(x => bin += String.fromCharCode(x));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function unpack(s) {
    const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/")); const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    const [name, addr, phone, upi, gstin, terms] = o.h, [no, date, slot, hall, event, cust, guests, status] = o.b;
    return { h: { name, addr, phone, upi, gstin, terms }, b: { no, date, slot, hall, event, cust, guests, status }, lines: o.l.map(([n, a, t]) => ({ name: n, amt: a, tax: t })), pays: o.p.map(([d, a, m]) => ({ date: d, amt: a, mode: m })) };
  }
  const upiLink = (h, no, amt) => "upi://pay?pa=" + encodeURIComponent(h.upi) + "&pn=" + encodeURIComponent(h.name) + "&am=" + Number(amt).toFixed(2) + "&cu=INR&tn=" + encodeURIComponent("Booking " + no);

  // printable receipt from unpacked data
  function receipt(d, demo) {
    const sub = d.lines.reduce((a, l) => a + l.amt, 0), tax = d.lines.reduce((a, l) => a + l.tax, 0), total = Math.round(sub + tax), paid = d.pays.reduce((a, p) => a + p.amt, 0), due = total - paid;
    const st = d.b.status === "tentative" ? '<span class="tag hold">ON HOLD</span>' : due <= 0 ? '<span class="tag ok">FULLY PAID</span>' : '<span class="tag ok">CONFIRMED</span>';
    let qr = "";
    if (due > 0 && d.h.upi && window.qrcode) { const q = qrcode(0, "M"); q.addData(upiLink(d.h, d.b.no, due)); q.make(); qr = `<div class="qr">${q.createSvgTag({ cellSize: 4, margin: 2, scalable: true })}<span>Scan to pay the balance ${rs(due)} by UPI</span></div>`; }
    return `<div class="rc"><div class="rh"><div><h2>${esc(d.h.name)}</h2><p>${esc(d.h.addr)}<br>Phone ${esc(d.h.phone)}${d.h.gstin ? " · GSTIN " + esc(d.h.gstin) : ""}</p></div><div class="rt"><b>BOOKING RECEIPT</b>${st}<span>No. ${esc(d.b.no)}</span></div></div>
<div class="big"><small>${esc(d.b.event)}</small><b>${esc(d.b.cust)}</b><span>${fdate(d.b.date)} · ${esc(d.b.slot)}</span><span>${esc(d.b.hall)}${Number(d.b.guests) ? " · about " + esc(d.b.guests) + " guests" : ""}</span></div>
<table><thead><tr><th>Item</th><th class="n">Amount</th><th class="n">GST</th></tr></thead><tbody>${d.lines.map(l => `<tr><td>${esc(l.name)}</td><td class="n">${rs(l.amt)}</td><td class="n">${rs(l.tax)}</td></tr>`).join("")}</tbody></table>
<div class="tots"><p><span>Total</span><b>${rs(total)}</b></p>${d.pays.map(p => `<p class="pm"><span>Paid ${fshort(p.date)} · ${esc(p.mode)}</span><b>${rs(p.amt)}</b></p>`).join("")}<p class="due"><span>Balance</span><b>${rs(Math.max(0, due))}</b></p></div>
${qr}<p class="terms">${esc(d.h.terms)}</p>${demo ? '<p class="demo">Demo receipt from a made-up hall. Made with Module Orbit hall booking.</p>' : ""}</div>`;
  }
  const RECEIPT_CSS = `.rc{background:#fff;color:#1a1a1a;font:14px/1.45 "Inter Tight",system-ui,sans-serif;max-width:680px;margin:auto;padding:26px;border-radius:8px}
.rc h2{margin:0 0 4px;font-size:22px}.rc p{margin:0}.rh{display:flex;justify-content:space-between;gap:14px;border-bottom:2px solid #1a1a1a;padding-bottom:12px}.rh p{color:#555;font-size:13px}
.rt{display:flex;flex-direction:column;align-items:flex-end;gap:5px;text-align:right}.rt b{letter-spacing:.08em}.rt span{color:#555;font-size:13px}
.tag{border-radius:4px;padding:3px 8px;font-size:12px;font-weight:700}.tag.ok{background:#DCFCE7;color:#166534}.tag.hold{background:#FEF3C7;color:#92400E}
.big{padding:16px 0;border-bottom:1px solid #ddd}.big small{color:#777;display:block}.big b{display:block;font-size:22px}.big span{display:block;color:#333}
.rc table{width:100%;border-collapse:collapse;margin:12px 0}.rc th{text-align:left;font-size:11px;text-transform:uppercase;color:#666;border-bottom:1px solid #ddd;padding:6px 4px}.rc td{padding:7px 4px;border-bottom:1px solid #f0f0f0}
.n{text-align:right;white-space:nowrap}.tots p{display:flex;justify-content:space-between;padding:4px 0}.tots .pm{color:#166534}.tots .due{border-top:2px solid #1a1a1a;margin-top:6px;padding-top:8px;font-size:19px}
.qr{display:flex;gap:10px;align-items:center;margin-top:12px}.qr svg{width:100px;height:100px}.qr span{color:#444;font-size:13px}.terms{margin-top:14px!important;color:#666;font-size:12px}.demo{margin-top:10px!important;color:#999;font-size:11px;text-align:center}
@media print{@page{size:A4;margin:14mm}body>*:not(.printzone){display:none!important}.printzone{display:block!important}.rc{padding:0;max-width:none}}`;

  window.HL = { KEY, SLOTS, SLOT_SHORT, EVENTS, r2, rs, esc, iso, today, addDays, fdate, fshort, calc, clash, slotState, overlaps, fresh, load, save, pack, unpack, receipt, RECEIPT_CSS, upiLink };
})();
