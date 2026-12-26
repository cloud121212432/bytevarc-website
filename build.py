import html, os, time
V = str(int(time.time()))
OUT = os.path.dirname(os.path.abspath(__file__))
WA = "919496770894"  # WhatsApp number with country code, digits only, e.g. 919876543210
WA_LINK = f"https://wa.me/{WA}" if WA else "contact.html"
EMAIL = "services@bytevarc.in"
MARK = '<svg aria-hidden="true" width="34" height="34" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#5B3DF5"/><defs><clipPath id="mof"><rect x="0" y="32" width="64" height="40" transform="rotate(-30 32 32)"/></clipPath></defs><ellipse cx="32" cy="32" rx="25" ry="9" fill="none" stroke="#fff" stroke-width="3.6" transform="rotate(-30 32 32)"/><rect x="20.5" y="20.5" width="23" height="23" rx="6.5" fill="#fff" stroke="#5B3DF5" stroke-width="3"/><g clip-path="url(#mof)"><ellipse cx="32" cy="32" rx="25" ry="9" fill="none" stroke="#5B3DF5" stroke-width="8" transform="rotate(-30 32 32)"/><ellipse cx="32" cy="32" rx="25" ry="9" fill="none" stroke="#fff" stroke-width="3.6" transform="rotate(-30 32 32)"/></g><circle cx="53.6" cy="19.5" r="5.2" fill="#2EE6A6" stroke="#5B3DF5" stroke-width="2"/></svg>'
FAV = "data:image/svg+xml," + MARK.replace('aria-hidden="true" width="34" height="34" ', 'xmlns="http://www.w3.org/2000/svg" ').replace('#', '%23').replace('"', "'")
NAV = [("services.html", "Services"), ("cloud.html", "Cloud"), ("pricing.html", "Pricing"), ("about.html", "About"), ("contact.html", "Contact")]

SITE = "https://moduleorbit.in"
SCHEMA = '{"@context":"https://schema.org","@type":"ProfessionalService","name":"Module Orbit","url":"https://moduleorbit.in","logo":"https://moduleorbit.in/apple-touch-icon.png","image":"https://moduleorbit.in/og.png","email":"services@bytevarc.in","telephone":"+91-9496770894","description":"Websites, WhatsApp automation, customer management and cloud engineering for local businesses and enterprises.","address":{"@type":"PostalAddress","addressLocality":"Thrissur","addressRegion":"Kerala","addressCountry":"IN"},"areaServed":"IN","sameAs":["https://www.instagram.com/bytevarc","https://www.linkedin.com/company/bytevarc"]}'
def head(title, desc, three=True, path="", extra=""):
    url = SITE + "/" + path
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#F5F6FB">
<link rel="icon" href="{FAV}">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Module%20Orbit">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{SCHEMA}</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700;12..96,800&family=Manrope:wght@500;600;700;800&family=Syne:wght@700&family=Noto+Sans+Malayalam:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="styles.css?v={V}">
{extra}</head>'''

def nav(active):
    items = "".join(f'<li><a href="{h}"{" aria-current=\"page\"" if h == active else ""}>{t}</a></li>' for h, t in NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<header class="nav"><div class="wrap">
<a class="brand" href="index.html" aria-label="Module Orbit home">{MARK}<span>module<b>orbit</b></span></a>
<nav aria-label="Main"><button class="menu-btn" aria-expanded="false" aria-controls="menu">Menu</button><ul id="menu">{items}<li><a class="btn btn-primary" href="{WA_LINK}">Chat on WhatsApp</a></li></ul></nav>
</div></header>'''

IG_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'
LI_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3v-11Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.64-1.6-2.64-1.62 0-1.86 1.26-1.86 2.56v4.91h-4v-11Z"/></svg>'
SOCIALS = f'<div class="socials"><a href="https://www.instagram.com/bytevarc" rel="me noopener" target="_blank">{IG_SVG}@bytevarc</a><a href="https://www.linkedin.com/company/bytevarc" rel="me noopener" target="_blank">{LI_SVG}LinkedIn</a></div>'
def foot():
    return f'''<footer><div class="wrap">
<div><a class="brand" href="index.html">{MARK}<span>module<b>orbit</b></span></a><p style="margin-top:14px;max-width:36ch">Websites, WhatsApp automation and cloud engineering for Kerala businesses. Based in Thrissur.</p>
<div class="contact-mini"><a href="{WA_LINK}">WhatsApp: +91 94967 70894</a><a href="mailto:{EMAIL}">{EMAIL}</a></div>{SOCIALS}</div>
<div><h3>What we do</h3><ul><li><a href="website-for-business.html">Business websites</a></li><li><a href="ecommerce-website-kerala.html">Online stores</a></li><li><a href="whatsapp-business-automation.html">WhatsApp automation</a></li><li><a href="samples/">Sample websites</a></li><li><a href="services.html">All services</a></li><li><a href="cloud.html">Cloud &amp; DevOps</a></li><li><a href="pricing.html">Pricing</a></li></ul></div>
<div><h3>Websites for</h3><ul><li><a href="website-kerala.html">Kerala businesses</a></li><li><a href="website-developer-kerala.html">Website developer Kerala</a></li><li><a href="web-design-thrissur.html">Thrissur</a></li><li><a href="web-design-kochi.html">Kochi</a></li><li><a href="clinic-website-kerala.html">Clinics</a></li><li><a href="homestay-website-kerala.html">Homestays</a></li><li><a href="restaurant-website-kerala.html">Restaurants</a></li><li><a href="website-kerala.html#cities">All cities &amp; businesses</a></li></ul></div>
<div><h3>Company</h3><ul><li><a href="about.html">About</a></li><li><a href="contact.html">Contact</a></li><li><a href="privacy.html">Privacy</a></li></ul></div>
<div class="legal"><span>© 2026 Module Orbit · Thrissur, Kerala</span><span>Say it MOD-yool OR-bit</span></div>
</div></footer>
<a class="wa-float" href="{WA_LINK}" aria-label="Chat with Module Orbit on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#fff" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3Z"/></svg></a>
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

CLOSING = f'''<section class="closing on-color"><div class="wrap"><h2>Let’s get your business online.</h2><p class="ml" lang="ml">ഒരു WhatsApp മെസ്സേജ് മതി.</p><p>Tell us about your business. We reply within one working day.</p><div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn btn-mint" href="{WA_LINK}">Chat on WhatsApp</a><a class="btn btn-ghost" href="contact.html">Send an enquiry</a></div></div></section>'''

# ---------- Home ----------
WA_SVG = '<svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 2s.8 2.3.9 2.5c.1.2 1.6 2.5 4 3.5 1.5.6 2 .7 2.8.6.4-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3Z"/></svg>'
def site(theme, name, headline, sub, btn):
    return f'''<div class="site {theme}"><div class="site-bar"><span>{name}</span><i></i></div><div class="site-photo"></div><div class="site-copy"><b>{headline}</b><span>{sub}</span><span class="site-btn">{btn}</span></div><div class="site-rows"><div></div><div></div></div></div>'''

SAMPLES = [
 ("t-home", "Valley View", "Wake up above the clouds.", "3 rooms · Kerala meals · 20 min from Kalpetta", "Book on WhatsApp", "Homestays &amp; resorts", "Rooms, photos and booking enquiries from guests in India and the Gulf.", "samples/homestay"),
 ("t-dent", "Smile Dental", "Gentle care for the whole family.", "Mon–Sat · 9 am to 7 pm · Near the bus stand", "Book appointment", "Clinics &amp; doctors", "Doctors, timings and appointment requests that land on your phone.", "samples/dental-clinic"),
 ("t-bake", "Malabar Bakes", "Fresh from the oven, every morning.", "Cakes · snacks · party orders", "Order on WhatsApp", "Bakeries &amp; restaurants", "Menus, photos and orders, found on Google Maps.", "samples/bakery"),
 ("t-silk", "Kasavu House", "Onam collection is here.", "Set mundu · sarees · kids' wear", "Ask about a piece", "Textiles &amp; shops", "New arrivals and offers customers can ask about on WhatsApp.", "samples/textile-shop"),
]
samples_html = "".join(f'''<a class="sample" href="{href}"><span class="sample-tag">Sample design</span><div class="device">{site(t, n, h, s, b)}</div><h3>{title}</h3><p>{desc}</p><span class="more">Open the live sample</span></a>''' for t, n, h, s, b, title, desc, href in SAMPLES)

ICONS = {
 "web": '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',
 "chat": '<path d="M4 18l1.3-3.9A7.5 7.5 0 1 1 9 18.2Z"/><path d="M9 11h6M9 14h4"/>',
 "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
 "pay": '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h4"/>',
 "pin": '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
 "cart": '<path d="M3 4h2.5l2 11h10l2-8H7"/><circle cx="9.5" cy="19.5" r="1.3"/><circle cx="16.5" cy="19.5" r="1.3"/>',
}
SVC = [
 ("web", "Business websites", "Mobile-first sites that turn visitors into calls and WhatsApp messages.", "website-for-business.html"),
 ("chat", "WhatsApp automation", "Instant replies, catalogues, order updates and broadcasts.", "whatsapp-business-automation.html"),
 ("cart", "Online stores", "Sell with UPI and card payments, without marketplace commission.", "ecommerce-website-kerala.html"),
 ("users", "Customer management", "Every customer, order and follow-up in one simple dashboard.", "services.html"),
 ("pay", "Payments &amp; bookings", "UPI links and online bookings with reminders.", "services.html"),
 ("pin", "Google &amp; local search", "Show up on Google Maps when people nearby search.", "website-kerala.html"),
]
svc_html = "".join(f'<a href="{h}"><span class="ico"><svg viewBox="0 0 24 24" aria-hidden="true">{ICONS[i]}</svg></span><h3>{t}</h3><p>{d}</p></a>' for i, t, d, h in SVC)

HOME_FAQ = [
 ("How much does a website cost?", "The Website Starter Package is ₹4,999 for the first year. That covers design, up to 5 pages, domain setup, SSL, a WhatsApp button and hosting."),
 ("Can my website be in Malayalam?", "Yes. We build in Malayalam, English, or both."),
 ("Do I need to meet you?", "No. Most clients work with us over WhatsApp and phone. If you’re near Thrissur, we’re happy to meet."),
 ("Who owns the website?", "You do. The domain, the content and the code are yours, even if you stop working with us."),
]
home_faq = "".join(f'<details class="faq"><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in HOME_FAQ)

home = f'''<section class="hero"><div class="wrap">
<div>
<h1>Websites that bring you customers on WhatsApp.</h1>
<p class="lede">We build clean, fast websites for Kerala businesses, so people who find you on Google can message you in one tap. ₹4,999 for the first year, hosting included.</p>
<p class="ml" lang="ml">നിങ്ങളുടെ ബിസിനസ്സിന് ഒരു വെബ്സൈറ്റ്. മലയാളത്തിലും ഇംഗ്ലീഷിലും.</p>
<div class="actions"><a class="btn btn-primary" href="{WA_LINK}?text=Hi%20Module%20Orbit%2C%20I%20want%20a%20website%20for%20my%20business.">{WA_SVG}Chat on WhatsApp</a><a class="btn btn-ghost" href="#samples">See sample designs</a></div>
<ul class="assure"><li>Fixed price, agreed up front</li><li>You own your domain and site</li><li>Reply within one working day</li></ul>
</div>
<div class="hero-art" aria-hidden="true">
<div class="phone"><div class="notch"></div><div class="screen">{site("t-home", "Valley View", "Wake up above the clouds.", "3 rooms · Kerala meals · 20 min from Kalpetta", "Book on WhatsApp")}</div></div>
<span class="sample-tag">Sample design</span>
<div class="chat"><div class="chat-head"><span class="wa-dot"><svg viewBox="0 0 24 24"><path fill="#fff" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Z"/></svg></span>New WhatsApp enquiry<small>now</small></div>
<p class="bubble">Hi, saw your website. Is a room free 24–26 Jan for 2 adults?</p>
<p class="bubble">Yes! Sending photos and the rate now 😊</p></div>
</div>
</div></section>

<section class="band white" aria-labelledby="how"><div class="wrap">
<div class="band-head"><h2 id="how">How your website gets you customers.</h2><p>Most customers search on their phone, check your site, then message. We set up every step of that for you.</p></div>
<ol class="journey">
<li><div class="frame" aria-hidden="true"><div class="g-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>dental clinic near me</div><div class="g-result"><small>smiledental.in</small><b>Smile Dental – Family Dentist</b><span>Open today · 9 am to 7 pm · Book an appointment on WhatsApp</span></div></div><h3>They find you on Google</h3><p>Your website and Google Maps profile show up when people nearby search.</p></li>
<li><div class="frame" aria-hidden="true"><div class="mini-browser"><div class="dots"><i></i><i></i><i></i></div>{site("t-dent", "Smile Dental", "Gentle care for the whole family.", "Mon–Sat · 9 am to 7 pm", "Book appointment")}</div></div><h3>They see what you offer</h3><p>Clear services, timings, photos and location. No confusion, no hunting.</p></li>
<li><div class="frame chatframe" aria-hidden="true"><p class="bubble">Hi, can I book a cleaning for Saturday morning?</p><p class="bubble">Yes, 10:30 is free. Shall I book it?</p></div><h3>They message you</h3><p>One tap opens WhatsApp with you. You reply from your phone, as you already do.</p></li>
</ol></div></section>

<section class="band" id="samples" aria-labelledby="sm"><div class="wrap">
<div class="band-head"><h2 id="sm">What your website could look like.</h2><p>Every site is designed around your business, your customers and your photos. These samples show the style for a few Kerala favourites.</p></div>
<div class="samples">{samples_html}</div>
<p class="samples-note">Sample designs made by Module Orbit to show the style. Business names are examples. <a href="samples/" style="color:var(--violet-ink);font-weight:700">See all 6 samples</a></p>
</div></section>

<section class="band white" aria-labelledby="price"><div class="wrap">
<div class="band-head"><h2 id="price">One clear price to get online.</h2><p>No hidden charges. Need WhatsApp automation, a store or a CRM too? We send a fixed quote after a quick chat.</p></div>
{PLANS}</div></section>

<section class="band" aria-labelledby="more"><div class="wrap">
<div class="band-head"><h2 id="more">Need more than a website?</h2><p>We set up the tools that help you reply faster, sell online and keep every customer.</p></div>
<div class="svc-grid">{svc_html}</div>
<div class="cloud-strip"><div><h3>Cloud &amp; DevOps for growing teams</h3><p>AWS, Kubernetes, CI/CD and Terraform, built the way banks run their platforms.</p></div><a class="btn" href="cloud.html">See cloud services</a></div>
</div></section>

<section class="band white" aria-labelledby="who"><div class="wrap founder">
<div><h2 id="who">Built by an engineer, not a sales team.</h2>
<div class="person"><span class="avatar" aria-hidden="true">A</span><div><b>Athul</b><span>Founder, Module Orbit · Thrissur</span></div></div></div>
<div class="founder-copy">
<p>I spend my days running cloud and Kubernetes platforms for banking, enterprise and government clients, where downtime isn’t an option.</p>
<p>Module Orbit brings that same care to local businesses. When you message us, you talk to the person who builds your site.</p>
<ul class="certs"><li>HashiCorp Certified: Terraform Associate</li><li>AWS Certified Cloud Practitioner</li><li>4+ years in cloud engineering</li></ul>
<ul class="promises">
<li><b>Fixed price</b><span>You know the full cost before we start.</span></li>
<li><b>You own it</b><span>Your domain, your content and your code, always.</span></li>
<li><b>Real replies</b><span>WhatsApp answers within one working day.</span></li>
</ul></div>
</div></section>

<section class="band" aria-labelledby="hw"><div class="wrap">
<div class="band-head"><h2 id="hw">From first message to live site.</h2><p>Four simple steps. You stay in the loop on WhatsApp the whole way.</p></div>
{PROCESS}</div></section>

<section class="band white"><div class="wrap split"><h2>Questions</h2><div>{home_faq}</div></div></section>
{CLOSING}'''
page("index.html", "Module Orbit — Website Design in Kerala from ₹4,999 | Websites, WhatsApp & Cloud", "Websites that bring customers on WhatsApp for Kerala businesses. Mobile-first design, Google Maps, hosting included. ₹4,999 for the first year. Based in Thrissur.", "", home)

# ---------- Services ----------
svc = page_hero("Get online. Get organised.", "Everything a local business needs to be found, reply fast and keep every customer, set up and looked after by one team.") + f'''
<section class="band"><div class="wrap">
<div class="band-head"><h2>Services for local businesses</h2><p>Pick one or let us set up the whole thing. Tap a service to see what's included.</p></div>
<div class="tracks"><div class="track"><h3>Be found &amp; get paid</h3>{rows(LOCAL[:3])}</div><div class="track"><h3>Run smoother</h3>{rows(LOCAL[3:])}</div></div>
</div></section>
<section class="band" style="background:var(--paper)"><div class="wrap"><div class="band-head"><h2>How it works.</h2><p>Four steps from first call to launch.</p></div>{PROCESS}</div></section>
{CLOSING}'''
page("services.html", "Services for local businesses — Module Orbit", "Websites, WhatsApp automation, CRM, payments, bookings and local search for shops, clinics and growing businesses.", "services.html", svc)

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
page("cloud.html", "Cloud & DevOps — Module Orbit", "AWS migration, Kubernetes, CI/CD, Terraform, monitoring, and cost and security reviews from Module Orbit.", "cloud.html", cloud)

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
page("pricing.html", "Pricing — Module Orbit", "The Website Starter Package for local businesses, and fixed quotes for WhatsApp, CRM, cloud and DevOps work.", "pricing.html", pr)


# ---------- Kerala landing ----------
from urllib.parse import quote
KWA = f"{WA_LINK}?text=" + quote("Hi Module Orbit, I need a website for my business in Kerala.")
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
DLINK = {"Thiruvananthapuram":"web-design-trivandrum","Ernakulam":"web-design-kochi","Thrissur":"web-design-thrissur","Kottayam":"web-design-kottayam","Malappuram":"web-design-malappuram","Kozhikode":"web-design-kozhikode","Kannur":"web-design-kannur"}
kd = "".join(('<li class="home">' if d == "Thrissur" else "<li>") + (f'<a href="{DLINK[d]}.html" style="color:inherit;text-decoration:none">{d}</a>' if d in DLINK else d) + "</li>" for d in DISTRICTS)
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
<section class="band" style="padding-top:0"><div class="wrap">
<h2 id="cities" style="font-size:clamp(28px,3vw,36px);margin-bottom:20px">Websites by city</h2>
<ul class="districts related"><li><a href="web-design-trivandrum.html">Thiruvananthapuram</a></li><li><a href="web-design-kochi.html">Kochi</a></li><li><a href="web-design-thrissur.html">Thrissur</a></li><li><a href="web-design-kottayam.html">Kottayam</a></li><li><a href="web-design-malappuram.html">Malappuram</a></li><li><a href="web-design-kozhikode.html">Kozhikode</a></li><li><a href="web-design-kannur.html">Kannur</a></li></ul>
<h2 style="font-size:clamp(28px,3vw,36px);margin:40px 0 20px">Websites by business</h2>
<ul class="districts related"><li><a href="restaurant-website-kerala.html">Restaurants &amp; bakeries</a></li><li><a href="clinic-website-kerala.html">Clinics &amp; doctors</a></li><li><a href="homestay-website-kerala.html">Homestays &amp; resorts</a></li><li><a href="real-estate-website-kerala.html">Builders &amp; real estate</a></li><li><a href="tuition-centre-website-kerala.html">Tuition &amp; schools</a></li><li><a href="jewellery-textile-website-kerala.html">Jewellery &amp; textiles</a></li><li><a href="travel-agency-website-kerala.html">Travel agencies</a></li><li><a href="ecommerce-website-kerala.html">Online stores</a></li></ul>
<h2 style="font-size:clamp(28px,3vw,36px);margin:40px 0 20px">Popular questions</h2>
<ul class="districts related"><li><a href="affordable-website-kerala.html">Affordable website</a></li><li><a href="malayalam-website-design.html">Website in Malayalam</a></li><li><a href="google-business-profile-kerala.html">Google Maps listing</a></li><li><a href="whatsapp-business-automation.html">WhatsApp automation</a></li><li><a href="website-developer-kerala.html">Website developer</a></li></ul>
</div></section>

<section class="closing" data-arc><div class="wrap"><h2>Let’s get your business online.</h2><p lang="ml" class="ml">ഒരു WhatsApp മെസ്സേജ് മതി. ഞങ്ങൾ ഒരു ദിവസത്തിനകം മറുപടി തരാം.</p><p>Send one message. We reply within one working day.</p><div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn btn-mint" href="{KWA}">Chat on WhatsApp</a><a class="btn btn-ghost" href="contact.html">Send an enquiry</a></div></div></section>"""
page("website-kerala.html", "Website design in Kerala from ₹4,999 — Module Orbit, Thrissur", "Websites for Kerala businesses: homestays, clinics, restaurants, shops and more. Malayalam or English, WhatsApp button, Google Maps. ₹4,999 for the first year.", "", kl, extra=ML_FONT)


# ---------- SEO landing pages ----------
from seo_pages import build_seo
SEO_SLUGS = build_seo(page, page_hero, stack, PLANS, WA_LINK, html, quote, ML_FONT)

# ---------- About ----------
ab = page_hero("Small steps. Compounding growth.", "Module Orbit means small modules working together around your business: a website, a smarter WhatsApp, a clean customer list, and one day, cloud that scales. You add one module at a time.") + '''
<section class="band"><div class="wrap split">
<div class="prose"><h2 style="margin-top:0">Why we started</h2>
<p>Module Orbit was started in Thrissur, Kerala by an engineer who runs cloud and Kubernetes platforms for banking and enterprise clients.</p>
<p>The same engineering that keeps large systems reliable can make a local shop's website faster, its WhatsApp smarter and its customer records safer. So we built one company for both: simple digital setup for local businesses, and serious cloud engineering for teams that need to scale.</p></div>
<div class="values">
<div><h3>Plain talk</h3><p>Clear scope, fixed prices, no jargon.</p></div>
<div><h3>You own it</h3><p>Your domain, your data, your code. Always.</p></div>
<div><h3>Built to last</h3><p>Enterprise-grade engineering at every size.</p></div>
</div></div></section>''' + CLOSING
page("about.html", "About — Module Orbit", "Module Orbit is a Thrissur, Kerala based digital and cloud engineering company.", "about.html", ab)

# ---------- Contact ----------
ct = page_hero("Tell us about your business.", "We reply within one working day with next steps or a fixed quote.") + f'''
<section class="band"><div class="wrap split">
<div class="contact-lines"><h2 style="font-size:clamp(32px,4vw,48px);margin-bottom:8px">Talk to us</h2>
<p>WhatsApp: <a href="{WA_LINK}">+91 94967 70894</a></p><p>Email: <a href="mailto:{EMAIL}">{EMAIL}</a></p><p>Thrissur, Kerala. Working with clients across India.</p>{SOCIALS}</div>
<form class="enquiry" novalidate>
<div class="two"><label class="field">Your name<input name="name" autocomplete="name" required></label><label class="field">Phone or WhatsApp<input name="phone" type="tel" autocomplete="tel" required></label></div>
<label class="field">Business name<input name="business" autocomplete="organization"></label>
<label class="field">What do you need?<select name="need"><option>Website</option><option>WhatsApp automation</option><option>Customer management (CRM)</option><option>Payments or bookings</option><option>Cloud hosting</option><option>Cloud &amp; DevOps</option><option>Not sure yet</option></select></label>
<label class="field">Message<textarea name="message" rows="4"></textarea></label>
<button class="btn btn-primary" type="submit">Send on WhatsApp</button>
<p class="form-note" role="status">This opens WhatsApp with your message ready to send.</p>
</form></div></section>'''
page("contact.html", "Contact — Module Orbit", "Get a free quote for your website, WhatsApp automation, CRM or cloud project.", "contact.html", ct)

# ---------- Privacy ----------
pv = page_hero("Privacy policy", "Last updated: 20 December 2026") + f'''
<section class="band"><div class="wrap"><div class="prose">
<h2>What we collect</h2><p>When you contact us, we receive the details you share: your name, phone or WhatsApp number, business name and message.</p>
<h2>How we use it</h2><p>Only to reply to you and, if you become a client, to deliver our services. We never sell or rent your information.</p>
<h2>Storage and security</h2><p>Your information is kept with trusted providers and protected with reasonable security measures.</p>
<h2>Your choices</h2><p>Email {EMAIL} to see, correct or delete your information at any time.</p>
<h2>Contact</h2><p>Module Orbit, Thrissur, Kerala, India. {EMAIL}</p>
</div></div></section>'''
page("privacy.html", "Privacy policy — Module Orbit", "How Module Orbit collects and uses information.", "", pv)

# ---------- 404 & redirects ----------
page("404.html", "Page not found — Module Orbit", "This page doesn't exist.", "", page_hero("This page doesn't exist.", 'Head back to the <a href="index.html" style="color:#2EE6A6">home page</a>.'))
open(os.path.join(OUT, "_redirects"), "w").write("/enterprise /cloud 301\n/enterprise.html /cloud 301\n")
open(os.path.join(OUT, "robots.txt"), "w").write("User-agent: *\nAllow: /\n\nSitemap: https://moduleorbit.in/sitemap.xml\n")
pages = ["", "services", "website-kerala"] + SEO_SLUGS + [ "cloud", "pricing", "about", "contact", "privacy"]
open(os.path.join(OUT, "sitemap.xml"), "w").write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + "".join(f"<url><loc>{SITE}/{p}</loc><lastmod>2026-12-20</lastmod></url>\n" for p in pages) + f"<url><loc>{SITE}/samples/</loc><lastmod>2026-12-20</lastmod></url>\n</urlset>\n")
print("built")
