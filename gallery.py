# Builds moduleorbit.in/samples/index.html: a gallery of every live sample site.
import os, re, html, sys
from urllib.parse import quote

SITES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "sites")
REPO = sys.argv[1] if len(sys.argv) > 1 else "/tmp/bvrepo"
WA = "919496770894"

CATS = [
    ("homestay", "Homestays & resorts", "Rooms, photos and booking enquiries from guests in India and the Gulf.", "stay"),
    ("restaurant", "Restaurants & cafés", "Menus, table bookings and bulk orders on WhatsApp.", "food"),
    ("bakery", "Bakeries & cake shops", "Cake menus and custom orders with photos and prices.", "food"),
    ("grocery", "Supermarkets & grocery", "Order lists and delivery areas that customers can send on WhatsApp.", "shop"),
    ("textiles", "Textiles & boutiques", "New arrivals and collections customers can ask about.", "shop"),
    ("jewellery", "Jewellery shops", "Collections, bridal sets, gold schemes and showroom visits.", "shop"),
    ("mobile", "Mobile & electronics", "Phones, EMI, exchange offers and repair bookings.", "shop"),
    ("furniture", "Furniture & interiors", "Catalogues, custom orders and showroom directions.", "shop"),
    ("dental", "Dental clinics", "Treatments, doctors, timings and appointment requests.", "health"),
    ("physio", "Physiotherapy clinics", "Conditions treated, sessions and home visits.", "health"),
    ("salon", "Salons & beauty parlours", "Price lists, bridal packages and bookings.", "health"),
    ("gym", "Gyms & fitness studios", "Plans, classes, trainers and free trial bookings.", "health"),
    ("tuition", "Tuition & coaching", "Courses, results, batches and admission enquiries.", "edu"),
    ("builder", "Builders & real estate", "Projects, floor plans, site visits and estimates.", "property"),
]
FILTERS = [("all", "All"), ("shop", "Shops"), ("food", "Food"), ("health", "Health & beauty"),
           ("stay", "Homestays"), ("edu", "Education"), ("property", "Property")]
STYLE = {"full": ("Dark", "Full-screen photo, dark and cinematic"),
         "split": ("Light", "Clean light layout, photo on the side"),
         "center": ("Bold", "Big colourful type, poster style")}


def info(sub):
    s = open(os.path.join(SITES, sub, "index.html"), encoding="utf-8").read()
    title = html.unescape(re.search(r"<title>([^<]*)", s).group(1))
    name, _, tag = title.partition(" — ")
    biz, _, town = name.rpartition(", ")
    kind = re.search(r'class="hero (full|split|center)', s).group(1)
    i = s.find('class="hero-media"')
    img = re.search(r"photo-[0-9a-f]+-[0-9a-f]+", s[i:]).group(0)
    ac = re.search(r"--ac:(#[0-9A-Fa-f]{3,8})", s).group(1)
    pages = len([f for f in os.listdir(os.path.join(SITES, sub)) if f.endswith(".html")])
    return dict(sub=sub, biz=biz or name, town=town, tag=tag, kind=kind, img=img, ac=ac, pages=pages)


def card(d):
    lab, desc = STYLE[d["kind"]]
    url = f"https://{d['sub']}.moduleorbit.in"
    src = f"https://images.unsplash.com/{d['img']}?w=640&h=440&q=60&auto=format&fit=crop"
    return f"""<a class="sc s-{d['kind']}" href="{url}" target="_blank" rel="noopener">
<span class="shot"><img src="{src}" alt="" loading="lazy" width="640" height="440"><span class="sty" title="{desc}">{lab}</span></span>
<span class="meta"><b>{html.escape(d['biz'])}</b><span class="tl">{html.escape(d['tag'])}</span>
<span class="ft"><i style="background:{d['ac']}"></i>{d['sub']}.moduleorbit.in<em>Open site</em></span></span></a>"""


def build():
    secs, total = [], 0
    for key, title, line, grp in CATS:
        ds = [info(key + n) for n in ("", "2", "3")]
        total += len(ds)
        msg = quote(f"Hi Module Orbit, I saw your {title.lower()} samples. I want a website like this for my business.")
        secs.append(f"""<section class="cat" id="{key}" data-g="{grp}"><div class="ch"><h2>{html.escape(title)}</h2><p>{line}</p>
<a class="ask" href="https://wa.me/{WA}?text={msg}">Ask about this type</a></div>
<div class="row" aria-label="3 styles, swipe to see more">{''.join(card(d) for d in ds)}</div></section>""")

    idx = open(os.path.join(REPO, "index.html"), encoding="utf-8").read()
    head_links = re.search(r'(<link rel="preconnect".*?<link rel="stylesheet" href="styles\.css[^"]*">)', idx, re.S).group(1)
    icon = re.search(r'(<link rel="icon"[^>]*>)', idx).group(1)
    header = re.search(r'(<header class="nav">.*?</header>)', idx, re.S).group(1)
    footer = re.search(r'(<footer>.*?</footer>\s*<a class="wa-float".*?</a>)', idx, re.S).group(1)
    appjs = re.search(r'(<script src="app\.js[^"]*" defer></script>)', idx).group(1)

    def fix(h):  # page lives in /samples/, so make relative links root-relative
        return re.sub(r'(href|src)="(?!https?:|mailto:|#|/|data:)([^"]*)"', r'\1="/\2"', h)

    header, footer, head_links, appjs = map(fix, (header, footer, head_links, appjs))
    chips = "".join(f'<button class="chip{" on" if k == "all" else ""}" data-f="{k}">{t}</button>' for k, t in FILTERS)
    jump = "".join(f'<a href="#{k}">{t.split(" & ")[0]}</a>' for k, t, _, _ in CATS)

    page = f"""<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{total} sample websites for Kerala businesses — Module Orbit</title>
<meta name="description" content="Open {total} live sample websites Module%20Orbit built for Kerala shops, clinics, restaurants, homestays, gyms, tuition centres and builders. Each type in 3 styles. From ₹4,999 for the first year.">
<meta name="theme-color" content="#F5F6FB"><link rel="canonical" href="https://moduleorbit.in/samples/">{icon}<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:type" content="website"><meta property="og:title" content="{total} sample websites for Kerala businesses — Module%20Orbit">
<meta property="og:description" content="Live sample websites for {len(CATS)} types of business, each in 3 styles."><meta property="og:url" content="https://moduleorbit.in/samples/"><meta property="og:image" content="https://moduleorbit.in/og.png">
{head_links}
<style>
.gh{{padding:clamp(40px,6vw,80px) 0 18px}}
.gh h1{{font-size:clamp(40px,6.4vw,82px);line-height:1;letter-spacing:-.035em;max-width:13ch}}
.gh p{{font-size:19px;color:var(--ink-2,#55557A);max-width:58ch;margin-top:18px}}
.gh .stats{{display:flex;flex-wrap:wrap;gap:10px 34px;margin-top:26px;font-weight:600;color:var(--ink-2,#55557A)}}
.gh .stats b{{display:block;font:800 34px/1 var(--display);color:var(--ink);letter-spacing:-.02em}}
.styles{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:30px 0 8px}}
.styles div{{border:1px solid var(--line);border-radius:16px;padding:16px 18px;background:var(--white,#fff);font-size:15px;color:var(--ink-2,#55557A)}}
.styles b{{display:block;color:var(--ink);font:700 18px var(--display);margin-bottom:2px}}
.styles div:nth-child(1) b::before,.styles div:nth-child(2) b::before,.styles div:nth-child(3) b::before{{content:"";display:inline-block;width:12px;height:12px;border-radius:4px;margin-right:9px;vertical-align:1px}}
.styles div:nth-child(1) b::before{{background:#16133D}}.styles div:nth-child(2) b::before{{background:#fff;border:1.5px solid #C9C9DD}}.styles div:nth-child(3) b::before{{background:#FFC21A}}
.bar{{position:sticky;top:72px;z-index:40;background:rgba(245,246,251,.92);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--line);margin-top:28px}}
.bar .wrap{{display:flex;gap:8px;overflow-x:auto;padding:12px 0;scrollbar-width:none}}.bar .wrap::-webkit-scrollbar{{display:none}}
.chip{{flex:none;font:700 14px var(--body);padding:9px 15px;border-radius:999px;border:1.5px solid var(--line);background:#fff;color:var(--ink);cursor:pointer}}
.chip.on{{background:var(--ink);border-color:var(--ink);color:#fff}}
.chip:focus-visible,.sc:focus-visible,.ask:focus-visible{{outline:3px solid var(--violet,#5B3DF5);outline-offset:3px}}
.cat{{padding:clamp(40px,5vw,64px) 0 0;scroll-margin-top:150px}}
.ch{{display:grid;grid-template-columns:1fr auto;gap:4px 24px;align-items:end;margin-bottom:22px}}
.ch h2{{font-size:clamp(28px,3.4vw,42px);letter-spacing:-.025em}}.ch p{{color:var(--ink-2,#55557A);grid-column:1}}
.ask{{grid-column:2;grid-row:1/3;font-weight:700;font-size:15px;color:var(--violet-ink,#4327D8);text-decoration:none;white-space:nowrap;border-bottom:2px solid currentColor;padding-bottom:2px}}
.row{{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}}
.sc{{display:flex;flex-direction:column;text-decoration:none;color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:20px;overflow:hidden;transition:transform .25s,box-shadow .25s}}
.sc:hover{{transform:translateY(-4px);box-shadow:0 28px 50px -30px rgba(22,19,61,.45)}}
.shot{{position:relative;display:block;aspect-ratio:16/11;background:#E3E4EF;overflow:hidden}}
.shot img{{width:100%;height:100%;object-fit:cover;transition:transform .6s}}.sc:hover .shot img{{transform:scale(1.04)}}
.sty{{position:absolute;left:12px;top:12px;font:700 12.5px var(--body);padding:6px 11px;border-radius:999px}}
.s-full .sty{{background:#16133D;color:#fff}}.s-split .sty{{background:#fff;color:#16133D}}.s-center .sty{{background:#FFC21A;color:#16133D}}
.meta{{display:flex;flex-direction:column;gap:4px;padding:16px 18px 18px;flex:1}}
.meta b{{font:700 19px/1.2 var(--display)}}.tl{{color:var(--ink-2,#55557A);font-size:14.5px}}
.ft{{margin-top:auto;padding-top:14px;display:flex;align-items:center;gap:8px;font-size:13.5px;color:var(--ink-2,#55557A)}}
.ft i{{width:10px;height:10px;border-radius:50%;flex:none}}.ft em{{margin-left:auto;font-style:normal;font-weight:700;color:var(--violet-ink,#4327D8)}}
.jump{{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:22px;font-size:14.5px}}.jump a{{color:var(--ink-2,#55557A);font-weight:600}}
.endcta{{margin:clamp(56px,7vw,90px) 0;background:var(--ink);color:#fff;border-radius:28px;padding:clamp(28px,5vw,56px);display:grid;grid-template-columns:1.3fr 1fr;gap:28px;align-items:center}}
.endcta h2{{font-size:clamp(30px,3.8vw,46px);letter-spacing:-.025em}}.endcta p{{color:#C9C7E6;margin-top:10px;max-width:46ch}}
.endcta .acts{{display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-end}}
.cat[hidden]{{display:none}}
@media(max-width:900px){{.row{{grid-template-columns:repeat(2,minmax(0,1fr))}}.endcta{{grid-template-columns:1fr}}.endcta .acts{{justify-content:flex-start}}}}
@media(max-width:600px){{.row{{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:12px;margin-inline:calc(50% - 50vw);padding:0 calc(50vw - 50%) 8px;scroll-padding-inline:calc(50vw - 50%);scrollbar-width:none}}.row::-webkit-scrollbar{{display:none}}.row .sc{{flex:0 0 82%;scroll-snap-align:start}}.styles{{grid-template-columns:1fr}}.ch{{grid-template-columns:1fr}}.ask{{grid-column:1;grid-row:auto;justify-self:start;margin-top:8px}}}}
@media(prefers-reduced-motion:reduce){{.sc,.shot img{{transition:none}}}}
</style></head>
<body data-wa="{WA}"><a class="skip" href="#main">Skip to content</a>
{header}
<main id="main"><div class="wrap"><div class="gh">
<h1>Open a real sample website.</h1>
<p>These are working websites we built for made-up Kerala businesses. Open any one on your phone, tap through the pages and try the WhatsApp buttons. Your website gets your own name, photos and prices.</p>
<div class="stats"><span><b>{total}</b>live sample sites</span><span><b>{len(CATS)}</b>types of business</span><span><b>3</b>styles for each</span><span><b>₹4,999</b>first year, hosting included</span></div>
<div class="styles"><div><b>Dark</b>Full-screen photo, dark and cinematic.</div><div><b>Light</b>Clean and bright, photo on the side.</div><div><b>Bold</b>Big colourful type, poster style.</div></div>
<nav class="jump" aria-label="Jump to a business type">{jump}</nav>
</div></div>
<div class="bar"><div class="wrap" role="toolbar" aria-label="Filter samples">{chips}</div></div>
<div class="wrap">
{''.join(secs)}
<div class="endcta"><div><h2>Like one? We’ll make it yours.</h2><p>Send us the link of the sample you like. We’ll build it with your shop name, photos, prices and WhatsApp number.</p></div>
<div class="acts"><a class="btn btn-mint" href="https://wa.me/{WA}?text={quote('Hi Module%20Orbit, I saw your sample websites. I want one for my business.')}">Chat on WhatsApp</a><a class="btn btn-ghost" href="/pricing.html" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.4)">See pricing</a></div></div>
</div></main>
{footer}
{appjs}
<script>
(function(){{var cs=document.querySelectorAll('.chip'),ss=document.querySelectorAll('.cat');
cs.forEach(function(c){{c.addEventListener('click',function(){{cs.forEach(function(x){{x.classList.toggle('on',x===c);x.setAttribute('aria-pressed',x===c)}});
var f=c.dataset.f;ss.forEach(function(s){{s.hidden=!(f==='all'||s.dataset.g===f)}});}});}});}})();
</script>
</body></html>"""
    os.makedirs(os.path.join(REPO, "samples"), exist_ok=True)
    open(os.path.join(REPO, "samples", "index.html"), "w", encoding="utf-8").write(page)
    print("ok", total)


build()
