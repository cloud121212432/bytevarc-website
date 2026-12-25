// Bytevarc salon booking demo API.  bytevarc.in/api/book/<action>
// D1 binding BV_DB. Demo salons and their bookings are deleted after 2 days.

const SERVICES = {
  cut: ["Haircut", 30, 150], beard: ["Beard trim", 15, 80], combo: ["Haircut + beard", 45, 200],
  kids: ["Kids haircut", 30, 120], shave: ["Clean shave", 15, 70], colour: ["Hair colour", 45, 400],
  facial: ["Facial", 45, 500], massage: ["Head massage", 15, 100],
};
const BARBERS = ["ajmal", "vinod", "sreeraj"];
const OPEN = 9 * 60, CLOSE = 20 * 60, LUNCH = [13 * 60, 14 * 60], STEP = 15;
const STATUS = ["booked", "arrived", "done", "noshow", "cancelled"];
const DAY = 86400000, IST = 19800000;

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const istDay = t => new Date(t + IST).toISOString().slice(0, 10);
const istMin = t => { const d = new Date(t + IST); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const validDay = d => /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(Date.parse(d + "T00:00:00Z"));
async function sha(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}
async function body(req) { try { const t = await req.text(); return t.length < 4000 ? JSON.parse(t) : {}; } catch (e) { return {}; } }

let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS salons (r TEXT PRIMARY KEY, kh TEXT NOT NULL, created INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS bookings (r TEXT NOT NULL, id TEXT NOT NULL, created INTEGER NOT NULL, day TEXT NOT NULL, start INTEGER NOT NULL, dur INTEGER NOT NULL, barber TEXT NOT NULL, services TEXT, price INTEGER, name TEXT, phone TEXT, note TEXT, status TEXT NOT NULL, kind TEXT NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (r, id))"),
    db.prepare("CREATE INDEX IF NOT EXISTS bookings_day ON bookings (r, day, barber)"),
  ]);
  ready = true;
}
async function owner(db, r, k) {
  if (!/^[a-z0-9]{4,10}$/.test(r) || !k) return false;
  const row = await db.prepare("SELECT kh FROM salons WHERE r = ?").bind(r).first();
  return row && row.kh === (await sha(k));
}

// insert only if that barber is free for the whole time (atomic: SQLite runs one write at a time)
async function place(db, b) {
  const res = await db.prepare(`INSERT INTO bookings (r, id, created, day, start, dur, barber, services, price, name, phone, note, status, kind, updated)
    SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS (
      SELECT 1 FROM bookings WHERE r = ? AND day = ? AND barber = ? AND status NOT IN ('cancelled','noshow') AND start < ? AND start + dur > ?)`)
    .bind(b.r, b.id, b.now, b.day, b.start, b.dur, b.barber, JSON.stringify(b.services), b.price, b.name, b.phone, b.note, "booked", b.kind, b.now,
      b.r, b.day, b.barber, b.start + b.dur, b.start).run();
  return res.meta.changes === 1;
}

export async function onRequest(ctx) {
  const db = ctx.env.BV_DB;
  if (!db) return json({ error: "Booking is being set up. Try again in a few minutes." }, 503);
  await setup(db);
  const url = new URL(ctx.request.url), req = ctx.request, now = Date.now();
  const act = url.pathname.split("/").pop();
  const q = k => url.searchParams.get(k);

  if (act === "salon" && req.method === "POST") {
    const r = rid(5), k = rid(16);
    await db.batch([
      db.prepare("DELETE FROM bookings WHERE r IN (SELECT r FROM salons WHERE created < ?)").bind(now - 2 * DAY),
      db.prepare("DELETE FROM salons WHERE created < ?").bind(now - 2 * DAY),
      db.prepare("INSERT INTO salons (r, kh, created) VALUES (?, ?, ?)").bind(r, await sha(k), now),
    ]);
    return json({ r, k });
  }

  // public: busy times for a day (no names or phones)
  if (act === "busy") {
    const r = clean(q("r"), 10), day = clean(q("day"), 10);
    if (!validDay(day)) return json({ error: "Pick a date." }, 400);
    const { results } = await db.prepare("SELECT barber, start, dur FROM bookings WHERE r = ? AND day = ? AND status NOT IN ('cancelled','noshow')").bind(r, day).all();
    return json({ today: istDay(now), nowMin: istMin(now), busy: results });
  }

  // customer: book a slot
  if (act === "new" && req.method === "POST") {
    const b = await body(req);
    const r = clean(b.r, 10);
    if (!(await db.prepare("SELECT r FROM salons WHERE r = ?").bind(r).first())) return json({ error: "This booking link has ended. Scan the salon's QR code again." }, 404);
    const svc = [...new Set(Array.isArray(b.services) ? b.services : [])].filter(s => SERVICES[s]).slice(0, 5);
    if (!svc.length) return json({ error: "Pick at least one service." }, 400);
    const dur = svc.reduce((a, s) => a + SERVICES[s][1], 0), price = svc.reduce((a, s) => a + SERVICES[s][2], 0);
    const day = clean(b.day, 10), start = parseInt(b.start, 10);
    if (!validDay(day) || day < istDay(now) || day > istDay(now + 13 * DAY)) return json({ error: "Pick a date in the next 2 weeks." }, 400);
    if (!(start >= OPEN && start + dur <= CLOSE && start % STEP === 0) || (start < LUNCH[1] && start + dur > LUNCH[0])) return json({ error: "Pick a time when the salon is open." }, 400);
    if (day === istDay(now) && start < istMin(now) + 10) return json({ error: "That time has passed. Pick a later slot." }, 400);
    const name = clean(b.name, 40), phone = clean(b.phone, 15).replace(/[^0-9+ ]/g, "");
    if (!name || phone.replace(/\D/g, "").length < 10) return json({ error: "Add your name and a 10-digit phone number." }, 400);
    const cnt = await db.prepare("SELECT COUNT(*) AS c FROM bookings WHERE r = ?").bind(r).first();
    if (cnt.c >= 400) return json({ error: "This demo is full." }, 429);
    const want = BARBERS.includes(b.barber) ? [b.barber] : [...BARBERS].sort(() => Math.random() - .5);
    const id = rid(8);
    for (const barber of want) {
      if (await place(db, { r, id, now, day, start, dur, barber, services: svc, price, name, phone, note: clean(b.note, 120), kind: "online" })) return json({ id, barber, day, start, dur, price });
    }
    return json({ error: "Sorry, someone just booked that time. Pick another slot." }, 409);
  }

  // customer: see or cancel own booking (the id is the secret)
  if (act === "get") {
    const o = await db.prepare("SELECT day, start, dur, barber, services, price, name, status FROM bookings WHERE r = ? AND id = ?").bind(clean(q("r"), 10), clean(q("id"), 10)).first();
    if (!o) return json({ error: "Booking not found." }, 404);
    o.services = JSON.parse(o.services || "[]");
    return json({ ...o, today: istDay(now), nowMin: istMin(now) });
  }
  if (act === "cancel" && req.method === "POST") {
    const b = await body(req);
    await db.prepare("UPDATE bookings SET status = 'cancelled', updated = ? WHERE r = ? AND id = ? AND status = 'booked' AND kind = 'online'").bind(now, clean(b.r, 10), clean(b.id, 10)).run();
    return json({ ok: true });
  }

  // ----- salon owner -----
  const ownerKey = req.headers.get("X-Owner-Key");

  if (act === "day") {
    const r = clean(q("r"), 10), day = clean(q("day"), 10);
    if (!(await owner(db, r, ownerKey))) return json({ error: "Owner key missing." }, 403);
    const { results } = await db.prepare("SELECT id, created, day, start, dur, barber, services, price, name, phone, note, status, kind, updated FROM bookings WHERE r = ? AND day = ? ORDER BY start").bind(r, day).all();
    for (const o of results) o.services = JSON.parse(o.services || "[]");
    const fresh = await db.prepare("SELECT id, day, start, barber, name, created FROM bookings WHERE r = ? AND kind = 'online' AND created > ? AND status = 'booked' ORDER BY created").bind(r, parseInt(q("since"), 10) || now).all();
    return json({ now, today: istDay(now), nowMin: istMin(now), bookings: results, fresh: fresh.results });
  }

  if (act === "set" && req.method === "POST") {
    const b = await body(req), r = clean(b.r, 10);
    if (!(await owner(db, r, ownerKey))) return json({ error: "Owner key missing." }, 403);
    if (!STATUS.includes(b.status)) return json({ error: "Unknown status." }, 400);
    await db.prepare("UPDATE bookings SET status = ?, updated = ? WHERE r = ? AND id = ?").bind(b.status, now, r, clean(b.id, 10)).run();
    return json({ ok: true });
  }

  // walk-in or a blocked break, added by the salon
  if (act === "add" && req.method === "POST") {
    const b = await body(req), r = clean(b.r, 10);
    if (!(await owner(db, r, ownerKey))) return json({ error: "Owner key missing." }, 403);
    const block = b.kind === "block";
    const svc = block ? [] : [...new Set(b.services || [])].filter(s => SERVICES[s]).slice(0, 5);
    if (!block && !svc.length) return json({ error: "Pick a service." }, 400);
    const dur = block ? Math.min(600, Math.max(15, parseInt(b.dur, 10) || 30)) : svc.reduce((a, s) => a + SERVICES[s][1], 0);
    const day = clean(b.day, 10), start = parseInt(b.start, 10), barber = BARBERS.includes(b.barber) ? b.barber : "";
    if (!validDay(day) || !barber || !(start >= OPEN && start + dur <= CLOSE)) return json({ error: "Pick a barber and a time inside opening hours." }, 400);
    const ok = await place(db, { r, id: rid(8), now, day, start, dur, barber, services: svc, price: block ? 0 : svc.reduce((a, s) => a + SERVICES[s][2], 0),
      name: block ? clean(b.name, 40) || "Break" : clean(b.name, 40) || "Walk-in", phone: clean(b.phone, 15).replace(/[^0-9+ ]/g, ""), note: "", kind: block ? "block" : "walkin" });
    return ok ? json({ ok: true }) : json({ error: "That barber is busy at that time." }, 409);
  }

  // demo only: fill today with some bookings so the day view looks real
  if (act === "seed" && req.method === "POST") {
    const b = await body(req), r = clean(b.r, 10);
    if (!(await owner(db, r, ownerKey))) return json({ error: "Owner key missing." }, 403);
    const day = istDay(now);
    const has = await db.prepare("SELECT COUNT(*) AS c FROM bookings WHERE r = ? AND day = ?").bind(r, day).first();
    if (has.c > 3) return json({ error: "Today already has bookings." }, 409);
    const nm = istMin(now);
    const plan = [
      ["ajmal", 570, ["cut"], "Rahul"], ["ajmal", 615, ["combo"], "Arjun"], ["ajmal", 690, ["cut"], "Nithin"], ["ajmal", 900, ["colour"], "Joseph"], ["ajmal", 1020, ["combo"], "Faisal"], ["ajmal", 1110, ["cut", "beard"], "Kiran"],
      ["vinod", 600, ["kids"], "Aadhi (kid)"], ["vinod", 660, ["facial"], "Sanjay"], ["vinod", 870, ["cut"], "Ameen"], ["vinod", 960, ["shave"], "Babu"], ["vinod", 1050, ["combo"], "Vishnu"],
      ["sreeraj", 555, ["cut"], "Midhun"], ["sreeraj", 720, ["massage", "cut"], "Anoop"], ["sreeraj", 930, ["beard"], "Shafeeq"], ["sreeraj", 1080, ["cut"], "Abhijith"],
      ["ajmal", 780, [], "Lunch"],
    ];
    const stmts = [];
    for (const [barber, start, svc, name] of plan) {
      if (!svc.length) continue;
      const dur = svc.reduce((a, s) => a + SERVICES[s][1], 0), price = svc.reduce((a, s) => a + SERVICES[s][2], 0);
      const past = start + dur < nm, status = past ? (name === "Babu" ? "noshow" : "done") : start <= nm ? "arrived" : "booked";
      const phone = "98" + String(10000000 + Math.floor(Math.random() * 89999999));
      stmts.push(db.prepare("INSERT INTO bookings (r, id, created, day, start, dur, barber, services, price, name, phone, note, status, kind, updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(r, rid(8), now - 86400000, day, start, dur, barber, JSON.stringify(svc), price, name, phone, "", status, name === "Babu" ? "walkin" : "online", now - 86400000));
    }
    await db.batch(stmts);
    return json({ ok: true });
  }

  return json({ error: "Not found" }, 404);
}
