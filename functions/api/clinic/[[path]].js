// Bytevarc clinic token / queue demo API.  bytevarc.in/api/clinic/<action>
// D1 binding BV_DB. Demo clinics and their tokens are deleted after 2 days.

const DOCTORS = { gen: ["Dr. Anitha Menon", "General physician", 6], kid: ["Dr. Rajesh Nair", "Child specialist", 8] };
const DAY = 86400000, IST = 19800000;
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
const clean = (v, n) => String(v || "").replace(/[\u0000-\u001f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const rid = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const istDay = t => new Date(t + IST).toISOString().slice(0, 10);
async function sha(s) { const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)); return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join(""); }
async function body(req) { try { const t = await req.text(); return t.length < 4000 ? JSON.parse(t) : {}; } catch (e) { return {}; } }

let ready = false;
async function setup(db) {
  if (ready) return;
  await db.batch([
    db.prepare("CREATE TABLE IF NOT EXISTS clinics (r TEXT PRIMARY KEY, kh TEXT NOT NULL, created INTEGER NOT NULL)"),
    db.prepare("CREATE TABLE IF NOT EXISTS tokens (r TEXT NOT NULL, id TEXT NOT NULL, day TEXT NOT NULL, doc TEXT NOT NULL, no INTEGER NOT NULL, name TEXT, phone TEXT, age TEXT, kind TEXT, status TEXT NOT NULL, created INTEGER NOT NULL, called INTEGER, done INTEGER, updated INTEGER NOT NULL, PRIMARY KEY (r, id))"),
    db.prepare("CREATE INDEX IF NOT EXISTS tokens_q ON tokens (r, day, doc, status, no)"),
    db.prepare("CREATE TABLE IF NOT EXISTS qstate (r TEXT NOT NULL, doc TEXT NOT NULL, paused INTEGER NOT NULL DEFAULT 0, note TEXT, updated INTEGER, PRIMARY KEY (r, doc))"),
  ]);
  ready = true;
}
async function owner(db, r, k) {
  if (!/^[a-z0-9]{4,10}$/.test(r) || !k) return false;
  const row = await db.prepare("SELECT kh FROM clinics WHERE r = ?").bind(r).first();
  return row && row.kh === (await sha(k));
}

// the public picture of each doctor's queue: numbers only, no names
async function queue(db, r, day) {
  const { results } = await db.prepare("SELECT doc, no, name, status, called, done FROM tokens WHERE r = ? AND day = ? AND status != 'cancelled' ORDER BY no").bind(r, day).all();
  const st = (await db.prepare("SELECT doc, paused, note FROM qstate WHERE r = ?").bind(r).all()).results;
  const out = {};
  for (const [d, [name, spec, avg]] of Object.entries(DOCTORS)) {
    const mine = results.filter(t => t.doc === d);
    const cur = mine.filter(t => t.status === "called").sort((a, b) => b.called - a.called)[0];
    const recent = mine.filter(t => t.status === "done" && t.called && t.done).slice(-6).map(t => (t.done - t.called) / 60000).filter(m => m > 0.5 && m < 40);
    const s = st.find(x => x.doc === d) || {};
    const first = n => String(n || "").split(" ")[0].slice(0, 14); // first name only, for the TV
    out[d] = {
      name, spec, now: cur ? cur.no : null, nowName: cur ? first(cur.name) : "",
      next: mine.filter(t => t.status === "waiting").slice(0, 4).map(t => [t.no, first(t.name)]),
      waiting: mine.filter(t => t.status === "waiting").map(t => t.no),
      seen: mine.filter(t => t.status === "done").length,
      last: mine.length ? mine[mine.length - 1].no : 0,
      avg: recent.length >= 2 ? Math.max(2, Math.round(recent.reduce((a, b) => a + b, 0) / recent.length)) : avg,
      paused: s.paused || 0, note: s.note || "",
    };
  }
  return out;
}

export async function onRequest(ctx) {
  const db = ctx.env.BV_DB;
  if (!db) return json({ error: "Tokens are being set up. Try again in a few minutes." }, 503);
  await setup(db);
  const url = new URL(ctx.request.url), req = ctx.request, now = Date.now(), today = istDay(now);
  const act = url.pathname.split("/").pop(), q = k => url.searchParams.get(k);

  if (act === "clinic" && req.method === "POST") {
    const r = rid(5), k = rid(16);
    await db.batch([
      db.prepare("DELETE FROM tokens WHERE r IN (SELECT r FROM clinics WHERE created < ?)").bind(now - 2 * DAY),
      db.prepare("DELETE FROM qstate WHERE r IN (SELECT r FROM clinics WHERE created < ?)").bind(now - 2 * DAY),
      db.prepare("DELETE FROM clinics WHERE created < ?").bind(now - 2 * DAY),
      db.prepare("INSERT INTO clinics (r, kh, created) VALUES (?, ?, ?)").bind(r, await sha(k), now),
    ]);
    return json({ r, k });
  }

  // public: queue status (patient page and TV)
  if (act === "q") return json({ today, now, q: await queue(db, clean(q("r"), 10), today) });

  // patient or reception: take a token
  if (act === "take" && req.method === "POST") {
    const b = await body(req), r = clean(b.r, 10);
    const desk = await owner(db, r, req.headers.get("X-Owner-Key"));
    if (!(await db.prepare("SELECT r FROM clinics WHERE r = ?").bind(r).first())) return json({ error: "This token link has ended. Scan the clinic's QR code again." }, 404);
    const doc = DOCTORS[b.doc] ? b.doc : "gen";
    const name = clean(b.name, 40), phone = clean(b.phone, 15).replace(/[^0-9+ ]/g, "");
    if (!desk && (!name || phone.replace(/\D/g, "").length < 10)) return json({ error: "Add the patient's name and a 10-digit phone number." }, 400);
    const st = await db.prepare("SELECT paused FROM qstate WHERE r = ? AND doc = ?").bind(r, doc).first();
    if (!desk && st && st.paused === 2) return json({ error: "Online tokens are closed for today for " + DOCTORS[doc][0] + "." }, 409);
    const cnt = await db.prepare("SELECT COUNT(*) AS c FROM tokens WHERE r = ? AND day = ?").bind(r, today).first();
    if (cnt.c >= 300) return json({ error: "This demo is full for today." }, 429);
    const id = rid(8);
    // next number for this doctor today, assigned inside the insert so two patients never share one
    await db.prepare(`INSERT INTO tokens (r, id, day, doc, no, name, phone, age, kind, status, created, updated)
      SELECT ?, ?, ?, ?, COALESCE(MAX(no), 0) + 1, ?, ?, ?, ?, 'waiting', ?, ? FROM tokens WHERE r = ? AND day = ? AND doc = ?`)
      .bind(r, id, today, doc, name || "Walk-in", phone, clean(b.age, 12), desk ? "desk" : "online", now, now, r, today, doc).run();
    const t = await db.prepare("SELECT no FROM tokens WHERE r = ? AND id = ?").bind(r, id).first();
    return json({ id, no: t.no, doc });
  }

  // patient: my token, live
  if (act === "mine") {
    const r = clean(q("r"), 10);
    const t = await db.prepare("SELECT day, doc, no, name, status FROM tokens WHERE r = ? AND id = ?").bind(r, clean(q("id"), 10)).first();
    if (!t) return json({ error: "Token not found." }, 404);
    const qq = (await queue(db, r, t.day))[t.doc];
    const ahead = qq.waiting.filter(n => n < t.no).length;
    return json({ ...t, today, ahead, q: qq });
  }
  if (act === "cancel" && req.method === "POST") {
    const b = await body(req);
    await db.prepare("UPDATE tokens SET status = 'cancelled', updated = ? WHERE r = ? AND id = ? AND status = 'waiting'").bind(now, clean(b.r, 10), clean(b.id, 10)).run();
    return json({ ok: true });
  }

  // ----- reception / doctor -----
  const r = clean(q("r") || (req.method === "POST" ? (await body(req.clone())).r : ""), 10);
  if (!(await owner(db, r, req.headers.get("X-Owner-Key")))) return json({ error: "Owner key missing." }, 403);

  if (act === "desk") {
    const { results } = await db.prepare("SELECT id, doc, no, name, phone, age, kind, status, created, called, done FROM tokens WHERE r = ? AND day = ? ORDER BY no").bind(r, today).all();
    return json({ today, now, tokens: results, q: await queue(db, r, today) });
  }

  if (req.method !== "POST") return json({ error: "Not found" }, 404);
  const b = await body(req);
  const doc = DOCTORS[b.doc] ? b.doc : null;

  // Call next: finish the current patient, call the lowest waiting number
  if (act === "next" && doc) {
    await db.batch([
      db.prepare("UPDATE tokens SET status = 'done', done = ?, updated = ? WHERE r = ? AND day = ? AND doc = ? AND status = 'called'").bind(now, now, r, today, doc),
      db.prepare("UPDATE tokens SET status = 'called', called = ?, updated = ? WHERE r = ? AND id = (SELECT id FROM tokens WHERE r = ? AND day = ? AND doc = ? AND status = 'waiting' ORDER BY no LIMIT 1)").bind(now, now, r, r, today, doc),
    ]);
    return json({ ok: true });
  }
  // set one token: call now (out of turn), missed, back to waiting, done, cancel
  if (act === "set") {
    const s = ["waiting", "called", "done", "missed", "cancelled"].includes(b.status) ? b.status : null;
    if (!s) return json({ error: "Unknown status." }, 400);
    const t = await db.prepare("SELECT doc FROM tokens WHERE r = ? AND id = ?").bind(r, clean(b.id, 10)).first();
    if (!t) return json({ error: "Token not found." }, 404);
    const stmts = [];
    if (s === "called") stmts.push(db.prepare("UPDATE tokens SET status = 'done', done = ?, updated = ? WHERE r = ? AND day = ? AND doc = ? AND status = 'called'").bind(now, now, r, today, t.doc));
    stmts.push(db.prepare(`UPDATE tokens SET status = ?, ${s === "called" ? "called = ?," : s === "done" ? "done = ?," : ""} updated = ? WHERE r = ? AND id = ?`)
      .bind(...[s, ...(s === "called" || s === "done" ? [now] : []), now, r, clean(b.id, 10)]));
    await db.batch(stmts);
    return json({ ok: true });
  }
  // pause (doctor on break), close online tokens, resume
  if (act === "state" && doc) {
    const p = [0, 1, 2].includes(b.paused) ? b.paused : 0;
    await db.prepare("INSERT INTO qstate (r, doc, paused, note, updated) VALUES (?,?,?,?,?) ON CONFLICT (r, doc) DO UPDATE SET paused = excluded.paused, note = excluded.note, updated = excluded.updated")
      .bind(r, doc, p, clean(b.note, 80), now).run();
    return json({ ok: true });
  }
  // demo only: a morning's worth of patients
  if (act === "seed") {
    const has = await db.prepare("SELECT COUNT(*) AS c FROM tokens WHERE r = ? AND day = ?").bind(r, today).first();
    if (has.c > 3) return json({ error: "Today already has tokens." }, 409);
    const names = ["Lakshmi", "Thomas", "Sabitha", "Hari", "Mariyam", "Gopalan", "Reshma", "Biju", "Shahana", "Vijayan", "Ancy", "Prakash", "Fousiya", "Mohanan", "Deepa", "Sajeev"];
    const kids = ["Adhil (5)", "Navami (3)", "Ryan (7)", "Ishaan (2)", "Diya (9)", "Alan (4)", "Fathima (6)", "Krish (1)"];
    const stmts = [];
    const add = (doc, list, doneN, avg) => list.forEach((n, i) => {
      const st = i < doneN ? "done" : i === doneN ? "called" : "waiting";
      const called = st === "waiting" ? null : now - (doneN - i) * avg * 60000 - 60000, done = st === "done" ? called + avg * 60000 * (0.7 + (i % 3) * 0.2) : null;
      stmts.push(db.prepare("INSERT INTO tokens (r, id, day, doc, no, name, phone, age, kind, status, created, called, done, updated) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)")
        .bind(r, rid(8), today, doc, i + 1, n, "98" + String(10000000 + Math.floor(Math.random() * 89999999)), "", i % 3 ? "online" : "desk", st, now - (list.length - i) * 300000 - 3600000, called, done, now));
    });
    add("gen", names, 9, 6); add("kid", kids, 3, 8);
    await db.batch(stmts);
    return json({ ok: true });
  }
  return json({ error: "Not found" }, 404);
}
