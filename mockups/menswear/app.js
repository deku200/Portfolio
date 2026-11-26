/* FLOMAN — спільна частина: шапка, футер, кошик, обране, пошук, попап. */
(() => {
  const { SW, SWN, PRODUCTS, img, uah, byId } = FL;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const cat = k => `catalog.html#c=${k}`;
  const url = id => `product.html#id=${id}`;

  /* ---------- layout ---------- */
  const ORN = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><symbol id="orn" viewBox="0 0 100 100"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="3" width="94" height="94" rx="7"/><path d="M50 3v94M3 50h94"/><path d="M26.5 11 34 26.5 42 26.5 26.5 42 11 26.5 19 26.5Z"/><path d="M73.5 11 81 26.5 89 26.5 73.5 42 58 26.5 66 26.5Z"/><path d="M26.5 89 34 73.5 42 73.5 26.5 58 11 73.5 19 73.5Z"/><path d="M73.5 89 81 73.5 89 73.5 73.5 58 58 73.5 66 73.5Z"/><circle cx="50" cy="50" r="6.5" fill="currentColor" stroke="none"/></g></symbol></svg>`;
  const HEART = (s = 24) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M12 20.5S3 14.8 3 8.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 9 1.9c0 6.2-9 11.900-9 11.900Z"/></svg>`;
  const X = `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3"><path d="m2 2 12 12M14 2 2 14"/></svg>`;

  const HEADER = `${ORN}
<div class="ann"><a href="#" data-open="pop">Натисни — і отримай промокод на −10% для першого замовлення</a></div>
<header class="hdr" id="hdr">
  <div class="hdr__in">
    <button class="hdr__burger" aria-label="Меню" data-open="menu"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 7h18M3 12h18M3 17h18"/></svg></button>
    <nav class="hdr__nav" aria-label="Головне меню">
      <div class="hdr__item has-drop">
        <a href="${cat('all')}" class="navlink">Каталог</a>
        <div class="mega"><div class="mega__in">
          <div class="mega__col"><p class="mega__label">Одяг</p>
            <a href="${cat('suits')}">Костюми</a><a href="${cat('jackets')}">Піджаки</a><a href="${cat('shirts')}">Сорочки</a><a href="${cat('knit')}">Трикотаж</a><a href="${cat('trousers')}">Штани</a><a href="${cat('basics')}">База</a></div>
          <div class="mega__col"><p class="mega__label">Верхній одяг</p>
            <a href="${cat('coats')}">Пальта й тренчі</a><a href="${cat('outer')}">Куртки</a></div>
          <div class="mega__col"><p class="mega__label">Добірки</p>
            <a href="${cat('best')}">Бестселери</a><a href="${cat('new')}">Новинки</a><a href="${cat('winter')}">Winter Form</a><a href="${cat('sale')}">Sale</a><a href="${cat('all')}">Всі товари</a></div>
          <a class="mega__pic" href="${cat('winter')}"><img src="${img('1610871276695-5e79e9cd497c', 700, 880)}" alt="" loading="lazy"><span>Winter Form — нова колекція</span></a>
        </div></div>
      </div>
      <div class="hdr__item"><a href="${cat('winter')}" class="navlink">Winter Form</a></div>
      <div class="hdr__item"><a href="${cat('new')}" class="navlink">Новинки</a></div>
      <div class="hdr__item"><a href="about.html" class="navlink">Про бренд</a></div>
    </nav>
    <a href="./" class="logo" aria-label="FLOMAN — на головну"><span>FLOMAN</span></a>
    <div class="hdr__icons">
      <a class="ico ico--wish" href="wishlist.html" aria-label="Обране">${HEART(21)}<i class="bag-count" id="wishCount" hidden>0</i></a>
      <button class="ico" aria-label="Пошук" data-open="search"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"><circle cx="11" cy="11" r="8"/><path d="m17 17 4.5 4.5"/></svg></button>
      <button class="ico ico--bag" aria-label="Кошик" data-open="cart"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"><path d="M4 9h16l-1 11H5L4 9Z"/><path d="M9 9V7a3 3 0 0 1 6 0v2" stroke-linecap="round"/></svg><i class="bag-count" id="bagCount" hidden>0</i></button>
    </div>
  </div>
  <form class="search" id="search" role="search">
    <input type="search" name="q" placeholder="Що шукаємо? Пальто, костюм, светр…" aria-label="Пошук" autocomplete="off">
    <button type="submit" class="search__go">Знайти</button>
    <button type="button" data-close aria-label="Закрити">${X}</button>
  </form>
</header>`;

  const FOOTER = `
<footer class="ft">
  <div class="ft__top">
    <div class="ft__menus">
      <div class="ft__col"><p class="ft__label">Каталог</p><ul class="ft__links">
        <li><a href="${cat('coats')}">Верхній одяг</a></li><li><a href="${cat('suits')}">Костюми</a></li><li><a href="${cat('knit')}">Трикотаж</a></li><li><a href="${cat('best')}">Бестселери</a></li></ul></div>
      <div class="ft__col"><p class="ft__label">Сайт</p><ul class="ft__links">
        <li><a href="journal.html">Журнал</a></li><li><a href="about.html">Про нас</a></li><li><a href="faq.html">Поширені запитання</a></li><li><a href="delivery.html">Доставка та оплата</a></li><li><a href="contacts.html">Контакти</a></li></ul></div>
      <div class="ft__col"><p class="ft__label">Соціальні мережі</p><ul class="ft__links">
        <li><a href="#" data-demo>Instagram</a></li><li><a href="#" data-demo>Telegram</a></li></ul></div>
    </div>
    <div class="ft__sub"><p class="ft__label">Підпишіться</p>
      <div class="ft__offer"><p class="ft__offer-text">Знижка −10% на перше замовлення</p>
        <form class="ft__form" data-subscribe><label class="ft__field">
          <input class="ft__input" type="email" placeholder="Ваш email" required aria-label="Ваш email">
          <button class="ft__submit" aria-label="Підписатися"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.3"><path d="m8 5 5 5-5 5"/></svg></button>
        </label></form></div>
    </div>
  </div>
  <div class="ft__tag" aria-label="Made of Character">
    <div class="ft__row1"><span>Made of</span><svg class="ft__orn ft__orn--d"><use href="#orn"/></svg></div>
    <div class="ft__row2"><svg class="ft__orn ft__orn--m"><use href="#orn"/></svg><span>Character</span></div>
  </div>
  <div class="ft__bottom"><p class="ft__copy">©2026 FLOMAN</p>
    <ul class="ft__pol"><li><a href="privacy.html">Політика конфіденційності</a></li><li><a href="returns.html">Політика обміну та повернення товару</a></li><li><a href="terms.html">Договір публічної оферти</a></li></ul></div>
</footer>
<div class="veil" id="veil"></div>
<aside class="drawer drawer--menu" id="menu" aria-label="Меню">
  <button class="drawer__x" data-close aria-label="Закрити">${X}</button>
  <nav>
    <a href="${cat('all')}">Каталог</a><a href="${cat('new')}">Новинки</a><a href="${cat('best')}">Бестселери</a><a href="${cat('winter')}">Winter Form</a><a href="${cat('sale')}">Sale</a>
    <div class="menu__sub">${FL.CATS.slice(1).map(c => `<a href="${cat(c.k)}">${c.t}</a>`).join('')}</div>
    <div class="menu__sub menu__sub--info"><a href="wishlist.html">Обране</a><a href="about.html">Про бренд</a><a href="journal.html">Журнал</a><a href="delivery.html">Доставка та оплата</a><a href="faq.html">Поширені запитання</a><a href="contacts.html">Контакти</a></div>
  </nav>
</aside>
<aside class="drawer drawer--right" id="cart" aria-label="Кошик">
  <div class="drawer__head"><span>Кошик</span><button class="drawer__x" data-close aria-label="Закрити">${X}</button></div>
  <p class="cart__ship" id="cartShip"></p>
  <div class="cart__list" id="cartList"></div>
  <div class="cart__foot">
    <div class="cart__sum"><span>Разом</span><b id="cartSum">₴0</b></div>
    <p class="cart__note">Доставку й промокод розрахуємо на наступному кроці.</p>
    <a class="btn-pill btn-pill--dark" id="cartGo" href="checkout.html">Оформити замовлення</a>
  </div>
</aside>
<aside class="drawer drawer--right" id="sizes" aria-label="Розмірна сітка">
  <div class="drawer__head"><span>Розмірна сітка</span><button class="drawer__x" data-close aria-label="Закрити">${X}</button></div>
  <div class="sizes__body">
    <p class="sizes__lead">Виміри тіла в сантиметрах. Якщо ви між двома розмірами — беріть більший для вільної посадки.</p>
    <h4>Піджаки, костюми, пальта</h4>
    <table class="tbl"><tr><th>Розмір</th><th>46</th><th>48</th><th>50</th><th>52</th><th>54</th></tr><tr><td>Груди</td><td>90–93</td><td>94–97</td><td>98–101</td><td>102–105</td><td>106–109</td></tr><tr><td>Талія</td><td>78–81</td><td>82–85</td><td>86–89</td><td>90–94</td><td>95–99</td></tr><tr><td>Рукав</td><td>62</td><td>63</td><td>64</td><td>65</td><td>66</td></tr></table>
    <h4>Трикотаж, сорочки, база</h4>
    <table class="tbl"><tr><th>Розмір</th><th>S</th><th>M</th><th>L</th><th>XL</th><th>XXL</th></tr><tr><td>Груди</td><td>90–94</td><td>95–99</td><td>100–104</td><td>105–109</td><td>110–115</td></tr><tr><td>Зріст</td><td>170–176</td><td>174–180</td><td>178–184</td><td>182–188</td><td>186–192</td></tr></table>
    <h4>Штани</h4>
    <table class="tbl"><tr><th>Розмір</th><th>30</th><th>32</th><th>34</th><th>36</th><th>38</th></tr><tr><td>Талія</td><td>76–78</td><td>81–83</td><td>86–88</td><td>91–93</td><td>96–98</td></tr><tr><td>Стегна</td><td>94–96</td><td>98–100</td><td>102–104</td><td>106–108</td><td>110–112</td></tr></table>
    <a class="ulink" href="size-guide.html">Як зняти мірки</a>
  </div>
</aside>
<div class="pop" id="pop" role="dialog" aria-modal="true" aria-labelledby="popTitle">
  <div class="pop__img"><img src="${img('1698099402140-74eb1b9124c0', 800, 1160)}" alt="" loading="lazy"></div>
  <div class="pop__body">
    <div class="pop__top"><span class="logo logo--sm"><span>FLOMAN</span></span><button class="pop__x" data-close aria-label="Закрити">${X}</button></div>
    <h2 class="pop__title" id="popTitle">Перший крок: −10% на перше замовлення</h2>
    <p class="pop__text">Залиш свій email — і промокод прийде одразу. Далі писатимемо лише про нові дропи та поповнення.</p>
    <form data-subscribe><input class="pop__input" type="email" placeholder="Email" required aria-label="Email"><button class="btn-pill">Отримати знижку</button></form>
    <p class="pop__fine">Натискаючи «Отримати знижку», ви погоджуєтесь з <a href="privacy.html">політикою конфіденційності</a>.</p>
  </div>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;

  document.body.insertAdjacentHTML('afterbegin', HEADER);
  document.body.insertAdjacentHTML('beforeend', FOOTER);
  document.body.classList.add('is-ready');

  /* ---------- storage ---------- */
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (_) { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) {} };
  let cart = load('floman-cart', []).filter(l => byId(l.id));
  let wish = load('floman-wish', []).filter(byId);

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('is-on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('is-on'), 2400);
  }

  /* ---------- product card ---------- */
  const price = p => p.old ? `<s>${uah(p.old)}</s> ${uah(p.p)}` : uah(p.p);
  function card(p) {
    return `<article class="pgi" data-id="${p.id}">
      <div class="pgi__media">
        <a class="pgi__link" href="${url(p.id)}" tabindex="-1"><img src="${img(p.ph, 800, 960)}" alt="${esc(p.t)}" loading="lazy" draggable="false"></a>
        ${p.old ? `<span class="pgi__badge">−${Math.round((1 - p.p / p.old) * 100)}%</span>` : p.tags.includes('new') ? '<span class="pgi__badge">New</span>' : ''}
        <button class="pgi__wish${wish.includes(p.id) ? ' is-on' : ''}" aria-label="В обране">${HEART()}</button>
        <button class="pgi__add">Додати в кошик</button>
        <div class="pgi__sizes" hidden>${p.sizes.map(s => `<button data-size="${s}"${p.off.includes(s) ? ' disabled' : ''}>${s}</button>`).join('')}</div>
      </div>
      <div class="pgi__info">
        <a class="pgi__title" href="${url(p.id)}">${esc(p.t)}</a>
        <div class="pgi__sw">${p.sw.map((c, j) => `<span class="sw${j ? '' : ' is-on'}" data-c="${c}" title="${SWN[c]}"><i style="background:${SW[c]}"></i></span>`).join('')}</div>
        <span class="pgi__price">${price(p)}</span>
      </div>
    </article>`;
  }

  /* ---------- wishlist ---------- */
  function drawWish() {
    const n = $('#wishCount'); n.hidden = !wish.length; n.textContent = wish.length;
    $$('.pgi').forEach(c => $('.pgi__wish', c)?.classList.toggle('is-on', wish.includes(c.dataset.id)));
    document.dispatchEvent(new CustomEvent('fl:wish'));
  }
  function toggleWish(id) {
    const on = !wish.includes(id);
    wish = on ? [...wish, id] : wish.filter(x => x !== id);
    save('floman-wish', wish); drawWish();
    toast(on ? 'Додано в обране' : 'Прибрано з обраного');
    return on;
  }

  /* ---------- cart ---------- */
  const lines = () => cart.map(l => ({ ...l, p: byId(l.id) }));
  const total = () => lines().reduce((s, l) => s + l.p.p * l.qty, 0);
  const count = () => cart.reduce((s, l) => s + l.qty, 0);
  function drawCart() {
    save('floman-cart', cart);
    const n = count(), sum = total();
    const bc = $('#bagCount'); bc.hidden = !n; bc.textContent = n;
    $('#cartList').innerHTML = n ? lines().map((l, i) => `
      <div class="cart__item">
        <a href="${url(l.id)}"><img src="${img(l.p.ph, 160, 190)}" alt=""></a>
        <div><a href="${url(l.id)}">${esc(l.p.line + " · " + l.p.name)}</a>
          <small>Розмір ${l.size} · ${SWN[l.color]}</small>
          <div class="qty"><button data-q="-1" data-i="${i}" aria-label="Менше">−</button><span>${l.qty}</span><button data-q="1" data-i="${i}" aria-label="Більше">+</button></div>
        </div>
        <div class="cart__r"><span>${uah(l.p.p * l.qty)}</span><button data-rm="${i}">Видалити</button></div>
      </div>`).join('')
      : `<div class="cart__empty"><p>Кошик поки порожній.</p><a class="ulink" href="${cat('all')}">Перейти до каталогу</a></div>`;
    $('#cartSum').textContent = uah(sum);
    $('#cartShip').textContent = !n ? '' : sum >= FL.FREE_FROM ? 'Доставка безкоштовна' : `До безкоштовної доставки лишилось ${uah(FL.FREE_FROM - sum)}`;
    $('.cart__foot').hidden = !n;
    document.dispatchEvent(new CustomEvent('fl:cart'));
  }
  function add(id, size, color, qty = 1) {
    const l = cart.find(x => x.id === id && x.size === size && x.color === color);
    if (l) l.qty += qty; else cart.push({ id, size, color, qty });
    drawCart(); open('cart');
  }
  $('#cartList').addEventListener('click', e => {
    const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
    if (q) { const l = cart[+q.dataset.i]; l.qty += +q.dataset.q; if (l.qty < 1) cart.splice(+q.dataset.i, 1); drawCart(); }
    if (rm) { cart.splice(+rm.dataset.rm, 1); drawCart(); }
  });

  /* ---------- card interactions (делегування) ---------- */
  document.addEventListener('click', e => {
    const c = e.target.closest('.pgi'); if (!c) return;
    const id = c.dataset.id, t = e.target;
    if (t.closest('.pgi__wish')) { e.preventDefault(); toggleWish(id); }
    else if (t.closest('.pgi__add')) { $$('.pgi__sizes').forEach(s => s.hidden = true); $$('.pgi__add').forEach(b => b.hidden = false); t.closest('.pgi__add').hidden = true; $('.pgi__sizes', c).hidden = false; }
    else if (t.closest('[data-size]')) {
      add(id, t.closest('[data-size]').dataset.size, $('.sw.is-on', c).dataset.c);
      $('.pgi__sizes', c).hidden = true; $('.pgi__add', c).hidden = false;
    }
    else if (t.closest('.sw')) { $$('.sw', c).forEach(s => s.classList.remove('is-on')); t.closest('.sw').classList.add('is-on'); }
  });

  /* ---------- overlays ---------- */
  const veil = $('#veil');
  function open(id) {
    if (id === 'search') { const s = $('#search'); s.classList.toggle('is-open'); if (s.classList.contains('is-open')) $('input', s).focus(); return; }
    closeAll(); $('#' + id).classList.add('is-open'); veil.classList.add('is-on'); document.body.classList.add('lock');
  }
  function closeAll() {
    $$('.drawer,.pop,.search').forEach(e => e.classList.remove('is-open'));
    veil.classList.remove('is-on'); document.body.classList.remove('lock');
  }
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); return open(o.dataset.open); }
    if (e.target.closest('[data-close]') || e.target === veil || e.target.closest('.drawer a')) closeAll();
    const d = e.target.closest('a[href="#"]');
    if (d) { e.preventDefault(); if (d.hasAttribute('data-demo')) toast('Посилання з’явиться після запуску сторінки бренду'); }
  });
  document.addEventListener('keydown', e => e.key === 'Escape' && closeAll());

  /* search → каталог */
  $('#search').addEventListener('submit', e => {
    e.preventDefault();
    const q = $('#search input').value.trim(); if (!q) return;
    closeAll(); location.href = 'catalog.html#q=' + encodeURIComponent(q);
  });

  /* popup: раз на сесію, не на оформленні */
  try {
    if (!sessionStorage.getItem('floman-pop') && document.body.dataset.page !== 'checkout')
      setTimeout(() => { if (!$('.drawer.is-open')) { open('pop'); sessionStorage.setItem('floman-pop', '1'); } }, 2500);
  } catch (_) {}

  /* subscribe */
  document.addEventListener('submit', e => {
    const f = e.target.closest('[data-subscribe]'); if (!f) return;
    e.preventDefault();
    f.outerHTML = `<p class="${f.classList.contains('ft__form') ? 'ft__msg' : 'pop__ok'}">Дякуємо! Ваш промокод: <b>FLOMAN10</b> — введіть його під час оформлення.</p>`;
  });

  /* header border */
  const hdr = $('#hdr');
  const onScroll = () => hdr.classList.toggle('is-stuck', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* active nav */
  const here = location.pathname.split('/').pop().replace('.html', '') || 'index';
  $$('.hdr__nav .navlink').forEach(a => { if (a.getAttribute('href').replace('.html', '') === here) a.classList.add('is-here'); });

  Object.assign(FL, {
    $, $$, esc, url, cat, card, price, toast, open, closeAll, add, toggleWish, HEART, X,
    params: () => new URLSearchParams(location.hash.slice(1)),
    cart: { lines, total, count, clear() { cart = []; drawCart(); } },
    wish: { ids: () => wish, has: id => wish.includes(id) },
  });
  drawCart(); drawWish();
})();
