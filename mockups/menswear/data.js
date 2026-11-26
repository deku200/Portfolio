/* FLOMAN — каталог. Єдине джерело даних для всіх сторінок. */
window.FL = (() => {
  const SW = { black: '#0A0B0A', chalk: '#EDEBE2', sky: '#B4D0F5', sand: '#D9C7A8', wine: '#5A1A22', navy: '#1B2A4A', olive: '#5A5F45', grey: '#9A9C9E', brown: '#6B4A36', indigo: '#2F4468' };
  const SWN = { black: 'Black', chalk: 'Chalk', sky: 'Sky', sand: 'Sand', wine: 'Bordeaux', navy: 'Navy', olive: 'Moss', grey: 'Fog', brown: 'Tobacco', indigo: 'Indigo' };

  const CATS = [
    { k: 'all', t: 'Всі товари' },
    { k: 'suits', t: 'Костюми' },
    { k: 'jackets', t: 'Піджаки' },
    { k: 'shirts', t: 'Сорочки' },
    { k: 'knit', t: 'Трикотаж' },
    { k: 'trousers', t: 'Штани' },
    { k: 'coats', t: 'Пальта й тренчі' },
    { k: 'outer', t: 'Куртки' },
    { k: 'basics', t: 'База' },
  ];
  const COLLS = {
    best: { t: 'Бестселери', d: 'Речі, які найчастіше обирають і до яких повертаються.' },
    new: { t: 'Новинки', d: 'Останні надходження сезону.' },
    winter: { t: 'Winter Form', d: 'Зимова колекція: вовна, щільний трикотаж і верхній одяг, що тримає форму.' },
    sale: { t: 'Sale', d: 'Останні розміри за зниженою ціною.' },
  };

  const SIZES = {
    tailor: ['46', '48', '50', '52', '54'],
    waist: ['30', '32', '34', '36', '38'],
    alpha: ['S', 'M', 'L', 'XL', 'XXL'],
  };
  const SIZE_OF = { suits: 'tailor', jackets: 'tailor', coats: 'tailor', trousers: 'waist' };

  const LINES = {
    FLINT: 'Flint — стримана лінійка FLOMAN: чисті лінії, спокійні кольори й нічого зайвого.',
    STEEL: 'Steel — ділова лінійка FLOMAN: чіткі плечі, щільні тканини та посадка, що збирає силует.',
    OAK: 'Oak — тепла лінійка FLOMAN: фактурна вовна, м’які об’єми й речі, у яких хочеться лишатися.',
    SMOKE: 'Smoke — вечірня лінійка FLOMAN: глибокі кольори та матеріали з характером.',
  };

  const ABOUT = {
    suits: ['Костюм, який не потребує приводу. Піджак тримає лінію плечей без жорсткої підкладки, штани сідають рівно й не тягнуть у кроці.', 'Носіть комплектом із сорочкою або розбирайте: піджак — із гольфом і джинсами, штани — з трикотажем.'],
    jackets: ['Піджак, що однаково добре працює з сорочкою, лонгслівом і гольфом. М’яке плече, напівприлеглий силует і довжина, яка закриває лінію пояса.', 'Рукав відкриває манжет приблизно на сантиметр — так і має бути.'],
    shirts: ['Сорочка зі щільної тканини, що тримає комір без кісточок і не просвічує. Крій прямий: можна заправити, можна носити навипуск.', 'Після прання достатньо розправити й висушити на плечиках.'],
    knit: ['Щільний трикотаж із вовняної пряжі: гріє без зайвого об’єму та не втрачає форму на ліктях.', 'Одягайте на футболку чи під пальто — сидить вільно, але не мішкувато.'],
    trousers: ['Штани з високою посадкою і стрілкою, що тримається після дня в офісі. Трохи вільні у стегні, звужені донизу.', 'Довжина розрахована на легкий злам над взуттям.'],
    coats: ['Верхній шар на холодний сезон. Крій із запасом під піджак або щільний светр, глибокі кишені й підкладка, що ковзає по трикотажу.', 'Тканина не боїться мокрого снігу: достатньо струсити й дати висохнути на плечиках.'],
    outer: ['Куртка, яка з роками стає лише кращою. Вкорочена довжина, вільне плече й надійна фурнітура.', 'Працює і з худі, і з сорочкою — залежно від того, куди ви йдете.'],
    basics: ['База, на якій тримається гардероб. Важка бавовна, акуратна горловина й шви, що не перекручуються після прання.', 'Беріть свій розмір для класичної посадки або на розмір більше — для вільної.'],
  };
  const CARE = {
    wool: ['90% вовна, 10% кашемір. Підкладка — 100% віскоза.', 'Лише хімчистка. Зберігати на широких плечиках, після носіння провітрювати.'],
    suit: ['98% вовна Super 110’s, 2% еластан. Підкладка — 100% купро.', 'Лише хімчистка. Відпарювати з вивороту, зберігати в чохлі.'],
    cotton: ['100% бавовна, щільність 240 г/м².', 'Прати при 30 °C із подібними кольорами. Не сушити в машині, прасувати на середній температурі.'],
    knit: ['70% мериносова вовна, 30% бавовна.', 'Ручне прання при 30 °C або режим «вовна». Сушити горизонтально, не викручувати.'],
    leather: ['100% натуральна шкіра. Підкладка — 100% бавовна.', 'Не прати. Протирати вологою тканиною, раз на сезон обробляти засобом для шкіри.'],
    denim: ['100% бавовна, денім 13 oz.', 'Прати рідко, з вивороту при 30 °C. Перші прання — окремо від світлих речей.'],
  };

  // [slug, фото Unsplash, лінійка, назва, колір, ціна, стара ціна, свотчі, категорія, теги, догляд]
  const RAW = [
    ['flint-pidzhak-graphite', '1777969381977-8df51ed3fd02', 'FLINT', 'Піджак вовняний', 'Graphite', 16900, 0, ['black', 'chalk', 'navy'], 'jackets', ['best', 'winter'], 'wool'],
    ['oak-dzhemper-ecru', '1750390200293-92d5a788d3a2', 'OAK', 'Джемпер косами', 'Ecru', 4880, 0, ['chalk', 'sand', 'sky', 'wine', 'black'], 'knit', ['best', 'winter'], 'knit'],
    ['steel-kostium-midnight', '1787435943727-76751e10f4df', 'STEEL', 'Костюм двобортний із вовни', 'Midnight', 23500, 0, ['black', 'navy', 'grey', 'sand'], 'suits', ['best'], 'suit'],
    ['flint-longsliv-chalk', '1669791777201-f297000cbd8a', 'FLINT', 'Лонгслів бавовняний', 'Chalk', 1900, 0, ['chalk', 'black', 'sky', 'olive'], 'basics', ['best'], 'cotton'],
    ['oak-trench-sand', '1737508945707-ebdccee97cc5', 'OAK', 'Тренч двобортний', 'Sand', 12900, 0, ['sand', 'black', 'olive'], 'coats', ['best', 'winter'], 'cotton'],
    ['smoke-sorochka-bordeaux', '1642886512785-b5fee9faad7f', 'SMOKE', 'Сорочка з твілу', 'Bordeaux', 3500, 0, ['wine', 'black', 'chalk'], 'shirts', ['best'], 'cotton'],
    ['steel-palto-fog', '1635205383325-aa3e6fb5ba55', 'STEEL', 'Пальто коротке', 'Fog', 14700, 0, ['grey', 'black', 'sand'], 'coats', ['new', 'winter'], 'wool'],
    ['oak-svetr-moss', '1610901157620-340856d0a50f', 'OAK', 'Светр рибальський', 'Moss', 5200, 0, ['olive', 'chalk', 'navy'], 'knit', ['new', 'winter'], 'knit'],
    ['flint-overshot-tobacco', '1788500304887-6711fead4b54', 'FLINT', 'Овершот вельветовий', 'Tobacco', 6400, 0, ['brown', 'sand', 'black'], 'shirts', ['new'], 'cotton'],
    ['smoke-pidzhak-ink', '1729434872887-b61404fd1c67', 'SMOKE', 'Піджак м’який', 'Ink', 13900, 0, ['black', 'navy', 'grey'], 'jackets', ['new'], 'wool'],
    ['steel-kostium-cobalt', '1617137984095-74e4e5e3613f', 'STEEL', 'Костюм однобортний', 'Cobalt', 21800, 0, ['navy', 'black', 'grey'], 'suits', ['new'], 'suit'],
    ['flint-polo-navy', '1788500304857-256ab412295c', 'FLINT', 'Поло трикотажне', 'Navy', 2700, 0, ['navy', 'chalk', 'black', 'olive'], 'basics', ['new'], 'cotton'],
    ['steel-kostium-onyx', '1546572797-e8c933a75a1f', 'STEEL', 'Костюм-трійка', 'Onyx', 26400, 0, ['black', 'navy'], 'suits', [], 'suit'],
    ['oak-palto-slate', '1610871276695-5e79e9cd497c', 'OAK', 'Пальто довге з вовни', 'Slate', 18600, 0, ['grey', 'black', 'sand'], 'coats', ['winter'], 'wool'],
    ['oak-golf-bordeaux', '1642886512884-529c2fa16aa9', 'OAK', 'Гольф із мериносу', 'Bordeaux', 3900, 0, ['wine', 'black', 'chalk', 'navy'], 'knit', ['winter'], 'knit'],
    ['smoke-kurtka-black', '1688685567150-f3f6bf7c17e1', 'SMOKE', 'Куртка шкіряна', 'Black', 19800, 0, ['black', 'brown'], 'outer', ['winter'], 'leather'],
    ['flint-khudi-chalk', '1688111421205-a0a85415b224', 'FLINT', 'Худі оверсайз', 'Chalk', 3400, 4200, ['chalk', 'black', 'grey'], 'knit', ['sale'], 'cotton'],
    ['smoke-sorochka-navy', '1763610452420-71b91bc59160', 'SMOKE', 'Сорочка оксфорд', 'Navy', 3200, 0, ['navy', 'chalk', 'sky'], 'shirts', [], 'cotton'],
    ['flint-futbolka-sand', '1788500304960-ea146cc872a8', 'FLINT', 'Футболка з важкої бавовни', 'Sand', 1400, 1750, ['sand', 'chalk', 'black', 'navy'], 'basics', ['sale'], 'cotton'],
    ['oak-kurtka-indigo', '1599591829520-2bd268e1a0ab', 'OAK', 'Куртка джинсова', 'Indigo', 5600, 0, ['indigo', 'black'], 'outer', [], 'denim'],
    ['steel-palto-black', '1667635975534-8258618643bb', 'STEEL', 'Пальто довге', 'Black', 17900, 21500, ['black', 'grey'], 'coats', ['sale', 'winter'], 'wool'],
    ['flint-shtany-grey', '1698099402140-74eb1b9124c0', 'FLINT', 'Штани вовняні зі стрілкою', 'Grey', 5400, 0, ['grey', 'black', 'navy'], 'trousers', [], 'suit'],
  ];

  const PRODUCTS = RAW.map(([id, ph, line, name, color, p, old, sw, cat, tags, care], i) => {
    const sizes = SIZES[SIZE_OF[cat] || 'alpha'];
    return {
      id, ph, line, name, color, p, old, sw, cat, tags, i,
      t: `${line} · ${name} — ${color}`,
      sizes,
      off: i % 3 === 0 ? [sizes[i % 5]] : i % 7 === 0 ? [sizes[0], sizes[4]] : [],
      about: ABOUT[cat], lineText: LINES[line], comp: CARE[care][0], care: CARE[care][1],
    };
  });

  const img = (ph, w, h, extra = '') => `https://images.unsplash.com/photo-${ph}?auto=format&fit=crop&w=${w}&h=${h}&q=72${extra}`;
  const uah = n => '₴' + Math.round(n).toLocaleString('en-US') + '.00';
  const byId = id => PRODUCTS.find(p => p.id === id);
  const catTitle = k => (CATS.find(c => c.k === k) || COLLS[k] || CATS[0]).t;
  const inSet = (p, k) => !k || k === 'all' || p.cat === k || p.tags.includes(k);

  return { SW, SWN, CATS, COLLS, SIZES, PRODUCTS, img, uah, byId, catTitle, inSet, FREE_FROM: 5000, SHIP: 90, PROMO: { FLOMAN10: 0.1 } };
})();
