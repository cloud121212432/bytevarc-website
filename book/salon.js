// Groom Room demo salon. Services and barbers must match functions/api/book/[[path]].js
window.GR = {
  name: "Groom Room",
  town: "Thrissur",
  services: {
    cut: ["Haircut", 30, 150], beard: ["Beard trim", 15, 80], combo: ["Haircut + beard", 45, 200],
    kids: ["Kids haircut", 30, 120], shave: ["Clean shave", 15, 70], colour: ["Hair colour", 45, 400],
    facial: ["Facial", 45, 500], massage: ["Head massage", 15, 100],
  },
  barbers: { ajmal: ["Ajmal", "Fades and beard styling"], vinod: ["Vinod", "Classic cuts, kids, facials"], sreeraj: ["Sreeraj", "Colour and long hair"] },
  open: 9 * 60, close: 20 * 60, lunch: [13 * 60, 14 * 60], step: 15,
  rs: n => "₹" + Number(n).toLocaleString("en-IN"),
  time: m => { const h = Math.floor(m / 60), mm = m % 60; return (h % 12 || 12) + (mm ? ":" + String(mm).padStart(2, "0") : "") + (h < 12 ? " am" : " pm"); },
  dayLabel: (d, today) => {
    const t = Date.parse(d + "T00:00:00Z"), diff = Math.round((t - Date.parse(today + "T00:00:00Z")) / 864e5);
    const s = new Date(t).toLocaleDateString("en-IN", { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" });
    return diff === 0 ? "Today, " + s.split(", ").slice(1).join(", ") : diff === 1 ? "Tomorrow, " + s.split(", ").slice(1).join(", ") : s;
  },
  addDays: (d, n) => new Date(Date.parse(d + "T00:00:00Z") + n * 864e5).toISOString().slice(0, 10),
  todayIST: () => new Date(Date.now() + 198e5).toISOString().slice(0, 10),
  mine: () => { try { return JSON.parse(localStorage.getItem("gr_mine") || "[]"); } catch (e) { return []; } },
  remember: (r, id, day, start) => { try { const l = GR.mine().filter(x => x.id !== id); l.unshift({ r, id, day, start }); localStorage.setItem("gr_mine", JSON.stringify(l.slice(0, 8))); } catch (e) {} },
  api: (p, o) => fetch("/api/book/" + p, o).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Something went wrong. Try again."); return j; }),
};
