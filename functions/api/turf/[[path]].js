// Bytevarc turf / court booking demo API.  bytevarc.in/api/turf/<action>
// D1 binding BV_DB. Demo venues and their bookings are deleted after 2 days.
const GROUNDS = {
  f5: ["5-a-side turf", 900, 1300], f7: ["7-a-side turf", 1500, 2200],
  b1: ["Badminton court 1", 300, 400], b2: ["Badminton court 2", 300, 400],
};
const OPEN = 6, CLOSE = 24, PEAK = 18; // hours; evenings from 6 pm and weekends are peak
const DAY = 86400000, IST = 19800000;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const istDay = t => new Date(t + IST).toISOString().slice(0, 10);
const istHour = t => new Date(t + IST).getUTCHours();
const okDay = d => /^\d{4}-\d{2}-\d{2}$/.test(d);
const weekend = d => [0, 6].includes(new Date(d + "T00:00:00Z").getUTCDay());
const rate = (g, d, h) => (weekend(d) || h >= PEAK ? GROUNDS[g][2] : GROUNDS[g][1]);
const price = (g, d, s, n) => { let p = 0; for (let h = s; h < s + n; h++) p += rate(g, d, h); return p; };
const advance = p => Math.ceil(p * 0.3 / 100) * 100;
async function sha(s) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join(""); }
async function body(req) { try { const t = await req.text(); return t.length < 4000 ? JSON.parse(t) : {}; } catch (e) { return {}; } }

let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS tf_venues (r TEXT PRIMARY KEY, kh TEXT NOT NULL, created INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS tf_bookings (r TEXT NOT NULL, id TEXT NOT NULL, day TEXT NOT NULL, ground TEXT NOT NULL, start INTEGER NOT NULL, hours INTEGER NOT NULL, price INTEGER, adv INTEGER, name TEXT, phone TEXT, team TEXT, kind TEXT, status TEXT NOT NULL, pay TEXT NOT NULL, created INTEGER NOT NULL, updated INTEGER NOT NULL, PRIMARY KEY (r, id))"),
    db.prepare("CREATE INDEX IF NOT EXISTS tf_day ON tf_bookings (r, day, ground)"),
  ]);
  ready = true;
}
async function owner(db, r, k) {
  if (!/^[a-z0-9]{4,10}$/.test(r) || !k) return false;
  const row = await db.prepare("SELECT kh FROM tf_venues WHERE r = ?").bind(r).first();
  return row && row.kh === (await sha(k));
}
// insert only if the ground is free for every hour (one statement, so two people can't get the same hour)
async function place(db, b) {
  const res = await db.prepare(`INSERT INTO tf_bookings (r, id, day, ground, start, hours, price, adv, name, phone, team, kind, status, pay, created, updated)
    SELECT ?,?,?,?,?,?,?,?,?,?,?,?,'booked',?,?,? WHERE NOT EXISTS (SELECT 1 FROM tf_bookings WHERE r = ? AND day = ? AND ground = ? AND status = 'booked' AND start < ? AND start + hours > ?)`)
    .bind(b.r, b.id, b.day, b.ground, b.start, b.hours, b.price, b.adv, b.name, b.phone, b.team, b.kind, b.pay, b.now, b.now, b.r, b.day, b.ground, b.start + b.hours, b.start).run();
  return res.meta.changes === 1;
}

export async function onRequest(ctx) {
  const db = ctx.env.BV_DB;
  if (!db) return json({ error: "Booking is being set up. Try again in a few minutes." }, 503);
  await setup(db);
  const url = new URL(ctx.request.url), req = ctx.request, now = Date.now(), today = istDay(now);
  const act = url.pathname.split("/").pop(), q = k => url.searchParams.get(k);

  if (act === "venue" && req.method === "POST") {
    const r = rid(5), k = rid(16), old = now - 2 * DAY;
    await db.batch([
      db.prepare("DELETE FROM tf_bookings WHERE r IN (SELECT r FROM tf_venues WHERE created < ?)").bind(old),
      db.prepare("DELETE FROM tf_venues WHERE created < ?").bind(old),
      db.prepare("INSERT INTO tf_venues (r, kh, created) VALUES (?, ?, ?)").bind(r, await sha(k), now),
    ]);
    return json({ r, k });
  }
  // public: taken hours for a day (no names)
  if (act === "busy") {
    const day = clean(q("day"), 10);
    if (!okDay(day)) return json({ error: "Pick a date." }, 400);
    const { results } = await db.prepare("SELECT ground, start, hours FROM tf_bookings WHERE r = ? AND day = ? AND status = 'booked'").bind(clean(q("r"), 10), day).all();
    return json({ today, hour: istHour(now), busy: results });
  }
  if (act === "new" && req.method === "POST") {
    const b = await body(req), r = clean(b.r, 10);
    if (!(await db.prepare("SELECT r FROM tf_venues WHERE r = ?").bind(r).first())) return json({ error: "This booking link has ended. Scan the QR code again." }, 404);
    const g = GROUNDS[b.ground] ? b.ground : null, day = clean(b.day, 10), start = parseInt(b.start, 10), hours = Math.min(4, Math.max(1, parseInt(b.hours, 10) || 1));
    if (!g || !okDay(day) || day < today || day > istDay(now + 13 * DAY)) return json({ error: "Pick a ground and a date in the next 2 weeks." }, 400);
    if (!(start >= OPEN && start + hours <= CLOSE)) return json({ error: "Pick a time between 6 am and midnight." }, 400);
    if (day === today && start <= istHour(now)) return json({ error: "That time has passed. Pick a later slot." }, 400);
    const name = clean(b.name, 40), phone = clean(b.phone, 15).replace(/[^0-9+ ]/g, "");
    if (!name || phone.replace(/\D/g, "").length < 10) return json({ error: "Add your name and a 10-digit phone number." }, 400);
    const cnt = await db.prepare("SELECT COUNT(*) AS c FROM tf_bookings WHERE r = ?").bind(r).first();
    if (cnt.c >= 400) return json({ error: "This demo is full." }, 429);
    const p = price(g, day, start, hours), id = rid(8);
    const ok = await place(db, { r, id, day, ground: g, start, hours, price: p, adv: advance(p), name, phone, team: clean(b.team, 40), kind: "online", pay: "none", now });
    return ok ? json({ id, price: p, adv: advance(p) }) : json({ error: "Sorry, someone just booked that time. Pick another slot." }, 409);
  }
  if (act === "get") {
    const o = await db.prepare("SELECT day, ground, start, hours, price, adv, name, team, status, pay FROM tf_bookings WHERE r = ? AND id = ?").bind(clean(q("r"), 10), clean(q("id"), 10)).first();
    if (!o) return json({ error: "Booking not found." }, 404);
    return json({ ...o, today, hour: istHour(now) });
  }
  if (act === "cancel" && req.method === "POST") {
    const b = await body(req);
    await db.prepare("UPDATE tf_bookings SET status = 'cancelled', updated = ? WHERE r = ? AND id = ? AND status = 'booked' AND kind = 'online' AND pay = 'none'").bind(now, clean(b.r, 10), clean(b.id, 10)).run();
    return json({ ok: true });
  }

  // ----- venue owner -----
  const r = clean(q("r") || (req.method === "POST" ? (await body(req.clone())).r : ""), 10);
  if (!(await owner(db, r, req.headers.get("X-Owner-Key")))) return json({ error: "Owner key missing." }, 403);
  if (act === "day") {
    const day = okDay(q("day") || "") ? q("day") : today;
    const { results } = await db.prepare("SELECT id, day, ground, start, hours, price, adv, name, phone, team, kind, status, pay, created FROM tf_bookings WHERE r = ? AND day = ? AND status = 'booked' ORDER BY start").bind(r, day).all();
    const fresh = (await db.prepare("SELECT id, day, ground, start, name, created FROM tf_bookings WHERE r = ? AND kind = 'online' AND status = 'booked' AND created > ? ORDER BY created").bind(r, parseInt(q("since"), 10) || now).all()).results;
    return json({ now, today, hour: istHour(now), day, bookings: results, fresh });
  }
  if (req.method !== "POST") return json({ error: "Not found" }, 404);
  const b = await body(req);
  if (act === "set") {
    const pay = ["none", "advance", "full"].includes(b.pay) ? b.pay : null, st = b.status === "cancelled" ? "cancelled" : null;
    if (!pay && !st) return json({ error: "Nothing to change." }, 400);
    await db.prepare(`UPDATE tf_bookings SET ${pay ? "pay = ?" : "status = ?"}, updated = ? WHERE r = ? AND id = ?`).bind(pay || st, now, r, clean(b.id, 10)).run();
    return json({ ok: true });
  }
  if (act === "add") {
    const g = GROUNDS[b.ground] ? b.ground : null, day = clean(b.day, 10), start = parseInt(b.start, 10), hours = Math.min(18, Math.max(1, parseInt(b.hours, 10) || 1));
    if (!g || !okDay(day) || !(start >= OPEN && start + hours <= CLOSE)) return json({ error: "Pick a ground and a time inside opening hours." }, 400);
    const block = b.kind === "block", p = block ? 0 : price(g, day, start, hours);
    const ok = await place(db, { r, id: rid(8), day, ground: g, start, hours, price: p, adv: 0, name: clean(b.name, 40) || (block ? "Blocked" : "Walk-in"), phone: clean(b.phone, 15).replace(/[^0-9+ ]/g, ""), team: "", kind: block ? "block" : "walkin", pay: block ? "full" : b.paid ? "full" : "none", now });
    return ok ? json({ ok: true }) : json({ error: "That ground is already booked then." }, 409);
  }
  if (act === "seed") {
    const has = await db.prepare("SELECT COUNT(*) AS c FROM tf_bookings WHERE r = ? AND day = ?").bind(r, today).first();
    if (has.c > 3) return json({ error: "Today already has bookings." }, 409);
    const h = istHour(now), plan = [
      ["f5", 6, 1, "Morning Strikers", "advance"], ["f5", 7, 1, "Office FC", "full"], ["f5", 17, 1, "Thrissur United", "advance"], ["f5", 18, 2, "Kerala Blasters Fans", "advance"], ["f5", 20, 1, "Sunday League", "none"], ["f5", 21, 2, "Night Riders", "advance"],
      ["f7", 6, 2, "Vets XI", "full"], ["f7", 16, 1, "St. Thomas College", "advance"], ["f7", 19, 2, "Corporate Cup", "advance"], ["f7", 22, 1, "Late Kickers", "none"],
      ["b1", 6, 1, "Ravi & friends", "full"], ["b1", 7, 1, "Smash Club", "full"], ["b1", 18, 1, "Anu", "advance"], ["b1", 19, 2, "Shuttle Squad", "none"],
      ["b2", 6, 2, "Morning walkers", "full"], ["b2", 20, 1, "Jithin", "advance"], ["b2", 21, 1, "Doubles night", "none"],
    ];
    const stmts = plan.map(([g, s, n, name, pay]) => {
      const p = price(g, today, s, n);
      return db.prepare("INSERT INTO tf_bookings (r, id, day, ground, start, hours, price, adv, name, phone, team, kind, status, pay, created, updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'booked',?,?,?)")
        .bind(r, rid(8), today, g, s, n, p, advance(p), name, "98" + String(10000000 + Math.floor(Math.random() * 89999999)), name, "online", s + n <= h ? "full" : pay, now - DAY, now - DAY);
    });
    await db.batch(stmts);
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}
