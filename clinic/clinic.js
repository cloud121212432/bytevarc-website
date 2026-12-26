// Sunrise Family Clinic demo. Doctors must match functions/api/clinic/[[path]].js
window.CL = {
  name: "Sunrise Family Clinic",
  docs: { gen: ["Dr. Anitha Menon", "General physician"], kid: ["Dr. Rajesh Nair", "Child specialist"] },
  mins: n => n < 60 ? n + " min" : Math.floor(n / 60) + " hr " + (n % 60 ? (n % 60) + " min" : ""),
  mine: () => { try { return JSON.parse(localStorage.getItem("cl_mine") || "[]"); } catch (e) { return []; } },
  remember: (r, id, day) => { try { const l = CL.mine().filter(x => x.id !== id); l.unshift({ r, id, day }); localStorage.setItem("cl_mine", JSON.stringify(l.slice(0, 6))); } catch (e) {} },
  todayIST: () => new Date(Date.now() + 198e5).toISOString().slice(0, 10),
  api: (p, o) => fetch("/api/clinic/" + p, o).then(async r => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "Something went wrong. Try again."); return j; }),
  chime: (ac, high) => { if (!ac) return; const t = ac.currentTime; (high ? [[784, 0], [1047, .18], [1319, .36]] : [[880, 0], [1175, .18]]).forEach(([f, d]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = "sine"; o.frequency.value = f; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(.0001, t + d); g.gain.exponentialRampToValueAtTime(.35, t + d + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d + .7); o.start(t + d); o.stop(t + d + .75); }); },
};
