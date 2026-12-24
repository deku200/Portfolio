/* The New Year event, on the visitor's side: the countdown on every page and
   the scene on the home page. The Worker links this file only while the event
   runs (worker/new-year.js) and puts its dates on <html>. */
(function () {
  const data = document.documentElement.dataset;
  const until = +data.nyUntil, served = +data.nyNow;
  if (!until) return;
  const en = data.lang === "en";

  /* ---- time left, by the visitor's own clock, corrected when it is clearly
     wrong. Behind the moment the page was made: the clock is slow. Past the end:
     either an old tab brought back to life, which one reload returns to the
     normal prices, or a fast clock, and then the reloaded page still has the
     event on it and the server's time is the one to believe. The Back button may
     show the page from the browser's cache, so that one is always reloaded. ---- */
  let skew = Date.now() < served - 60000 ? served - Date.now() : 0;
  const remaining = () => until - Date.now() - skew;
  if (remaining() <= 0) {
    let tried = true;
    try {
      const nav = performance.getEntriesByType("navigation")[0] || {};
      tried = sessionStorage.getItem("ny-over") === "1" && nav.type !== "back_forward";
      sessionStorage.setItem("ny-over", "1");
    } catch (_) { /* no storage: never risk a reload loop */ }
    if (!tried) { location.reload(); return; }
    skew = served - Date.now();
  }

  // the same format as nyLeft() in worker/new-year.js, which prints the first one
  const pad = (n) => String(n).padStart(2, "0");
  const clock = (ms) => {
    const s = Math.max(0, Math.floor(ms / 1000)), d = Math.floor(s / 86400);
    return (d ? d + (en ? "d " : " д ") : "") +
      pad(Math.floor(s / 3600) % 24) + ":" + pad(Math.floor(s / 60) % 60) + ":" + pad(s % 60);
  };
  const spots = document.querySelectorAll("[data-ny-left]");
  (function tick() {
    const ms = remaining();
    spots.forEach((n) => { n.textContent = clock(ms); });
    if (ms > 0) return void setTimeout(tick, (ms % 1000) + 15);
    // over while the page was open. Whoever is half way through the calculator
    // keeps the price they started with for one more hour
    const grace = document.getElementById("calc") ? 3600000 : 0;
    setTimeout(() => location.reload(), Math.max(2000, grace + ms));
  })();

  /* ==== the home page: the DOM tree and its string of lights, one bulb for each
     thing the price covers. The HTML already holds the finished state (the price,
     the list, the tree as plain text); this redraws the tree on a canvas and
     switches the lights on. ==== */
  const $ = (s) => document.querySelector(s);
  const box = $("#ny-scene"), cv = box && box.querySelector("canvas");
  if (!cv) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const win = box.closest(".win"), pre = box.querySelector("pre"), g = cv.getContext("2d");
  const items = [...document.querySelectorAll("#ny-plugs li")], N = items.length;
  // both languages are in the markup: keep the one on screen
  pre.querySelectorAll('[data-lang-block]:not([data-lang-block="' + data.lang + '"])').forEach((n) => n.remove());
  const rows = pre.textContent.trim().split("\n"), R = rows.length;
  // a line shorter than the one above it starts a new tier; the last tier is the trunk
  const tiers = [];
  rows.forEach((r, i) => {
    if (!i || r.length < rows[i - 1].length) tiers.push({ a: i });
    tiers[tiers.length - 1].b = i;
  });
  const trunk = tiers.pop();

  const BG = "#070707", WHITE = "255,255,255", RED = "232,35,26", GREEN = "157,255,158";
  const HUE = [WHITE, RED, GREEN]; // same order as the bullets in the list
  const ink = (c, a) => "rgba(" + c + "," + a + ")";
  const FONT = 'px "JetBrains Mono", ui-monospace, monospace';

  let W, H, dpr, fs, adv, lh, top, body, text, tip, wire, bulbs, order, tags;
  const flakes = [];

  const sheet = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr);
    const k = c.getContext("2d"); k.scale(dpr, dpr); draw(k);
    return c;
  };
  const glow = (k, r, ...stops) => {
    const q = k.createRadialGradient(r, r, 0, r, r, r);
    stops.forEach(([p, c]) => q.addColorStop(p, c));
    k.fillStyle = q; k.fillRect(0, 0, 2 * r, 2 * r);
  };
  const left = (i) => Math.round((W / 2 - rows[i].length * adv / 2) * dpr) / dpr;

  // the markup, fully lit: punctuation, names, attributes and values, tinted as in an editor
  const type = (k) => {
    k.font = "600 " + fs + FONT;
    rows.forEach((r, i) => {
      const t = tiers.find((t) => i <= t.b);
      const f = t ? .66 + .34 * (i - t.a) / (t.b - t.a) : .55; // darker under the tier above
      let tag = 0, name = 0, str = 0;
      [...r].forEach((c, j) => {
        let hue = WHITE, a = 1;
        if (c === "<" || c === ">") { tag = name = c === "<"; hue = GREEN; a = .76; }
        else if (str || c === '"') { a = .84; if (c === '"') str = !str; }
        else if (tag) {
          if (c === " ") name = 0;
          hue = name || c === "=" ? GREEN : WHITE; a = name ? 1 : .68;
        }
        if (!j || j === r.length - 1) a = 1;
        k.fillStyle = ink(t ? hue : WHITE, a * f);
        k.fillText(c, left(i) + j * adv, top + i * lh + lh / 2 + fs * .36);
      });
    });
  };
  // the silhouette: a skirt per tier, flaring to a point past its longest line
  const skirt = (k, t, hue, flare, a0, a1) => {
    const y0 = top + t.a * lh, y1 = top + (t.b + 1) * lh, half = (i) => rows[i].length * adv / 2;
    const side = [[half(t.a) - flare / 2, y0]];
    for (let i = t.a; i <= t.b; i++) side.push([half(i), y0 + (i - t.a + .5) * lh]);
    side.push([half(t.b) + flare, y1]);
    k.beginPath();
    side.forEach(([x, y]) => k.lineTo(W / 2 + x, y));
    side.reverse().forEach(([x, y]) => k.lineTo(W / 2 - x, y));
    k.fillStyle = BG; k.fill();
    const q = k.createLinearGradient(0, y0, 0, y1);
    q.addColorStop(0, ink(hue, a0)); q.addColorStop(1, ink(hue, a1));
    k.fillStyle = q; k.fill();
  };

  const build = () => {
    if (!box.clientWidth || !box.clientHeight) return; // no size for a moment: keep what there is
    W = box.clientWidth; H = box.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    // whole pixels keep the letters sharp on an ordinary screen; dense ones can take quarters
    const q = dpr < 2 ? dpr : dpr * 4;
    adv = Math.floor(parseFloat(getComputedStyle(pre).fontSize) * .6 * q) / q;
    fs = adv / .6; lh = adv * 2; top = H - R * lh;
    body = sheet(W, H, (k) => {
      skirt(k, trunk, WHITE, 0, .03, .08);
      for (let n = tiers.length; n--;) skirt(k, tiers[n], GREEN, adv * 1.4, .02, .15);
    });
    text = sheet(W, H, type);
    tip = sheet(fs * 8, fs * 8, (k) => {
      const w = Math.round(adv * 1.5), h = Math.round(lh * 1.1);
      glow(k, fs * 4, [0, ink(GREEN, .3)], [.6, ink(GREEN, 0)]);
      k.fillStyle = "rgb(" + GREEN + ")"; k.fillRect(Math.round(fs * 4 - w / 2), Math.round(fs * 4 - h / 2), w, h);
    });

    // the string: a sagging swag per tier with 1, 2, 3 and 4 bulbs
    wire = []; bulbs = [];
    let s = 0;
    tiers.forEach((t, n) => {
      const h = (t.b - t.a + 1) * lh, y = top + t.a * lh, s0 = s;
      const x0 = rows[t.a + Math.round((t.b - t.a) * .36)].length * adv / 2, x1 = rows[t.b - 1].length * adv / 2;
      const y0 = y + h * .36, y1 = y + h * .74, c = (y0 + y1) / 2 + h * .46;
      for (let j = 0; j <= 48; j++) {
        const u = j / 48, v = 1 - u, o = wire[wire.length - 1];
        const p = { x: W / 2 - v * v * x0 + u * u * x1, y: v * v * y0 + 2 * u * v * c + u * u * y1, cut: !j };
        if (j) s += Math.hypot(p.x - o.x, p.y - o.y);
        p.s = s; wire.push(p);
      }
      for (let b = 0; b <= n; b++) {
        const at = s0 + (s - s0) * (b + .5) / (n + 1), p = wire.find((p) => p.s >= at);
        bulbs.push({ x: p.x, y: p.y + fs * .5, s: at });
      }
    });

    // every bulb owns a patch: the markup it lights, coloured close by and fading with distance
    const r = fs * 5.4;
    bulbs.forEach((b, i) => {
      b.i = i; b.c = HUE[i % 3]; b.r = r;
      const red = b.c === RED;
      b.patch = sheet(2 * r, 2 * r, (k) => {
        k.drawImage(text, r - b.x, r - b.y, W, H);
        k.globalCompositeOperation = "source-atop";
        if (red) glow(k, r, [.28, "#8c8c8c"], [.62, "rgba(140,140,140,0)"]); // red leaves through grey: over green it would turn brown
        glow(k, r, [.12, ink(b.c, 1)], [red ? .32 : .5, ink(b.c, 0)]);
        k.globalCompositeOperation = "destination-in";
        glow(k, r, [.5, "#000"], [1, "rgba(0,0,0,0)"]);
        k.globalCompositeOperation = "destination-over";
        glow(k, r, [0, ink(b.c, .34)], [.34, ink(b.c, 0)]);
      });
    });
    order = [2, 0, 1].flatMap((h) => bulbs.filter((b) => b.i % 3 === h)); // red last, for the same reason

    // where each integration sits in the markup, so that its tag can answer when it connects
    tags = items.map((li) => {
      const q = li.dataset.tag, i = rows.findIndex((r) => r.includes(q));
      return [left(i) + rows[i].indexOf(q) * adv, top + i * lh, q.length * adv, lh];
    });

    flakes.length = 0;
    for (let i = Math.round(W * H / 5600); i--;) {
      const z = i % 3; // 0 far, 2 near
      flakes.push({ x: Math.random() * W, y: Math.random() * H, z, v: 7 + z * 5 + Math.random() * 5, p: Math.random() * 6.3 });
    }
  };

  /* ---- one frame ---- */
  const on = new Array(N).fill(0); // the moment each bulb came on, 0 while it is off
  let run = 0, t0 = 0, t1 = 1;     // the current is on its way to bulb number `run`, from t0 to t1
  const power = (i, now) => {
    const e = now - on[i];
    if (!on[i]) return 0;
    if (e < 90) return e < 45 ? .8 : .15; // a filament catches, blinks, holds
    return .88 + .12 * Math.sin(now / 1100 + i * 2.1) + .5 * Math.exp((90 - e) / 160);
  };
  const trace = (from, to, w, c) => {
    g.beginPath();
    wire.forEach((p, i) => {
      if (p.s < from || p.s > to) return;
      if (p.cut || !i || wire[i - 1].s < from) g.moveTo(p.x, p.y); else g.lineTo(p.x, p.y);
    });
    g.globalCompositeOperation = "source-atop"; // clipped to the tree: at its edges the string goes round the back
    g.lineWidth = w; g.strokeStyle = c; g.stroke();
    g.globalCompositeOperation = "source-over";
  };
  const frame = (now, dt) => {
    if (!text) return; // not built yet
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.font = "400 " + fs + FONT;
    for (const f of flakes) {
      f.y += f.v * dt;
      if (f.y > H + fs) { f.y = -2; f.x = Math.random() * W; }
      g.fillStyle = ["#4c4c4c", "#3a3a3a", "#666"][f.z];
      g.fillText(".+*"[f.z], f.x + Math.sin(now / 1900 + f.p) * 5, f.y);
    }
    g.drawImage(body, 0, 0, W, H);

    const a = run > 1 ? bulbs[run - 2].s : 0, z = run ? bulbs[run - 1].s : 0;
    const live = on[N - 1] ? 1e9 : a + (z - a) * Math.min(1, (now - t0) / (t1 - t0));
    trace(0, 1e9, 1.5, "#383838");
    trace(0, live, 1.5, "#9a9a9a");
    g.globalAlpha = .58; g.drawImage(text, 0, 0, W, H);
    order.forEach((b) => {
      b.p = power(b.i, now);
      if (!b.p) return;
      g.globalAlpha = Math.min(1, b.p);
      g.drawImage(b.patch, b.x - b.r, b.y - b.r, 2 * b.r, 2 * b.r);
      const e = (now - on[b.i]) / 900, t = tags[b.i];
      if (e < 1) { g.globalAlpha = 1 - e; g.drawImage(text, ...t.map((v) => v * dpr), ...t); } // its tag flashes
    });
    g.globalAlpha = 1;
    if (run && !on[N - 1]) trace(live - fs, live, 2, "#fff"); // the current on its way
    bulbs.forEach((b) => {
      const dot = (r, c) => { g.fillStyle = c; g.beginPath(); g.arc(b.x, b.y, r, 0, 6.3); g.fill(); };
      dot(fs * .4 + 2, BG);
      g.fillStyle = "#9a9a9a"; g.fillRect(b.x - 1, b.y - fs * .4 - 2, 2, 3); // the socket
      dot(fs * .4, "#333");
      if (b.p) { g.globalAlpha = Math.min(1, b.p * 1.3); dot(fs * .4, "rgb(" + b.c + ")"); g.globalAlpha = 1; }
    });
    // the topper: a terminal cursor; it blinks, but never goes dark
    g.globalAlpha = reduce || now % 1060 < 620 ? 1 : .45;
    g.drawImage(tip, W / 2 - fs * 4, top - lh * .56 - fs * 4, fs * 8, fs * 8);
    g.globalAlpha = 1;
  };

  /* ---- the loop: ~24 fps, only while the scene is on screen ---- */
  let seen = false, raf = 0, last = 0;
  const loop = (now) => {
    raf = 0;
    if (!seen || document.hidden) return;
    if (dpr !== Math.min(devicePixelRatio || 1, 2)) build(); // moved to a sharper screen
    if (now - last > 40) { frame(now, Math.min(.1, (now - last) / 1000)); last = now; }
    raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };

  /* ---- the show: timers only, so it always ends in the finished state. As the
     lights come on the sum climbs through the regular price list, base price
     first; then it is struck out and the event's price takes its place ---- */
  const state = $("#ny-state"), log = $("#ny-log"), big = $("#ny-price b");
  const money = (n) => "$" + n.toLocaleString("en-US"), price = +data.nyPrice;
  let sum = +$("#ny-price s").dataset.base;
  const say = (t) => { log.firstElementChild.remove(); log.insertAdjacentHTML("beforeend", "<span>" + t + "</span>"); };
  const step = () => {
    const now = performance.now();
    if (run) {
      const li = items[run - 1];
      on[run - 1] = now; li.classList.add("on");
      log.lastElementChild.insertAdjacentHTML("beforeend", " <i>ok</i>");
      state.textContent = "○ " + pad(run) + "/" + N;
      sum += +li.dataset.p || 0; big.textContent = money(sum);
    }
    frame(now, 0);
    if (run === N) return void setTimeout(settle, 520);
    const ms = 470 - 210 * Math.min(1, run / 6); // the first ones slowly enough to read
    say("connect " + items[run].dataset.log);
    t0 = now; t1 = now + ms; run++;
    setTimeout(step, ms);
  };
  const settle = () => {
    say(N + "/" + N + " connected");
    state.textContent = "● connected";
    win.classList.remove("is-wait");
    let i = 0;
    (function down() { // 1 − (1 − t)³: a quick drop that lands softly
      const t = ++i / 14;
      big.textContent = money(Math.round(price + (sum - price) * Math.pow(1 - t, 3)));
      if (t < 1) setTimeout(down, 40);
    })();
  };

  const start = () => {
    if (reduce) { on.fill(-1e6); run = N; } else {
      win.classList.add("is-wait"); big.textContent = money(sum); state.textContent = "○ 00/" + N;
      say(""); say(""); say("open dom-tree.html");
    }
    build(); box.classList.add("is-lit");
    frame(performance.now(), 0);
    let played = reduce;
    new IntersectionObserver((e) => {
      seen = e[0].isIntersecting; if (seen) wake();
      if (!played && e[0].intersectionRatio > .4) { played = true; setTimeout(step, 700); }
    }, { threshold: [0, .45] }).observe(box);
    document.addEventListener("visibilitychange", wake);
    new ResizeObserver(() => { if (box.clientWidth !== W || box.clientHeight !== H) { build(); frame(performance.now(), 0); } }).observe(box);
  };
  document.fonts.load('600 12px "JetBrains Mono"', "<aЛ").catch(() => {}).then(start);
})();
