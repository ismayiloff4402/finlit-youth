#!/usr/bin/env node
/*
  Search-engine build step for the FINLIT Youth site.

  What it does (all inside index.html, between the SEO markers, plus two files):
  - head: canonical link, Open Graph / social tags, and structured data
    (WebSite + Organization) built from content/settings.js
  - body: a plain-HTML copy of the homepage in English and Azerbaijani, so search
    engines that do not run JavaScript still see real text. app.js replaces it as
    soon as the page loads, so visitors never see it.
  - sitemap.xml and robots.txt

  Run after changing settings.js (name, email, Instagram, siteUrl), the homepage
  text in strings.js, or the guides:
      node tools/build-seo.js
*/
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
global.window = {};
for (const f of ["settings", "strings", "guides"]) require(path.join(root, "content", f + ".js"));
const SET = window.FY_SETTINGS, STR = window.FY_STRINGS, GUIDES = window.FY_GUIDES, CATS = window.FY_CATEGORIES;

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const site = (SET.siteUrl || "").replace(/\/+$/, "");
if (!/^https:\/\//.test(site)) { console.error("settings.js: siteUrl must start with https://"); process.exit(1); }
const home = site + "/";
const today = new Date().toISOString().slice(0, 10);
const t = (l, k, v) => { let s = STR[l][k] ?? STR.en[k]; if (v && typeof s === "string") s = s.replace(/\{(\w+)\}/g, (_, x) => v[x] ?? ""); return s; };
const sorted = GUIDES.slice().sort((a, b) => a.order - b.order);

/* ---------- head ---------- */
const ld = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite", "@id": home + "#website", url: home, name: SET.name,
      alternateName: [SET.name + " Azerbaijan", SET.instagram && SET.instagram.handle ? SET.instagram.handle.replace(/^@/, "") : null].filter(Boolean),
      description: t("en", "meta.desc"), inLanguage: ["en", "az"], publisher: { "@id": home + "#organization" },
    },
    Object.assign(
      {
        "@type": "Organization", "@id": home + "#organization", name: SET.name, url: home,
        logo: { "@type": "ImageObject", url: site + "/images/logo.png", width: 512, height: 512 },
        image: site + "/images/og.png",
        description: t("en", "meta.desc"),
        slogan: t("en", "hero.tagline"),
        areaServed: { "@type": "Country", name: "Azerbaijan" },
        address: { "@type": "PostalAddress", addressLocality: "Baku", addressCountry: "AZ" },
        knowsAbout: ["Financial literacy", "Budgeting", "Saving", "Banking", "Compound interest", "Investing", "Entrepreneurship"],
      },
      SET.founder ? { founder: { "@type": "Person", name: SET.founder } } : {},
      SET.email ? { email: SET.email } : {},
      SET.instagram && SET.instagram.url ? { sameAs: [SET.instagram.url] } : {}
    ),
  ],
};
const head = [
  '<link rel="canonical" href="' + esc(home) + '">',
  '<meta name="robots" content="index, follow, max-image-preview:large">',
  '<meta property="og:site_name" content="' + esc(SET.name) + '">',
  '<meta property="og:url" content="' + esc(home) + '">',
  '<meta property="og:image" content="' + esc(site + "/images/og.png") + '">',
  '<meta property="og:image:width" content="1200">',
  '<meta property="og:image:height" content="630">',
  '<meta property="og:image:alt" content="' + esc(t("en", "meta.title")) + '">',
  '<meta property="og:locale" content="en_GB">',
  '<meta property="og:locale:alternate" content="az_AZ">',
  '<meta name="twitter:card" content="summary_large_image">',
  '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + "</script>",
].join("\n");

/* ---------- body: static homepage copy ---------- */
const four = [["learn", "learn"], ["mentor", "mentorship"], ["events", "events"], ["tools", "tools"]];
function block(l) {
  const h = [];
  const H = l === "en" ? "h1" : "h2";
  h.push("<" + H + ">" + esc(SET.name) + " — " + esc(t(l, "meta.title").split("—").pop().trim()) + "</" + H + ">");
  h.push("<p><strong>" + esc(t(l, "hero.tagline")) + "</strong></p>");
  h.push("<p>" + esc(t(l, "hero.title")) + " " + esc(t(l, "hero.lead")) + "</p>");
  h.push("<h2>" + esc(t(l, "four.title")) + "</h2><p>" + esc(t(l, "four.lead")) + "</p><ul>");
  for (const [k, href] of four) h.push('<li><a href="#' + href + '"><strong>' + esc(t(l, "four." + k + ".t")) + "</strong></a>: " + esc(t(l, "four." + k + ".d")) + "</li>");
  h.push("</ul>");
  h.push("<h2>" + esc(t(l, "four.learn.t")) + "</h2>");
  for (const c of CATS) {
    const gs = sorted.filter((g) => g.category === c.slug);
    if (!gs.length) continue;
    h.push("<h3>" + esc((c[l] || c.en).title) + "</h3><ul>");
    for (const g of gs) h.push('<li><a href="#guide-' + esc(g.slug) + '">' + esc((g[l] || g.en).title) + "</a>: " + esc((g[l] || g.en).summary) + "</li>");
    h.push("</ul>");
  }
  h.push("<h2>" + esc(t(l, "about.title")) + "</h2>");
  h.push("<p>" + esc(t(l, "about.mission.t")) + ": " + esc(t(l, "about.mission.d")) + "</p>");
  h.push("<p>" + esc(t(l, "about.story1", { founder: SET.founder })) + "</p>");
  h.push("<h2>" + esc(t(l, "contact.title")) + "</h2><p>" + esc(t(l, "contact.lead")) + " " + esc(t(l, "contact.based")) + ".</p><p>");
  const links = [];
  if (SET.email) links.push('<a href="mailto:' + esc(SET.email) + '">' + esc(SET.email) + "</a>");
  if (SET.instagram && SET.instagram.url) links.push('<a href="' + esc(SET.instagram.url) + '">Instagram ' + esc(SET.instagram.handle) + "</a>");
  h.push(links.join(" · ") + "</p>");
  return h.join("\n");
}
const body = '<div class="wrap band seo-static">\n<section lang="en">\n' + block("en") + '\n</section>\n<section lang="az">\n' + block("az") +
  "\n</section>\n<p><em>The budget planner, calculators and quiz need JavaScript. / Büdcə planlayıcısı, kalkulyatorlar və test üçün JavaScript lazımdır.</em></p>\n</div>";

/* ---------- write ---------- */
const file = path.join(root, "index.html");
let html = fs.readFileSync(file, "utf8");
const put = (name, content) => {
  const re = new RegExp("<!-- SEO:" + name + " -->[\\s\\S]*?<!-- /SEO:" + name + " -->");
  if (!re.test(html)) { console.error("index.html: missing <!-- SEO:" + name + " --> markers"); process.exit(1); }
  html = html.replace(re, () => "<!-- SEO:" + name + " -->\n" + content + "\n<!-- /SEO:" + name + " -->");
};
put("head", head);
put("body", body);
fs.writeFileSync(file, html);

fs.writeFileSync(path.join(root, "sitemap.xml"),
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>' + esc(home) + "</loc>\n    <lastmod>" + today + "</lastmod>\n  </url>\n</urlset>\n");
fs.writeFileSync(path.join(root, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: " + site + "/sitemap.xml\n");
console.log("SEO updated for " + home);
