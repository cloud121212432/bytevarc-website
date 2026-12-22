// Serves bytevarc.in/sites/<name>/ on <name>.bytevarc.in
const SITES = new Set(["homestay", "dental", "physio", "bakery", "textiles", "furniture", "restaurant", "jewellery", "salon", "mobile", "gym", "grocery", "tuition", "builder"].flatMap(n => [n, n + "2", n + "3"]));

export async function onRequest(ctx) {
  const url = new URL(ctx.request.url);
  const host = url.hostname.toLowerCase();
  const sub = host.endsWith(".bytevarc.in") ? host.slice(0, -".bytevarc.in".length) : "";
  if (!SITES.has(sub)) return ctx.next();

  const prefix = "/sites/" + sub;
  const target = new URL(url);
  target.pathname = prefix + url.pathname;
  const res = await ctx.env.ASSETS.fetch(new Request(target, ctx.request));

  // Keep redirects (e.g. /rooms.html -> /rooms) on the subdomain's own paths
  if (res.status >= 300 && res.status < 400) {
    const loc = res.headers.get("Location");
    if (loc) {
      const l = new URL(loc, target);
      if (l.pathname.startsWith(prefix)) l.pathname = l.pathname.slice(prefix.length) || "/";
      l.hostname = host;
      return Response.redirect(l.toString(), res.status);
    }
  }
  if (res.status === 404) {
    return Response.redirect("https://" + host + "/", 302);
  }
  return res;
}
