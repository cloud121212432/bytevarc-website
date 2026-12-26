// Kick Off Arena demo. Grounds and prices must match functions/api/turf/[[path]].js
window.TF = {
  grounds: { f5: ["5-a-side turf", 900, 1300, "Football · up to 10 players"], f7: ["7-a-side turf", 1500, 2200, "Football · up to 14 players"], b1: ["Badminton court 1", 300, 400, "Indoor · wooden floor"], b2: ["Badminton court 2", 300, 400, "Indoor · wooden floor"] },
  open: 6, close: 24, peak: 18,
  weekend: d => [0, 6].includes(new Date(d + "T00:00:00Z").getUTCDay()),
  rate(g, d, h) { return this.weekend(d) || h >= this.peak ? this.grounds[g][2] : this.grounds[g][1]; },
  price(g, d, s, n) { let p = 0; for (let h = s; h < s + n; h++) p += this.rate(g, d, h); return p; },
  adv: p => Math.ceil(p * 0.3 / 100) * 100,
  rs: n => "₹" + Number(n || 0).toLocaleString("en-IN"),
  hr: h => (h % 12 || 12) + (h < 12 || h === 24 ? " am" : " pm"),
  span(s, n) { return this.hr(s).replace(" ", "") + "–" + this.hr(s + n).replace(" ", ""); },
  todayIST: () => new Date(Date.now() + 198e5).toISOString().slice(0, 10),
  addDays: (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10),
  dayLabel(d, today) { const t = new Date(d + "T00:00:00Z"), s = t.toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }); return d === today ? "Today, " + s.split(", ")[1] : d === this.addDays(today, 1) ? "Tomorrow, " + s.split(", ")[1] : s; },
  mine: () => { try { return JSON.parse(localStorage.getItem("tf_mine") || "[]"); } catch (e) { return []; } },
  remember(r, id) { try { const l = this.mine().filter(x => x.id !== id); l.unshift({ r, id }); localStorage.setItem("tf_mine", JSON.stringify(l.slice(0, 8))); } catch (e) {} },
  api: (p, o) => fetch("/api/turf/" + p, o).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Something went wrong. Try again."); return j; }),
};
