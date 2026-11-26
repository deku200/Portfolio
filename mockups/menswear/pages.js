/* FLOMAN — логіка окремих сторінок (за body[data-page]). */
(() => {
  const { $, $$, esc, SW, SWN, PRODUCTS, CATS, COLLS, img, uah, byId, card, price, url, cat, toast } = FL;
  const page = document.body.dataset.page;
  const crumbs = (...items) => `<nav class="crumbs" aria-label="Хлібні крихти"><a href="./">Головна</a>${items.map(([t, h]) => `<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1"><path d="m5 3 4 4-4 4"/></svg>${h ? `<a href="${h}">${esc(t)}</a>` : `<span>${esc(t)}</span>`}`).join('')}</nav>`;

  /* ---------- slider (головна, схожі товари) ---------- */
  function slider(root) {
    const track = $('.slider__track', root), prev = $('.slider__arrow--prev', root), next = $('.slider__arrow--next', root);
    const sync = () => { prev.hidden = track.scrollLeft < 8; next.hidden = track.scrollLeft > track.scrollWidth - track.clientWidth - 8; };
    const step = () => (track.firstElementChild?.offsetWidth || 300) + 32;
    prev.onclick = () => track.scrollBy({ left: -step(), behavior: 'smooth' });
    next.onclick = () => track.scrollBy({ left: step(), behavior: 'smooth' });
    track.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync);
    return { set(list) { track.innerHTML = list.map(card).join(''); track.scrollLeft = 0; sync(); } };
  }
  const SLIDER = id => `<div class="slider" id="${id}"><div class="slider__track"></div>
    <button class="slider__arrow slider__arrow--prev" aria-label="Попередній" hidden><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M10 3 5 8l5 5"/></svg></button>
    <button class="slider__arrow slider__arrow--next" aria-label="Наступний"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m6 3 5 5-5 5"/></svg></button></div>`;

  /* =====================================================  HOME  */
  if (page === 'home') {
    const sl = slider($('#bestSlider'));
    const show = k => sl.set(PRODUCTS.filter(p => p.tags.includes(k)));
    $$('.tab').forEach(t => t.onclick = () => {
      $$('.tab').forEach(x => { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t); });
      show(t.dataset.tab);
    });
    show('best');

    const heroTrack = $('#heroTrack'); let heroI = 0;
    setInterval(() => {
      if (innerWidth > 989) { heroTrack.style.transform = ''; return; }
      heroI ^= 1; heroTrack.style.transform = `translateX(${-100 * heroI}%)`;
    }, 4500);

    const cks = $('#cks'), cksTrack = $('#cksTrack'), hdr = $('#hdr'); let over = 0;
    const moveCks = () => {
      if (!over) return;
      const x = Math.min(over, Math.max(0, hdr.offsetHeight - cks.getBoundingClientRect().top));
      cksTrack.style.transform = `translate3d(${-x}px,0,0)`;
    };
    const sizeCks = () => {
      if (innerWidth < 750) { cks.style.height = ''; cksTrack.style.transform = ''; over = 0; return; }
      over = cksTrack.scrollWidth - innerWidth;
      cks.style.height = (cks.firstElementChild.offsetHeight + over) + 'px';
      moveCks();
    };
    addEventListener('scroll', moveCks, { passive: true });
    addEventListener('resize', sizeCks); addEventListener('load', sizeCks); sizeCks();

    const soc = $('#social'); let down = false, sx = 0, sl0 = 0, moved = false;
    soc.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl0 = soc.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const d = e.clientX - sx; if (Math.abs(d) > 4) { moved = true; soc.classList.add('is-drag'); } soc.scrollLeft = sl0 - d; });
    addEventListener('pointerup', () => { down = false; soc.classList.remove('is-drag'); });
    addEventListener('pointercancel', () => { down = false; soc.classList.remove('is-drag'); });
    /* без цього браузер починає «тягнути» посилання з фото й обриває прокрутку */
    soc.addEventListener('dragstart', e => e.preventDefault());
    const socBox = soc.parentElement;
    socBox.insertAdjacentHTML('beforeend', `<button class="slider__arrow slider__arrow--prev" aria-label="Попередні фото" hidden><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M10 3 5 8l5 5"/></svg></button>
      <button class="slider__arrow slider__arrow--next" aria-label="Наступні фото"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4"><path d="m6 3 5 5-5 5"/></svg></button>`);
    const sPrev = $('.slider__arrow--prev', socBox), sNext = $('.slider__arrow--next', socBox);
    const socSync = () => { sPrev.hidden = soc.scrollLeft < 8; sNext.hidden = soc.scrollLeft > soc.scrollWidth - soc.clientWidth - 8; };
    const socStep = () => soc.firstElementChild.offsetWidth + 10;
    sPrev.onclick = () => soc.scrollBy({ left: -socStep(), behavior: 'smooth' });
    sNext.onclick = () => soc.scrollBy({ left: socStep(), behavior: 'smooth' });
    soc.addEventListener('scroll', socSync, { passive: true }); addEventListener('resize', socSync); socSync();
    soc.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);

    const box = $('#seoBox'), tg = $('#seoToggle');
    tg.onclick = () => {
      const on = box.classList.toggle('is-open');
      box.style.maxHeight = on ? box.scrollHeight + 'px' : '';
      tg.textContent = on ? 'Згорнути' : 'Читати більше';
      tg.setAttribute('aria-expanded', on);
    };
  }

  /* =====================================================  CATALOG  */
  if (page === 'catalog') {
    const main = $('main');
    const SORTS = [['rec', 'Рекомендовано'], ['new', 'Спершу новинки'], ['asc', 'Ціна: від низької до високої'], ['desc', 'Ціна: від високої до низької'], ['az', 'За алфавітом, А–Я']];
    const allSizes = [...FL.SIZES.alpha, ...FL.SIZES.tailor, ...FL.SIZES.waist];
    const allColors = Object.keys(SW).filter(c => PRODUCTS.some(p => p.sw.includes(c)));
    const maxP = Math.max(...PRODUCTS.map(p => p.p));
    const st = { c: 'all', q: '', sort: 'rec', cats: new Set(), sizes: new Set(), colors: new Set(), min: '', max: '' };

    main.innerHTML = `
      <div id="cCrumbs"></div>
      <header class="chead"><h1 class="h-xl" id="cTitle"></h1><p class="chead__sub" id="cSub"></p></header>
      <div class="cnav" id="cnav">
        <button class="cnav__btn" data-open="filters">Фільтри<span id="fCount"></span></button>
        <div class="cnav__tabs" id="cTabs">${CATS.map(c => `<a href="${cat(c.k)}" data-k="${c.k}">${c.t}</a>`).join('')}</div>
        <div class="cnav__sort" id="cSort">
          <button class="cnav__btn" aria-haspopup="listbox" aria-expanded="false">Сортувати за<svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor"><path d="m2 3.5 3 3 3-3"/></svg></button>
          <ul role="listbox">${SORTS.map(([k, t]) => `<li><button data-sort="${k}">${t}</button></li>`).join('')}</ul>
        </div>
      </div>
      <div class="chips" id="chips"></div>
      <div class="grid" id="grid"></div>
      <div class="empty" id="empty" hidden><p class="h-md">Нічого не знайшлося</p><p>Спробуйте змінити фільтри або запит.</p><button class="btn-pill btn-pill--auto" data-clear>Очистити фільтри</button></div>`;

    document.body.insertAdjacentHTML('beforeend', `
      <aside class="drawer drawer--left filters" id="filters" aria-label="Фільтри">
        <div class="filters__head"><span>Фільтри</span><button data-close aria-label="Закрити">${FL.X}</button></div>
        <div class="filters__body">
          <details class="fgrp" open><summary>Категорія</summary><div class="fgrp__vals">${CATS.slice(1).map(c => `<button data-f="cats" data-v="${c.k}">${c.t}</button>`).join('')}</div></details>
          <details class="fgrp"><summary>Розмір</summary><div class="fgrp__vals">${allSizes.map(s => `<button data-f="sizes" data-v="${s}">${s}</button>`).join('')}</div></details>
          <details class="fgrp"><summary>Колір</summary><div class="fgrp__vals fgrp__vals--col">${allColors.map(c => `<button data-f="colors" data-v="${c}"><i style="background:${SW[c]}"></i>${SWN[c]}</button>`).join('')}</div></details>
          <details class="fgrp"><summary>Вартість</summary><div class="fgrp__price"><label>від <input type="number" id="fMin" min="0" step="100" placeholder="0" inputmode="numeric"></label><label>до <input type="number" id="fMax" min="0" step="100" placeholder="${maxP}" inputmode="numeric"></label><span>₴</span></div></details>
        </div>
        <div class="filters__foot"><button class="btn-pill btn-pill--auto" data-close id="fView"></button><button class="ulink" data-clear>Очистити фільтри</button></div>
      </aside>`);

    const match = p => FL.inSet(p, st.c)
      && (!st.q || (p.t + ' ' + FL.catTitle(p.cat)).toLowerCase().includes(st.q.toLowerCase()))
      && (!st.cats.size || st.cats.has(p.cat))
      && (!st.sizes.size || p.sizes.some(s => st.sizes.has(s) && !p.off.includes(s)))
      && (!st.colors.size || p.sw.some(c => st.colors.has(c)))
      && (st.min === '' || p.p >= +st.min) && (st.max === '' || p.p <= +st.max);
    const sorters = { rec: (a, b) => a.i - b.i, new: (a, b) => b.tags.includes('new') - a.tags.includes('new') || a.i - b.i, asc: (a, b) => a.p - b.p, desc: (a, b) => b.p - a.p, az: (a, b) => a.t.localeCompare(b.t, 'uk') };
    const plural = n => n % 10 === 1 && n % 100 !== 11 ? 'товар' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'товари' : 'товарів';

    function draw() {
      const list = PRODUCTS.filter(match).sort(sorters[st.sort]);
      const title = st.q ? `Пошук: «${st.q}»` : FL.catTitle(st.c);
      document.title = `${title} — FLOMAN`;
      $('#cCrumbs').innerHTML = crumbs(st.c === 'all' && !st.q ? ['Каталог'] : ['Каталог', cat('all')], ...(st.c === 'all' && !st.q ? [] : [[title]]));
      $('#cTitle').textContent = title;
      $('#cSub').textContent = st.q ? `${list.length} ${plural(list.length)}` : (COLLS[st.c]?.d || `${list.length} ${plural(list.length)}`);
      $$('#cTabs a').forEach(a => a.classList.toggle('is-on', !st.q && a.dataset.k === st.c));
      const tabs = $('#cTabs'), on = $('a.is-on', tabs);
      if (on) tabs.scrollLeft = on.offsetLeft - tabs.offsetLeft - (tabs.clientWidth - on.offsetWidth) / 2;
      $('#grid').innerHTML = list.map(card).join('');
      $('#empty').hidden = !!list.length;
      const nF = st.cats.size + st.sizes.size + st.colors.size + (st.min !== '' || st.max !== '' ? 1 : 0);
      $('#fCount').textContent = nF ? ` (${nF})` : '';
      $('#fView').textContent = `Переглянути ${list.length} ${plural(list.length)}`;
      $$('#filters [data-f]').forEach(b => b.classList.toggle('is-on', st[b.dataset.f].has(b.dataset.v)));
      $$('#cSort [data-sort]').forEach(b => b.classList.toggle('is-on', b.dataset.sort === st.sort));
      const chips = [...['cats', 'sizes', 'colors'].flatMap(f => [...st[f]].map(v => [f, v, f === 'cats' ? FL.catTitle(v) : f === 'colors' ? SWN[v] : 'Розмір ' + v])),
        ...(st.min !== '' || st.max !== '' ? [['price', '', `${st.min || 0}–${st.max || maxP} ₴`]] : [])];
      $('#chips').innerHTML = chips.map(([f, v, t]) => `<button data-chip="${f}" data-v="${v}">${t}<span>×</span></button>`).join('');
    }
    function clear() { st.cats.clear(); st.sizes.clear(); st.colors.clear(); st.min = st.max = ''; $('#fMin').value = $('#fMax').value = ''; }
    function fromHash() {
      const p = FL.params();
      st.q = (p.get('q') || '').trim();
      st.c = st.q ? 'all' : (CATS.some(c => c.k === p.get('c')) || COLLS[p.get('c')] ? p.get('c') : 'all');
      clear(); draw(); scrollTo(0, 0);
    }
    addEventListener('hashchange', fromHash);

    document.addEventListener('click', e => {
      const f = e.target.closest('#filters [data-f]'), chip = e.target.closest('[data-chip]'), s = e.target.closest('[data-sort]');
      if (f) { const set = st[f.dataset.f]; set.has(f.dataset.v) ? set.delete(f.dataset.v) : set.add(f.dataset.v); draw(); }
      if (chip) { if (chip.dataset.chip === 'price') { st.min = st.max = ''; $('#fMin').value = $('#fMax').value = ''; } else st[chip.dataset.chip].delete(chip.dataset.v); draw(); }
      if (e.target.closest('[data-clear]')) { clear(); draw(); }
      if (s) { st.sort = s.dataset.sort; draw(); }
      const sortBox = $('#cSort'), tgl = e.target.closest('#cSort > .cnav__btn');
      const on = tgl ? !sortBox.classList.contains('is-open') : false;
      sortBox.classList.toggle('is-open', on); $('.cnav__btn', sortBox).setAttribute('aria-expanded', on);
    });
    ['fMin', 'fMax'].forEach(id => $('#' + id).addEventListener('input', e => { st[id === 'fMin' ? 'min' : 'max'] = e.target.value; draw(); }));
    fromHash();
  }

  /* =====================================================  PRODUCT  */
  if (page === 'product') {
    const main = $('main');
    function draw() {
      const p = byId(FL.params().get('id'));
      if (!p) {
        document.title = 'Товар не знайдено — FLOMAN';
        main.innerHTML = `<section class="empty empty--page"><p class="h-xl">Такого товару немає</p><p>Можливо, його вже розпродано або посилання застаріло.</p><a class="btn-pill btn-pill--auto" href="${cat('all')}">До каталогу</a></section>`;
        return;
      }
      document.title = `${p.t} — FLOMAN`;
      const shots = [img(p.ph, 1200, 1800), img(p.ph, 1200, 1800, '&crop=focalpoint&fp-x=.5&fp-y=.3&fp-z=1.9'), img(p.ph, 1200, 1800, '&crop=focalpoint&fp-x=.5&fp-y=.62&fp-z=1.7'), img(p.ph, 1200, 1800, '&crop=focalpoint&fp-x=.42&fp-y=.45&fp-z=2.6')];
      const thumbs = shots.map(s => s.replace('w=1200&h=1800', 'w=140&h=210'));
      const related = [...PRODUCTS.filter(x => x.cat === p.cat && x !== p), ...PRODUCTS.filter(x => x.cat !== p.cat && x.line === p.line), ...PRODUCTS.filter(x => x.tags.includes('best') && x.cat !== p.cat && x.line !== p.line)].slice(0, 8);
      main.innerHTML = `
        ${crumbs([FL.catTitle(p.cat), cat(p.cat)], [p.t])}
        <div class="pp">
          <div class="pp__gallery">
            <div class="pp__stack" id="ppStack">${shots.map((s, i) => `<div class="pp__shot" id="shot${i}"><img src="${s}" alt="${esc(p.t)}${i ? ', деталь ' + i : ''}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></div>`).join('')}</div>
            <div class="pp__rail"><div class="pp__thumbs">${thumbs.map((s, i) => `<button data-shot="${i}" class="${i ? '' : 'is-on'}" aria-label="Фото ${i + 1}"><img src="${s}" alt=""></button>`).join('')}</div></div>
            <div class="pp__dots">${shots.map((_, i) => `<i class="${i ? '' : 'is-on'}"></i>`).join('')}</div>
          </div>
          <div class="pp__content"><div class="pp__form">
            <h1 class="h-xl pp__title">${esc(p.t)}</h1>
            <div class="pp__price">${price(p)}</div>
            <div class="pp__desc">${p.about.map(t => `<p>${t}</p>`).join('')}<p>${p.lineText}</p></div>
            <div class="pp__row">
              <div class="pp__sizes" id="ppSizes" role="radiogroup" aria-label="Розмір">${p.sizes.map(s => `<button role="radio" aria-checked="false" data-size="${s}"${p.off.includes(s) ? ' disabled title="Немає в наявності"' : ''}>${s}</button>`).join('')}</div>
              <button class="pp__guide" data-open="sizes">Розмірна сітка</button>
            </div>
            <div class="pp__row">
              <div class="pp__colors" id="ppColors">${p.sw.map((c, j) => `<button class="${j ? '' : 'is-on'}" data-c="${c}" aria-label="${SWN[c]}" title="${SWN[c]}"><i style="background:${SW[c]}"></i></button>`).join('')}</div>
              <span class="pp__legend">Колір <b id="ppColorName">${SWN[p.sw[0]]}</b></span>
            </div>
            <p class="pp__err" id="ppErr" hidden>Оберіть розмір</p>
            <button class="pp__add" id="ppAdd"><span>Додати в кошик</span><span>${uah(p.p)}</span></button>
            <div class="pp__hint"><button class="pp__wish${FL.wish.has(p.id) ? ' is-on' : ''}" id="ppWish">${FL.HEART(16)}<span></span></button><span>Доставка 1–3 дні · обмін 14 днів</span></div>
            <div class="acc">
              <details open><summary>Склад і догляд</summary><div><p>${p.comp}</p><p>${p.care}</p></div></details>
              <details><summary>Посадка</summary><div><p>Модель на фото: зріст 186 см, розмір ${p.sizes[1]}. Річ сідає в розмір. Якщо ви між двома розмірами або любите вільніший силует — беріть більший.</p></div></details>
              <details><summary>Доставка та оплата</summary><div><p>Відправляємо Новою поштою щодня, крім неділі. Доставка по Україні — 1–3 дні, безкоштовно від ${uah(FL.FREE_FROM)}.</p><p>Оплата карткою онлайн або при отриманні. <a href="delivery.html">Докладніше</a></p></div></details>
              <details><summary>Обмін і повернення</summary><div><p>Річ можна обміняти чи повернути протягом 14 днів, якщо вона не була в носінні й збережено ярлики. <a href="returns.html">Умови повернення</a></p></div></details>
            </div>
          </div></div>
        </div>
        <section class="tabsec tabsec--rel"><h2 class="h-md rel__title">Вам також сподобається</h2>${SLIDER('relSlider')}</section>
        <div class="cbar" id="cbar"><img src="${img(p.ph, 96, 120)}" alt=""><div class="cbar__t"><b>${esc(p.t)}</b><span>${price(p)}</span></div><button class="pp__add pp__add--bar" id="cbarAdd"><span>Додати в кошик</span></button></div>`;
      slider($('#relSlider')).set(related);

      let size = null, color = p.sw[0];
      const wishBtn = $('#ppWish');
      const wishText = () => { wishBtn.lastElementChild.textContent = FL.wish.has(p.id) ? 'У списку бажань' : 'Додати до списку бажань'; wishBtn.classList.toggle('is-on', FL.wish.has(p.id)); };
      wishText(); wishBtn.onclick = () => { FL.toggleWish(p.id); wishText(); };
      $('#ppSizes').onclick = e => {
        const b = e.target.closest('[data-size]'); if (!b || b.disabled) return;
        size = b.dataset.size; $('#ppErr').hidden = true;
        $$('#ppSizes button').forEach(x => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-checked', x === b); });
      };
      $('#ppColors').onclick = e => {
        const b = e.target.closest('[data-c]'); if (!b) return;
        color = b.dataset.c; $('#ppColorName').textContent = SWN[color];
        $$('#ppColors button').forEach(x => x.classList.toggle('is-on', x === b));
      };
      const addNow = () => {
        if (!size) { $('#ppErr').hidden = false; $('#ppSizes').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
        FL.add(p.id, size, color);
      };
      $('#ppAdd').onclick = addNow; $('#cbarAdd').onclick = addNow;

      /* мініатюри ↔ фото */
      const shotsEl = $$('.pp__shot'), stack = $('#ppStack');
      const mark = i => { $$('.pp__thumbs button').forEach((b, j) => b.classList.toggle('is-on', j === i)); $$('.pp__dots i').forEach((d, j) => d.classList.toggle('is-on', j === i)); };
      $('.pp__thumbs').onclick = e => { const b = e.target.closest('[data-shot]'); if (b) shotsEl[+b.dataset.shot].scrollIntoView({ behavior: 'smooth', block: 'start' }); };
      const io = new IntersectionObserver(es => es.forEach(en => en.isIntersecting && mark(shotsEl.indexOf(en.target))), { rootMargin: '-45% 0px -45% 0px' });
      shotsEl.forEach(s => io.observe(s));
      stack.addEventListener('scroll', () => { if (innerWidth < 990) mark(Math.round(stack.scrollLeft / stack.clientWidth)); }, { passive: true });

      /* липка панель покупки */
      new IntersectionObserver(([en]) => $('#cbar').classList.toggle('is-on', !en.isIntersecting && en.boundingClientRect.top < 120), { rootMargin: '-90px 0px 0px 0px' }).observe($('#ppAdd'));
    }
    addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
    draw();
  }

  /* =====================================================  WISHLIST  */
  if (page === 'wishlist') {
    const draw = () => {
      const list = FL.wish.ids().map(byId);
      $('#wGrid').innerHTML = list.map(card).join('');
      $('#wEmpty').hidden = !!list.length;
      $('#wSub').textContent = list.length ? `Збережено: ${list.length}` : '';
    };
    $('main').insertAdjacentHTML('afterbegin', crumbs(['Обране']));
    document.addEventListener('fl:wish', draw); draw();
  }

  /* =====================================================  CHECKOUT  */
  if (page === 'checkout') {
    const form = $('#coForm'), sumBox = $('#coSum');
    let promo = '';
    const calc = () => {
      const sub = FL.cart.total(), disc = Math.round(sub * (FL.PROMO[promo] || 0));
      const ship = !sub || sub - disc >= FL.FREE_FROM ? 0 : FL.SHIP;
      return { sub, disc, ship, total: sub - disc + ship };
    };
    function draw() {
      const ls = FL.cart.lines();
      $('#coWrap').hidden = !ls.length; $('#coEmpty').hidden = !!ls.length || !$('#coDone').hidden;
      const c = calc();
      sumBox.innerHTML = `
        <div class="co__items">${ls.map(l => `<div class="co__item"><div class="co__pic"><img src="${img(l.p.ph, 128, 154)}" alt=""><i>${l.qty}</i></div><div><a href="${url(l.id)}">${esc(l.p.line + " · " + l.p.name)}</a><small>Розмір ${l.size} · ${SWN[l.color]}</small></div><span>${uah(l.p.p * l.qty)}</span></div>`).join('')}</div>
        <form class="co__promo" id="coPromo"><input type="text" placeholder="Промокод" aria-label="Промокод" value="${esc(promo)}" autocomplete="off"><button class="btn-pill btn-pill--auto">Застосувати</button></form>
        <p class="co__pmsg" id="coPmsg">${promo ? `Промокод ${esc(promo)} застосовано: −${FL.PROMO[promo] * 100}%` : ''}</p>
        <dl class="co__tot"><dt>Сума</dt><dd>${uah(c.sub)}</dd>
          ${c.disc ? `<dt>Знижка</dt><dd>−${uah(c.disc)}</dd>` : ''}
          <dt>Доставка</dt><dd>${c.ship ? uah(c.ship) : 'Безкоштовно'}</dd>
          <dt class="co__grand">До сплати</dt><dd class="co__grand">${uah(c.total)}</dd></dl>`;
      $('#coSubmit').textContent = `Підтвердити замовлення · ${uah(c.total)}`;
    }
    sumBox.addEventListener('submit', e => {
      e.preventDefault();
      const v = $('input', e.target).value.trim().toUpperCase();
      if (FL.PROMO[v]) { promo = v; draw(); } else { promo = ''; draw(); $('#coPmsg').textContent = v ? 'Такого промокоду немає' : ''; $('#coPmsg').classList.add('is-err'); }
    });
    const syncShip = () => {
      const v = form.elements.ship.value;
      $('#coPlaceLabel').textContent = v === 'courier' ? 'Адреса доставки' : v === 'locker' ? 'Номер поштомата' : 'Номер відділення';
      $('#coPlace').placeholder = v === 'courier' ? 'Вулиця, будинок, квартира' : v === 'locker' ? 'Наприклад, 5012' : 'Наприклад, 24';
    };
    form.addEventListener('change', syncShip); syncShip();
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const c = calc(), no = 'FL-' + String(Date.now()).slice(-6);
      $('#coNo').textContent = no; $('#coName').textContent = form.elements.fname.value.trim();
      $('#coTotal').textContent = uah(c.total); $('#coMail').textContent = form.elements.email.value.trim();
      $('#coDone').hidden = false; FL.cart.clear(); scrollTo(0, 0);
    });
    document.addEventListener('fl:cart', draw); draw();
  }

  /* =====================================================  CONTACTS  */
  if (page === 'contacts') {
    $('#ctForm').addEventListener('submit', e => {
      e.preventDefault();
      e.target.outerHTML = '<p class="form__ok">Дякуємо! Ми отримали повідомлення й відповімо протягом робочого дня.</p>';
    });
  }

  /* акордеони: відкритий лише один у групі */
  document.addEventListener('toggle', e => {
    const d = e.target; if (!d.open || !d.parentElement?.matches('.acc')) return;
    $$('details', d.parentElement).forEach(x => { if (x !== d) x.open = false; });
  }, true);
})();
