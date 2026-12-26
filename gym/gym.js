// Iron Temple Fitness demo. Plans must match functions/api/gym/[[path]].js
window.GY = {
  plans: { m1: ["Monthly", 30, 1000], m3: ["Quarterly", 90, 2700], m6: ["Half-yearly", 180, 5000], m12: ["Yearly", 365, 9000] },
  rs: n => "₹" + Number(n || 0).toLocaleString("en-IN"),
  date: d => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" }),
  short: d => new Date(d + "T00:00:00Z").toLocaleDateString("en-IN", { timeZone: "UTC", day: "numeric", month: "short" }),
  diff: (a, b) => Math.round((Date.parse(a + "T00:00:00Z") - Date.parse(b + "T00:00:00Z")) / 864e5),
  api: (p, o) => fetch("/api/gym/" + p, o).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Something went wrong. Try again."); return j; }),
};
