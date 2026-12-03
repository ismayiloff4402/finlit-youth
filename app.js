/* FINLIT Youth website. Content lives in /content; this file renders it. */
{
const SET = window.FY_SETTINGS, STR = window.FY_STRINGS, CATS = window.FY_CATEGORIES, GUIDES = window.FY_GUIDES;
const QUIZ = window.FY_QUIZ, EVENTS = window.FY_EVENTS || [], TEAM = window.FY_TEAM || [];
const MENTORS = (window.FY_MENTORS || []).filter((m) => m && m.confirmed === true);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* ---------------- language ---------------- */
let lang = (() => {
  const q = new URLSearchParams(location.search).get("lang");
  if (q === "en" || q === "az") return q;
  const saved = store.get("fy-lang");
  if (saved === "en" || saved === "az") return saved;
  if (SET.defaultLanguage === "en" || SET.defaultLanguage === "az") return SET.defaultLanguage;
  return (navigator.language || "").toLowerCase().startsWith("az") ? "az" : "en";
})();
const t = (k, v) => { let s = (STR[lang] && STR[lang][k]) ?? STR.en[k] ?? k; if (v && typeof s === "string") s = s.replace(/\{(\w+)\}/g, (_, x) => (v[x] ?? "")); return s; };
const L = (o) => (o == null ? "" : typeof o === "object" && !Array.isArray(o) ? (o[lang] ?? o.en ?? "") : o);
const locale = () => (lang === "az" ? "az-AZ" : "en-GB");
// Own number formatting, so Azerbaijani looks right in every browser: 1 234,5 (az) / 1,234.5 (en)
const fmt = (v, dec) => {
  if (!Number.isFinite(v)) return "—";
  const neg = v < 0, r = dec ? Math.round(Math.abs(v) * 100) / 100 : Math.round(Math.abs(v));
  let [i, f] = r.toFixed(dec ? 2 : 0).split(".");
  if (f) f = f.replace(/0+$/, "");
  i = i.replace(/\B(?=(\d{3})+(?!\d))/g, lang === "az" ? " " : ",");
  return (neg ? "−" : "") + i + (f ? (lang === "az" ? "," : ".") + f : "");
};
const AZN = (v, d) => fmt(v, d) + " AZN";
const plural = (n, one, many) => n + " " + (n === 1 ? t(one) : t(many));
const fmtMonths = (m) => { const y = Math.floor(m / 12), r = m % 12, p = []; if (y) p.push(plural(y, "unit.year", "unit.years")); if (r || !y) p.push(plural(r, "unit.month", "unit.months")); return p.join(" "); };
const MONTHS = { en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], az: ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"] };
const monthName = (n) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return MONTHS[lang][d.getMonth()] + " " + d.getFullYear(); };
const num = (v) => { const n = parseFloat(String(v).replace(/[\s,]/g, "")); return Number.isFinite(n) ? Math.max(0, n) : 0; };
const nice = (max, ticks = 4) => { if (max <= 0) return { max: 100, step: 25 }; const rough = max / ticks, mag = Math.pow(10, Math.floor(Math.log10(rough))), n = rough / mag; const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * mag; return { max: Math.ceil(max / step) * step, step }; };
const compact = (n) => (Math.abs(n) >= 1e6 ? +(n / 1e6).toFixed(1) + "M" : Math.abs(n) >= 1e4 ? Math.round(n / 1000) + "K" : fmt(n));

/* ---------------- graphics ---------------- */
const ico = (p, s = 22) => '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>";
const I = {
  wallet: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 14.5h2"/>',
  cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h10.2L20 8H6.2"/>',
  bank: '<path d="M3 10l9-6 9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  growth: '<path d="M4 19h16M6 16l4-5 3 3 5-7"/><path d="M14 7h4v4"/>',
  chart: '<path d="M5 20V11M11 20V5M17 20v-7M3 20h18"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  signpost: '<path d="M12 3v18M5 6h11l3 3-3 3H5zM19 14H8l-3 3 3 3h11z"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.5 1 2.5h6c0-1 .2-1.7 1-2.5A6 6 0 0 0 12 3z"/>',
  insta: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor" stroke="none"/>',
  arrow: '<path d="M7 17 17 7M8 7h9v9"/>',
  trash: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  pin: '<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
};
const EMBLEM = '<svg viewBox="0 0 48 48" width="40" height="40" aria-hidden="true"><circle cx="24" cy="24" r="23.5" fill="#0F1C36"/><circle cx="24" cy="24" r="20.6" fill="none" stroke="#C9A04A" stroke-width="1.3"/><rect x="17.2" y="21.5" width="3.4" height="6.5" rx=".4" fill="#fff"/><rect x="22.3" y="18.3" width="3.4" height="9.7" rx=".4" fill="#fff"/><rect x="27.4" y="15" width="3.4" height="13" rx=".4" fill="#fff"/><path d="M13.6 21.2 19 17.4l4.4 1.2 9.2-7.2" fill="none" stroke="#C9A04A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M29.4 11.1 33 11l-.2 3.6" fill="none" stroke="#C9A04A" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M11.5 30.2C16 28.6 20.4 29 24 31.4c3.6-2.4 8-2.8 12.5-1.2v3c-4.5-1.4-8.9-1-12.5 1.4-3.6-2.4-8-2.8-12.5-1.4z" fill="#C9A04A"/></svg>';
const ART = {
  learn: '<svg viewBox="0 0 220 140" aria-hidden="true"><ellipse cx="110" cy="128" rx="78" ry="6" fill="#0f1c36" opacity=".07"/><path d="M30 104c26-10 54-8 80 6 26-14 54-16 80-6v14c-26-10-54-8-80 6-26-14-54-16-80-6z" fill="#c9a04a"/><path d="M36 100V40c24-8 50-6 74 6v60c-24-12-50-14-74-6z" fill="#fff" stroke="#e1e5ec"/><path d="M184 100V40c-24-8-50-6-74 6v60c24-12 50-14 74-6z" fill="#fff" stroke="#e1e5ec"/><g fill="#0f1c36"><rect x="128" y="74" width="10" height="20" rx="2"/><rect x="144" y="62" width="10" height="32" rx="2"/><rect x="160" y="48" width="10" height="46" rx="2" fill="#2d4f96"/></g><path d="M126 66l16-12 10 6 20-18" fill="none" stroke="#c9a04a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M164 41h9v9" fill="none" stroke="#c9a04a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g stroke="#cfd6e2" stroke-width="3" stroke-linecap="round"><path d="M50 56h44M50 68h44M50 80h30"/></g></svg>',
  mentor: '<svg viewBox="0 0 220 140" aria-hidden="true"><ellipse cx="110" cy="128" rx="78" ry="6" fill="#0f1c36" opacity=".07"/><circle cx="70" cy="64" r="16" fill="#0f1c36"/><path d="M40 120c0-20 13-34 30-34s30 14 30 34z" fill="#0f1c36"/><circle cx="150" cy="70" r="14" fill="#c9a04a"/><path d="M124 120c0-18 12-30 26-30s26 12 26 30z" fill="#c9a04a"/><rect x="88" y="18" width="62" height="34" rx="10" fill="#fff" stroke="#e1e5ec"/><path d="M100 52l-6 10 14-10" fill="#fff" stroke="#e1e5ec" stroke-linejoin="round"/><g stroke="#2d4f96" stroke-width="3" stroke-linecap="round"><path d="M99 30h40M99 40h26"/></g><path d="M88 70h44" stroke="#aab4c8" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/><circle cx="186" cy="34" r="4" fill="#c9a04a"/><circle cx="34" cy="36" r="3" fill="#2d4f96"/></svg>',
  events: '<svg viewBox="0 0 220 140" aria-hidden="true"><ellipse cx="110" cy="128" rx="78" ry="6" fill="#0f1c36" opacity=".07"/><rect x="50" y="22" width="120" height="100" rx="12" fill="#fff" stroke="#e1e5ec"/><path d="M50 34a12 12 0 0 1 12-12h96a12 12 0 0 1 12 12v12H50z" fill="#0f1c36"/><g fill="#0f1c36"><rect x="76" y="14" width="6" height="16" rx="3"/><rect x="138" y="14" width="6" height="16" rx="3"/></g><g fill="#dfe4ec">' + [0, 1, 2, 3, 4].map((c) => [0, 1, 2].map((r) => '<rect x="' + (64 + c * 20) + '" y="' + (58 + r * 20) + '" width="12" height="12" rx="3"/>').join("")).join("") + '</g><circle cx="110" cy="84" r="11" fill="none" stroke="#c9a04a" stroke-width="3"/><rect x="104" y="78" width="12" height="12" rx="3" fill="#c9a04a"/><path d="M182 56c-9 0-16 7-16 16 0 12 16 26 16 26s16-14 16-26c0-9-7-16-16-16z" fill="#2d4f96"/><circle cx="182" cy="72" r="5" fill="#fff"/></svg>',
  tools: '<svg viewBox="0 0 220 140" aria-hidden="true"><ellipse cx="110" cy="128" rx="78" ry="6" fill="#0f1c36" opacity=".07"/><rect x="42" y="18" width="98" height="106" rx="14" fill="#0f1c36"/><rect x="52" y="30" width="78" height="30" rx="6" fill="#172a4d"/><text x="122" y="51" text-anchor="end" font-family="Georgia,serif" font-size="16" fill="#c9a04a">1 360</text><g fill="#253b66">' + [0, 1, 2].map((r) => [0, 1, 2].map((c) => '<rect x="' + (54 + c * 26) + '" y="' + (70 + r * 16) + '" width="20" height="10" rx="3"/>').join("")).join("") + '</g><rect x="106" y="102" width="20" height="10" rx="3" fill="#c9a04a"/><rect x="128" y="46" width="70" height="62" rx="12" fill="#fff" stroke="#e1e5ec"/><g><rect x="140" y="82" width="9" height="16" rx="2" fill="#2d4f96"/><rect x="154" y="72" width="9" height="26" rx="2" fill="#2d4f96"/><rect x="168" y="62" width="9" height="36" rx="2" fill="#2d4f96"/><rect x="168" y="62" width="9" height="12" rx="2" fill="#c9a04a"/><rect x="154" y="72" width="9" height="7" rx="2" fill="#c9a04a"/></g></svg>'
};
const guideIcon = (g, s = 22) => ico(I[g.icon] || I.wallet, s);
const catOf = (slug) => CATS.find((c) => c.slug === slug) || CATS[0];
const minRead = (g) => t("minRead", { n: L(g).minutes });
const level = (g) => t("level." + g.level);
const initials = (n) => n.split(/\s+/).map((p) => p[0]).slice(0, 2).join("");
const list = (arr, cls = "") => '<ul class="list ' + cls + '">' + arr.map((x) => '<li><span class="dot"></span><span>' + esc(x) + "</span></li>").join("") + "</ul>";
const surveyUrl = () => SET.surveyUrl || "";
const ext = (href) => ' href="' + esc(href) + '" target="_blank" rel="noopener noreferrer"';

/* ---------------- views ---------------- */
function gcard(g) {
  const c = catOf(g.category);
  return '<a class="gcard" style="--c:' + c.color + '" href="#guide-' + g.slug + '"><span class="gico">' + guideIcon(g) + '</span><span class="cat">' + esc(L(c).title) + "</span><h3>" + esc(L(g).title) + "</h3><p>" + esc(L(g).summary) + '</p><span class="meta">' + esc(level(g)) + "<i></i>" + esc(minRead(g)) + "</span></a>";
}

function viewHome() {
  const tiles = [["learn", "learn", "#learn"], ["mentor", "mentor", "#mentorship"], ["events", "events", "#events"], ["tools", "tools", "#tools"]];
  const feat = ["budgeting", "compound-interest", "inflation-and-purchasing-power"].map((s) => GUIDES.find((g) => g.slug === s)).filter(Boolean);
  const founder = TEAM[0];
  const cl = t("contact.list");
  return '<div class="view">' +
  '<section class="hero dark"><div class="wrap"><div class="cols"><div>' +
    '<p class="tagline rise">' + esc(t("hero.tagline")) + '</p><h1 class="rise" style="animation-delay:.08s">' + esc(t("hero.title")) + '</h1><p class="lead rise" style="animation-delay:.16s">' + esc(t("hero.lead")) + "</p>" +
    '<div class="ctas rise" style="animation-delay:.22s"><a class="btn btn-gold" href="#learn">' + esc(t("hero.cta1")) + '</a><a class="btn btn-ghost" href="#events">' + esc(t("hero.cta2")) + '</a><a class="link" style="color:#fff;margin-left:6px" href="#apply">' + esc(t("hero.cta3")) + "</a></div></div>" +
    '<div class="allow rise" style="animation-delay:.25s"><h2>' + esc(t("allow.title")) + '</h2><p class="muted" style="margin-top:8px">' + esc(t("allow.sub")) + "</p>" +
      '<div style="margin-top:26px"><div class="row"><label for="a-save" style="font-size:14px;font-weight:600">' + esc(t("allow.save")) + '</label><output id="a-out" for="a-save" class="amt nums"></output></div><input id="a-save" type="range" min="0" max="50" step="5" value="' + A.save + '"></div>' +
      '<div class="split" aria-hidden="true"><div style="width:50%;background:#3a5283"></div><div id="a-w" style="background:rgba(170,180,200,.75)"></div><div id="a-s" style="background:var(--gold)"></div></div>' +
      '<dl class="legend"><div><span class="sw" style="background:#3a5283"></span><dt>' + esc(t("g.needs")) + '</dt><dd class="nums">50</dd></div><div><span class="sw" style="background:rgba(170,180,200,.75)"></span><dt>' + esc(t("g.wants")) + '</dt><dd class="nums" id="a-wv"></dd></div><div><span class="sw" style="background:var(--gold)"></span><dt>' + esc(t("g.savings")) + '</dt><dd class="nums" id="a-sv"></dd></div></dl>' +
      '<dl class="ledger" id="a-ledger">' + [0, 1, 2].map((i) => '<div><div class="row"><dt>' + esc(t("allow.r" + (i + 1))) + '</dt><dd class="nums"></dd></div><div class="bar" aria-hidden="true"><i style="animation-delay:' + (0.6 + i * 0.12) + 's"></i></div></div>').join("") + "</dl>" +
      '<p class="muted" style="font-size:14px;margin-top:16px">' + esc(t("allow.note")) + ' <a class="link" style="color:#fff;text-underline-offset:4px" href="#tools-compound">' + esc(t("allow.try")) + "</a></p></div></div>" +
    '<div class="facts"><div><b class="nums">' + GUIDES.length + "</b><span>" + esc(t("facts.guides")) + '</span></div><div><b class="nums">4</b><span>' + esc(t("facts.tools")) + '</span></div><div><b class="nums">2</b><span>' + esc(t("facts.langs")) + "</span></div><div><b>" + esc(t("facts.workshopWhen")) + "</b><span>" + esc(t("facts.workshop")) + "</span></div></div>" +
  "</div></section>" +

  '<section class="band"><div class="wrap"><div class="head"><div><h2 class="h2">' + esc(t("four.title")) + '</h2><p class="muted">' + esc(t("four.lead")) + '</p></div></div><div class="four">' +
    tiles.map(([k, a, href]) => '<a class="tile" href="' + href + '"><span class="art">' + ART[a] + '</span><span class="body"><h3>' + esc(t("four." + k + ".t")) + "</h3><p>" + esc(t("four." + k + ".d")) + "</p>" + list(t("four." + k + ".b"), "muted") + '<span class="go"><span class="link">' + esc(t("four." + k + ".go")) + "</span></span></span></a>").join("") +
  "</div></div></section>" +

  '<section class="band paper"><div class="wrap"><div class="head"><div><h2 class="h2">' + esc(t("feat.title")) + '</h2><p class="muted">' + esc(t("feat.lead")) + '</p></div><a class="btn btn-line" href="#learn">' + esc(t("feat.all")) + '</a></div><div class="gcards">' + feat.map(gcard).join("") + "</div></div></section>" +

  '<section class="band" id="about"><div class="wrap split2"><div><h2 class="h2">' + esc(t("about.title")) + '</h2><h3 class="h3" style="margin-top:32px">' + esc(t("about.mission.t")) + '</h3><p class="muted" style="margin-top:8px;font-size:18px">' + esc(t("about.mission.d")) + '</p><h3 class="h3" style="margin-top:28px">' + esc(t("about.vision.t")) + '</h3><p class="muted" style="margin-top:8px;font-size:18px">' + esc(t("about.vision.d")) + "</p></div>" +
    '<div class="story"><p>' + esc(t("about.story1", { founder: SET.founder })) + "</p><p>" + esc(t("about.story2")) + '</p><p class="muted">' + esc(t("about.story3")) + "</p>" +
    '<div style="display:grid;gap:18px;margin-top:32px">' + TEAM.map((m) => '<div class="person">' + (m.photo ? '<img class="mono" src="' + esc(m.photo) + '" alt="">' : '<div class="mono" aria-hidden="true">' + esc(initials(m.name)) + "</div>") + '<div><h3 style="font-size:22px">' + esc(m.name) + '</h3><p style="color:var(--gold-deep);font-weight:600;margin-top:2px">' + esc(L(m.role)) + "</p></div></div>").join("") +
    '<p class="muted" style="font-family:var(--sans);font-size:16px">' + esc(t("about.join")) + ' <a class="link" href="#contact">' + esc(t("about.joinLink")) + "</a></p></div></div></div></section>" +

  '<section class="band paper"><div class="wrap split2"><div><h2 class="h2">' + esc(t("road.title")) + '</h2><p class="muted" style="margin-top:14px;font-size:18px;max-width:40ch">' + esc(t("road.lead")) + '</p></div><ol class="road">' +
    [1, 2, 3, 4].map((i) => '<li class="' + (i === 1 ? "now" : "") + '"><span class="num">' + i + '</span><span class="when">' + esc(t("road." + i + ".w")) + '</span><div class="body"><h3>' + esc(t("road." + i + ".t")) + "</h3><p>" + esc(t("road." + i + ".d")) + "</p></div></li>").join("") +
  "</ol></div></section>" +

  '<section class="band" style="padding-bottom:0"><div class="wrap"><div class="panel dark" style="display:flex;flex-wrap:wrap;gap:28px;align-items:center;justify-content:space-between"><div style="display:flex;gap:22px;align-items:center"><span style="flex:none">' + EMBLEM.replace('width="40" height="40"', 'width="72" height="72"') + '</span><div><h2 class="h2">' + esc(t("insta.title")) + '</h2><p class="muted" style="margin-top:10px;font-size:18px;max-width:52ch">' + esc(t("insta.lead")) + '</p></div></div><a class="btn btn-gold"' + ext(SET.instagram.url) + ">" + ico(I.insta, 18) + esc(t("insta.btn", { handle: SET.instagram.handle })) + "</a></div></div></section>" +

  '<section class="band" id="contact"><div class="wrap split2"><div><h2 class="h2">' + esc(t("contact.title")) + '</h2><p class="muted" style="margin-top:14px;font-size:18px">' + esc(t("contact.lead")) + '</p><ul class="list" style="margin-top:28px;gap:18px">' +
    cl.map((c) => '<li><span class="dot"></span><span><b>' + esc(c[0]) + '</b><br><span class="muted">' + esc(c[1]) + "</span></span></li>").join("") + "</ul>" +
    '<div style="display:grid;gap:12px;margin-top:30px"><a class="btn btn-line" style="justify-self:start"' + ext(SET.instagram.url) + ">" + ico(I.insta, 18) + esc(SET.instagram.handle) + "</a>" +
    (SET.email ? '<a class="btn btn-line" style="justify-self:start" href="mailto:' + esc(SET.email) + '">' + ico(I.mail, 18) + esc(SET.email) + "</a>" : "") +
    '<p class="muted" style="display:flex;gap:8px;align-items:center;font-size:15px">' + ico(I.pin, 18) + esc(t("contact.based")) + "</p></div></div>" +
    '<div class="card">' + contactForm() + "</div></div></section></div>";
}

function contactForm() {
  return '<form class="form" data-form="contact" novalidate><p class="hp"><label>Leave empty <input name="company_website" tabindex="-1" autocomplete="off"></label></p>' +
    '<div class="f2"><label class="l">' + esc(t("f.name")) + '<input class="in" name="name" required autocomplete="name"></label><label class="l">' + esc(t("f.email")) + '<input class="in" name="email" type="email" required autocomplete="email"></label></div>' +
    '<div class="f2"><label class="l">' + esc(t("f.as")) + '<select class="in" name="role" required><option value="" disabled selected>' + esc(t("f.choose")) + "</option>" + t("f.roles").map((r, i) => '<option value="' + esc(STR.en["f.roles"][i]) + '">' + esc(r) + "</option>").join("") + "</select></label>" +
    '<label class="l">' + esc(t("f.org")) + " <span>" + esc(t("f.optional")) + '</span><input class="in" name="organisation" autocomplete="organization"></label></div>' +
    '<label class="l">' + esc(t("f.message")) + '<textarea class="in" name="message" required rows="6"></textarea></label><div class="fstatus" aria-live="polite"></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center"><button class="btn btn-ink" type="submit">' + esc(t("f.send")) + '</button><span class="muted" style="font-size:14px">' + esc(t("f.privacy")) + "</span></div></form>";
}

function viewLearn() {
  return '<div class="view"><section class="intro"><div class="wrap"><h1>' + esc(t("learn.title")) + '</h1><p class="lead">' + esc(t("learn.lead")) + '</p><nav class="chips" aria-label="Topics">' +
    CATS.map((c) => '<a class="chip" href="#cat-' + c.slug + '"><i style="background:' + c.color + '"></i>' + esc(L(c).title) + "</a>").join("") + "</nav></div></section>" +
    '<div class="band"><div class="wrap">' + CATS.map((c) => {
      const gs = GUIDES.filter((g) => g.category === c.slug);
      return gs.length ? '<section class="catsec" id="cat-' + c.slug + '"><div class="head" style="margin-bottom:32px"><div><h2 class="h2">' + esc(L(c).title) + '</h2><p class="muted">' + esc(L(c).description) + '</p></div></div><div class="gcards">' + gs.map(gcard).join("") + "</div></section>" : "";
    }).join("") + "</div></div>" +
    '<section class="paper" style="padding:56px 0"><div class="wrap head" style="margin:0"><div><h2 class="h3" style="font-size:28px">' + esc(t("learn.practice.t")) + '</h2><p class="muted">' + esc(t("learn.practice.d")) + '</p></div><a class="btn btn-ink" href="#tools">' + esc(t("learn.practice.btn")) + "</a></div></section></div>";
}

function viewGuide(slug) {
  const i = GUIDES.findIndex((g) => g.slug === slug), g = GUIDES[i], G = L(g), c = catOf(g.category), next = GUIDES[(i + 1) % GUIDES.length];
  document.title = G.title + " | FINLIT Youth";
  return '<article class="view"><section class="intro" style="padding-bottom:56px"><div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="#learn">' + esc(t("learn.title")) + '</a><span aria-hidden="true">/</span><a href="#cat-' + c.slug + '">' + esc(L(c).title) + "</a></nav>" +
    '<span class="gico" style="--c:' + c.color + ';margin-bottom:20px">' + guideIcon(g) + "</span><h1>" + esc(G.title) + '</h1><p class="lead">' + esc(G.summary) + '</p><p class="meta">' + esc(level(g)) + "<i></i>" + esc(minRead(g)) + "</p></div></section>" +
    '<div class="band" style="padding-top:56px"><div class="wrap guide-body"><div><div class="prose">' + G.html + "</div>" +
    '<a class="btn btn-ink" style="margin-top:40px" href="#' + g.tool + '">' + esc(G.toolLabel) + "</a>" +
    '<p class="muted" style="font-size:14px;margin-top:48px;padding-top:20px;border-top:1px solid var(--line);max-width:68ch">' + esc(t("guide.disclaimer")) + ' <a href="#contact">' + esc(t("guide.tellUs")) + "</a>.</p>" +
    '<a class="card" style="display:block;margin-top:32px;max-width:68ch;text-decoration:none" href="#guide-' + next.slug + '"><span class="muted" style="font-size:14px">' + esc(t("guide.next")) + '</span><span style="display:block;font-family:var(--serif);font-size:24px;font-weight:600;margin-top:6px">' + esc(L(next).title) + '</span><span class="muted" style="display:block;margin-top:6px">' + esc(L(next).summary) + "</span></a></div>" +
    '<aside><section class="ideas"><h2>' + esc(t("guide.ideas")) + "</h2>" + list(G.keyIdeas) + '</section><section class="card toolcard"><p class="muted" style="font-size:14px;font-weight:600">' + esc(t("guide.practice")) + '</p><p style="font-family:var(--serif);font-size:20px;font-weight:600;margin-top:6px">' + esc(G.toolLabel) + '</p><a class="btn btn-ink" style="margin-top:18px" href="#' + g.tool + '">' + esc(t("guide.openTool")) + "</a></section></aside></div></div></article>";
}

function mentorCard(m) {
  return '<article class="card mentor"><div class="person">' + (m.photo ? '<img class="mono" style="border-radius:50%;width:72px;height:72px" src="' + esc(m.photo) + '" alt="">' : '<div class="mono" style="border-radius:50%;width:72px;height:72px;font-size:24px" aria-hidden="true">' + esc(initials(m.name)) + "</div>") +
    '<div><h3 style="font-size:22px">' + esc(m.name) + '</h3><p style="color:var(--gold-deep);font-weight:600;margin-top:2px">' + esc(L(m.role)) + (m.organisation ? '<span class="muted" style="font-weight:400">, ' + esc(m.organisation) + "</span>" : "") + '</p><p class="muted" style="font-size:15px;display:flex;gap:6px;align-items:center;margin-top:2px">' + ico(I.pin, 15) + esc(countryName(m.country)) + "</p></div></div>" +
    (L(m.bio) ? '<p class="muted" style="margin-top:18px">' + esc(L(m.bio)) + "</p>" : "") +
    (m.expertise ? '<div class="tags">' + (L(m.expertise) || []).map((x) => "<span>" + esc(x) + "</span>").join("") + "</div>" : "") +
    (m.linkedin && /^https:\/\//.test(m.linkedin) ? '<a class="link" style="margin-top:18px;display:inline-flex;gap:6px;align-items:center;text-underline-offset:4px"' + ext(m.linkedin) + ">" + ico(I.link, 16) + "LinkedIn</a>" : "") + "</article>";
}

function viewMentorship() {
  return '<div class="view"><section class="intro"><div class="wrap"><h1>' + esc(t("m.title")) + '</h1><p class="lead">' + esc(t("m.lead")) + '</p><div style="margin-top:32px"><a class="btn btn-ink" href="#apply">' + esc(t("m.apply")) + "</a></div></div></section>" +
    '<section class="band"><div class="wrap"><h2 class="h2" style="margin-bottom:44px">' + esc(t("m.how")) + '</h2><ol class="steps">' + t("m.steps").map((s) => "<li><h3>" + esc(s[0]) + "</h3><p>" + esc(s[1]) + "</p></li>").join("") + "</ol></div></section>" +
    '<section class="band paper" id="mentors"><div class="wrap"><h2 class="h2">' + esc(t("m.mentors")) + "</h2>" +
    (MENTORS.length ? '<p class="muted" style="margin-top:14px;font-size:18px">' + esc(t("m.mentorsLead")) + '</p><div class="grid g3" style="margin-top:40px">' + MENTORS.map(mentorCard).join("") + "</div>"
      : '<div class="card" style="margin-top:32px;display:flex;flex-wrap:wrap;gap:24px;align-items:center;justify-content:space-between"><p style="font-size:18px;max-width:60ch">' + esc(t("m.empty")) + '</p><a class="btn btn-ink" href="#apply">' + esc(t("m.apply")) + "</a></div>") +
    "</div></section>" +
    '<section class="band" id="apply"><div class="wrap split2"><div><h2 class="h2">' + esc(t("m.formT")) + '</h2><p class="muted" style="margin-top:14px;font-size:18px">' + esc(t("m.formLead")) + '</p><div class="dark" style="border-radius:var(--r);padding:28px;margin-top:32px"><h3 style="font-family:var(--sans);font-size:14px;color:var(--gold)">' + esc(t("m.promiseT")) + "</h3>" + list(t("m.promise"), "muted").replace('class="list muted"', 'class="list muted" style="margin-top:14px;font-size:16px"') + "</div></div>" +
    '<form class="form" data-form="mentor" novalidate><p class="hp"><label>Leave empty <input name="company_website" tabindex="-1" autocomplete="off"></label></p>' +
    '<div class="f2"><label class="l">' + esc(t("mf.name")) + '<input class="in" name="name" required autocomplete="name"></label><label class="l">' + esc(t("f.email")) + '<input class="in" name="email" type="email" required autocomplete="email"></label></div>' +
    '<div class="f2"><label class="l">' + esc(t("mf.country")) + '<select class="in" name="country" required>' + countryOptions() + '</select></label><label class="l">' + esc(t("mf.role")) + '<input class="in" name="role" required placeholder="' + esc(t("mf.rolePh")) + '"></label></div>' +
    '<div class="f2"><label class="l">' + esc(t("mf.org")) + " <span>" + esc(t("f.optional")) + '</span><input class="in" name="organisation" autocomplete="organization"></label><label class="l">' + esc(t("mf.link")) + " <span>" + esc(t("f.optional")) + '</span><input class="in" name="link" type="url" placeholder="https://"></label></div>' +
    '<label class="l">' + esc(t("mf.exp")) + '<input class="in" name="expertise" required><span class="hint">' + esc(t("mf.expHint")) + "</span></label>" +
    '<label class="l">' + esc(t("mf.how")) + '<select class="in" name="format" required><option value="" disabled selected>' + esc(t("f.choose")) + "</option>" + t("mf.formats").map((f, i) => '<option value="' + esc(STR.en["mf.formats"][i]) + '">' + esc(f) + "</option>").join("") + "</select></label>" +
    '<label class="l">' + esc(t("mf.msg")) + " <span>" + esc(t("f.optional")) + '</span><textarea class="in" name="message" rows="4"></textarea></label><div class="fstatus" aria-live="polite"></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center"><button class="btn btn-ink" type="submit">' + esc(t("mf.send")) + '</button><span class="muted" style="font-size:14px">' + esc(t("f.privacy")) + "</span></div></form></div></section></div>";
}

const CODES = "AF AL DZ AD AO AG AR AM AU AT AZ BS BH BD BB BY BE BZ BJ BT BO BA BW BR BN BG BF BI CV KH CM CA CF TD CL CN CO KM CG CD CR CI HR CU CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FJ FI FR GA GM GE DE GH GR GD GT GN GW GY HT HN HK HU IS IN ID IR IQ IE IL IT JM JP JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MR MU MX FM MD MC MN ME MA MZ MM NA NR NP NL NZ NI NE NG KP MK NO OM PK PW PS PA PG PY PE PH PL PT QA RO RU RW KN LC VC WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR SS ES LK SD SR SE CH SY TW TJ TZ TH TL TG TO TT TN TR TM TV UG UA AE GB US UY UZ VU VA VE VN YE ZM ZW".split(" ");
let dnCache = {};
function dn(l) {
  if (dnCache[l]) return dnCache[l];
  let d = null;
  try { d = new Intl.DisplayNames([l], { type: "region" }); } catch (e) { d = null; }
  if (l === "en") return (dnCache.en = d || { of: (c) => c });
  if (d && d.of("DE") === dn("en").of("DE")) d = null; // this browser has no names for this language
  return (dnCache[l] = d || dn("en"));
}
function countryName(enName) { const code = CODES.find((c) => dn("en").of(c) === enName); return code ? dn(lang).of(code) : enName || ""; }
function countryOptions() {
  const items = CODES.map((c) => [dn("en").of(c), dn(lang).of(c)]).sort((a, b) => a[1].localeCompare(b[1], locale()));
  const az = items.find((x) => x[0] === "Azerbaijan");
  return '<option value="" disabled selected>' + esc(t("mf.countryChoose")) + "</option>" + (az ? '<option value="' + esc(az[0]) + '">' + esc(az[1]) + '</option><option disabled>──────────</option>' : "") + items.map((x) => '<option value="' + esc(x[0]) + '">' + esc(x[1]) + "</option>").join("");
}

function eventCard(e) {
  const link = e.link ? (e.link.href === "survey" ? surveyUrl() : e.link.href) : "";
  return '<article class="card event" id="' + esc(e.id) + '"><div><p style="display:flex;gap:12px;align-items:center"><span class="badge b-' + esc(e.status) + '">' + esc(t("status." + e.status)) + '</span><span class="muted" style="font-size:14px">' + esc(L(e.kind)) + "</span></p>" +
    '<h3 style="font-size:clamp(26px,2.6vw,32px);margin-top:16px">' + esc(L(e.title)) + '</h3><p class="muted" style="margin-top:12px;font-size:18px;max-width:56ch">' + esc(L(e.summary)) + "</p>" +
    (e.details ? '<div style="margin-top:18px">' + list(L(e.details), "muted") + "</div>" : "") +
    (e.status === "completed" && e.outcomes && L(e.outcomes).length ? '<h4 style="font-family:var(--sans);font-size:14px;margin-top:22px">' + esc(t("e.outcomes")) + '</h4><div style="margin-top:10px">' + list(L(e.outcomes), "muted") + "</div>" : "") +
    (link && e.status !== "completed" ? '<a class="btn btn-ink" style="margin-top:24px"' + ext(link) + ">" + esc(L(e.link.label)) + ico(I.arrow, 18) + "</a>" : "") +
    "</div><dl>" + [["e.when", e.when], ["e.where", e.where], ["e.who", e.who]].filter((x) => L(x[1])).map((x) => "<div><dt>" + esc(t(x[0])) + "</dt><dd>" + esc(L(x[1])) + "</dd></div>").join("") + "</dl></article>";
}

function viewEvents() {
  const up = EVENTS.filter((e) => e.status !== "completed"), past = EVENTS.filter((e) => e.status === "completed");
  return '<div class="view"><section class="intro"><div class="wrap"><h1>' + esc(t("e.title")) + '</h1><p class="lead">' + esc(t("e.lead")) + "</p></div></section>" +
    '<section class="band"><div class="wrap"><h2 class="h2">' + esc(t("e.up")) + '</h2><div class="grid" style="margin-top:40px">' + up.map(eventCard).join("") + "</div></div></section>" +
    '<section class="band paper"><div class="wrap"><h2 class="h2">' + esc(t("e.prep")) + '</h2><p class="muted" style="margin-top:14px;font-size:18px;max-width:60ch">' + esc(t("e.prepLead")) + '</p><div class="grid g3" style="margin-top:40px;gap:40px">' +
    t("e.prepItems").map((p) => '<div class="topline"><h3>' + esc(p[0]) + "</h3><p>" + esc(p[1]) + "</p></div>").join("") + "</div>" +
    '<a class="link" style="display:inline-flex;gap:8px;align-items:center;margin-top:40px"' + ext(SET.instagram.url) + ">" + ico(I.insta, 18) + esc(t("e.follow", { handle: SET.instagram.handle })) + "</a></div></section>" +
    '<section class="band"><div class="wrap"><h2 class="h2">' + esc(t("e.past")) + "</h2>" + (past.length ? '<div class="grid" style="margin-top:40px">' + past.map(eventCard).join("") + "</div>" : '<p class="muted" style="margin-top:14px;font-size:18px;max-width:60ch">' + esc(t("e.pastEmpty")) + "</p>") +
    '<div class="panel dark" style="margin-top:56px;display:flex;flex-wrap:wrap;gap:28px;align-items:flex-end;justify-content:space-between"><div><h2 class="h2" style="max-width:24ch">' + esc(t("e.hostT")) + '</h2><p class="muted" style="margin-top:14px;font-size:18px;max-width:56ch">' + esc(t("e.hostD")) + '</p></div><a class="btn btn-gold" href="#contact">' + esc(t("e.hostBtn")) + "</a></div></div></section></div>";
}

const field = (id, label, val, unit = "AZN", hint = "", extra = "") => '<div><label class="l" for="' + id + '">' + esc(label) + '</label><div class="field"><input id="' + id + '" type="number" inputmode="decimal" min="0" value="' + esc(val) + '"' + extra + "><span>" + unit + "</span></div>" + (hint ? '<span class="hint">' + esc(hint) + "</span>" : "") + "</div>";

function viewTools() {
  const tab = (k) => '<a href="#tools-' + k + '" data-tab="' + k + '">' + esc(t("tab." + k)) + "</a>";
  return '<div class="view"><section class="intro"><div class="wrap"><h1>' + esc(t("tools.title")) + '</h1><p class="lead">' + esc(t("tools.lead")) + "</p></div></section>" +
  '<div class="band" style="padding-top:40px"><div class="wrap"><nav class="tabs" aria-label="' + esc(t("tools.title")) + '">' + ["budget", "savings", "compound", "quiz"].map(tab).join("") + "</nav>" +

  '<section data-panel="budget"><h2 class="sr">' + esc(t("tab.budget")) + '</h2><div class="tool wide"><div><p class="muted" style="font-size:18px;max-width:56ch">' + esc(t("b.intro")) + '</p><div style="max-width:300px;margin-top:28px">' + field("b-inc", t("b.income"), B.income, "AZN", t("b.incomeHint")) + "</div>" +
    '<h3 class="h3" style="margin-top:40px">' + esc(t("b.plan")) + '</h3><div class="bhead" aria-hidden="true"><span>' + esc(t("b.cat")) + "</span><span>" + esc(t("b.amount")) + "</span><span>" + esc(t("b.group")) + '</span><span></span></div><div id="b-rows"></div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:20px"><button class="btn btn-line" type="button" id="b-add">' + esc(t("b.add")) + '</button><button class="btn" type="button" id="b-reset" style="color:var(--slate)">' + esc(t("b.reset")) + "</button></div></div>" +
    '<aside class="result"><dl><div><dt>' + esc(t("b.planned")) + '</dt><dd class="nums" id="b-total"></dd></div><div><dt id="b-left-l"></dt><dd class="nums gold" id="b-left"></dd></div></dl><p id="b-status" aria-live="polite" style="margin-top:18px;font-size:16px"></p>' +
    '<h3 style="font-family:var(--sans);font-size:14px;margin-top:28px">' + esc(t("b.cmp")) + '</h3><div id="b-groups" style="display:grid;gap:18px;margin-top:14px"></div><p class="muted" style="font-size:13px;margin-top:14px">' + esc(t("b.markNote")) + "</p>" +
    '<div style="border-top:1px solid var(--ink3);margin-top:24px;padding-top:22px;display:grid;gap:12px"><button class="btn btn-gold" type="button" id="b-copy">' + esc(t("b.copy")) + '</button><button class="btn btn-ghost" type="button" data-dl="mine">' + esc(t("b.dl")) + '</button><p class="muted" style="font-size:13px">' + esc(t("b.note")) + "</p></div></aside></div></section>" +

  '<section data-panel="savings" hidden><h2 class="sr">' + esc(t("tab.savings")) + '</h2><div class="tool"><div class="stack"><p class="muted" style="font-size:18px">' + esc(t("s.intro")) + "</p>" +
    field("s-goal", t("s.goal"), S.goal, "AZN", t("s.goalHint")) + field("s-cur", t("s.cur"), S.cur) + field("s-mon", t("s.mon"), S.mon) + field("s-rate", t("s.rate"), S.rate, "%", t("s.rateHint"), ' max="50" step="0.1"') + "</div>" +
    '<div><div class="result" id="s-res" aria-live="polite"></div><figure style="margin:32px 0 0" id="s-figwrap"><figcaption class="figcap"><b>' + esc(t("s.chart")) + "</b><span>" + esc(t("s.months")) + '</span></figcaption><div class="fig" id="s-fig" style="height:260px"></div></figure>' +
    '<section class="card" style="margin-top:32px"><h3 class="h3">' + esc(t("s.sooner")) + '</h3><div style="max-width:420px;margin-top:18px"><div class="row"><label for="s-dl" style="font-size:14px;font-weight:600">' + esc(t("s.reachIn")) + '</label><output id="s-dl-out" class="nums" style="font-family:var(--serif);font-size:21px;font-weight:600"></output></div><input id="s-dl" type="range" min="1" max="36" value="' + S.deadline + '"></div><p id="s-need" style="margin-top:18px;font-size:18px"></p></section></div></div></section>' +

  '<section data-panel="compound" hidden><h2 class="sr">' + esc(t("tab.compound")) + '</h2><div class="tool"><div class="stack"><p class="muted" style="font-size:18px">' + esc(t("c.intro")) + "</p>" +
    field("c-start", t("c.start"), C.start) + field("c-mon", t("c.mon"), C.mon) + field("c-rate", t("s.rate"), C.rate, "%", t("c.rateHint"), ' max="50" step="0.1"') +
    '<div><div class="row"><label for="c-yrs" style="font-size:14px;font-weight:600">' + esc(t("c.years")) + '</label><output id="c-yrs-out" class="nums" style="font-family:var(--serif);font-size:21px;font-weight:600"></output></div><input id="c-yrs" type="range" min="1" max="40" value="' + C.years + '"></div></div>' +
    '<div><div class="result"><dl><div><dt id="c-bal-l"></dt><dd class="nums gold" id="c-bal"></dd></div><div><dt>' + esc(t("s.putIn")) + '</dt><dd class="nums" id="c-in"></dd></div><div><dt>' + esc(t("s.interest")) + '</dt><dd class="nums" id="c-int"></dd></div></dl></div>' +
    '<figure style="margin:32px 0 0"><figcaption class="figcap"><b>' + esc(t("c.chart")) + '</b><span><span class="sw" style="background:#2d4f96"></span>' + esc(t("c.legIn")) + ' <span class="sw" style="background:#b8892d;margin-left:12px"></span>' + esc(t("c.legInt")) + '</span></figcaption><div class="fig" id="c-fig"></div></figure>' +
    '<p class="muted" id="c-72" style="margin-top:20px"></p><details class="tbl"><summary>' + esc(t("c.table")) + "</summary><div><table><thead><tr><th>" + esc(t("c.year")) + "</th><th>" + esc(t("s.putIn")) + "</th><th>" + esc(t("c.legInt")) + "</th><th>" + esc(t("c.balance")) + '</th></tr></thead><tbody id="c-tbody"></tbody></table></div></details></div></div></section>' +

  '<section data-panel="quiz" hidden><h2 class="sr">' + esc(t("tab.quiz")) + '</h2><div id="quiz" style="max-width:760px"></div></section>' +

  '<div class="grid g2" style="margin-top:80px"><section class="paper" style="border-radius:var(--r);padding:32px"><h2 class="h3" style="font-size:28px">' + esc(t("tpl.t")) + '</h2><p class="muted" style="margin-top:10px;max-width:52ch">' + esc(t("tpl.d")) + '</p><div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:22px"><button class="btn btn-ink" type="button" data-dl="blank">' + esc(t("tpl.dl")) + '</button><button class="btn btn-line" type="button" id="t-copy">' + esc(t("tpl.copy")) + '</button></div><p class="muted" style="font-size:14px;margin-top:10px">' + esc(t("tpl.opens")) + "</p></section>" +
    '<section class="card" style="border-style:dashed;border-color:rgba(15,28,54,.25);background:transparent"><h2 class="h3" style="font-size:28px">' + esc(t("later.t")) + '</h2><div style="margin-top:18px;display:grid;gap:18px">' + t("later.items").map((x) => '<div><p style="display:flex;flex-wrap:wrap;gap:10px;align-items:center"><b style="font-family:var(--serif);font-size:20px">' + esc(x[0]) + '</b><span class="badge b-soon">' + esc(t("soon")) + '</span></p><p class="muted" style="margin-top:4px">' + esc(x[1]) + "</p></div>").join("") + "</div></section></div>" +
  '<p class="muted" style="font-size:14px;margin-top:40px;padding-top:20px;border-top:1px solid var(--line)">' + esc(t("tools.disc")) + "</p></div></div></div>";
}

function footer() {
  return '<div class="wrap"><div class="cols"><div><a class="brand" href="#home">' + EMBLEM + '<span class="word"><b>FINLIT</b><i>Youth</i></span></a><p class="muted" style="margin-top:18px;max-width:36ch">' + esc(t("foot.about")) + '</p><a' + ext(SET.instagram.url) + ' style="display:inline-flex;gap:8px;align-items:center;margin-top:18px;color:#fff">' + ico(I.insta, 18) + esc(SET.instagram.handle) + "</a>" +
    (SET.email ? '<a href="mailto:' + esc(SET.email) + '" style="display:flex;gap:8px;align-items:center;margin-top:10px;color:#fff">' + ico(I.mail, 18) + esc(SET.email) + "</a>" : "") + "</div>" +
    '<nav aria-label="Footer"><div><h2>' + esc(t("foot.learn")) + '</h2><ul><li><a href="#learn">' + esc(t("foot.all")) + "</a></li>" + CATS.map((c) => '<li><a href="#cat-' + c.slug + '">' + esc(L(c).title) + "</a></li>").join("") + "</ul></div>" +
    "<div><h2>" + esc(t("foot.tools")) + "</h2><ul>" + ["budget", "savings", "compound", "quiz"].map((k) => '<li><a href="#tools-' + k + '">' + esc(t("tab." + k)) + "</a></li>").join("") + "</ul></div>" +
    "<div><h2>" + esc(t("foot.initiative")) + '</h2><ul><li><a href="#about">' + esc(t("nav.about")) + '</a></li><li><a href="#events">' + esc(t("nav.events")) + '</a></li><li><a href="#mentorship">' + esc(t("nav.mentorship")) + '</a></li><li><a href="#contact">' + esc(t("nav.contact")) + "</a></li></ul></div></nav></div>" +
    '<div class="base"><p>© ' + new Date().getFullYear() + " FINLIT Youth. " + esc(t("foot.place")) + "</p><p>" + esc(t("foot.disc")) + "</p></div></div>";
}

/* ---------------- state ---------------- */
const A = { save: 20 };
let B = store.get("fy-budget");
if (!B || !Array.isArray(B.rows)) B = { income: "150", rows: t("b.example").map((r) => r.slice()), example: true };
const S = { goal: "600", cur: "50", mon: "75", rate: "0", deadline: 6 };
const C = { start: "500", mon: "30", rate: "6", years: 10 };
const Q = { i: 0, a: QUIZ.map(() => null), done: false };
let tab = "budget";

/* ---------------- router ---------------- */
const anchors = { about: "home", contact: "home", mentors: "mentorship", apply: "mentorship", workshop: "events", survey: "events" };
let rendered = { key: null, lang: null };
function parse() {
  const h = decodeURIComponent(location.hash.slice(1)) || "home";
  if (anchors[h]) return { view: anchors[h], anchor: h };
  if (h.startsWith("guide-") && GUIDES.some((g) => "guide-" + g.slug === h)) return { view: "guide", slug: h.slice(6) };
  if (h.startsWith("tools-")) return { view: "tools", tab: h.slice(6) };
  if (h.startsWith("cat-")) return { view: "learn", anchor: h };
  if (["home", "learn", "mentorship", "events", "tools"].includes(h)) return { view: h };
  if (h === "main") return null;
  return { view: "home" };
}
function route() {
  const r = parse(); if (!r) return;
  const key = r.view + (r.slug ? ":" + r.slug : "");
  const fresh = key !== rendered.key || lang !== rendered.lang;
  if (fresh) {
    if (r.view !== "guide") document.title = r.view === "home" ? t("meta.title") : t(r.view === "learn" ? "learn.title" : r.view === "mentorship" ? "m.title" : r.view === "events" ? "e.title" : "tools.title") + " | FINLIT Youth";
    const html = r.view === "learn" ? viewLearn() : r.view === "guide" ? viewGuide(r.slug) : r.view === "mentorship" ? viewMentorship() : r.view === "events" ? viewEvents() : r.view === "tools" ? viewTools() : viewHome();
    $("#main").innerHTML = html;
    bindView(r.view);
  }
  const navKey = r.view === "guide" ? "learn" : r.view;
  $$("[data-nav]").forEach((a) => a.toggleAttribute("aria-current", a.dataset.nav === navKey));
  if (r.view === "tools") showTab(r.tab || tab);
  closeMenu();
  const target = r.anchor && document.getElementById(r.anchor);
  if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  else if (fresh && key !== rendered.key) window.scrollTo(0, 0);
  rendered = { key, lang };
}
window.addEventListener("hashchange", route);

function chrome() {
  document.documentElement.lang = lang;
  $$("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
  $("#skip").textContent = t("skip");
  $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  $(".lang").setAttribute("aria-label", t("lang.label"));
  $('meta[name="description"]').setAttribute("content", t("meta.desc"));
  $("#foot").innerHTML = footer();
}
$$("[data-emblem]").forEach((el) => (el.innerHTML = EMBLEM));
$$("[data-lang]").forEach((b) => b.addEventListener("click", () => {
  if (b.dataset.lang === lang) return;
  lang = b.dataset.lang; store.set("fy-lang", lang);
  if (B.example) B.rows = t("b.example").map((r) => r.slice());
  chrome(); const y = window.scrollY; route(); window.scrollTo(0, y);
}));

/* mobile menu */
const mbtn = $(".menu-btn"), mnav = $("#mnav");
function closeMenu() { mnav.hidden = true; mbtn.setAttribute("aria-expanded", "false"); document.body.style.overflow = ""; }
mbtn.addEventListener("click", () => { const open = mnav.hidden; mnav.hidden = !open; mbtn.setAttribute("aria-expanded", String(open)); document.body.style.overflow = open ? "hidden" : ""; });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

/* ---------------- behaviours per view ---------------- */
function bindView(v) {
  if (v === "home") bindHero();
  if (v === "tools") { bindBudget(); bindSavings(); bindCompound(); renderQuiz(false); bindDownloads(); }
  $$("form[data-form]").forEach(bindForm);
}

function bindHero() {
  const r = $("#a-save");
  const fv = (m, y, rate) => { const i = rate / 1200, n = y * 12; return m * ((Math.pow(1 + i, n) - 1) / i); };
  const draw = () => {
    const s = +r.value, w = 50 - s, max = fv(50, 5, 5); A.save = s;
    $("#a-out").textContent = s + " AZN"; r.setAttribute("aria-valuetext", t("allow.aria", { s, w }));
    $("#a-w").style.width = w + "%"; $("#a-s").style.width = s + "%"; $("#a-wv").textContent = w; $("#a-sv").textContent = s;
    [s * 12, s * 60, fv(s, 5, 5)].forEach((v, i) => { const d = $("#a-ledger").children[i]; d.querySelector("dd").textContent = AZN(v); d.querySelector("i").style.width = (v / max) * 100 + "%"; });
  };
  r.addEventListener("input", draw); draw();
}

function showTab(k) {
  if (!$('[data-panel="' + k + '"]')) k = "budget";
  tab = k;
  $$("[data-panel]").forEach((p) => (p.hidden = p.dataset.panel !== k));
  $$("[data-tab]").forEach((a) => a.toggleAttribute("aria-current", a.dataset.tab === k));
  requestAnimationFrame(() => { drawSavings(); drawCompound(); });
}

/* budget */
const GROUPS = [["needs", "#2d4f96", 50], ["wants", "#aab4c8", 30], ["savings", "#c9a04a", 20]];
function bindBudget() {
  const rowsEl = $("#b-rows"), inc = $("#b-inc");
  const renderRows = () => {
    rowsEl.innerHTML = B.rows.map((r, i) => '<div class="brow" data-i="' + i + '"><input class="in bname" aria-label="' + esc(t("b.cat")) + " " + (i + 1) + '" placeholder="' + esc(t("b.ph")) + '" value="' + esc(r[0]) + '" data-f="0">' +
      '<div class="field"><input type="number" inputmode="decimal" min="0" aria-label="' + esc(t("b.amount")) + " " + (i + 1) + '" value="' + esc(r[1]) + '" data-f="1"><span>AZN</span></div>' +
      '<select class="in" aria-label="' + esc(t("b.group")) + " " + (i + 1) + '" data-f="2">' + GROUPS.map((g) => '<option value="' + g[0] + '"' + (g[0] === r[2] ? " selected" : "") + ">" + esc(t("g." + g[0])) + "</option>").join("") + "</select>" +
      '<button type="button" class="icon-btn" data-del="' + i + '"><span class="sr">' + esc(t("b.remove", { n: i + 1 })) + "</span>" + ico(I.trash, 18) + "</button></div>").join("");
  };
  const calc = () => {
    const income = num(inc.value), tot = B.rows.reduce((s, r) => s + num(r[1]), 0), left = income - tot;
    $("#b-total").textContent = AZN(tot, 1);
    $("#b-left-l").textContent = t(left < 0 ? "b.over" : "b.left");
    $("#b-left").textContent = AZN(Math.abs(left), 1); $("#b-left").style.color = left < 0 ? "#f0a49b" : "";
    const st = $("#b-status");
    if (income <= 0) { st.textContent = t("b.stEmpty"); st.style.color = "var(--mist)"; }
    else if (Math.abs(left) < 0.005) { st.textContent = t("b.stOk"); st.style.color = "var(--gold)"; }
    else if (left > 0) { st.textContent = t("b.stLeft", { x: AZN(left, 1) }); st.style.color = "#fff"; }
    else { st.textContent = t("b.stOver", { x: AZN(-left, 1) }); st.style.color = "#f0a49b"; }
    $("#b-groups").innerHTML = GROUPS.map(([k, c, tg]) => {
      const v = B.rows.filter((r) => r[2] === k).reduce((s, r) => s + num(r[1]), 0), p = income > 0 ? Math.round((v / income) * 100) : 0;
      return '<div><div class="row" style="font-size:15px;flex-wrap:wrap"><span style="display:flex;gap:8px;align-items:center"><span class="sw" style="background:' + c + '"></span>' + esc(t("g." + k)) + '</span><span class="nums" style="color:var(--mist)"><b style="color:#fff">' + AZN(v, 1) + "</b>, " + p + "% (" + esc(t("b.target")) + " " + tg + '%)</span></div><div class="gbar" aria-hidden="true"><i style="width:' + Math.min(100, p) + "%;background:" + c + '"></i><b style="left:' + tg + '%"></b></div></div>';
    }).join("");
    B.income = inc.value; store.set("fy-budget", B);
  };
  rowsEl.addEventListener("input", (e) => { const row = e.target.closest(".brow"); if (!row) return; B.rows[+row.dataset.i][+e.target.dataset.f] = e.target.value; B.example = false; calc(); });
  rowsEl.addEventListener("click", (e) => { const d = e.target.closest("[data-del]"); if (!d) return; B.rows.splice(+d.dataset.del, 1); B.example = false; renderRows(); calc(); });
  inc.addEventListener("input", calc);
  $("#b-add").addEventListener("click", () => { B.rows.push(["", "", "wants"]); B.example = false; renderRows(); calc(); const ins = $$(".bname", rowsEl); ins[ins.length - 1].focus(); });
  $("#b-reset").addEventListener("click", () => { B = { income: "150", rows: t("b.example").map((r) => r.slice()), example: true }; inc.value = B.income; renderRows(); calc(); });
  $("#b-copy").addEventListener("click", (e) => copyText(tsv(inc.value, B.rows), e.currentTarget));
  $("#t-copy").addEventListener("click", (e) => copyText(tsv("", t("b.template").map((r) => [r[0], "", r[1]])), e.currentTarget));
  renderRows(); calc();
}
function csv(income, rows) {
  const c = (v) => (/[",\n;]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v));
  const out = [[t("csv.title")], [t("csv.income"), income || ""], [], [t("csv.cat"), t("csv.group"), t("csv.planned"), t("csv.actual"), t("csv.diff")]];
  const items = rows.length ? rows : [["", "", ""]];
  items.forEach((r, i) => { const n = 5 + i; out.push([r[0] || t("csv.untitled"), r[2] ? t("g." + r[2]) : "", r[1] || "", "", "=C" + n + "-D" + n]); });
  const last = 4 + items.length, tot = last + 1;
  out.push([t("csv.total"), "", "=SUM(C5:C" + last + ")", "=SUM(D5:D" + last + ")", "=SUM(E5:E" + last + ")"]);
  out.push([t("csv.left"), "", "=B2-C" + tot, "=B2-D" + tot]);
  return "﻿" + out.map((r) => r.map(c).join(",")).join("\r\n");
}
const tsv = (income, rows) => [[t("csv.cat"), t("csv.group"), t("csv.planned"), t("csv.actual")].join("\t"), ...rows.map((r) => [r[0] || t("csv.untitled"), r[2] ? t("g." + r[2]) : "", r[1] || "", ""].join("\t")), t("csv.income") + "\t\t" + (income || "")].join("\n");
async function copyText(text, btn) {
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = t("copied"); } catch (e) { btn.textContent = t("copyFail"); }
  setTimeout(() => (btn.textContent = old), 1800);
}
function bindDownloads() {
  $$("[data-dl]").forEach((b) => b.addEventListener("click", () => {
    const mine = b.dataset.dl === "mine";
    const data = mine ? csv($("#b-inc").value, B.rows) : csv("", t("b.template").map((r) => [r[0], "", r[1]]));
    const url = URL.createObjectURL(new Blob([data], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = mine ? "finlit-youth-my-budget.csv" : "finlit-youth-budget-template.csv";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }));
}

/* savings goal */
let sSeries = [], sGoal = 0;
function bindSavings() {
  const ids = ["s-goal", "s-cur", "s-mon", "s-rate"], keys = ["goal", "cur", "mon", "rate"];
  const calc = () => {
    ids.forEach((id, i) => (S[keys[i]] = $("#" + id).value)); S.deadline = +$("#s-dl").value;
    const g = num(S.goal), c = num(S.cur), m = num(S.mon), r = Math.min(50, num(S.rate)), i = r / 1200;
    let months = null;
    if (c >= g) months = 0;
    else if (m > 0 || (r > 0 && c > 0)) { let b = c; for (let k = 1; k <= 1200; k++) { b = b * (1 + i) + m; if (b >= g) { months = k; break; } } }
    const res = $("#s-res"); sSeries = []; sGoal = g;
    if (g <= 0) res.innerHTML = '<p class="muted" style="font-size:18px">' + esc(t("s.empty")) + "</p>";
    else if (months === 0) res.innerHTML = '<p style="font-family:var(--serif);font-size:24px">' + esc(t("s.done")) + "</p>";
    else if (months === null) res.innerHTML = '<p style="font-family:var(--serif);font-size:24px">' + esc(t("s.never", { g: AZN(g) })) + "</p>";
    else {
      let b = c; sSeries = [c]; for (let k = 1; k <= months; k++) { b = b * (1 + i) + m; sSeries.push(b); }
      const put = c + m * months;
      res.innerHTML = '<p class="muted">' + esc(t("s.reach", { g: AZN(g) })) + '</p><p class="nums" style="font-family:var(--serif);font-size:clamp(36px,4vw,48px);font-weight:600;color:var(--gold);line-height:1.1;margin-top:4px">' + esc(fmtMonths(months)) + '</p><p class="muted" style="margin-top:6px">' + esc(t("s.around", { m: monthName(months) })) + '</p><dl style="margin-top:26px;padding-top:22px;border-top:1px solid var(--ink3)"><div><dt>' + esc(t("s.putIn")) + "</dt><dd>" + AZN(put) + "</dd></div><div><dt>" + esc(t("s.interest")) + "</dt><dd>" + AZN(Math.max(0, b - put)) + "</dd></div></dl>";
    }
    $("#s-figwrap").hidden = sSeries.length < 2;
    const d = S.deadline; $("#s-dl-out").textContent = fmtMonths(d);
    let need; if (i === 0) need = Math.max(0, (g - c) / d); else { const gr = Math.pow(1 + i, d); need = Math.max(0, ((g - c * gr) * i) / (gr - 1)); }
    $("#s-need").innerHTML = g > 0 ? esc(t("s.need", { x: "\u0000", g: AZN(g), m: monthName(d) })).replace("\u0000", '<b class="nums" style="font-family:var(--serif);font-size:24px">' + AZN(Math.ceil(need)) + "</b>") : "";
    drawSavings();
  };
  [...ids, "s-dl"].forEach((id) => $("#" + id).addEventListener("input", calc)); calc();
}
function drawSavings() {
  const box = $("#s-fig"); if (!box || box.offsetParent === null || sSeries.length < 2) return;
  const W = box.clientWidth, H = box.clientHeight, P = { t: 24, r: 16, b: 28, l: 52 }, iw = W - P.l - P.r, ih = H - P.t - P.b;
  const s = sSeries, n = s.length - 1, { max, step } = nice(Math.max(sGoal, ...s) * 1.05);
  const x = (k) => P.l + (k / n) * iw, y = (v) => P.t + ih - (v / max) * ih;
  let svg = "";
  for (let v = 0; v <= max + 0.001; v += step) svg += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e1e5ec"/><text x="' + (P.l - 8) + '" y="' + y(v) + '" dy=".35em" text-anchor="end">' + compact(v) + "</text>";
  const path = s.map((v, k) => (k ? "L" : "M") + x(k).toFixed(1) + "," + y(v).toFixed(1)).join(" ");
  svg += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(sGoal) + '" y2="' + y(sGoal) + '" stroke="#86651d" stroke-width="1.5"/><text x="' + (P.l + 6) + '" y="' + (y(sGoal) - 7) + '" style="fill:#86651d;font-weight:600">' + esc(t("s.goalLabel", { g: AZN(sGoal) })) + "</text>";
  svg += '<path d="' + path + " L" + x(n) + "," + y(0) + " L" + x(0) + "," + y(0) + ' Z" fill="#2d4f96" opacity=".1"/><path d="' + path + '" fill="none" stroke="#2d4f96" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
  const every = Math.ceil(s.length / Math.max(1, Math.floor(iw / 44)));
  for (let k = 0; k <= n; k++) if (k % every === 0 || k === n) svg += '<text x="' + x(k) + '" y="' + (H - 8) + '" text-anchor="middle">' + k + "</text>";
  svg += '<circle cx="' + x(n) + '" cy="' + y(s[n]) + '" r="5" fill="#2d4f96" stroke="#fff" stroke-width="2"/><g class="hov"></g><rect class="hit" x="' + P.l + '" y="' + P.t + '" width="' + iw + '" height="' + ih + '" fill="transparent"/>';
  box.innerHTML = '<svg role="img" aria-label="' + esc(t("s.chart")) + ": " + AZN(s[0]) + " → " + AZN(s[n]) + '">' + svg + '</svg><div class="tip" hidden></div>';
  const hit = $(".hit", box), hov = $(".hov", box), tip = $(".tip", box);
  const move = (e) => { const r = hit.getBoundingClientRect(), k = Math.max(0, Math.min(n, Math.round(((e.clientX - r.left) / r.width) * n))); hov.innerHTML = '<line x1="' + x(k) + '" x2="' + x(k) + '" y1="' + P.t + '" y2="' + (P.t + ih) + '" stroke="#aab4c8"/><circle cx="' + x(k) + '" cy="' + y(s[k]) + '" r="5" fill="#2d4f96" stroke="#fff" stroke-width="2"/>'; tip.hidden = false; tip.innerHTML = '<span class="muted">' + esc(t("s.month", { k })) + '</span><b class="nums" style="display:block">' + AZN(s[k]) + "</b>"; tip.style.left = Math.min(Math.max(0, x(k) - 85), W - 175) + "px"; tip.style.top = Math.max(0, y(s[k]) - 70) + "px"; };
  hit.addEventListener("pointermove", move); hit.addEventListener("pointerdown", move); hit.addEventListener("pointerleave", () => { hov.innerHTML = ""; tip.hidden = true; });
}

/* compound interest */
let cData = [];
function bindCompound() {
  const calc = () => {
    C.start = $("#c-start").value; C.mon = $("#c-mon").value; C.rate = $("#c-rate").value; C.years = +$("#c-yrs").value;
    const st = num(C.start), m = num(C.mon), r = Math.min(50, num(C.rate)), i = r / 1200;
    let bal = st, put = st; cData = [];
    for (let k = 1; k <= C.years * 12; k++) { bal = bal * (1 + i) + m; put += m; if (k % 12 === 0) cData.push({ y: k / 12, put, int: bal - put, bal }); }
    const last = cData[cData.length - 1], yrs = plural(C.years, "unit.year", "unit.years");
    $("#c-yrs-out").textContent = yrs; $("#c-bal-l").textContent = t("c.bal", { n: yrs });
    $("#c-bal").textContent = AZN(last.bal); $("#c-in").textContent = AZN(last.put); $("#c-int").textContent = AZN(last.int);
    $("#c-72").textContent = r > 0 ? t("c.r72", { r: fmt(r, 1), y: fmt(Math.round((72 / r) * 10) / 10, 1) }) : "";
    $("#c-tbody").innerHTML = cData.map((d) => "<tr><td>" + d.y + "</td><td>" + AZN(d.put) + "</td><td>" + AZN(d.int) + "</td><td><b>" + AZN(d.bal) + "</b></td></tr>").join("");
    drawCompound();
  };
  ["c-start", "c-mon", "c-rate", "c-yrs"].forEach((id) => $("#" + id).addEventListener("input", calc)); calc();
}
function drawCompound() {
  const box = $("#c-fig"); if (!box || box.offsetParent === null || !cData.length) return;
  const W = box.clientWidth, H = box.clientHeight, P = { t: 30, r: 8, b: 28, l: 52 }, iw = W - P.l - P.r, ih = H - P.t - P.b;
  const d = cData, n = d.length, { max, step } = nice(Math.max(...d.map((v) => v.bal), 1));
  const band = iw / n, bw = Math.max(3, Math.min(24, band - 2)), rr = Math.min(4, bw / 2), base = P.t + ih;
  const y = (v) => P.t + ih - (v / max) * ih, h = (v) => (v / max) * ih;
  const top = (x, yt, w, hh) => { if (hh <= 0) return ""; const q = Math.min(rr, hh); return "M" + x + "," + (yt + hh) + " V" + (yt + q) + " Q" + x + "," + yt + " " + (x + q) + "," + yt + " H" + (x + w - q) + " Q" + (x + w) + "," + yt + " " + (x + w) + "," + (yt + q) + " V" + (yt + hh) + " Z"; };
  let svg = "";
  for (let v = 0; v <= max + 0.001; v += step) svg += '<line x1="' + P.l + '" x2="' + (W - P.r) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e1e5ec"/><text x="' + (P.l - 8) + '" y="' + y(v) + '" dy=".35em" text-anchor="end">' + compact(v) + "</text>";
  const every = Math.ceil(n / Math.max(1, Math.floor(iw / 40)));
  d.forEach((v, k) => {
    const x = P.l + k * band + (band - bw) / 2, ch = h(v.put), ih2 = h(Math.max(0, v.int));
    svg += '<g data-k="' + k + '">' + (ih2 > 2 ? '<path d="M' + x + "," + base + " V" + (base - ch) + " H" + (x + bw) + " V" + base + ' Z" fill="#2d4f96"/><path d="' + top(x, base - ch - ih2, bw, ih2 - 2) + '" fill="#b8892d"/>' : '<path d="' + top(x, base - ch, bw, ch) + '" fill="#2d4f96"/>');
    if (k % every === 0 || k === n - 1) svg += '<text x="' + (x + bw / 2) + '" y="' + (H - 8) + '" text-anchor="middle">' + v.y + "</text>";
    svg += "</g>";
  });
  const Ld = d[n - 1], lx = Math.min(P.l + (n - 1) * band + band / 2, W - P.r - 2);
  svg += '<text class="lab" x="' + lx + '" y="' + (y(Ld.bal) - 9) + '" text-anchor="' + (band < 70 ? "end" : "middle") + '" style="fill:#0f1c36;font-weight:600;font-size:13px">' + AZN(Ld.bal) + "</text>";
  d.forEach((v, k) => (svg += '<rect class="hit" data-k="' + k + '" x="' + (P.l + k * band) + '" y="' + P.t + '" width="' + band + '" height="' + ih + '" fill="transparent"/>'));
  box.innerHTML = '<svg role="img" aria-label="' + esc(t("c.chart")) + ": " + AZN(Ld.bal) + '">' + svg + '</svg><div class="tip" hidden></div>';
  const tip = $(".tip", box), lab = $(".lab", box), groups = $$("g[data-k]", box);
  const show = (k) => { const v = d[k]; groups.forEach((g) => g.setAttribute("opacity", +g.dataset.k === k ? 1 : 0.45)); lab.setAttribute("opacity", 0); tip.hidden = false; tip.innerHTML = "<b>" + esc(t("c.yearN", { n: v.y })) + '</b><p class="nums" style="margin-top:4px"><span class="muted">' + esc(t("s.putIn")) + "</span><span>" + AZN(v.put) + '</span></p><p class="nums"><span class="muted">' + esc(t("c.legInt")) + "</span><span>" + AZN(v.int) + '</span></p><p class="nums" style="border-top:1px solid var(--line);margin-top:4px;padding-top:4px;font-weight:600"><span>' + esc(t("c.balance")) + "</span><span>" + AZN(v.bal) + "</span></p>"; tip.style.left = Math.min(Math.max(0, P.l + k * band + band / 2 - 95), W - 195) + "px"; tip.style.top = Math.max(0, y(v.bal) - 118) + "px"; };
  const hide = () => { groups.forEach((g) => g.setAttribute("opacity", 1)); lab.setAttribute("opacity", 1); tip.hidden = true; };
  $$(".hit", box).forEach((r) => { r.addEventListener("pointerenter", () => show(+r.dataset.k)); r.addEventListener("pointerdown", () => show(+r.dataset.k)); r.addEventListener("pointerleave", hide); });
}
const ro = new ResizeObserver(() => requestAnimationFrame(() => { drawSavings(); drawCompound(); }));
ro.observe(document.body);

/* quiz */
const TICK = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2f6b4f" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M8 12l3 3 5-6"/></svg>';
const CROSS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a3392f" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9 9l6 6M15 9l-6 6"/></svg>';
function renderQuiz(focus) {
  const box = $("#quiz"); if (!box) return;
  const score = Q.a.filter((a, i) => a === QUIZ[i].answer).length, N = QUIZ.length;
  if (Q.done) {
    const m = t("q.m"), msg = score === N ? m[0] : score >= 7 ? m[1] : score >= 4 ? m[2] : m[3];
    box.innerHTML = '<h3 tabindex="-1" class="h2" style="outline:0">' + esc(t("q.scored", { s: score, n: N })) + '</h3><p class="muted" style="margin-top:12px;font-size:18px">' + esc(msg) + '</p><ol style="list-style:none;margin:36px 0 0;padding:0;border-top:1px solid var(--line)">' +
      QUIZ.map((q, i) => { const Qq = L(q), ok = Q.a[i] === q.answer; return '<li style="display:flex;gap:14px;padding:18px 0;border-bottom:1px solid var(--line)"><span style="flex:none;margin-top:2px" role="img" aria-label="' + esc(t(ok ? "q.right" : "q.bad")) + '">' + (ok ? TICK : CROSS) + '</span><div><p style="font-weight:600">' + esc(Qq.question) + '</p><p class="muted" style="margin-top:4px">' + esc(t("q.answer", { a: Qq.options[q.answer] })) + ' <a class="link" style="text-underline-offset:4px;color:var(--ink)" href="#guide-' + q.guide + '">' + esc(t("q.read")) + "</a></p></div></li>"; }).join("") +
      '</ol><button class="btn btn-ink" type="button" id="q-again" style="margin-top:28px">' + esc(t("q.again")) + "</button>";
    $("#q-again").addEventListener("click", () => { Q.i = 0; Q.a = QUIZ.map(() => null); Q.done = false; renderQuiz(true); });
  } else {
    const q = QUIZ[Q.i], Qq = L(q), chosen = Q.a[Q.i], done = chosen !== null;
    box.innerHTML = '<div class="row" style="font-size:14px;color:var(--slate)"><span class="nums">' + esc(t("q.of", { i: Q.i + 1, n: N })) + '</span><span class="nums">' + esc(t("q.score", { s: score })) + '</span></div><div class="qprog" aria-hidden="true">' +
      QUIZ.map((_, i) => '<i style="background:' + (Q.a[i] === null ? (i === Q.i ? "rgba(15,28,54,.3)" : "var(--line)") : Q.a[i] === QUIZ[i].answer ? "var(--gold)" : "var(--ink)") + '"></i>').join("") +
      '</div><h3 tabindex="-1" style="font-size:clamp(24px,2.6vw,30px);margin-top:36px;outline:0">' + esc(Qq.question) + '</h3><div style="display:grid;gap:12px;margin-top:28px" role="group">' +
      Qq.options.map((o, i) => { let cls = ""; if (done) cls = i === q.answer ? " right" : i === chosen ? " wrong" : " fade"; return '<button type="button" class="qopt' + cls + '" data-o="' + i + '"' + (done ? " disabled" : "") + ' aria-pressed="' + (i === chosen) + '"><span>' + esc(o) + "</span>" + (done && i === q.answer ? '<span role="img" aria-label="' + esc(t("q.right")) + '">' + TICK + "</span>" : done && i === chosen ? '<span role="img" aria-label="' + esc(t("q.bad")) + '">' + CROSS + "</span>" : "") + "</button>"; }).join("") +
      '</div><div aria-live="polite">' + (done ? '<div class="paper" style="border-radius:12px;padding:18px 20px;margin-top:22px"><p style="font-weight:600">' + esc(chosen === q.answer ? t("q.correct") : t("q.wrong", { a: Qq.options[q.answer] })) + '</p><p class="muted" style="margin-top:4px">' + esc(Qq.explanation) + "</p></div>" : "") +
      '</div><div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;margin-top:28px"><button class="btn btn-ink" type="button" id="q-next"' + (done ? "" : " disabled") + ">" + esc(t(Q.i === N - 1 ? "q.results" : "q.next")) + "</button>" + (done ? "" : '<span class="muted" style="font-size:14px">' + esc(t("q.choose")) + "</span>") + "</div>";
    $$(".qopt", box).forEach((b) => b.addEventListener("click", () => { Q.a[Q.i] = +b.dataset.o; renderQuiz(false); }));
    $("#q-next").addEventListener("click", () => { if (Q.i === N - 1) Q.done = true; else Q.i++; renderQuiz(true); });
  }
  if (focus) { const h = $("h3", box); if (h) h.focus({ preventScroll: true }); }
}

/* forms (Netlify Forms) */
function bindForm(f) {
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = $(".fstatus", f), btn = $("button[type=submit]", f);
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const data = new FormData(f);
    if (data.get("company_website")) return;
    data.set("form-name", f.dataset.form); data.set("language", lang);
    const label = btn.textContent; btn.disabled = true; btn.textContent = t("f.sending");
    let ok = false;
    try { const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(data).toString() }); ok = r.ok; } catch (err) { ok = false; }
    btn.disabled = false; btn.textContent = label;
    if (ok) { f.reset(); status.innerHTML = '<div class="notice ok">' + esc(t(f.dataset.form === "mentor" ? "mf.sent" : "f.sent")) + "</div>"; return; }
    const text = Array.from(data.entries()).filter(([k, v]) => !["form-name", "company_website", "language"].includes(k) && String(v).trim()).map(([k, v]) => k + ": " + v).join("\n");
    status.innerHTML = '<div class="notice warn"><b>' + esc(t("f.failT")) + "</b> " + esc(t("f.failD")) + '<div class="btns"><button type="button" class="btn btn-ink f-copy">' + esc(t("f.copy")) + '</button><a class="btn btn-line"' + ext(SET.instagram.url) + ">" + esc(t("f.openInsta")) + "</a></div></div>";
    $(".f-copy", status).addEventListener("click", (ev) => copyText(text, ev.currentTarget));
  });
}

chrome();
route();
}
