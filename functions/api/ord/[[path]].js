// Bytevarc "Direct Order" demo API.  bytevarc.in/api/ord/<action>
// Storage: D1 binding BV_DB (strongly consistent, so the owner screen updates live).
// Orders and demo rooms are deleted after 2 days.

const MENU = {
  b1: ["Chicken dum biryani", 190], b2: ["Beef biryani", 210], b3: ["Mutton biryani", 290], b4: ["Fish biryani", 260],
  g1: ["Al faham (half)", 240], g2: ["Chicken mandi (half)", 360], g3: ["Shawarma plate", 160], g4: ["Family pot biryani", 899],
  m1: ["Kerala meals", 110], s1: ["Porotta", 15], s2: ["Beef fry", 160], s3: ["Chicken 65", 170],
  d1: ["Fresh lime soda", 40], d2: ["Sulaimani", 20], d3: ["Falooda", 110],
};
const STATUS = ["new", "accepted", "preparing", "ready", "done", "cancelled"];
const DAY = 86400000, IST = 19800000;
const dayStart = t => Math.floor((t + IST) / DAY) * DAY - IST; // midnight in India

const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
async function sha(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}

let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS rooms (r TEXT PRIMARY KEY, kh TEXT NOT NULL, created INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS orders (r TEXT NOT NULL, id TEXT NOT NULL, no INTEGER NOT NULL, created INTEGER NOT NULL, tbl TEXT, type TEXT, name TEXT, phone TEXT, addr TEXT, note TEXT, items TEXT, total INTEGER, status TEXT, paid TEXT, updated INTEGER, PRIMARY KEY (r, id))"),
    db.prepare("CREATE INDEX IF NOT EXISTS orders_r_upd ON orders (r, updated)"),
  ]);
  ready = true;
}

async function body(req) {
  try { const t = await req.text(); return t.length < 4000 ? JSON.parse(t) : {}; } catch (e) { return {}; }
}

async function owner(db, r, k) {
  if (!/^[a-z0-9]{4,10}$/.test(r) || !k) return false;
  const row = await db.prepare("SELECT kh FROM rooms WHERE r = ?").bind(r).first();
  return row && row.kh === (await sha(k));
}

export async function onRequest(ctx) {
  const db = ctx.env.BV_DB;
  if (!db) return json({ error: "Ordering is being set up. Try again in a few minutes." }, 503);
  await setup(db);
  const url = new URL(ctx.request.url);
  const act = url.pathname.split("/").pop();
  const req = ctx.request;
  const now = Date.now();

  if (act === "menu") return json({ menu: MENU });

  // owner screen: make a private demo room (a restaurant of its own)
  if (act === "room" && req.method === "POST") {
    const r = rid(5), k = rid(16);
    await db.batch([
      db.prepare("DELETE FROM orders WHERE r IN (SELECT r FROM rooms WHERE created < ?)").bind(now - 2 * DAY),
      db.prepare("DELETE FROM rooms WHERE created < ?").bind(now - 2 * DAY),
      db.prepare("INSERT INTO rooms (r, kh, created) VALUES (?, ?, ?)").bind(r, await sha(k), now),
    ]);
    return json({ r, k });
  }

  // customer: place an order
  if (act === "new" && req.method === "POST") {
    const b = await body(req);
    const r = clean(b.r, 10);
    if (!/^[a-z0-9]{4,10}$/.test(r)) return json({ error: "This menu link is not valid. Scan the QR code again." }, 400);
    const room = await db.prepare("SELECT r FROM rooms WHERE r = ?").bind(r).first();
    if (!room) return json({ error: "This demo has ended. Scan a new QR code from the owner screen." }, 404);
    const items = [];
    let total = 0;
    for (const [id, q] of Array.isArray(b.items) ? b.items.slice(0, 20) : []) {
      const m = MENU[id], n = Math.min(20, Math.max(0, parseInt(q, 10) || 0));
      if (m && n) { items.push([id, m[0], n, m[1]]); total += n * m[1]; }
    }
    if (!items.length) return json({ error: "Add at least one item." }, 400);
    const type = ["dine", "parcel", "delivery"].includes(b.type) ? b.type : "dine";
    const name = clean(b.name, 40), phone = clean(b.phone, 15).replace(/[^0-9+ ]/g, ""), addr = clean(b.addr, 160);
    if (type !== "dine" && (!name || phone.replace(/\D/g, "").length < 10)) return json({ error: "Add your name and a 10-digit phone number." }, 400);
    if (type === "delivery" && addr.length < 6) return json({ error: "Add your delivery address." }, 400);
    const cnt = await db.prepare("SELECT COUNT(*) AS c FROM orders WHERE r = ? AND created >= ?").bind(r, dayStart(now)).first();
    if (cnt.c >= 300) return json({ error: "This demo is full. Ask for a new QR code." }, 429);
    const id = rid(8), no = cnt.c + 101;
    await db.prepare("INSERT INTO orders (r, id, no, created, tbl, type, name, phone, addr, note, items, total, status, paid, updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
      .bind(r, id, no, now, clean(b.t, 6), type, name, phone, addr, clean(b.note, 140), JSON.stringify(items), total, "new", "", now).run();
    return json({ id, no, total });
  }

  // customer: follow an order
  if (act === "get") {
    const o = await db.prepare("SELECT no, created, tbl, type, items, total, status, paid, updated FROM orders WHERE r = ? AND id = ?")
      .bind(clean(url.searchParams.get("r"), 10), clean(url.searchParams.get("id"), 10)).first();
    if (!o) return json({ error: "Order not found." }, 404);
    o.items = JSON.parse(o.items);
    return json(o);
  }

  // owner: list today's orders (since = last update seen)
  if (act === "list") {
    const r = clean(url.searchParams.get("r"), 10);
    if (!(await owner(db, r, req.headers.get("X-Owner-Key")))) return json({ error: "Owner key missing." }, 403);
    const since = parseInt(url.searchParams.get("since"), 10) || 0;
    const { results } = await db.prepare("SELECT id, no, created, tbl, type, name, phone, addr, note, items, total, status, paid, updated FROM orders WHERE r = ? AND updated > ? AND created >= ? ORDER BY created")
      .bind(r, since, dayStart(now)).all();
    for (const o of results) o.items = JSON.parse(o.items);
    return json({ now, orders: results });
  }

  // owner: change status / payment
  if (act === "set" && req.method === "POST") {
    const b = await body(req);
    const r = clean(b.r, 10);
    if (!(await owner(db, r, req.headers.get("X-Owner-Key")))) return json({ error: "Owner key missing." }, 403);
    const sets = [], vals = [];
    if (STATUS.includes(b.status)) { sets.push("status = ?"); vals.push(b.status); }
    if (["", "upi", "cash"].includes(b.paid)) { sets.push("paid = ?"); vals.push(b.paid); }
    if (!sets.length) return json({ error: "Nothing to change." }, 400);
    await db.prepare(`UPDATE orders SET ${sets.join(", ")}, updated = ? WHERE r = ? AND id = ?`).bind(...vals, now, r, clean(b.id, 10)).run();
    return json({ ok: true, now });
  }

  // owner: orders between two dates, for the sales report and CSV
  if (act === "report") {
    const r = clean(url.searchParams.get("r"), 10);
    if (!(await owner(db, r, req.headers.get("X-Owner-Key")))) return json({ error: "Owner key missing." }, 403);
    const from = parseInt(url.searchParams.get("from"), 10) || dayStart(now), to = parseInt(url.searchParams.get("to"), 10) || now + DAY;
    const { results } = await db.prepare("SELECT no, created, tbl, type, name, phone, items, total, status, paid FROM orders WHERE r = ? AND created >= ? AND created < ? ORDER BY created LIMIT 5000")
      .bind(r, from, to).all();
    for (const o of results) o.items = JSON.parse(o.items);
    const first = await db.prepare("SELECT MIN(created) AS t FROM orders WHERE r = ?").bind(r).first();
    return json({ now, first: first.t, orders: results });
  }

  // owner (demo only): fill the last 30 days with sample sales so the report has something to show
  if (act === "seed" && req.method === "POST") {
    const b = await body(req);
    const r = clean(b.r, 10);
    if (!(await owner(db, r, req.headers.get("X-Owner-Key")))) return json({ error: "Owner key missing." }, 403);
    const old = await db.prepare("SELECT COUNT(*) AS c FROM orders WHERE r = ? AND created < ?").bind(r, dayStart(now)).first();
    if (old.c) return json({ error: "Sample sales are already added." }, 409);
    const rows = sample(r, now);
    const stmts = [];
    for (let i = 0; i < rows.length; i += 6) {
      const part = rows.slice(i, i + 6);
      stmts.push(db.prepare("INSERT INTO orders (r, id, no, created, tbl, type, name, phone, addr, note, items, total, status, paid, updated) VALUES " + part.map(() => "(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)").join(",")).bind(...part.flat()));
    }
    await db.batch(stmts);
    return json({ ok: true, added: rows.length });
  }

  return json({ error: "Not found" }, 404);
}

// believable sample history: lunch and dinner rushes, busier weekends, biryani sells most
function sample(r, now) {
  let seed = [...r].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const pick = w => { let x = rnd() * w.reduce((a, b) => a + b[1], 0); for (const [v, n] of w) if ((x -= n) < 0) return v; return w[0][0]; };
  const HOURS = [[12, 9], [13, 14], [14, 9], [15, 3], [16, 2], [17, 3], [18, 5], [19, 10], [20, 14], [21, 12], [22, 6], [23, 2]];
  const MAINS = [["b1", 30], ["b2", 22], ["g1", 14], ["g2", 9], ["g3", 12], ["m1", 15], ["b3", 6], ["b4", 5], ["g4", 3]];
  const SIDES = [["s1", 5], ["s2", 3], ["s3", 3], ["d1", 5], ["d2", 4], ["d3", 2]];
  const NAMES = ["Anu", "Rahul", "Fathima", "Joseph", "Nithin", "Sneha", "Arjun", "Ameen", "Divya", "Vishnu"];
  const rows = [], today = dayStart(now);
  for (let d = 30; d >= 1; d--) {
    const day = today - d * DAY, dow = new Date(day + IST).getUTCDay();
    const n = Math.round((dow === 0 || dow === 6 ? 34 : dow === 5 ? 28 : 20) * (0.8 + rnd() * 0.4) * (1 + (30 - d) / 120));
    const dayRows = [];
    for (let k = 0; k < n; k++) {
      const created = day + pick(HOURS) * 3600000 + Math.floor(rnd() * 3600000);
      const type = pick([["dine", 55], ["parcel", 30], ["delivery", 15]]);
      const items = new Map();
      const people = 1 + Math.floor(rnd() * rnd() * 4);
      for (let p = 0; p < people; p++) { const m = pick(MAINS); items.set(m, (items.get(m) || 0) + 1); }
      if (rnd() < 0.6) { const sd = pick(SIDES); items.set(sd, (items.get(sd) || 0) + (sd === "s1" ? 2 + Math.floor(rnd() * 4) : 1)); }
      const it = [...items].map(([id, q]) => [id, MENU[id][0], q, MENU[id][1]]);
      const total = it.reduce((a, x) => a + x[2] * x[3], 0);
      const cancelled = rnd() < 0.03;
      const name = type === "dine" ? "" : NAMES[Math.floor(rnd() * NAMES.length)];
      dayRows.push([r, rid(8), 0, created, type === "dine" ? String(1 + Math.floor(rnd() * 12)) : "", type, name, name ? "98" + String(10000000 + Math.floor(rnd() * 89999999)) : "", "", "", JSON.stringify(it), total, cancelled ? "cancelled" : "done", cancelled ? "" : rnd() < 0.68 ? "upi" : "cash", created + 1800000]);
    }
    dayRows.sort((a, b) => a[3] - b[3]).forEach((x, i) => { x[2] = 101 + i; rows.push(x); });
  }
  return rows;
}
