/* ============================================================================
   The New Year event: any one-page landing for $250, with card payments, Nova
   Poshta, booking, Telegram requests and chat in the price. What else is or is
   not in it: NY_IN in js/calc.js, and the terms in landing.html.

   The clock turns it on and off. Every request compares the time with the two
   dates below, so after the last day the pages, the price tables, the schema
   and llms.txt go back to the normal prices with nobody touching the site.

   In the page files the event's copy sits between <!--ny--> and <!--/ny-->,
   and what it stands in for between <!--no-ny--> and <!--/no-ny-->. To end it
   early, move `until`. To remove it for good, delete this file,
   css/new-year.css, js/new-year.js and whatever `grep -rnE "\bny|NY"` finds in
   the pages, js/calc.js and worker/index.js.
   ========================================================================== */

export const NY = {
  price: 250,
  from: Date.parse("2026-12-24T00:00:00+02:00"),
  until: Date.parse("2027-01-11T00:00:00+02:00"), // the whole of 10 January, Kyiv time
};

/* PROMO_NOW is for looking at another day on a local server:
     npx wrangler dev --var PROMO_NOW:2027-01-11T00:00:00+02:00
   It is not in wrangler.toml, so production only ever reads the real clock.
   Read inside a request: at module scope a Worker's clock stands at zero. */
export const clock = (env) => Date.parse((env && env.PROMO_NOW) || "") || Date.now();
export const nyOn = (now) => now >= NY.from && now < NY.until;

/* Keeps one side of the comment pairs and drops the other. A marker alone on
   its line takes the whole line with it, which leaves the off side byte for
   byte the page as it was before the event. */
export function gate(text, on) {
  const keep = on ? "ny" : "no-ny";
  const drop = on ? "no-ny" : "ny";
  return text
    .replace(/^[ \t]*(<!--\/?(?:no-)?ny-->)[ \t]*\r?\n/gm, "$1")
    .replace(new RegExp("<!--" + drop + "-->[\\s\\S]*?<!--/" + drop + "-->", "g"), "")
    .replace(new RegExp("<!--/?" + keep + "-->", "g"), "");
}

/* "17 д 16:04:12". Rendered here so the countdown is right without script and
   does not jump when js/new-year.js takes over; the format is the same there. */
export function nyLeft(ms, lang) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n) => String(n).padStart(2, "0");
  const d = Math.floor(s / 86400);
  return (d ? d + (lang === "en" ? "d " : " д ") : "") +
    p(Math.floor(s / 3600) % 24) + ":" + p(Math.floor(s / 60) % 60) + ":" + p(s % 60);
}

/* Where the offer is spelled out. Both languages of a page sit in one document
   and one of them is hidden, so each block needs an id of its own. */
export const nyTerms = (lang) => (lang === "en" ? "/en/landing#new-year-en" : "/landing#new-year");

/* The dated offer for the structured data, next to the regular prices. */
export const nyOffer = (lang, origin) => ({
  "@type": "Offer",
  name: lang === "en"
    ? "New Year offer: a landing page, end to end"
    : "Новорічна акція: лендінг під ключ",
  price: String(NY.price),
  priceCurrency: "USD",
  validFrom: "2026-12-24T00:00:00+02:00",
  validThrough: "2027-01-10T23:59:59+02:00",
  priceValidUntil: "2027-01-10",
  availability: "https://schema.org/InStock",
  url: origin + nyTerms(lang),
});

/* One line above the header on every page but the home page, where the event is
   the first screen already. The third part shows only where there is room. */
const STRIP = {
  uk: ["Новорічна акція", "будь-який лендінг за $250", " — оплата, Нова Пошта й онлайн-запис у ціні", "до 10 січня", "Умови"],
  en: ["New Year offer", "any landing page for $250", " — payments, Nova Poshta and booking included", "until 10 January", "Details"],
};
function strip(lang, left) {
  const [name, offer, what, until, more] = STRIP[lang] || STRIP.uk;
  return '\n  <a class="ny-strip" href="' + nyTerms(lang) + '">' +
    "<b>" + name + '<i>:</i></b> <span class="ny-strip-offer">' + offer + "<i>" + what + "</i></span>" +
    ' <span class="ny-strip-until">' + until + "</span>" +
    ' <span class="ny-strip-left" data-ny-left aria-hidden="true">' + left + "</span>" +
    ' <span class="ny-strip-more">' + more + " →</span></a>";
}

/* What a messenger shows under a shared link. The <title> and the description
   stay as they are, for the sake of search results that outlive the event; these
   tags are read only when somebody pastes the link. */
const SHARE = {
  uk: ["Новорічна акція: будь-який лендінг за $250",
    "Односторінковий сайт під ключ: оплата, Нова Пошта й онлайн-запис уже в ціні. З 24 грудня до 10 січня включно, потім знову від $400."],
  en: ["New Year offer: any landing page for $250",
    "A one-page site, end to end: payments, Nova Poshta and online booking are in the price. 24 December to 10 January inclusive, then from $400 again."],
};
const SHARE_PAGES = ["index.html", "landing.html"];
function share(html, file, lang) {
  const set = (tag, value) => {
    html = html.replace(new RegExp('((?:og|twitter):' + tag + '" content=")[^"]*', "g"), (_, a) => a + value);
  };
  const [title, desc] = SHARE[lang] || SHARE.uk;
  set("image", "https://www.slv-visual.online/img/og-new-year" + (lang === "en" ? "-en" : "") + ".png");
  if (SHARE_PAGES.includes(file)) {
    set("title", title);
    set("description", desc);
    set("image:alt", title);
  }
  return html;
}

/* Dresses a page that has already been through gate(…, true): the event's dates
   and price for the scripts, its stylesheet and script, the link preview, and
   the strip. */
export function nyDress(html, { file, lang, v, now }) {
  const left = nyLeft(NY.until - now, lang);
  const out = share(html, file, lang)
    .replace("<html ", () =>
      '<html data-ny-price="' + NY.price + '" data-ny-until="' + NY.until + '" data-ny-now="' + now + '" ')
    .replace("</head>", () =>
      '  <link rel="stylesheet" href="/css/new-year.css?v=' + v + '" />\n' +
      '  <script src="/js/new-year.js?v=' + v + '" defer></script>\n</head>')
    .replace(/__NY_LEFT__/g, () => left)
    .replace(/__NY_TERMS__/g, () => nyTerms(lang));
  if (file === "index.html") return out;
  return out.replace(/<body[^>]*>/, (tag) => tag + strip(lang, left));
}
