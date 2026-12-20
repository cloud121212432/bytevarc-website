import html, os, time
V = str(int(time.time()))
OUT = os.path.dirname(os.path.abspath(__file__))
WA = "919496770894"  # WhatsApp number with country code, digits only, e.g. 919876543210
WA_LINK = f"https://wa.me/{WA}" if WA else "contact.html"
EMAIL = "services@bytevarc.in"
MARK = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#5B3DF5"/><path d="M12 11a5 5 0 0 1 10 0V59H12Z" fill="#fff"/><path d="M17 24H33A15 15 0 0 1 33 54H17" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/><rect x="28.5" y="35" width="8" height="8" rx="2" fill="#2EE6A6"/></svg>'
FAV = "data:image/svg+xml," + MARK.replace('aria-hidden="true" width="34" height="34" ', 'xmlns="http://www.w3.org/2000/svg" ').replace('#', '%23').replace('"', "'")
NAV = [("services.html", "Services"), ("cloud.html", "Cloud"), ("pricing.html", "Pricing"), ("about.html", "About"), ("contact.html", "Contact")]

SITE = "https://bytevarc.in"
SCHEMA = '{"@context":"https://schema.org","@type":"ProfessionalService","name":"Bytevarc","url":"https://bytevarc.in","logo":"https://bytevarc.in/apple-touch-icon.png","image":"https://bytevarc.in/og.png","email":"services@bytevarc.in","telephone":"+91-9496770894","description":"Websites, WhatsApp automation, customer management and cloud engineering for local businesses and enterprises.","address":{"@type":"PostalAddress","addressLocality":"Thrissur","addressRegion":"Kerala","addressCountry":"IN"},"areaServed":"IN"}'
def head(title, desc, three=True, path="", extra=""):
    url = SITE + "/" + path
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#081221">
<link rel="icon" href="{FAV}">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Bytevarc">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{SCHEMA}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&family=Syne:wght@600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css?v={V}">
{extra}</head>'''

def nav(active):
    items = "".join(f'<li><a href="{h}"{" aria-current=\"page\"" if h == active else ""}>{t}</a></li>' for h, t in NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="nav"><div class="wrap">
<a class="brand" href="index.html" aria-label="Bytevarc home">{MARK}<span>byte<b>varc</b></span></a>
<nav aria-label="Main"><button class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button><ul id="menu">{items}<li><a class="btn btn-mint" href="{WA_LINK}">Chat on WhatsApp</a></li></ul></nav>
</div></header>'''

def foot():
    return f'''<footer><div class="wrap">
<div><a class="brand" href="index.html">{MARK}<span>byte<b>varc</b></span></a><p style="margin-top:14px;max-width:36ch">Websites, WhatsApp automation and cloud engineering. Based in Thrissur, Kerala. Working across India.</p></div>
<div><h3>What we do</h3><ul><li><a href="services.html">Local business services</a></li><li><a href="website-kerala.html">Websites in Kerala</a></li><li><a href="website-developer-kerala.html">Website developer Kerala</a></li><li><a href="ecommerce-website-kerala.html">Online stores</a></li><li><a href="whatsapp-business-automation.html">WhatsApp automation</a></li><li><a href="cloud.html">Cloud &amp; DevOps</a></li><li><a href="pricing.html">Pricing</a></li></ul></div>
<div><h3>Company</h3><ul><li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li><li><a href="privacy.html">Privacy</a></li></ul></div>
<div><h3>Websites for</h3><ul><li><a href="website-for-business.html">Your business</a></li><li><a href="web-design-thrissur.html">Thrissur</a></li><li><a href="web-design-kochi.html">Kochi</a></li><li><a href="clinic-website-kerala.html">Clinics</a></li><li><a href="homestay-website-kerala.html">Homestays</a></li></ul></div>
<div class="legal"><span>© 2026 Bytevarc</span><span>Say it BYTE-vark</span></div>
</div></footer>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js" defer></script>
<script src="app.js?v={V}" defer></script>
</body></html>'''

def page(fn, title, desc, active, body, extra=""):
    with open(os.path.join(OUT, fn), "w") as f:
        path = "" if fn == "index.html" else fn[:-5]
        f.write(head(title, desc, path=path, extra=extra) + f'\n<body data-wa="{WA}">\n' + nav(active) + '\n<main id="main">\n' + body + '\n</main>\n' + foot())

def page_hero(h1, p, extra=""):
    return f'''<section class="page-hero" data-arc><div class="wrap"><h1>{h1}</h1><p>{p}</p>{extra}</div></section>'''

LOCAL = [
 ("Business websites", "Fast, mobile-first websites that explain what you do and turn visitors into calls and WhatsApp messages.", "Up to 5 pages in the Starter Package"),
 ("WhatsApp automation", "Instant replies, a product catalogue, order updates and broadcasts on WhatsApp Business, so no customer waits.", "WhatsApp Business · catalogues · broadcasts"),
 ("Customer management", "Every customer's name, number, orders and follow-ups in one simple dashboard your team will actually use.", "Simple CRM, built around how you work"),
 ("Payments & bookings", "UPI and payment links, plus online booking with reminders for salons, clinics, tutors and service businesses.", "UPI · Razorpay · booking reminders"),
 ("Google & local search", "A complete Google Business profile and search basics so nearby customers find you before anyone else.", "Google Business profile · local SEO"),
 ("Custom apps & automation", "Billing, inventory and internal tools, with forms, sheets, email and WhatsApp connected so routine work runs itself.", "Web apps · integrations"),
]
CLOUD = [
 ("AWS setup & migration", "Move from shared hosting or office servers to AWS with networking and access set up properly from day one.", "AWS · VPC · IAM"),
 ("Kubernetes platforms", "Production clusters on EKS or on-premises, including air-gapped environments for regulated industries.", "EKS · kubeadm · MicroK8s"),
 ("CI/CD & GitOps", "Every commit built, tested and shipped automatically, with Git as the single source of truth.", "GitLab CI · GitHub Actions · ArgoCD"),
 ("Infrastructure as Code", "Your whole cloud written as code: reviewable, repeatable and quick to rebuild.", "Terraform"),
 ("Monitoring & alerts", "Dashboards, central logs and alerts that flag trouble before your customers notice it.", "Prometheus · Grafana · ELK · Graylog"),
 ("Cost & security reviews", "Right-sizing, autoscaling, least-privilege access and hardening, with a written plan you can act on.", "AWS cost & security reviews"),
]

def rows(items):
    out = []
    for i, (t, d, tools) in enumerate(items):
        out.append(f'''<div class="row"><button aria-expanded="false" aria-controls="r{abs(hash(t))%99999}">{html.escape(t)}<span class="plus" aria-hidden="true"></span></button><div class="more" id="r{abs(hash(t))%99999}"><div><p>{html.escape(d)}</p><small>{html.escape(tools)}</small></div></div></div>''')
    return "".join(out)

def stack(items):
    return "".join(f'<article><h3>{html.escape(t)}</h3><p>{html.escape(d)}</p><span class="tools">{html.escape(tools)}</span></article>' for t, d, tools in items)

PLANS = f'''<div class="plans">
<article class="plan light"><h3>Website Starter Package</h3><p class="price">₹4,999<small> / year</small></p><p class="per-month">That’s about ₹417 a month</p><p class="note">Everything a local business needs to get online and start getting enquiries.</p>
<ul><li>Up to 5-page mobile-friendly website</li><li>Domain and SSL setup</li><li>WhatsApp chat button and enquiry form</li><li>Google Business profile</li><li>1 year of hosting included</li></ul>
<a class="btn btn-primary" href="contact.html">Start my website</a></article>
<article class="plan dark"><h3>Everything else</h3><p class="price">Let’s chat</p><p class="note">WhatsApp automation, CRM, custom apps, cloud, DevOps and managed support. Tell us what you need and we’ll send a fixed quote.</p>
<ul><li>Free 30-minute call</li><li>Fixed-price quote within a day</li><li>Project or monthly plans</li><li>Cloud Starter hosting from ₹417/month, billed ₹5,000/year</li></ul>
<a class="btn btn-mint" href="{WA_LINK}">Chat on WhatsApp</a></article>
</div>'''

PROCESS = '''<ol class="process">
<li><h3>Talk</h3><p>A free call about your business and what's slowing you down.</p></li>
<li><h3>Plan &amp; quote</h3><p>A clear scope, fixed price and timeline. No surprises later.</p></li>
<li><h3>Build &amp; launch</h3><p>We build, test it with you, and go live.</p></li>
<li><h3>Look after it</h3><p>Hosting, updates and fixes, handled every month.</p></li></ol>'''

CLOSING = f'''<section class="closing" data-arc><div class="wrap"><h2>Let’s build what’s next.</h2><p>Tell us about your business. We reply within one working day.</p><div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn btn-mint" href="{WA_LINK}">Chat on WhatsApp</a><a class="btn btn-ghost" href="contact.html">Send an enquiry</a></div></div></section>'''

# ---------- Home ----------
home = f'''<section class="story" aria-label="What Bytevarc builds">
<div class="stage" aria-hidden="true"></div>
<div class="steps">
<div class="step hero"><div class="wrap"><div class="step-body">
<h1>We build the digital side of your business.</h1>
<p class="lede">Websites, WhatsApp automation and customer systems for local businesses, and cloud engineering for teams that need to scale.</p>
<div class="actions"><a class="btn btn-mint" href="{WA_LINK}">Chat on WhatsApp</a><a class="btn btn-ghost" href="#what">See what we build</a></div>
<p class="scroll-hint"><span></span>Scroll to see it come together</p>
</div></div></div>
<div class="step" id="what"><div class="wrap"><div class="step-body">
<p class="step-index">Get online <i></i></p>
<h2>A website that brings enquiries.</h2>
<p>Fast, mobile-first and built to turn visitors into calls and WhatsApp messages, not just look nice.</p>
<ul><li>Business websites</li><li>Online stores</li><li>Google profile</li></ul>
</div></div></div>
<div class="step"><div class="wrap"><div class="step-body">
<p class="step-index">Talk to customers <i></i></p>
<h2>WhatsApp that replies while you work.</h2>
<p>Instant replies, your catalogue, order updates and broadcasts, all on the app your customers already use.</p>
<ul><li>Auto-replies</li><li>Catalogue</li><li>Broadcasts</li></ul>
</div></div></div>
<div class="step"><div class="wrap"><div class="step-body">
<p class="step-index">Keep every customer <i></i></p>
<h2>Every customer, in one place.</h2>
<p>Names, numbers, orders and follow-ups in one dashboard, so nobody slips through the cracks.</p>
<ul><li>Simple CRM</li><li>Payments</li><li>Bookings</li></ul>
</div></div></div>
<div class="step"><div class="wrap"><div class="step-body">
<p class="step-index">Grow without limits <i></i></p>
<h2>Cloud that scales when you do.</h2>
<p>When you outgrow shared hosting, we move you to AWS and Kubernetes, built the way banks run theirs.</p>
<ul><li>AWS</li><li>Kubernetes</li><li>CI/CD</li><li>Terraform</li></ul>
</div></div></div>
</div></section>

<section class="band" aria-labelledby="svc"><div class="wrap">
<div class="band-head"><h2 id="svc">Two ways we help.</h2><p>Simple digital setup for shops, clinics and restaurants. Serious cloud engineering for teams running at scale. Tap any service for details.</p></div>
<div class="tracks">
<div class="track"><h3>For local businesses</h3><p class="for">Get online, get organised</p>{rows(LOCAL)}</div>
<div class="track"><h3>For growing teams &amp; enterprise</h3><p class="for">Cloud, Kubernetes and DevOps</p>{rows(CLOUD)}</div>
</div></div></section>

<section class="band" style="background:var(--paper)" aria-labelledby="price"><div class="wrap">
<div class="band-head"><h2 id="price">Simple pricing.</h2><p>One clear package to get you online. Everything else, we quote for your business.</p></div>
{PLANS}</div></section>

<section class="band" aria-labelledby="how"><div class="wrap">
<div class="band-head"><h2 id="how">How it works.</h2><p>Four steps from first call to a system that keeps running.</p></div>
{PROCESS}</div></section>
{CLOSING}'''
page("index.html", "Bytevarc — Websites, WhatsApp automation & cloud | Thrissur, Kerala", "Bytevarc builds websites, WhatsApp automation and customer systems for local businesses, and cloud, Kubernetes and DevOps for growing teams.", "", home)

# ---------- Services ----------
svc = page_hero("Get online. Get organised.", "Everything a local business needs to be found, reply fast and keep every customer, set up and looked after by one team.") + f'''
<section class="band"><div class="wrap">
<div class="band-head"><h2>Services for local businesses</h2><p>Pick one or let us set up the whole thing. Tap a service to see what's included.</p></div>
<div class="tracks"><div class="track"><h3>Be found &amp; get paid</h3>{rows(LOCAL[:3])}</div><div class="track"><h3>Run smoother</h3>{rows(LOCAL[3:])}</div></div>
</div></section>
<section class="band" style="background:var(--paper)"><div class="wrap"><div class="band-head"><h2>How it works.</h2><p>Four steps from first call to launch.</p></div>{PROCESS}</div></section>
{CLOSING}'''
page("services.html", "Services for local businesses — Bytevarc", "Websites, WhatsApp automation, CRM, payments, bookings and local search for shops, clinics and growing businesses.", "services.html", svc)

# ---------- Cloud ----------
cloud = page_hero("Cloud, built the way banks run theirs.", "AWS, Kubernetes, CI/CD and monitoring from engineers who run production platforms for regulated industries, sized for your business.", f'<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:8px"><a class="btn btn-mint" href="contact.html">Book a free cloud review</a></div>') + f'''
<section class="band dark"><div class="wrap">
<div class="band-head"><h2>Cloud &amp; DevOps services</h2><p>From a first move off shared hosting to running Kubernetes in production.</p></div>
<div class="stack">{stack(CLOUD)}</div>
<div class="cloud-cta"><p>Cloud Starter hosting for business websites: ₹417/month, billed ₹5,000/year. Larger setups are quoted after a free review.</p><a class="btn btn-mint" href="contact.html">Book a free review</a></div>
</div></section>
<section class="band"><div class="wrap">
<div class="band-head"><h2>Who it's for</h2><p>Teams that need reliability without hiring a full platform team.</p></div>
<div class="values">
<div><h3>Growing businesses</h3><p>Your app or store has outgrown shared hosting and you need it fast, backed up and secure.</p></div>
<div><h3>Startups &amp; product teams</h3><p>You want automatic deployments, proper environments and monitoring before your first big launch.</p></div>
<div><h3>Enterprise &amp; regulated teams</h3><p>You need Kubernetes, Terraform and GitOps run with banking-grade discipline, including on-premises and air-gapped setups.</p></div>
</div></div></section>
{CLOSING}'''
page("cloud.html", "Cloud & DevOps — Bytevarc", "AWS migration, Kubernetes, CI/CD, Terraform, monitoring, and cost and security reviews from Bytevarc.", "cloud.html", cloud)

# ---------- Pricing ----------
FAQ = [("Do I own my website?", "Yes. You own the domain, the content and the code. We can hand everything over at any time."),
("How long does a website take?", "A Starter website usually goes live in [X] days once we have your content. Bigger projects get a timeline in the quote."),
("What does ₹4,999 a year cover?", "Your website, domain and SSL setup, hosting and small updates for 12 months. That works out to about ₹417 a month."),
("What happens after the first year?", "Renew the Starter Package for another year, or move to a plan that fits how you’ve grown."),
("Can you work with my existing website?", "Yes. We can redesign it, move it or add features."),
("Do you work outside Kerala?", "Yes. We work with clients across India, online.")]
faq = "".join(f'<details class="faq"><summary>{q}</summary><p>{a}</p></details>' for q, a in FAQ)
pr = page_hero("Simple pricing.", "One clear package to get you online. Everything else, we quote for your business after a free call.") + f'''
<section class="band"><div class="wrap">{PLANS}</div></section>
<section class="band" style="background:var(--paper);padding-top:0;padding-top:clamp(60px,8vw,100px)"><div class="wrap split"><h2 style="font-size:clamp(36px,4.4vw,56px)">Questions</h2><div>{faq}</div></div></section>
{CLOSING}'''
page("pricing.html", "Pricing — Bytevarc", "The Website Starter Package for local businesses, and fixed quotes for WhatsApp, CRM, cloud and DevOps work.", "pricing.html", pr)


# ---------- Kerala landing ----------
from urllib.parse import quote
KWA = f"{WA_LINK}?text=" + quote("Hi Bytevarc, I need a website for my business in Kerala.")
ML_FONT = '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Malayalam:wght@500;700&display=swap" rel="stylesheet">'
KTYPES = [
 ("Homestays & resorts", "Rooms, photos and location on one page, with booking enquiries straight to WhatsApp from guests in India and abroad.", "Room gallery · map · WhatsApp booking"),
 ("Clinics & Ayurveda centres", "Doctors, treatments and timings people can trust, with appointment requests that land on your phone.", "Treatments · timings · appointment form"),
 ("Restaurants & bakeries", "Your menu, photos and order link, so hungry people nearby pick you on Google Maps.", "Menu · Google Maps · order on WhatsApp"),
 ("Textiles, jewellery & shops", "Show new collections and offers, and let customers ask about a piece without walking in.", "Collections · offers · product enquiries"),
 ("Tuition & training centres", "Courses, batches and results in one place, with admission enquiries from parents on WhatsApp.", "Courses · batches · admission form"),
 ("Builders & real estate", "Projects, floor plans and site photos that buyers, including NRIs, can browse before they call.", "Projects · floor plans · site visit requests"),
]
KWHY = [
 ("WhatsApp first", "Kerala customers would rather message than fill a form. Every page has a WhatsApp button that opens a chat with you."),
 ("Malayalam and English", "Your site can be in English, Malayalam or both, so it speaks to every customer you have."),
 ("On Google Maps", "We set up your Google Business profile so people searching nearby see your shop, hours and reviews."),
 ("Reach the Gulf too", "Families abroad book homestays, buy gifts and plan homes from Dubai and Doha. Your site works for them at 2 a.m. their time."),
]
DISTRICTS = ["Thiruvananthapuram","Kollam","Pathanamthitta","Alappuzha","Kottayam","Idukki","Ernakulam","Thrissur","Palakkad","Malappuram","Kozhikode","Wayanad","Kannur","Kasaragod"]
KFAQ = [
 ("Can my website be in Malayalam?", "Yes. We can build it in Malayalam, English, or both with a language switch."),
 ("Do I need to meet you in person?", "No. Most clients work with us over WhatsApp and phone. If you’re near Thrissur, we’re happy to meet."),
 ("What do I need to give you?", "Your business name, logo if you have one, photos, and a few lines about what you offer. We help write the rest."),
 ("How do I pay?", "UPI or bank transfer. The Website Starter Package is ₹4,999 for the first year, hosting included."),
 ("Can I update the site later?", "Yes. Send us changes on WhatsApp, or we can show you how to edit text and photos yourself."),
]
kfaq = "".join(f'<details class="faq"><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in KFAQ)
kwhy = "".join(f'<div><h3>{html.escape(t)}</h3><p>{html.escape(d)}</p></div>' for t, d in KWHY)
kd = "".join(('<li class="home">' if d == "Thrissur" else "<li>") + d + "</li>" for d in DISTRICTS)
kl = page_hero("Websites for Kerala businesses.", "From a homestay in Wayanad to a textile shop in Thrissur, we build websites that bring calls and WhatsApp messages. ₹4,999 for the first year, hosting included.",
 f'<p class="ml" lang="ml">നിങ്ങളുടെ ബിസിനസ്സിന് ഒരു വെബ്സൈറ്റ്. മലയാളത്തിലും ഇംഗ്ലീഷിലും.</p><div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:8px"><a class="btn btn-mint" href="{KWA}">Chat on WhatsApp</a><a class="btn btn-ghost" href="#pricing">See the package</a></div>') + f"""
<section class="band"><div class="wrap split">
<h2 style="font-size:clamp(36px,4.4vw,56px)">Built for how Kerala does business.</h2>
<div class="values">{kwhy}</div>
</div></section>
<section class="band dark"><div class="wrap">
<div class="band-head"><h2>Made for your kind of business.</h2><p>Every site is set up around what your customers come looking for.</p></div>
<div class="stack">{stack(KTYPES)}</div>
</div></section>
<section class="band" id="pricing"><div class="wrap">
<div class="band-head"><h2>One clear price.</h2><p>Everything you need to get online this year. Need WhatsApp automation or bookings too? We’ll quote after a quick chat.</p></div>
{PLANS}</div></section>
<section class="band" style="background:var(--paper)"><div class="wrap split">
<div><h2 style="font-size:clamp(36px,4.4vw,56px)">All 14 districts.</h2><p style="color:var(--ink-2);margin-top:14px;max-width:38ch">Based in Thrissur. Working with businesses across Kerala over WhatsApp and phone.</p></div>
<ul class="districts">{kd}</ul>
</div></section>
<section class="band"><div class="wrap split"><h2 style="font-size:clamp(36px,4.4vw,56px)">Questions</h2><div>{kfaq}</div></div></section>
<section class="closing" data-arc><div class="wrap"><h2>Let’s get your business online.</h2><p lang="ml" class="ml">ഒരു WhatsApp മെസ്സേജ് മതി. ഞങ്ങൾ ഒരു ദിവസത്തിനകം മറുപടി തരാം.</p><p>Send one message. We reply within one working day.</p><div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn btn-mint" href="{KWA}">Chat on WhatsApp</a><a class="btn btn-ghost" href="contact.html">Send an enquiry</a></div></div></section>"""
page("website-kerala.html", "Website design in Kerala from ₹4,999 — Bytevarc, Thrissur", "Websites for Kerala businesses: homestays, clinics, restaurants, shops and more. Malayalam or English, WhatsApp button, Google Maps. ₹4,999 for the first year.", "", kl, extra=ML_FONT)


# ---------- SEO landing pages ----------
from seo_pages import build_seo
SEO_SLUGS = build_seo(page, page_hero, stack, PLANS, WA_LINK, html, quote, ML_FONT)

# ---------- About ----------
ab = page_hero("Small steps. Compounding growth.", "Bytevarc is byte plus arc. Every business grows one digital step at a time: a first website, a smarter WhatsApp, a clean customer list, and one day, cloud that scales.") + '''
<section class="band"><div class="wrap split">
<div class="prose"><h2 style="margin-top:0">Why we started</h2>
<p>Bytevarc was started in Thrissur, Kerala by an engineer who runs cloud and Kubernetes platforms for banking and enterprise clients.</p>
<p>The same engineering that keeps large systems reliable can make a local shop's website faster, its WhatsApp smarter and its customer records safer. So we built one company for both: simple digital setup for local businesses, and serious cloud engineering for teams that need to scale.</p></div>
<div class="values">
<div><h3>Plain talk</h3><p>Clear scope, fixed prices, no jargon.</p></div>
<div><h3>You own it</h3><p>Your domain, your data, your code. Always.</p></div>
<div><h3>Built to last</h3><p>Enterprise-grade engineering at every size.</p></div>
</div></div></section>''' + CLOSING
page("about.html", "About — Bytevarc", "Bytevarc is a Thrissur, Kerala based digital and cloud engineering company.", "about.html", ab)

# ---------- Contact ----------
ct = page_hero("Tell us about your business.", "We reply within one working day with next steps or a fixed quote.") + f'''
<section class="band"><div class="wrap split">
<div class="contact-lines"><h2 style="font-size:clamp(32px,4vw,48px);margin-bottom:8px">Talk to us</h2>
<p>WhatsApp: <a href="{WA_LINK}">+91 94967 70894</a></p><p>Email: <a href="mailto:{EMAIL}">{EMAIL}</a></p><p>Thrissur, Kerala. Working with clients across India.</p></div>
<form class="enquiry" novalidate>
<div class="two"><label class="field">Your name<input name="name" autocomplete="name" required></label><label class="field">Phone or WhatsApp<input name="phone" type="tel" autocomplete="tel" required></label></div>
<label class="field">Business name<input name="business" autocomplete="organization"></label>
<label class="field">What do you need?<select name="need"><option>Website</option><option>WhatsApp automation</option><option>Customer management (CRM)</option><option>Payments or bookings</option><option>Cloud hosting</option><option>Cloud &amp; DevOps</option><option>Not sure yet</option></select></label>
<label class="field">Message<textarea name="message" rows="4"></textarea></label>
<button class="btn btn-primary" type="submit">Send on WhatsApp</button>
<p class="form-note" role="status">This opens WhatsApp with your message ready to send.</p>
</form></div></section>'''
page("contact.html", "Contact — Bytevarc", "Get a free quote for your website, WhatsApp automation, CRM or cloud project.", "contact.html", ct)

# ---------- Privacy ----------
pv = page_hero("Privacy policy", "Last updated: 20 December 2026") + f'''
<section class="band"><div class="wrap"><div class="prose">
<h2>What we collect</h2><p>When you contact us, we receive the details you share: your name, phone or WhatsApp number, business name and message.</p>
<h2>How we use it</h2><p>Only to reply to you and, if you become a client, to deliver our services. We never sell or rent your information.</p>
<h2>Storage and security</h2><p>Your information is kept with trusted providers and protected with reasonable security measures.</p>
<h2>Your choices</h2><p>Email {EMAIL} to see, correct or delete your information at any time.</p>
<h2>Contact</h2><p>Bytevarc, Thrissur, Kerala, India. {EMAIL}</p>
</div></div></section>'''
page("privacy.html", "Privacy policy — Bytevarc", "How Bytevarc collects and uses information.", "", pv)

# ---------- 404 & redirects ----------
page("404.html", "Page not found — Bytevarc", "This page doesn't exist.", "", page_hero("This page doesn't exist.", 'Head back to the <a href="index.html" style="color:#2EE6A6">home page</a>.'))
open(os.path.join(OUT, "_redirects"), "w").write("/enterprise /cloud 301\n/enterprise.html /cloud 301\n")
open(os.path.join(OUT, "robots.txt"), "w").write("User-agent: *\nAllow: /\n\nSitemap: https://bytevarc.in/sitemap.xml\n")
pages = ["", "services", "website-kerala"] + SEO_SLUGS + [ "cloud", "pricing", "about", "contact", "privacy"]
open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{SITE}/{p}</loc><lastmod>2026-12-20</lastmod></url>\n" for p in pages) + "</urlset>\n")
print("built")
