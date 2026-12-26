# Sample homepages for showing customers. Fictional businesses, clearly labelled, noindex.
import os
from urllib.parse import quote

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "samples")
os.makedirs(OUT, exist_ok=True)
WA = "919496770894"

def wa(kind):
    return f"https://wa.me/{WA}?text=" + quote(f"Hi Module Orbit, I saw your {kind} sample. I want a website like this for my business.")

BASE = """
*{box-sizing:border-box;margin:0;padding:0}html{scroll-behavior:smooth}
body{font:400 16px/1.6 var(--body);color:var(--ink);background:var(--bg);-webkit-font-smoothing:antialiased}
img,svg{display:block;max-width:100%}a{color:inherit}
.w{width:min(1120px,100% - 40px);margin-inline:auto}
.sbar{position:sticky;top:0;z-index:99;background:#16133D;color:#fff;font:600 13px/1.3 Manrope,system-ui,sans-serif;padding:9px 0}
.sbar .w{display:flex;align-items:center;justify-content:space-between;gap:12px}
.sbar b{color:#2EE6A6}.sbar a{white-space:nowrap;background:#5B3DF5;color:#fff;text-decoration:none;padding:7px 12px;border-radius:9px;font-weight:700}
.sbar a.home{background:transparent;padding:0;text-decoration:underline;font-weight:600}
.sbar .links{display:flex;gap:14px;align-items:center}
h1,h2,h3{font-family:var(--display);line-height:1.08;letter-spacing:-.01em}
section{padding:clamp(56px,8vw,96px) 0}
.sec-h{font-size:clamp(30px,4vw,46px);margin-bottom:12px}
.sec-p{color:var(--muted);max-width:56ch;margin-bottom:36px}
.btn{display:inline-flex;align-items:center;gap:8px;padding:14px 22px;border-radius:var(--rad,12px);font:700 15px var(--body);text-decoration:none;border:2px solid transparent}
.wa-svg{width:18px;height:18px}
.grid{display:grid;gap:18px}
.g2{grid-template-columns:repeat(2,minmax(0,1fr))}.g3{grid-template-columns:repeat(3,minmax(0,1fr))}.g4{grid-template-columns:repeat(4,minmax(0,1fr))}
.ml{font-family:"Noto Sans Malayalam",var(--body)}
form.enq{display:grid;gap:12px}
form.enq input,form.enq select,form.enq textarea{font:500 15px var(--body);padding:13px 14px;border-radius:10px;border:1.5px solid var(--line);background:#fff;color:#222;width:100%}
.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.made{padding:26px 0;font:500 14px Manrope,system-ui,sans-serif;text-align:center;background:#16133D;color:#C9C7E6}
.made a{color:#2EE6A6;font-weight:700}
@media(max-width:860px){.g3,.g4{grid-template-columns:repeat(2,minmax(0,1fr))}.g2{grid-template-columns:1fr}}
@media(max-width:560px){.g3,.g4,.two{grid-template-columns:1fr}.sbar .msg{display:none}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
"""
WA_SVG = '<svg class="wa-svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3Z"/></svg>'

FORM_JS = """<script>
document.querySelectorAll('form.enq').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();
var d=new FormData(f),t=[];d.forEach(function(v,k){if(v)t.push(k+': '+v)});
window.open('https://wa.me/%s?text='+encodeURIComponent('Hi Module Orbit, I tried the enquiry form on your '+f.dataset.kind+' sample. I want a website like this.\\n'+t.join('\\n')),'_blank','noopener');});});
</script>""" % WA

def page(slug, kind, title, fonts, css, body):
    html = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title} — Sample website by Module Orbit</title>
<meta name="description" content="A sample {kind} website designed by Module%20Orbit, Thrissur. Get a website like this for your business from ₹4,999 for the first year.">
<meta name="robots" content="noindex,follow">
<meta property="og:title" content="Sample {kind} website — Module%20Orbit"><meta property="og:image" content="https://moduleorbit.in/og.png">
<link rel="icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?{fonts}&family=Manrope:wght@500;600;700&family=Noto+Sans+Malayalam:wght@500;600&display=swap" rel="stylesheet">
<style>{BASE}{css}</style></head><body>
<div class="sbar"><div class="w"><span><span class="msg">Sample design by </span><b>Module Orbit</b><span class="msg"> · business names are examples</span></span><span class="links"><a class="home" href="/samples/">All samples</a><a href="{wa(kind)}">Get this for ₹4,999</a></span></div></div>
{body}
<div class="made">This is a sample {kind} website made by <a href="https://moduleorbit.in">Module Orbit</a>, Thrissur. Your site uses your own name, photos and details. <a href="{wa(kind)}">Chat on WhatsApp</a></div>
{FORM_JS}
</body></html>"""
    open(os.path.join(OUT, slug + ".html"), "w").write(html)

# ---------------------------------------------------------------- 1. Homestay
HS_CSS = """
:root{--bg:#F6F3EA;--ink:#1E2E22;--muted:#5D6B5F;--green:#2F6B45;--leaf:#8DBF7A;--sun:#F2B544;--line:#DCD8C8;--display:"Fraunces",Georgia,serif;--body:"Manrope",system-ui,sans-serif;--rad:999px}
.top{position:absolute;left:0;right:0;z-index:5;padding:22px 0}.top .w{display:flex;justify-content:space-between;align-items:center;color:#fff}
.logo{font:700 22px var(--display)}.top nav{display:flex;gap:22px;font-weight:600;font-size:15px}.top nav a{text-decoration:none}
.hero{position:relative;min-height:92vh;display:flex;align-items:flex-end;color:#fff;overflow:hidden;background:linear-gradient(180deg,#F7C98B 0%,#F2A971 28%,#A9C9D6 60%,#7FA88C 100%);padding:0}
.hero svg.scene{position:absolute;inset:auto 0 0 0;width:100%;height:78%}
.hero .w{position:relative;z-index:2;padding-bottom:clamp(48px,8vw,90px)}
.hero h1{font-size:clamp(46px,7.5vw,96px);font-weight:600;max-width:12ch;text-shadow:0 2px 30px rgba(0,0,0,.25)}
.hero p{font-size:19px;max-width:44ch;margin:16px 0 26px;text-shadow:0 1px 12px rgba(0,0,0,.35)}
.hero .ml{font-size:17px;margin:-14px 0 24px}
.b-sun{background:var(--sun);color:#2A1E05}.b-line{border-color:rgba(255,255,255,.7);color:#fff}
.facts{display:flex;flex-wrap:wrap;gap:10px 28px;margin-top:28px;font-weight:600;font-size:15px}
.room{background:#fff;border-radius:22px;overflow:hidden;border:1px solid var(--line)}
.room .ph{height:190px}.room .bd{padding:20px}.room h3{font-size:24px}.room p{color:var(--muted);font-size:15px;margin:6px 0 12px}
.price{font:700 20px var(--body);color:var(--green)}.price small{font-size:14px;color:var(--muted);font-weight:600}
.r1 .ph{background:linear-gradient(160deg,#E9D9B8,#C9A877)}.r2 .ph{background:linear-gradient(160deg,#BFD7C2,#6E9C76)}.r3 .ph{background:linear-gradient(160deg,#D6E3EC,#8FAFC4)}
.ph{position:relative}.ph::after{content:"";position:absolute;left:18%;right:18%;bottom:22%;height:34%;background:rgba(255,255,255,.55);border-radius:10px 10px 4px 4px;box-shadow:0 -26px 0 -14px rgba(255,255,255,.4)}
.amen{display:flex;flex-wrap:wrap;gap:10px}.amen span{background:#fff;border:1px solid var(--line);padding:10px 16px;border-radius:999px;font-weight:600;font-size:15px}
.near li{list-style:none;display:flex;justify-content:space-between;padding:16px 0;border-bottom:1px solid var(--line);font-weight:600}.near li span{color:var(--muted);font-weight:500}
.book{background:var(--green);color:#fff;border-radius:28px;padding:clamp(28px,5vw,56px);display:grid;grid-template-columns:1fr 1fr;gap:36px;align-items:center}
.book h2{font-size:clamp(32px,4vw,48px)}.book p{opacity:.85;margin-top:10px}
.book button{background:var(--sun);color:#2A1E05;border:0;border-radius:999px;padding:15px;font:700 16px var(--body);cursor:pointer}
@media(max-width:760px){.top nav{display:none}.book{grid-template-columns:1fr}}
"""
HS = f"""<header class="top"><div class="w"><span class="logo">Valley View</span><nav><a href="#rooms">Rooms</a><a href="#around">Around us</a><a href="#book">Book</a></nav></div></header>
<section class="hero"><svg class="scene" viewBox="0 0 1440 700" preserveAspectRatio="none" aria-hidden="true">
<path d="M0 300 L180 170 L330 260 L520 120 L700 240 L880 140 L1060 250 L1240 160 L1440 260 V700 H0Z" fill="#6E9C86" opacity=".75"/>
<path d="M0 420 L200 300 L380 390 L600 280 L820 400 L1040 300 L1260 390 L1440 330 V700 H0Z" fill="#3F7A55"/>
<path d="M0 540 C240 470 420 560 720 500 C1000 445 1200 540 1440 490 V700 H0Z" fill="#24503A"/>
<g fill="#1B3D2C">{''.join(f'<path d="M{x} 560 l18 -70 l18 70z"/>' for x in range(40,1440,90))}</g></svg>
<div class="w"><h1>Wake up above the clouds.</h1><p>A family-run homestay in Wayanad with 3 rooms, home-cooked Kerala meals and a view of the Chembra hills.</p>
<p class="ml">വയനാടിന്റെ മലമുകളിൽ ഒരു വീട്.</p>
<a class="btn b-sun" href="{wa('homestay')}">{WA_SVG}Book on WhatsApp</a> <a class="btn b-line" href="#rooms">See rooms</a>
<div class="facts"><span>3 rooms</span><span>Breakfast included</span><span>20 min from Kalpetta</span><span>Free parking</span></div></div></section>
<section id="rooms"><div class="w"><h2 class="sec-h">Our rooms</h2><p class="sec-p">Simple, clean rooms with hot water, Wi-Fi and a balcony facing the valley.</p>
<div class="grid g3">
<div class="room r1"><div class="ph"></div><div class="bd"><h3>Hill View Room</h3><p>Double bed · balcony · valley view</p><div class="price">₹3,200 <small>/ night with breakfast</small></div></div></div>
<div class="room r2"><div class="ph"></div><div class="bd"><h3>Garden Room</h3><p>Two beds · opens to the coffee garden</p><div class="price">₹2,800 <small>/ night with breakfast</small></div></div></div>
<div class="room r3"><div class="ph"></div><div class="bd"><h3>Family Room</h3><p>Sleeps 4 · sit-out · great for kids</p><div class="price">₹4,500 <small>/ night with breakfast</small></div></div></div>
</div></div></section>
<section style="background:#fff"><div class="w grid g2" style="align-items:start">
<div><h2 class="sec-h">What you get</h2><p class="sec-p">Everything a relaxed stay needs, run by our family.</p>
<div class="amen"><span>Kerala breakfast</span><span>Dinner on request</span><span>Hot water</span><span>Wi-Fi</span><span>Bonfire</span><span>Plantation walk</span><span>Parking</span><span>Pick-up from Kalpetta</span></div></div>
<div id="around"><h2 class="sec-h">Around us</h2><ul class="near">
<li>Chembra Peak trek <span>25 min</span></li><li>Pookode Lake <span>30 min</span></li><li>Edakkal Caves <span>55 min</span></li><li>Banasura Dam <span>45 min</span></li></ul></div></div></section>
<section id="book"><div class="w"><div class="book"><div><h2>Check dates on WhatsApp</h2><p>Send your dates and number of guests. We usually reply within the hour.</p></div>
<form class="enq" data-kind="homestay"><div class="two"><input name="Check-in" placeholder="Check-in date"><input name="Check-out" placeholder="Check-out date"></div>
<div class="two"><input name="Guests" placeholder="Guests"><input name="Name" placeholder="Your name"></div><button>Send enquiry on WhatsApp</button></form></div></div></section>"""
page("homestay", "homestay", "Valley View Homestay, Wayanad", "family=Fraunces:opsz,wght@9..144,600;9..144,700", HS_CSS, HS)

# ---------------------------------------------------------------- 2. Dental clinic
DC_CSS = """
:root{--bg:#F4FAFB;--ink:#0D2F3A;--muted:#4E6C75;--teal:#0E8FA8;--deep:#0B5F70;--mint:#D7F1F5;--line:#D9E8EB;--display:"Outfit",system-ui,sans-serif;--body:"Outfit",system-ui,sans-serif;--rad:12px}
.top{background:#fff;border-bottom:1px solid var(--line)}.top .w{display:flex;justify-content:space-between;align-items:center;height:72px}
.logo{display:flex;align-items:center;gap:10px;font:700 21px var(--display)}.logo i{width:34px;height:34px;border-radius:10px;background:var(--teal);display:grid;place-items:center;font-style:normal;color:#fff;font-size:18px}
.top nav{display:flex;gap:24px;font-weight:500}.top nav a{text-decoration:none}.call{font-weight:700;color:var(--teal);text-decoration:none}
.hero{padding:clamp(48px,7vw,90px) 0}.hero .w{display:grid;grid-template-columns:1.1fr .9fr;gap:48px;align-items:center}
.hero h1{font-size:clamp(42px,5.6vw,70px);font-weight:700}.hero h1 span{color:var(--teal)}
.hero p{font-size:19px;color:var(--muted);margin:18px 0 28px;max-width:44ch}
.b-teal{background:var(--teal);color:#fff}.b-out{border-color:var(--line);background:#fff;color:var(--ink)}
.open{display:inline-flex;gap:8px;align-items:center;margin-top:24px;font-weight:600;color:var(--deep)}.open::before{content:"";width:10px;height:10px;border-radius:50%;background:#1BB46B;box-shadow:0 0 0 4px #D5F5E5}
.art{aspect-ratio:1;border-radius:32px;background:linear-gradient(150deg,var(--mint),#A9DEE8);position:relative;overflow:hidden}
.art svg{position:absolute;inset:14%}
.chip{position:absolute;background:#fff;border-radius:14px;padding:12px 16px;font-weight:600;font-size:14px;box-shadow:0 18px 40px -18px rgba(13,47,58,.35)}
.c1{left:-4%;top:12%}.c2{right:-4%;bottom:14%}
.tr{background:#fff;border:1px solid var(--line);border-radius:18px;padding:24px}.tr h3{font-size:20px;margin:12px 0 6px}.tr p{color:var(--muted);font-size:15px}
.tr .ic{width:44px;height:44px;border-radius:12px;background:var(--mint);display:grid;place-items:center;color:var(--teal);font-weight:800}
.doc{display:flex;gap:16px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:18px;padding:20px}
.av{width:64px;height:64px;border-radius:50%;background:var(--teal);color:#fff;display:grid;place-items:center;font:700 24px var(--display);flex:none}
.doc b{display:block;font-size:18px}.doc span{color:var(--muted);font-size:14px}
table{width:100%;border-collapse:collapse;background:#fff;border-radius:16px;overflow:hidden;border:1px solid var(--line)}
td{padding:14px 18px;border-bottom:1px solid var(--line)}td:last-child{text-align:right;font-weight:600}
.appt{background:var(--deep);color:#fff;border-radius:24px;padding:clamp(26px,4vw,44px)}.appt h2{font-size:clamp(28px,3.6vw,40px);margin-bottom:8px}.appt p{opacity:.8;margin-bottom:20px}
.appt button{background:#fff;color:var(--deep);border:0;border-radius:12px;padding:15px;font:700 16px var(--body);cursor:pointer}
@media(max-width:860px){.hero .w{grid-template-columns:1fr}.top nav{display:none}.chip{display:none}}
"""
DC = f"""<header class="top"><div class="w"><span class="logo"><i>S</i>Smile Dental Care</span><nav><a href="#treatments">Treatments</a><a href="#doctors">Doctors</a><a href="#timings">Timings</a></nav><a class="call" href="{wa('dental clinic')}">Book appointment</a></div></header>
<section class="hero"><div class="w"><div><h1>Gentle dental care for the <span>whole family</span>.</h1>
<p>Check-ups, cleaning, root canal, braces and implants, near Thrissur Round. Book your visit on WhatsApp in one minute.</p>
<a class="btn b-teal" href="{wa('dental clinic')}">{WA_SVG}Book on WhatsApp</a> <a class="btn b-out" href="#treatments">See treatments</a>
<div class="open">Open today · 9 am to 7 pm</div></div>
<div class="art" aria-hidden="true"><svg viewBox="0 0 200 220"><path d="M100 30c-22-18-70-20-74 30-3 40 10 58 18 98 6 30 26 38 32 8 5-24 8-40 24-40s19 16 24 40c6 30 26 22 32-8 8-40 21-58 18-98-4-50-52-48-74-30Z" fill="#fff"/><path d="M70 70c8-6 18-6 24 0" stroke="#A9DEE8" stroke-width="6" stroke-linecap="round" fill="none"/></svg>
<div class="chip c1">✓ Painless root canal</div><div class="chip c2">Same-day crowns</div></div></div></section>
<section id="treatments" style="padding-top:0"><div class="w"><h2 class="sec-h">Treatments</h2><p class="sec-p">Modern equipment and clear explanations before every procedure.</p>
<div class="grid g4">
<div class="tr"><div class="ic">01</div><h3>Check-up & cleaning</h3><p>Scaling, polishing and a full check every 6 months.</p></div>
<div class="tr"><div class="ic">02</div><h3>Root canal</h3><p>Single-sitting RCT with digital X-ray.</p></div>
<div class="tr"><div class="ic">03</div><h3>Braces & aligners</h3><p>Metal, ceramic and clear aligners.</p></div>
<div class="tr"><div class="ic">04</div><h3>Implants</h3><p>Replace missing teeth that look natural.</p></div></div></div></section>
<section id="doctors" style="background:#fff"><div class="w grid g2" style="align-items:start">
<div><h2 class="sec-h">Our doctors</h2><p class="sec-p">Experienced dentists who take time to explain.</p>
<div class="grid"><div class="doc"><span class="av">A</span><div><b>Dr. Anjali Menon</b><span>BDS, MDS · Orthodontist</span></div></div>
<div class="doc"><span class="av">R</span><div><b>Dr. Rahul Varghese</b><span>BDS · Implants & root canal</span></div></div></div></div>
<div id="timings"><h2 class="sec-h">Timings</h2><p class="sec-p">Near Thrissur Round. Parking available.</p>
<table><tr><td>Monday – Saturday</td><td>9:00 am – 7:00 pm</td></tr><tr><td>Sunday</td><td>Emergencies only</td></tr><tr><td>Lunch break</td><td>1:00 – 2:00 pm</td></tr></table></div></div></section>
<section><div class="w"><div class="appt"><h2>Request an appointment</h2><p>We confirm your slot on WhatsApp.</p>
<form class="enq" data-kind="dental clinic"><div class="two"><input name="Name" placeholder="Your name"><input name="Phone" placeholder="Phone"></div>
<div class="two"><select name="Treatment"><option>Check-up</option><option>Tooth pain</option><option>Cleaning</option><option>Braces</option><option>Implants</option></select><input name="Preferred day" placeholder="Preferred day"></div>
<button>Send on WhatsApp</button></form></div></div></section>"""
page("dental-clinic", "dental clinic", "Smile Dental Care, Thrissur", "family=Outfit:wght@400;500;600;700", DC_CSS, DC)

# ---------------------------------------------------------------- 3. Bakery / restaurant
BK_CSS = """
:root{--bg:#FFF6EC;--ink:#3B1D0C;--muted:#7A5540;--org:#D9672B;--brown:#7A3B17;--cream:#FBE3C7;--line:#F0D6BC;--display:"Shrikhand",cursive;--body:"Manrope",system-ui,sans-serif;--rad:14px}
h2,h3{font-family:"Manrope",system-ui;font-weight:800;letter-spacing:-.02em}
.top .w{display:flex;justify-content:space-between;align-items:center;height:76px}.logo{font:400 26px var(--display);color:var(--org)}
.top nav{display:flex;gap:22px;font-weight:700}.top nav a{text-decoration:none}
.hero{padding:clamp(28px,5vw,60px) 0 clamp(56px,8vw,90px)}
.hero .w{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:center}
.hero h1{font:400 clamp(48px,7vw,92px)/1 var(--display);color:var(--brown)}
.hero p{font-size:19px;color:var(--muted);margin:18px 0 26px;max-width:40ch}
.b-org{background:var(--org);color:#fff}.b-br{border-color:var(--brown);color:var(--brown)}
.plate{aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 50% 50%,#fff 0 56%,var(--cream) 57% 100%);position:relative;box-shadow:0 40px 80px -40px rgba(122,59,23,.5)}
.plate i{position:absolute;border-radius:50%}
.i1{width:34%;height:34%;left:22%;top:24%;background:radial-gradient(circle at 40% 35%,#F7C27A,#D9672B)}
.i2{width:28%;height:28%;right:20%;top:30%;background:radial-gradient(circle at 40% 35%,#E8A45C,#9B4A1D)}
.i3{width:30%;height:30%;left:36%;bottom:18%;background:radial-gradient(circle at 40% 35%,#FBD9A6,#E08A3E)}
.tag{position:absolute;right:4%;top:6%;background:var(--org);color:#fff;font:400 20px var(--display);padding:16px 18px;border-radius:50%;transform:rotate(12deg)}
.menu{background:#fff;border-radius:26px;padding:clamp(22px,4vw,40px);border:1px solid var(--line)}
.tabs{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px}.tabs button{font:700 14px var(--body);padding:9px 16px;border-radius:999px;border:1.5px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}
.tabs button[aria-selected=true]{background:var(--brown);border-color:var(--brown);color:#fff}
.items{display:none}.items.on{display:grid;grid-template-columns:1fr 1fr;gap:6px 40px}
.it{display:flex;justify-content:space-between;gap:12px;padding:14px 0;border-bottom:1px dashed var(--line)}.it b{font-weight:700}.it small{display:block;color:var(--muted);font-size:13px}.it span{font-weight:800;color:var(--org);white-space:nowrap}
.party{display:grid;grid-template-columns:1.2fr .8fr;gap:30px;align-items:center;background:var(--brown);color:#fff;border-radius:26px;padding:clamp(26px,4vw,48px)}
.party h2{color:#fff;font-size:clamp(30px,4vw,44px)}.party p{opacity:.85;margin:10px 0 0}
.party button{background:var(--org);color:#fff;border:0;border-radius:12px;padding:15px;font:700 16px var(--body);cursor:pointer}
.info{display:flex;flex-wrap:wrap;gap:12px;margin-top:22px}.info span{background:#fff;border:1px solid var(--line);border-radius:999px;padding:9px 14px;font-weight:700;font-size:14px}
@media(max-width:820px){.hero .w,.party{grid-template-columns:1fr}.items.on{grid-template-columns:1fr}.top nav{display:none}.plate{max-width:360px;margin:auto}}
"""
MENU = {
 "Cakes": [("Black Forest","Fresh cream, cherries","₹650/kg"),("Red Velvet","Cream cheese frosting","₹850/kg"),("Plum Cake","Rich Christmas special","₹480/kg"),("Custom birthday cake","Your design, 2 days notice","from ₹900")],
 "Snacks": [("Unniyappam","Banana and jaggery, 10 pcs","₹80"),("Chicken puffs","Flaky, baked fresh","₹30"),("Pazham pori","Ripe banana fritters","₹20"),("Kozhikodan halwa","Black and red, 250 g","₹120")],
 "Café": [("Kerala filter coffee","Strong, frothy","₹35"),("Sulaimani","Lemon black tea","₹25"),("Cold coffee","With ice cream","₹90"),("Chicken sandwich","Toasted","₹110")],
}
tabs = "".join(f'<button role="tab" aria-selected="{"true" if i==0 else "false"}" data-t="{k}">{k}</button>' for i,k in enumerate(MENU))
lists = "".join(f'<div class="items{" on" if i==0 else ""}" data-t="{k}">' + "".join(f'<div class="it"><div><b>{n}</b><small>{d}</small></div><span>{p}</span></div>' for n,d,p in v) + "</div>" for i,(k,v) in enumerate(MENU.items()))
BK = f"""<header class="top"><div class="w"><span class="logo">Malabar Bakes</span><nav><a href="#menu">Menu</a><a href="#party">Party orders</a><a href="#visit">Visit</a></nav></div></header>
<section class="hero"><div class="w"><div><h1>Fresh from the oven.</h1>
<p>Cakes, Kerala snacks and filter coffee, baked every morning near Kozhikode beach since 1998.</p>
<p class="ml" style="color:var(--brown);font-weight:600;margin:-12px 0 22px">ഓരോ ദിവസവും പുതിയ രുചി.</p>
<a class="btn b-org" href="{wa('bakery')}">{WA_SVG}Order on WhatsApp</a> <a class="btn b-br" href="#menu">See menu</a>
<div class="info"><span>Open 7 am – 10 pm</span><span>Home delivery 5 km</span><span>Party orders</span></div></div>
<div class="plate" aria-hidden="true"><i class="i1"></i><i class="i2"></i><i class="i3"></i><span class="tag">Since<br>1998</span></div></div></section>
<section id="menu" style="padding-top:0"><div class="w"><h2 class="sec-h">Today's menu</h2><p class="sec-p">Prices include taxes. Message us to check what's fresh right now.</p>
<div class="menu"><div class="tabs" role="tablist">{tabs}</div>{lists}</div></div></section>
<section id="party" style="padding-top:0"><div class="w"><div class="party"><div><h2>Birthdays, weddings & office parties</h2><p>Tell us the date and number of guests. We send a menu and quote on WhatsApp.</p></div>
<form class="enq" data-kind="bakery"><input name="Event date" placeholder="Event date"><div class="two"><input name="Guests" placeholder="Guests"><input name="Name" placeholder="Your name"></div><button>Get a quote on WhatsApp</button></form></div></div></section>
<script>document.querySelectorAll('.tabs button').forEach(function(b){{b.addEventListener('click',function(){{document.querySelectorAll('.tabs button').forEach(function(x){{x.setAttribute('aria-selected',x===b)}});document.querySelectorAll('.items').forEach(function(l){{l.classList.toggle('on',l.dataset.t===b.dataset.t)}})}})}})</script>"""
page("bakery", "bakery", "Malabar Bakes, Kozhikode", "family=Shrikhand", BK_CSS, BK)

# ---------------------------------------------------------------- 4. Textile / kasavu shop
TX_CSS = """
:root{--bg:#FFFCF4;--ink:#2A2210;--muted:#6E6248;--gold:#B8912A;--gold2:#E5C969;--maroon:#7A1E2C;--line:#EADFC2;--display:"Cormorant Garamond",Georgia,serif;--body:"Manrope",system-ui,sans-serif;--rad:2px}
.top{border-bottom:1px solid var(--line)}.top .w{display:flex;justify-content:space-between;align-items:center;height:80px}
.logo{font:600 28px var(--display);letter-spacing:.04em}.logo b{color:var(--gold)}
.top nav{display:flex;gap:26px;font-size:15px;font-weight:600}.top nav a{text-decoration:none}
.offer{background:var(--maroon);color:#fff;text-align:center;padding:10px;font-weight:600;font-size:14px}
.hero{padding:0}.hero .w{display:grid;grid-template-columns:1fr 1fr;min-height:620px}
.hero .copy{display:flex;flex-direction:column;justify-content:center;padding:60px 40px 60px 0}
.hero h1{font:500 clamp(48px,6.5vw,88px)/1 var(--display)}.hero h1 i{color:var(--gold)}
.hero p{font-size:18px;color:var(--muted);margin:20px 0 28px;max-width:40ch}
.b-gold{background:var(--ink);color:#fff}.b-o{border-color:var(--ink);color:var(--ink)}
.drape{background:repeating-linear-gradient(90deg,#FFF9EA 0 56px,#F5ECD4 56px 58px);position:relative;overflow:hidden}
.drape::before{content:"";position:absolute;left:0;right:0;bottom:64px;height:46px;background:linear-gradient(90deg,var(--gold),var(--gold2),var(--gold),var(--gold2),var(--gold))}
.drape::after{content:"";position:absolute;left:0;right:0;bottom:124px;height:10px;background:var(--gold)}
.col{text-decoration:none}.col .sw{aspect-ratio:3/4;position:relative}.col h3{font:600 26px var(--display);margin-top:12px}.col p{color:var(--muted);font-size:14px}
.s1{background:linear-gradient(180deg,#FFF9EA 70%,var(--gold) 70% 76%,#FFF9EA 76%)}
.s2{background:linear-gradient(180deg,#F6E3E6 0 64%,var(--maroon) 64% 72%,var(--gold2) 72% 76%,#F6E3E6 76%)}
.s3{background:linear-gradient(135deg,#E7F0E1,#BFD6B4)}.s3::after{content:"";position:absolute;inset:auto 0 18% 0;height:8%;background:var(--gold)}
.s4{background:radial-gradient(circle at 50% 40%,var(--gold2) 0 10%,transparent 11%),radial-gradient(circle at 30% 60%,var(--gold) 0 7%,transparent 8%),radial-gradient(circle at 70% 60%,var(--gold) 0 7%,transparent 8%),#2A2210}
.ask{font-weight:700;font-size:14px;color:var(--maroon);margin-top:6px;display:inline-block}
.visit{display:grid;grid-template-columns:1fr 1fr;gap:40px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:40px 0}
.visit h2{font:500 40px var(--display)}.visit p{color:var(--muted)}
@media(max-width:820px){.hero .w,.visit{grid-template-columns:1fr}.hero .copy{padding:48px 0}.drape{min-height:280px}.top nav{display:none}}
"""
TX = f"""<div class="offer">Onam collection is here · Free stitching on set mundu above ₹2,000</div>
<header class="top"><div class="w"><span class="logo">KASAVU <b>HOUSE</b></span><nav><a href="#collections">Collections</a><a href="#visit">Visit us</a></nav></div></header>
<section class="hero"><div class="w"><div class="copy"><h1>Woven in <i>gold</i>,<br>worn with pride.</h1>
<p>Kasavu sarees, set mundu and festive wear from Kerala's handloom weavers. Ask about any piece on WhatsApp before you visit.</p>
<div><a class="btn b-gold" href="{wa('textile shop')}">{WA_SVG}Ask on WhatsApp</a> <a class="btn b-o" href="#collections">View collections</a></div></div>
<div class="drape" aria-hidden="true"></div></div></section>
<section id="collections"><div class="w"><h2 class="sec-h" style="font:500 clamp(36px,4.5vw,54px) var(--display)">Collections</h2><p class="sec-p">New stock every week. Send a screenshot of any piece to check size and price.</p>
<div class="grid g4">
<a class="col" href="{wa('textile shop')}"><div class="sw s1"></div><h3>Kasavu sarees</h3><p>Pure cotton · from ₹1,450</p><span class="ask">Ask about this →</span></a>
<a class="col" href="{wa('textile shop')}"><div class="sw s2"></div><h3>Set mundu</h3><p>Onam special · from ₹1,250</p><span class="ask">Ask about this →</span></a>
<a class="col" href="{wa('textile shop')}"><div class="sw s3"></div><h3>Kids' festive wear</h3><p>Pattu pavada · from ₹650</p><span class="ask">Ask about this →</span></a>
<a class="col" href="{wa('textile shop')}"><div class="sw s4"></div><h3>Bridal</h3><p>Custom orders · by appointment</p><span class="ask">Ask about this →</span></a></div></div></section>
<section id="visit" style="padding-top:0"><div class="w visit"><div><h2>Visit the showroom</h2><p>MG Road, Thrissur · Open 9:30 am – 8:30 pm, all days during Onam.</p></div>
<form class="enq" data-kind="textile shop"><div class="two"><input name="Name" placeholder="Your name"><input name="Looking for" placeholder="Looking for"></div><button class="btn b-gold" style="justify-content:center">Ask on WhatsApp</button></form></div></section>"""
page("textile-shop", "textile shop", "Kasavu House, Thrissur", "family=Cormorant+Garamond:wght@500;600", TX_CSS, TX)

# ---------------------------------------------------------------- 5. Tuition centre
TU_CSS = """
:root{--bg:#F5F7FF;--ink:#14204A;--muted:#55608A;--blue:#2747D9;--yel:#FFD23F;--line:#DEE3F5;--display:"Lexend",system-ui,sans-serif;--body:"Lexend",system-ui,sans-serif;--rad:12px}
.top{background:var(--blue);color:#fff}.top .w{display:flex;justify-content:space-between;align-items:center;height:70px}
.logo{font:700 21px var(--display)}.logo span{color:var(--yel)}.top nav{display:flex;gap:22px;font-weight:500}.top nav a{text-decoration:none}
.hero{background:var(--blue);color:#fff;padding:clamp(40px,6vw,80px) 0 clamp(70px,9vw,120px);position:relative;overflow:hidden}
.hero::after{content:"";position:absolute;right:-80px;top:40px;width:420px;height:420px;border-radius:50%;background:var(--yel);opacity:.95}
.hero .w{position:relative;z-index:2}
.hero h1{font-size:clamp(40px,5.8vw,76px);font-weight:700;max-width:13ch}.hero h1 mark{background:none;color:var(--yel)}
.hero p{font-size:19px;opacity:.9;margin:18px 0 28px;max-width:46ch}
.b-y{background:var(--yel);color:var(--ink)}.b-w{border-color:rgba(255,255,255,.6);color:#fff}
.adm{display:inline-block;margin-bottom:18px;background:rgba(255,255,255,.14);padding:8px 14px;border-radius:999px;font-weight:600;font-size:14px}
.stats{margin-top:-56px;position:relative;z-index:3}.stats .grid{background:#fff;border-radius:20px;padding:24px;box-shadow:0 30px 60px -30px rgba(20,32,74,.35)}
.st b{display:block;font:700 34px var(--display);color:var(--blue)}.st span{color:var(--muted);font-size:14px}
.course{background:#fff;border:1px solid var(--line);border-radius:18px;padding:24px;display:flex;flex-direction:column;gap:8px}
.course .tg{align-self:flex-start;background:var(--yel);font-weight:700;font-size:12px;padding:4px 10px;border-radius:999px}
.course h3{font-size:22px}.course p{color:var(--muted);font-size:15px}.course b{color:var(--blue)}
table{width:100%;border-collapse:collapse;background:#fff;border:1px solid var(--line);border-radius:16px;overflow:hidden}
th,td{text-align:left;padding:14px 18px;border-bottom:1px solid var(--line)}th{background:#EEF1FD;font-size:14px}
.notice li{list-style:none;padding:14px 0;border-bottom:1px solid var(--line)}.notice b{color:var(--blue);margin-right:10px}
.join{background:var(--ink);color:#fff;border-radius:24px;padding:clamp(26px,4vw,44px);display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:center}
.join h2{font-size:clamp(28px,3.6vw,42px)}.join p{opacity:.8;margin-top:8px}
.join button{background:var(--yel);color:var(--ink);border:0;border-radius:12px;padding:15px;font:700 16px var(--body);cursor:pointer}
@media(max-width:820px){.join{grid-template-columns:1fr}.top nav{display:none}.hero::after{width:240px;height:240px;right:-90px}}
"""
TU = f"""<header class="top"><div class="w"><span class="logo">Bright<span>Path</span> Academy</span><nav><a href="#courses">Courses</a><a href="#batches">Batches</a><a href="#notices">Notices</a></nav></div></header>
<section class="hero"><div class="w"><span class="adm">Admissions open · 2027 batches</span><h1>Crack <mark>PSC</mark> and entrance exams with confidence.</h1>
<p>Small batches, weekly mock tests and doubt-clearing sessions in Thampanoor, Thiruvananthapuram. Online classes too.</p>
<a class="btn b-y" href="{wa('tuition centre')}">{WA_SVG}Enquire on WhatsApp</a> <a class="btn b-w" href="#courses">See courses</a></div></section>
<div class="stats"><div class="w"><div class="grid g4"><div class="st"><b>12</b><span>years teaching</span></div><div class="st"><b>40</b><span>students per batch, max</span></div><div class="st"><b>Weekly</b><span>mock tests</span></div><div class="st"><b>Online</b><span>+ offline classes</span></div></div></div></div>
<section id="courses"><div class="w"><h2 class="sec-h">Courses</h2><p class="sec-p">Pick a course and batch. Fees can be paid in instalments.</p>
<div class="grid g3">
<div class="course"><span class="tg">Most popular</span><h3>Kerala PSC (LDC, LGS)</h3><p>6 months · Malayalam & English medium</p><b>₹14,000</b></div>
<div class="course"><span class="tg">Plus Two</span><h3>KEAM & NEET</h3><p>1 year · Physics, Chemistry, Maths/Bio</p><b>₹38,000</b></div>
<div class="course"><span class="tg">Weekend</span><h3>Spoken English & IELTS</h3><p>3 months · Saturday & Sunday</p><b>₹9,500</b></div></div></div></section>
<section id="batches" style="background:#fff"><div class="w grid g2" style="align-items:start">
<div><h2 class="sec-h">Batch timings</h2><p class="sec-p">Morning, evening and weekend batches.</p>
<table><tr><th>Course</th><th>Batch</th><th>Time</th></tr><tr><td>PSC</td><td>Morning</td><td>7 – 9 am</td></tr><tr><td>PSC</td><td>Evening</td><td>5:30 – 7:30 pm</td></tr><tr><td>KEAM/NEET</td><td>Daily</td><td>4 – 7 pm</td></tr><tr><td>IELTS</td><td>Weekend</td><td>10 am – 1 pm</td></tr></table></div>
<div id="notices"><h2 class="sec-h">Notices</h2><p class="sec-p">Updated by our office.</p><ul class="notice">
<li><b>Jan 5</b>New PSC batch starts</li><li><b>Jan 12</b>Free demo class for KEAM 2027</li><li><b>Every Sat</b>Mock test at 10 am</li></ul></div></div></section>
<section><div class="w"><div class="join"><div><h2>Book a free demo class</h2><p>Leave your details and we'll call you back.</p></div>
<form class="enq" data-kind="tuition centre"><div class="two"><input name="Student name" placeholder="Student name"><input name="Phone" placeholder="Parent's phone"></div>
<select name="Course"><option>Kerala PSC</option><option>KEAM & NEET</option><option>Spoken English & IELTS</option></select><button>Send on WhatsApp</button></form></div></div></section>"""
page("tuition-centre", "tuition centre", "BrightPath Academy, Thiruvananthapuram", "family=Lexend:wght@400;500;600;700", TU_CSS, TU)

# ---------------------------------------------------------------- 6. Builder
BL_CSS = """
:root{--bg:#F4F1EB;--ink:#141A22;--muted:#5D6570;--navy:#14263A;--sand:#C9A76B;--line:#DDD6C8;--display:"Archivo",system-ui,sans-serif;--body:"Archivo",system-ui,sans-serif;--rad:4px}
h1,h2{text-transform:uppercase;letter-spacing:-.02em;font-weight:800}
.top{position:absolute;left:0;right:0;z-index:5}.top .w{display:flex;justify-content:space-between;align-items:center;height:84px;color:#fff}
.logo{font:800 20px var(--display);letter-spacing:.08em}.top nav{display:flex;gap:26px;font-weight:600;font-size:14px;letter-spacing:.06em}.top nav a{text-decoration:none}
.hero{background:var(--navy);color:#fff;min-height:88vh;display:flex;align-items:flex-end;position:relative;overflow:hidden;padding:0}
.hero svg.city{position:absolute;right:0;bottom:0;height:88%;width:auto;max-width:62%}
.hero .w{position:relative;z-index:2;padding-bottom:clamp(50px,8vw,100px)}
.hero h1{font-size:clamp(44px,6.8vw,96px);line-height:.95;max-width:11ch}
.hero p{font-size:18px;color:#C9D2DC;margin:20px 0 28px;max-width:42ch}
.b-s{background:var(--sand);color:var(--ink)}.b-w{border-color:rgba(255,255,255,.5);color:#fff}
.rera{margin-top:26px;font-size:13px;color:#9FB0C2;letter-spacing:.04em}
.proj{background:#fff;border:1px solid var(--line)}.proj .im{height:230px;position:relative;background:linear-gradient(180deg,#CFDCE6,#E9EEF2)}
.proj .im i{position:absolute;bottom:0;background:var(--navy)}.proj .bd{padding:22px}
.proj .st{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--sand)}
.proj h3{font-size:24px;margin:6px 0}.proj p{color:var(--muted);font-size:15px}.proj .pr{margin-top:12px;font-weight:700}
.plans td{padding:14px 0;border-bottom:1px solid var(--line)}.plans{width:100%;border-collapse:collapse}.plans td:last-child{text-align:right;font-weight:700}
.visit{background:var(--navy);color:#fff;padding:clamp(28px,4vw,48px);display:grid;grid-template-columns:1fr 1fr;gap:30px;align-items:center}
.visit h2{font-size:clamp(28px,3.4vw,40px)}.visit p{color:#C9D2DC;margin-top:8px}
.visit button{background:var(--sand);color:var(--ink);border:0;padding:15px;font:700 16px var(--body);cursor:pointer;border-radius:4px}
@media(max-width:820px){.visit{grid-template-columns:1fr}.top nav{display:none}.hero svg.city{opacity:.35;max-width:100%}}
"""
BL = f"""<header class="top"><div class="w"><span class="logo">COASTLINE BUILDERS</span><nav><a href="#projects">PROJECTS</a><a href="#plans">FLOOR PLANS</a><a href="#visit">SITE VISIT</a></nav></div></header>
<section class="hero"><svg class="city" viewBox="0 0 600 600" aria-hidden="true"><g fill="#1E3550"><rect x="60" y="180" width="150" height="420"/><rect x="230" y="60" width="180" height="540"/><rect x="430" y="240" width="140" height="360"/></g>
<g fill="#C9A76B" opacity=".85">{''.join(f'<rect x="{x}" y="{y}" width="22" height="16"/>' for x in (250,290,330,370) for y in range(90,580,40))}{''.join(f'<rect x="{x}" y="{y}" width="20" height="14"/>' for x in (80,120,160) for y in range(205,580,36))}{''.join(f'<rect x="{x}" y="{y}" width="20" height="14"/>' for x in (450,490,530) for y in range(265,580,36))}</g></svg>
<div class="w"><h1>Homes built to last a lifetime.</h1><p>Apartments and villas in Kochi for families in Kerala and abroad. On-time handover, transparent pricing.</p>
<a class="btn b-s" href="{wa('builder')}">{WA_SVG}Get brochure on WhatsApp</a> <a class="btn b-w" href="#projects">View projects</a>
<div class="rera">KERALA RERA REGISTERED · NUMBER SHOWN ON EACH PROJECT</div></div></section>
<section id="projects"><div class="w"><h2 class="sec-h">Projects</h2><p class="sec-p">Ongoing and completed homes across Kochi.</p>
<div class="grid g3">
<div class="proj"><div class="im"><i style="left:20%;width:26%;height:80%"></i><i style="left:52%;width:28%;height:62%"></i></div><div class="bd"><span class="st">Ongoing · Handover Dec 2027</span><h3>Bayview Residences</h3><p>Kakkanad · 2 & 3 BHK apartments</p><div class="pr">From ₹68 lakh</div></div></div>
<div class="proj"><div class="im"><i style="left:14%;width:30%;height:44%"></i><i style="left:52%;width:30%;height:44%"></i></div><div class="bd"><span class="st">Ready to move</span><h3>Palm Grove Villas</h3><p>Thrippunithura · 4 BHK villas</p><div class="pr">From ₹1.45 crore</div></div></div>
<div class="proj"><div class="im"><i style="left:30%;width:40%;height:90%"></i></div><div class="bd"><span class="st">Launching soon</span><h3>Marine Heights</h3><p>Vyttila · 3 BHK premium</p><div class="pr">Register interest</div></div></div></div></div></section>
<section id="plans" style="background:#fff"><div class="w grid g2" style="align-items:start">
<div><h2 class="sec-h">Floor plans</h2><p class="sec-p">Bayview Residences, Kakkanad.</p>
<table class="plans"><tr><td>2 BHK · 1,120 sq ft</td><td>₹68 lakh</td></tr><tr><td>3 BHK · 1,480 sq ft</td><td>₹89 lakh</td></tr><tr><td>3 BHK + study · 1,690 sq ft</td><td>₹1.02 crore</td></tr></table></div>
<div><h2 class="sec-h">For NRI buyers</h2><p class="sec-p">Video walkthroughs, monthly progress photos and help with home loans and documents, wherever you are.</p></div></div></section>
<section id="visit"><div class="w"><div class="visit"><div><h2>Book a site visit</h2><p>Pick a day. We'll arrange a pick-up from Vyttila hub.</p></div>
<form class="enq" data-kind="builder"><div class="two"><input name="Name" placeholder="Your name"><input name="Country" placeholder="Country"></div><input name="Preferred day" placeholder="Preferred day"><button>Request on WhatsApp</button></form></div></div></section>"""
page("builder", "builder", "Coastline Builders, Kochi", "family=Archivo:wght@400;600;700;800", BL_CSS, BL)

# ---------------------------------------------------------------- Gallery
CARDS = [("homestay","Homestay","Valley View, Wayanad","#2F6B45","#F6F3EA"),("dental-clinic","Dental clinic","Smile Dental Care, Thrissur","#0E8FA8","#F2FAFC"),
         ("bakery","Bakery & café","Malabar Bakes, Kozhikode","#D9672B","#FFF6EC"),("textile-shop","Textile shop","Kasavu House, Thrissur","#B8912A","#FFFCF4"),
         ("tuition-centre","Tuition centre","BrightPath Academy, Thiruvananthapuram","#2747D9","#F5F7FF"),("builder","Builder","Coastline Builders, Kochi","#14263A","#F4F1EB")]
G_CSS = """:root{--bg:#F5F6FB;--ink:#16133D;--muted:#55557A;--line:#E3E4EF;--display:"Bricolage Grotesque",system-ui,sans-serif;--body:"Manrope",system-ui,sans-serif}
.gh{padding:clamp(48px,7vw,90px) 0 30px}.gh h1{font-size:clamp(40px,6vw,72px);font-weight:800;letter-spacing:-.03em;max-width:15ch}.gh p{color:var(--muted);font-size:19px;max-width:56ch;margin-top:14px}
.card{display:block;text-decoration:none;background:#fff;border:1px solid var(--line);border-radius:22px;overflow:hidden;transition:transform .2s,box-shadow .2s}
.card:hover{transform:translateY(-4px);box-shadow:0 30px 50px -30px rgba(22,19,61,.35)}
.card .sw{height:150px;position:relative}.card .sw::after{content:"";position:absolute;left:24px;right:24px;bottom:0;height:70%;background:#fff;border-radius:14px 14px 0 0;opacity:.9}
.card .bd{padding:20px 22px 24px}.card b{display:block;font:700 22px var(--display)}.card span{color:var(--muted);font-size:15px}.card i{display:block;font-style:normal;color:#4327D8;font-weight:700;margin-top:12px}
.cta{margin:48px 0 80px;background:#5B3DF5;color:#fff;border-radius:24px;padding:36px;display:flex;flex-wrap:wrap;gap:20px;justify-content:space-between;align-items:center}
.cta h2{font-size:32px}.cta a{background:#fff;color:#4327D8;text-decoration:none;font-weight:700;padding:14px 22px;border-radius:12px}"""
cards = "".join(f'<a class="card" href="{s}"><div class="sw" style="background:{c}"></div><div class="bd"><b>{t}</b><span>{n}</span><i>Open sample →</i></div></a>' for s,t,n,c,_ in CARDS)
gal = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Sample websites for Kerala businesses — Module Orbit</title>
<meta name="description" content="See sample websites Module%20Orbit designs for Kerala homestays, clinics, bakeries, textile shops, tuition centres and builders. From ₹4,999 for the first year.">
<link rel="canonical" href="https://moduleorbit.in/samples/"><link rel="icon" href="/apple-touch-icon.png">
<meta property="og:title" content="Sample websites for Kerala businesses — Module%20Orbit"><meta property="og:image" content="https://moduleorbit.in/og.png">
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Manrope:wght@500;600;700&display=swap" rel="stylesheet">
<style>{BASE}{G_CSS}</style></head><body>
<div class="sbar"><div class="w"><span><b>Module Orbit</b> sample websites</span><span class="links"><a class="home" href="/">moduleorbit.in</a><a href="https://wa.me/{WA}?text={quote('Hi Module%20Orbit, I saw your sample websites. I want one for my business.')}">Chat on WhatsApp</a></span></div></div>
<div class="w"><div class="gh"><h1>Sample websites for Kerala businesses.</h1><p>Open any sample on your phone. Every button works and sends a WhatsApp message, just like your own site would. Your website uses your name, photos and prices.</p></div>
<div class="grid g3">{cards}</div>
<div class="cta"><h2>Want one like this? ₹4,999 for the first year.</h2><a href="https://wa.me/{WA}?text={quote('Hi Module%20Orbit, I saw your sample websites. I want one for my business.')}">Chat on WhatsApp</a></div></div>
</body></html>"""
open(os.path.join(OUT, "index.html"), "w").write(gal)
print("samples built:", sorted(os.listdir(OUT)))
