// Bytevarc gym membership demo API.  bytevarc.in/api/gym/<action>
// D1 binding BV_DB. Demo gyms and all their data are deleted after 2 days.
const PLANS = { m1: ["Monthly", 30, 1000], m3: ["Quarterly", 90, 2700], m6: ["Half-yearly", 180, 5000], m12: ["Yearly", 365, 9000] };
const DAY = 86400000, IST = 19800000;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const istDay = t => new Date(t + IST).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * DAY).toISOString().slice(0, 10);
const diff = (a, b) => Math.round((Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / DAY);
const last10 = p => String(p || "").replace(/\D/g, "").slice(-10);
async function sha(s) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join(""); }
async function body(req) { try { const t = await req.text(); return t.length < 4000 ? JSON.parse(t) : {}; } catch (e) { return {}; } }

let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS gy_gyms (r TEXT PRIMARY KEY, kh TEXT NOT NULL, created INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS gy_members (r TEXT NOT NULL, id TEXT NOT NULL, name TEXT, phone TEXT, plan TEXT, start TEXT, expiry TEXT, mk TEXT, active INTEGER DEFAULT 1, created INTEGER, PRIMARY KEY (r, id))"),
    db.prepare("CREATE TABLE IF NOT EXISTS gy_pay (r TEXT NOT NULL, member TEXT NOT NULL, plan TEXT, amount INTEGER, mode TEXT, at INTEGER)"),
    db.prepare("CREATE TABLE IF NOT EXISTS gy_in (r TEXT NOT NULL, member TEXT NOT NULL, day TEXT NOT NULL, at INTEGER, PRIMARY KEY (r, member, day))"),
  ]);
  ready = true;
}
async function owner(db, r, k) {
  if (!/^[a-z0-9]{4,10}$/.test(r) || !k) return false;
  const row = await db.prepare("SELECT kh FROM gy_gyms WHERE r = ?").bind(r).first();
  return row && row.kh === (await sha(k));
}

export async function onRequest(ctx) {
  const db = ctx.env.BV_DB;
  if (!db) return json({ error: "Being set up. Try again in a few minutes." }, 503);
  await setup(db);
  const url = new URL(ctx.request.url), req = ctx.request, now = Date.now(), today = istDay(now);
  const act = url.pathname.split("/").pop(), q = k => url.searchParams.get(k);

  if (act === "gym" && req.method === "POST") {
    const r = rid(5), k = rid(16), old = now - 2 * DAY;
    await db.batch([
      ...["gy_in", "gy_pay", "gy_members"].map(t => db.prepare(`DELETE FROM ${t} WHERE r IN (SELECT r FROM gy_gyms WHERE created < ?)`).bind(old)),
      db.prepare("DELETE FROM gy_gyms WHERE created < ?").bind(old),
      db.prepare("INSERT INTO gy_gyms (r, kh, created) VALUES (?, ?, ?)").bind(r, await sha(k), now),
    ]);
    return json({ r, k });
  }

  // member: check in at the door with their phone number
  if (act === "checkin" && req.method === "POST") {
    const b = await body(req), r = clean(b.r, 10), p = last10(b.phone);
    if (p.length !== 10) return json({ error: "Enter your 10-digit phone number." }, 400);
    const m = await db.prepare("SELECT id, name, plan, expiry, mk FROM gy_members WHERE r = ? AND active = 1 AND substr(replace(replace(phone,' ',''),'+',''), -10) = ?").bind(r, p).first();
    if (!m) return json({ error: "No membership found for this number. Please ask at the desk." }, 404);
    const left = diff(m.expiry, today);
    if (left < 0) return json({ ok: false, expired: true, name: m.name, expiry: m.expiry, mk: m.mk });
    await db.prepare("INSERT OR IGNORE INTO gy_in (r, member, day, at) VALUES (?,?,?,?)").bind(r, m.id, today, now).run();
    const v = await db.prepare("SELECT COUNT(*) AS c FROM gy_in WHERE r = ? AND member = ? AND day >= ?").bind(r, m.id, today.slice(0, 7) + "-01").first();
    return json({ ok: true, name: m.name, plan: PLANS[m.plan][0], expiry: m.expiry, left, visits: v.c, mk: m.mk });
  }
  // member: own page (mk is the secret)
  if (act === "me") {
    const r = clean(q("r"), 10);
    const m = await db.prepare("SELECT id, name, plan, start, expiry FROM gy_members WHERE r = ? AND mk = ?").bind(r, clean(q("m"), 20)).first();
    if (!m) return json({ error: "This link is not valid." }, 404);
    const ins = (await db.prepare("SELECT day FROM gy_in WHERE r = ? AND member = ? AND day >= ? ORDER BY day").bind(r, m.id, addDays(today, -60)).all()).results.map(x => x.day);
    return json({ today, name: m.name, plan: PLANS[m.plan][0], start: m.start, expiry: m.expiry, left: diff(m.expiry, today), ins });
  }

  const r = clean(q("r") || (req.method === "POST" ? (await body(req.clone())).r : ""), 10);
  if (!(await owner(db, r, req.headers.get("X-Owner-Key")))) return json({ error: "Owner key missing." }, 403);
  if (act === "all") {
    const month = today.slice(0, 7) + "-01";
    const [m, v, t, p] = await db.batch([
      db.prepare("SELECT id, name, phone, plan, start, expiry, mk FROM gy_members WHERE r = ? AND active = 1 ORDER BY expiry").bind(r),
      db.prepare("SELECT member, COUNT(*) AS c, MAX(day) AS last FROM gy_in WHERE r = ? AND day >= ? GROUP BY member").bind(r, addDays(today, -60)),
      db.prepare("SELECT member, at FROM gy_in WHERE r = ? AND day = ? ORDER BY at DESC").bind(r, today),
      db.prepare("SELECT COALESCE(SUM(amount),0) AS s, COUNT(*) AS n FROM gy_pay WHERE r = ? AND at >= ?").bind(r, Date.parse(month + "T00:00:00Z") - IST),
    ]);
    const mv = (await db.prepare("SELECT member, COUNT(*) AS c FROM gy_in WHERE r = ? AND day >= ? GROUP BY member").bind(r, month).all()).results;
    return json({ now, today, members: m.results, visits: v.results, monthVisits: mv, todayIns: t.results, paid: p.results[0] });
  }
  if (req.method !== "POST") return json({ error: "Not found" }, 404);
  const b = await body(req);
  if (act === "add") {
    const name = clean(b.name, 40), phone = clean(b.phone, 15).replace(/[^0-9+ ]/g, ""), plan = PLANS[b.plan] ? b.plan : "m1";
    if (!name || last10(phone).length !== 10) return json({ error: "Add the member's name and a 10-digit phone number." }, 400);
    const dup = await db.prepare("SELECT id FROM gy_members WHERE r = ? AND active = 1 AND substr(replace(replace(phone,' ',''),'+',''), -10) = ?").bind(r, last10(phone)).first();
    if (dup) return json({ error: "A member with this phone number already exists." }, 409);
    const cnt = await db.prepare("SELECT COUNT(*) AS c FROM gy_members WHERE r = ?").bind(r).first();
    if (cnt.c >= 300) return json({ error: "This demo is full." }, 429);
    const id = rid(6);
    await db.batch([
      db.prepare("INSERT INTO gy_members (r, id, name, phone, plan, start, expiry, mk, created) VALUES (?,?,?,?,?,?,?,?,?)").bind(r, id, name, phone, plan, today, addDays(today, PLANS[plan][1]), rid(10), now),
      db.prepare("INSERT INTO gy_pay (r, member, plan, amount, mode, at) VALUES (?,?,?,?,?,?)").bind(r, id, plan, PLANS[plan][2], b.mode === "upi" ? "upi" : "cash", now),
    ]);
    return json({ ok: true });
  }
  if (act === "renew") {
    const plan = PLANS[b.plan] ? b.plan : "m1", id = clean(b.id, 10);
    const m = await db.prepare("SELECT expiry FROM gy_members WHERE r = ? AND id = ?").bind(r, id).first();
    if (!m) return json({ error: "Member not found." }, 404);
    const from = m.expiry >= today ? m.expiry : today, exp = addDays(from, PLANS[plan][1]);
    await db.batch([
      db.prepare("UPDATE gy_members SET plan = ?, expiry = ?, start = CASE WHEN expiry < ? THEN ? ELSE start END WHERE r = ? AND id = ?").bind(plan, exp, today, today, r, id),
      db.prepare("INSERT INTO gy_pay (r, member, plan, amount, mode, at) VALUES (?,?,?,?,?,?)").bind(r, id, plan, PLANS[plan][2], b.mode === "upi" ? "upi" : "cash", now),
    ]);
    return json({ ok: true, expiry: exp });
  }
  if (act === "remove") { await db.prepare("UPDATE gy_members SET active = 0 WHERE r = ? AND id = ?").bind(r, clean(b.id, 10)).run(); return json({ ok: true }); }
  if (act === "seed") {
    const has = await db.prepare("SELECT COUNT(*) AS c FROM gy_members WHERE r = ?").bind(r).first();
    if (has.c > 2) return json({ error: "Sample members are already added." }, 409);
    const names = ["Arjun Menon", "Akhil Raj", "Sneha Thomas", "Fahad Ali", "Vishnu Prasad", "Neethu Joseph", "Rahul Krishna", "Anagha Nair", "Jibin George", "Sarath Babu", "Ameen Rashid", "Divya Mohan",
      "Nikhil Das", "Aswathy Ravi", "Shiyas Kareem", "Basil Paul", "Gopika Suresh", "Abhinav S", "Riyas Muhammed", "Meera Varma", "Kiran Kumar", "Joel Mathew", "Haritha P", "Sooraj V"];
    let seed = 11; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const keys = Object.keys(PLANS), stmts = [];
    // expiry spread: some expired, some ending this week, most active
    const offs = [-12, -5, -2, 1, 2, 4, 6, 9, 14, 20, 25, 28, 35, 41, 52, 60, 75, 88, 110, 140, 170, 200, 260, 330];
    names.forEach((n, i) => {
      const plan = keys[i % 7 === 0 ? 3 : i % 5 === 0 ? 2 : i % 3 === 0 ? 1 : 0], exp = addDays(today, offs[i]), start = addDays(exp, -PLANS[plan][1]), id = rid(6);
      stmts.push(db.prepare("INSERT INTO gy_members (r, id, name, phone, plan, start, expiry, mk, created) VALUES (?,?,?,?,?,?,?,?,?)").bind(r, id, n, "98" + String(10000000 + Math.floor(rnd() * 89999999)), plan, start, exp, rid(10), now - 90 * DAY));
      stmts.push(db.prepare("INSERT INTO gy_pay (r, member, plan, amount, mode, at) VALUES (?,?,?,?,?,?)").bind(r, id, plan, PLANS[plan][2], rnd() < 0.6 ? "upi" : "cash", Date.parse(start + "T04:00:00Z")));
      const reg = rnd(); // how regular this member is
      for (let d = 45; d >= 0; d--) {
        const day = addDays(today, -d);
        if (day < start || day > exp) continue;
        const at = Date.parse(day + "T00:00:00Z") - IST + (5.5 + rnd() * 3 + (rnd() < .45 ? 11 : 0)) * 3600000;
        if ((d === 0 ? rnd() < reg * 0.6 : rnd() < reg * 0.85) && at <= now) stmts.push(db.prepare("INSERT OR IGNORE INTO gy_in (r, member, day, at) VALUES (?,?,?,?)").bind(r, id, day, at));
      }
    });
    for (let i = 0; i < stmts.length; i += 90) await db.batch(stmts.slice(i, i + 90));
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}
