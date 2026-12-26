// Bytevarc tuition centre demo API.  bytevarc.in/api/tuition/<action>
// D1 binding BV_DB. Demo centres and all their data are deleted after 2 days.
const DAY = 86400000, IST = 19800000;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const istDay = t => new Date(t + IST).toISOString().slice(0, 10);
const okDay = d => /^\d{4}-\d{2}-\d{2}$/.test(d);
const okMonth = m => /^\d{4}-\d{2}$/.test(m);
async function sha(s) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join(""); }
async function body(req) { try { const t = await req.text(); return t.length < 20000 ? JSON.parse(t) : {}; } catch (e) { return {}; } }

let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS tu_centres (r TEXT PRIMARY KEY, kh TEXT NOT NULL, created INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS tu_batches (r TEXT NOT NULL, id TEXT NOT NULL, name TEXT, days TEXT, time TEXT, fee INTEGER, PRIMARY KEY (r, id))"),
    db.prepare("CREATE TABLE IF NOT EXISTS tu_students (r TEXT NOT NULL, id TEXT NOT NULL, batch TEXT, name TEXT, parent TEXT, phone TEXT, pk TEXT, joined TEXT, active INTEGER DEFAULT 1, PRIMARY KEY (r, id))"),
    db.prepare("CREATE TABLE IF NOT EXISTS tu_att (r TEXT NOT NULL, student TEXT NOT NULL, day TEXT NOT NULL, batch TEXT, present INTEGER, PRIMARY KEY (r, student, day))"),
    db.prepare("CREATE TABLE IF NOT EXISTS tu_fees (r TEXT NOT NULL, student TEXT NOT NULL, month TEXT NOT NULL, amount INTEGER, mode TEXT, paid_at INTEGER, PRIMARY KEY (r, student, month))"),
  ]);
  ready = true;
}
async function owner(db, r, k) {
  if (!/^[a-z0-9]{4,10}$/.test(r) || !k) return false;
  const row = await db.prepare("SELECT kh FROM tu_centres WHERE r = ?").bind(r).first();
  return row && row.kh === (await sha(k));
}

const SAMPLE = {
  batches: [["Plus Two Maths", "Mon, Wed, Fri", "6:00 pm", 1500], ["SSLC Science", "Tue, Thu, Sat", "5:00 pm", 1200], ["KEAM Crash Course", "Mon to Sat", "7:00 am", 2500]],
  names: [["Aditya", "Suresh"], ["Anjana", "Ramesh"], ["Basil", "George"], ["Devika", "Mohan"], ["Fathima", "Rasheed"], ["Gokul", "Prakash"], ["Hiba", "Nazar"], ["Irfan", "Kabeer"],
    ["Jewel", "Thomas"], ["Kavya", "Sunil"], ["Midhun", "Raju"], ["Nandana", "Vinod"], ["Pranav", "Ajith"], ["Riya", "Joy"], ["Sreehari", "Manoj"], ["Theertha", "Biju"],
    ["Vaishnav", "Sajan"], ["Ameya", "Krishnan"], ["Rohan", "Paul"], ["Shifa", "Ashraf"], ["Arjun", "Babu"], ["Nihal", "Shaji"], ["Sneha", "Dinesh"], ["Alan", "Varghese"]],
};
const DOW = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const classDays = days => days === "Mon to Sat" ? [1, 2, 3, 4, 5, 6] : days.split(", ").map(d => DOW[d]);

export async function onRequest(ctx) {
  const db = ctx.env.BV_DB;
  if (!db) return json({ error: "Being set up. Try again in a few minutes." }, 503);
  await setup(db);
  const url = new URL(ctx.request.url), req = ctx.request, now = Date.now(), today = istDay(now);
  const act = url.pathname.split("/").pop(), q = k => url.searchParams.get(k);

  if (act === "centre" && req.method === "POST") {
    const r = rid(5), k = rid(16), old = now - 2 * DAY;
    await db.batch([
      ...["tu_att", "tu_fees", "tu_students", "tu_batches"].map(t => db.prepare(`DELETE FROM ${t} WHERE r IN (SELECT r FROM tu_centres WHERE created < ?)`).bind(old)),
      db.prepare("DELETE FROM tu_centres WHERE created < ?").bind(old),
      db.prepare("INSERT INTO tu_centres (r, kh, created) VALUES (?, ?, ?)").bind(r, await sha(k), now),
    ]);
    return json({ r, k });
  }

  // public: a parent's view of one student (the parent key is the secret)
  if (act === "parent") {
    const r = clean(q("r"), 10), pk = clean(q("p"), 20);
    const s = await db.prepare("SELECT id, batch, name, parent, joined FROM tu_students WHERE r = ? AND pk = ?").bind(r, pk).first();
    if (!s) return json({ error: "This link is not valid. Ask the centre for a new one." }, 404);
    const b = await db.prepare("SELECT name, days, time, fee FROM tu_batches WHERE r = ? AND id = ?").bind(r, s.batch).first();
    const att = (await db.prepare("SELECT day, present FROM tu_att WHERE r = ? AND student = ? AND day >= ? ORDER BY day").bind(r, s.id, istDay(now - 45 * DAY)).all()).results;
    const fees = (await db.prepare("SELECT month, amount, mode, paid_at FROM tu_fees WHERE r = ? AND student = ? ORDER BY month").bind(r, s.id).all()).results;
    return json({ today, student: { name: s.name, parent: s.parent, joined: s.joined }, batch: b, att, fees });
  }

  const r = clean(q("r") || (req.method === "POST" ? (await body(req.clone())).r : ""), 10);
  if (!(await owner(db, r, req.headers.get("X-Owner-Key")))) return json({ error: "Owner key missing." }, 403);

  if (act === "all") {
    const month = okMonth(q("month") || "") ? q("month") : today.slice(0, 7);
    const day = okDay(q("day") || "") ? q("day") : today;
    const [b, s, a, f, am] = await db.batch([
      db.prepare("SELECT id, name, days, time, fee FROM tu_batches WHERE r = ? ORDER BY rowid").bind(r),
      db.prepare("SELECT id, batch, name, parent, phone, pk, joined FROM tu_students WHERE r = ? AND active = 1 ORDER BY name").bind(r),
      db.prepare("SELECT student, present FROM tu_att WHERE r = ? AND day = ?").bind(r, day),
      db.prepare("SELECT student, amount, mode, paid_at FROM tu_fees WHERE r = ? AND month = ?").bind(r, month),
      db.prepare("SELECT student, SUM(present) AS p, COUNT(*) AS n FROM tu_att WHERE r = ? AND day >= ? GROUP BY student").bind(r, month + "-01"),
    ]);
    return json({ today, day, month, batches: b.results, students: s.results, att: a.results, fees: f.results, monthAtt: am.results });
  }
  if (req.method !== "POST") return json({ error: "Not found" }, 404);
  const B = await body(req);

  if (act === "batch") {
    const name = clean(B.name, 40), fee = Math.max(0, Math.min(100000, parseInt(B.fee, 10) || 0));
    if (!name) return json({ error: "Give the batch a name." }, 400);
    await db.prepare("INSERT INTO tu_batches (r, id, name, days, time, fee) VALUES (?,?,?,?,?,?)").bind(r, rid(6), name, clean(B.days, 30), clean(B.time, 20), fee).run();
    return json({ ok: true });
  }
  if (act === "student") {
    const name = clean(B.name, 40), phone = clean(B.phone, 15).replace(/[^0-9+ ]/g, "");
    if (!name || !B.batch) return json({ error: "Add the student's name and pick a batch." }, 400);
    if (phone && phone.replace(/\D/g, "").length < 10) return json({ error: "Parent phone needs 10 digits." }, 400);
    const cnt = await db.prepare("SELECT COUNT(*) AS c FROM tu_students WHERE r = ?").bind(r).first();
    if (cnt.c >= 200) return json({ error: "This demo is full." }, 429);
    await db.prepare("INSERT INTO tu_students (r, id, batch, name, parent, phone, pk, joined) VALUES (?,?,?,?,?,?,?,?)").bind(r, rid(6), clean(B.batch, 10), name, clean(B.parent, 40), phone, rid(10), today).run();
    return json({ ok: true });
  }
  if (act === "remove") {
    await db.prepare("UPDATE tu_students SET active = 0 WHERE r = ? AND id = ?").bind(r, clean(B.id, 10)).run();
    return json({ ok: true });
  }
  // save attendance for one batch and day: { day, batch, marks: [[studentId, 1|0], ...] }
  if (act === "attendance") {
    const day = clean(B.day, 10);
    if (!okDay(day) || day > today) return json({ error: "Pick today or an earlier day." }, 400);
    const marks = (Array.isArray(B.marks) ? B.marks : []).slice(0, 100);
    if (!marks.length) return json({ error: "No students to mark." }, 400);
    await db.batch(marks.map(([s, p]) => db.prepare("INSERT INTO tu_att (r, student, day, batch, present) VALUES (?,?,?,?,?) ON CONFLICT (r, student, day) DO UPDATE SET present = excluded.present")
      .bind(r, clean(s, 10), day, clean(B.batch, 10), p ? 1 : 0)));
    return json({ ok: true });
  }
  // fee paid or unpaid for a month
  if (act === "fee") {
    const month = clean(B.month, 7), s = clean(B.student, 10);
    if (!okMonth(month)) return json({ error: "Pick a month." }, 400);
    if (B.undo) await db.prepare("DELETE FROM tu_fees WHERE r = ? AND student = ? AND month = ?").bind(r, s, month).run();
    else await db.prepare("INSERT INTO tu_fees (r, student, month, amount, mode, paid_at) VALUES (?,?,?,?,?,?) ON CONFLICT (r, student, month) DO UPDATE SET amount = excluded.amount, mode = excluded.mode, paid_at = excluded.paid_at")
      .bind(r, s, month, Math.max(0, parseInt(B.amount, 10) || 0), ["upi", "cash"].includes(B.mode) ? B.mode : "cash", now).run();
    return json({ ok: true });
  }
  // demo only: three batches, 24 students, five weeks of attendance and fees
  if (act === "seed") {
    const has = await db.prepare("SELECT COUNT(*) AS c FROM tu_students WHERE r = ?").bind(r).first();
    if (has.c > 2) return json({ error: "Sample data is already added." }, 409);
    const stmts = [], bids = [];
    SAMPLE.batches.forEach(([n, d, t, f]) => { const id = rid(6); bids.push([id, d, f]); stmts.push(db.prepare("INSERT INTO tu_batches (r, id, name, days, time, fee) VALUES (?,?,?,?,?,?)").bind(r, id, n, d, t, f)); });
    let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const curMonth = today.slice(0, 7), prevMonth = istDay(Date.parse(curMonth + "-01T00:00:00Z") - IST - DAY).slice(0, 7);
    SAMPLE.names.forEach(([n, p], i) => {
      const [bid, days, fee] = bids[i % 3], id = rid(6), reg = rnd() > 0.15; // a few students skip often
      stmts.push(db.prepare("INSERT INTO tu_students (r, id, batch, name, parent, phone, pk, joined) VALUES (?,?,?,?,?,?,?,?)").bind(r, id, bid, n, p, "98" + String(10000000 + Math.floor(rnd() * 89999999)), rid(10), prevMonth + "-01"));
      for (let d = 35; d >= 1; d--) {
        const t = now - d * DAY, dw = new Date(t + IST).getUTCDay();
        if (classDays(days).includes(dw)) stmts.push(db.prepare("INSERT INTO tu_att (r, student, day, batch, present) VALUES (?,?,?,?,?)").bind(r, id, istDay(t), bid, rnd() < (reg ? 0.93 : 0.62) ? 1 : 0));
      }
      if (rnd() < 0.92) stmts.push(db.prepare("INSERT INTO tu_fees (r, student, month, amount, mode, paid_at) VALUES (?,?,?,?,?,?)").bind(r, id, prevMonth, fee, rnd() < 0.6 ? "upi" : "cash", now - 30 * DAY));
      if (rnd() < 0.55) stmts.push(db.prepare("INSERT INTO tu_fees (r, student, month, amount, mode, paid_at) VALUES (?,?,?,?,?,?)").bind(r, id, curMonth, fee, rnd() < 0.6 ? "upi" : "cash", now - 3 * DAY));
    });
    for (let i = 0; i < stmts.length; i += 90) await db.batch(stmts.slice(i, i + 90));
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}
