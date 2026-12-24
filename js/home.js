/* The home page (mockup C, "Terminal 2.0"). Small on purpose: the page is
   static HTML that reads fine without this file; this only adds the motion —
   the build log, the rotating project tile, the three-option estimate. */
(function () {
  const $ = (id) => document.getElementById(id);
  const lang = document.documentElement.getAttribute("data-lang") === "en" ? "en" : "uk";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* old deep links: the calculator moved to its own page, and the contact
     form is gone — Telegram is the way to reach us now */
  if (location.hash === "#calc") { location.replace((lang === "en" ? "/en" : "") + "/calculator"); return; }
  if (location.hash === "#contact") { location.replace("https://telegram.me/slv_visual"); return; }

  // the language links already point at the other copy; remember the choice
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("[data-set-lang]");
    if (a) try { localStorage.setItem("lang", a.getAttribute("data-set-lang")); } catch (_) {}
  });

  /* ---- the build log: prints line by line, rests on LIVE, prints again,
     only while it is on screen ---- */
  const log = $("log"), state = $("log-state");
  if (log && !reduce) {
    const lines = [...log.children];
    log.classList.add("is-js");
    let seen = false, playing = false;
    const STEP = 520, REST = 4200;
    const play = () => {
      playing = true;
      lines.forEach((l) => l.classList.remove("on"));
      if (state) state.textContent = "● running";
      lines.forEach((l, i) => setTimeout(() => l.classList.add("on"), 400 + i * STEP));
      setTimeout(() => { if (state) state.textContent = "● live"; }, 400 + lines.length * STEP);
      setTimeout(() => { playing = false; if (seen) play(); }, 400 + lines.length * STEP + REST);
    };
    new IntersectionObserver((es) => {
      seen = es[0].isIntersecting;
      if (seen && !playing) play();
    }, { threshold: 0.3 }).observe(log);
  }

  /* ---- the project tile: every project in turn. The six in the HTML are
     the fallback; the admin panel's list replaces them when it loads ---- */
  const shots = $("shots");
  if (shots) {
    const host = (u) => String(u || "").replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, "");
    const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const abs = (u) => (!u || /^(https?:)?\/\//.test(u) || u.startsWith("/") ? u : "/" + u);
    let imgs = [...shots.querySelectorAll("img")], k = 0;
    const pad = (n) => String(n).padStart(3, "0");
    const show = (i) => {
      imgs.forEach((im, j) => im.classList.toggle("on", j === i));
      $("purl").textContent = imgs[i].dataset.url;
      $("pname").textContent = imgs[i].dataset.name;
      $("pcase").textContent = pad(i + 1);
      $("ptotal").textContent = pad(imgs.length);
    };
    fetch("/api/projects").then((r) => (r.ok ? r.json() : Promise.reject())).then((list) => {
      list = (list || []).filter((p) => p.image);
      if (!list.length) return;
      imgs.forEach((im) => im.remove());
      const scan = shots.querySelector(".scan");
      list.forEach((p, i) => scan.insertAdjacentHTML("beforebegin",
        `<img src="${esc(abs(p.image))}" data-url="${esc(host(p.link) || "slv_visual")}" data-name="${esc(p.title)}"` +
        ` alt="${esc(p.title)}${lang === "uk" ? " — сайт, розроблений slv_visual" : " — website built by slv_visual"}"` +
        `${i ? ' loading="lazy"' : ""} decoding="async" />`));
      imgs = [...shots.querySelectorAll("img")];
      k = 0; show(0);
    }).catch(() => {});
    show(0);
    if (!reduce) setInterval(() => { if (!document.hidden && imgs.length > 1) { k = (k + 1) % imgs.length; show(k); } }, 3400);
  }

  /* ---- the estimate: three ticks on top of the $400 base. During the New Year
     event the total rests at its flat price, and what climbs is the struck
     regular sum beside it ---- */
  const opts = $("opts"), tot = $("tot-was") || $("tot"), est = $("est-state");
  if (opts && tot) {
    let shown = 400, raf = 0;
    opts.addEventListener("click", (e) => {
      const o = e.target.closest("button.opt");
      if (!o) return;
      o.classList.toggle("on");
      o.setAttribute("aria-pressed", o.classList.contains("on"));
      const to = [...opts.querySelectorAll(".opt.on")].reduce((a, x) => a + (+x.dataset.p || 0), 0);
      if (est) est.textContent = "● updated";
      cancelAnimationFrame(raf);
      const from = shown, t0 = performance.now();
      (function step(now) {
        const p = reduce ? 1 : Math.min((now - t0) / 420, 1);
        shown = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3)));
        tot.textContent = "$" + shown.toLocaleString("en-US");
        if (p < 1) raf = requestAnimationFrame(step);
      })(t0);
    });
  }
})();
