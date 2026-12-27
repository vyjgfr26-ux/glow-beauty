/* ===== لمسة — Screens part 1: shared card, Home & Favorites ===== */
const PETALS = `
  <span class="petal p1"><svg viewBox="0 0 40 40"><use href="#petal-shape"/></svg></span>
  <span class="petal p2"><svg viewBox="0 0 40 40"><use href="#petal-shape"/></svg></span>`;

function productCardHTML(p, variant = 'grid') {
  const on = state.favorites.includes(p.id);
  const badge = p.badge ? `<span class="badge">${ic('i-sparkle')} ${esc(p.badge)}</span>` : '';
  const favBtn = `<button type="button" class="heart-btn ${on ? 'fav-on' : ''}" data-action="toggle-fav" data-id="${p.id}" aria-pressed="${on}" aria-label="${on ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}">${ic('i-heart')}</button>`;
  const foot = variant === 'rec'
    ? `<div class="pcard-foot"><span class="price">${p.price} <small>ر.س</small></span><button type="button" class="round-add" data-action="add-cart" data-id="${p.id}" aria-label="أضيفي ${esc(p.name)} إلى السلة">${ic('i-bag')}</button></div>`
    : `<div class="pcard-foot"><span class="price">${p.price} <small>ر.س</small></span></div>
       <button type="button" class="btn btn-primary btn-xs add-btn" data-action="add-cart" data-id="${p.id}">${ic('i-bag')} أضيفي للسلة</button>`;
  return `<article class="pcard" data-card="${p.id}">
    <div class="pcard-media">
      ${favBtn}${badge}
      <button type="button" class="p-art" data-action="open-product" data-id="${p.id}" aria-label="عرض تفاصيل ${esc(p.name)}">${media(p)}</button>
    </div>
    <div class="pcard-body">
      <h3 class="pcard-title"><button type="button" data-action="open-product" data-id="${p.id}">${esc(p.name)}</button></h3>
      <p class="pcard-sub">${esc(p.short)}</p>
      ${starsHTML(p.rating, null)}
      ${foot}
    </div>
  </article>`;
}

/* ---------- HOME ---------- */
function renderHome() {
  const hero = SITE.hero;
  const sec = SITE.sections;
  const steps = ROUTINE_STEPS.map((s, i) => {
    const done = !!state.routine[i];
    return `<div class="routine-row ${done ? 'done' : ''}">
      <div class="r-thumb">${media(routineItem(s))}</div>
      <div class="r-info">
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.sub)}</p>
        <span class="r-mins">${ic('i-clock')} ${esc(s.mins)}</span>
      </div>
      ${done
        ? `<button type="button" class="r-check" data-action="routine-step" data-i="${i}" aria-pressed="true" aria-label="إلغاء إكمال ${esc(s.title)}">${ic('i-check')}</button>`
        : `<button type="button" class="btn btn-primary r-start" data-action="routine-step" data-i="${i}" aria-label="ابدئي ${esc(s.title)}">ابدئي ${ic('i-chev-left')}</button>`}
    </div>`;
  }).join('');
  const week = state.weekDone;
  const pct = Math.round((week / 7) * 100);
  const recIds = (sec.recIds && sec.recIds.length) ? sec.recIds : PRODUCTS.slice(0, 4).map(p => p.id);
  const recProducts = recIds.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean).slice(0, 6);
  const heroLine2 = `${esc(hero.title2)}${hero.titleEm ? `${hero.title2 ? ' ' : ''}<em>${esc(hero.titleEm)}</em>` : ''}`.trim();
  const heroTitle = [esc(hero.title1), heroLine2].filter(Boolean).join('<br>');

  return `
  <div class="hero hero-home">
    ${PETALS}
    <span class="sparkle" style="top:9%;left:36%;width:15px;height:15px">${ic('i-sparkle')}</span>
    <div class="hero-art">${media({ art: hero.art, img: hero.img, name: 'صورة القسم الرئيسي' })}</div>
    <div class="hero-copy">
      <span class="eyebrow">${ic('i-sparkle')} ${esc(hero.badge)}</span>
      <h1>${heroTitle}</h1>
      <p>${esc(hero.subtitle)}</p>
    </div>
  </div>

  <section class="routine-card card" aria-label="${esc(sec.routineTitle)}">
    <div class="routine-head">
      <div class="routine-title"><span class="routine-ico">${ic('i-check-circle')}</span> ${esc(sec.routineTitle)}</div>
      <span class="date-chip">${ic('i-clock')} ${todayAr()}</span>
    </div>
    ${steps}
  </section>

  <section class="week-card" aria-label="${esc(sec.weekTitle)}">
    <div class="week-body">
      <div class="week-top">
        <div class="week-count">${week}<small>/7</small></div>
        <div class="week-title">
          <h3>${esc(sec.weekTitle)}</h3>
          <p class="sub">${esc(sec.weekSub)}</p>
        </div>
      </div>
      <div class="week-bar-row">
        <div class="week-bar" role="progressbar" aria-valuemin="0" aria-valuemax="7" aria-valuenow="${week}" aria-label="أيام إكمال الروتين هذا الأسبوع"><span class="week-fill" style="width:${pct}%"></span></div>
        <span class="week-pct">${pct}%</span>
      </div>
    </div>
    <div class="week-art">${art('art-heart')}</div>
  </section>

  <section aria-label="${esc(sec.recTitle)}">
    <div class="section-head">
      <h2>${esc(sec.recTitle)}</h2>
      <button type="button" class="link-btn" data-action="go-products">عرض الكل ${ic('i-chev-left')}</button>
    </div>
    <div class="rec-scroll">${recProducts.map(p => productCardHTML(p, 'rec')).join('')}</div>
  </section>`;
}

/* ---------- FAVORITES ---------- */
function favRowHTML(p) {
  return `<div class="fav-row">
    <div class="fav-media">
      ${media(p)}
      <button type="button" class="heart-btn fav-on" data-action="toggle-fav" data-id="${p.id}" aria-pressed="true" aria-label="إزالة ${esc(p.name)} من المفضلة">${ic('i-heart')}</button>
    </div>
    <div class="fav-info">
      <h3><button type="button" data-action="open-product" data-id="${p.id}">${esc(p.name)}</button></h3>
      <p>${esc(p.short)}</p>
      ${starsHTML(p.rating, p.reviews)}
      <div class="fav-actions">
        <button type="button" class="btn btn-primary" data-action="add-cart" data-id="${p.id}">أضيفي للسلة ${ic('i-bag')}</button>
        <span class="price">${p.price} <small>ر.س</small></span>
      </div>
      ${ui.editFav ? `<button type="button" class="fav-del" data-action="remove-fav" data-id="${p.id}">${ic('i-trash')} إزالة من المفضلة</button>` : ''}
    </div>
  </div>`;
}

function renderFavorites() {
  const list = state.favorites.map(id => PRODUCTS.find(p => p.id === id)).filter(Boolean);
  const n = list.length;
  const label = n === 1 ? 'منتج محفوظ' : n === 2 ? 'منتجان محفوظان' : 'منتجات محفوظة';
  const cards = n
    ? list.map(favRowHTML).join('')
    : `<div class="fav-empty">
        ${art('art-heart')}
        <h3>قائمتك فارغة الآن</h3>
        <p>اضغطي على القلب بجانب أي منتج يعجبك لتحفظيه هنا وترجعين إليه متى شئتِ.</p>
        <button type="button" class="btn btn-primary btn-sm" data-action="go-products">تصفّحي المنتجات ${ic('i-chev-left')}</button>
      </div>`;

  return `
  <div class="hero hero-fav">
    ${PETALS}
    <span class="sparkle" style="top:12%;left:8%;width:16px;height:16px">${ic('i-sparkle')}</span>
    <div class="hero-art"><span class="ring"></span>${art('art-heart')}</div>
    <div class="hero-copy">
      <span class="eyebrow">${ic('i-heart')} المفضلة</span>
      <h1>منتجاتك المفضلة<br>دائمًا معك</h1>
      <p>كل ما تحبينه في مكان واحد لترجعين إليه متى ما أردت.</p>
    </div>
  </div>

  <section class="fav-card card" aria-label="المنتجات المحفوظة">
    <div class="list-head">
      <h2><span class="routine-ico">${ic('i-heart')}</span> ${n} ${label}</h2>
      ${n ? `<button type="button" class="manage-btn ${ui.editFav ? 'on' : ''}" data-action="toggle-edit-fav">${ic(ui.editFav ? 'i-check' : 'i-edit')} ${ui.editFav ? 'تم' : 'إدارة'}</button>` : ''}
    </div>
    ${cards}
  </section>

  <div class="promo-banner">
    <div class="promo-art">${art('art-bag')}</div>
    <div class="promo-copy">
      <h3>مفضلاتك تستحق أكثر</h3>
      <p>لا تفوتي العروض الحصرية على منتجاتك المفضلة</p>
      <button type="button" class="btn btn-primary" data-action="go-products">تسوقي الآن ${ic('i-chev-left')}</button>
    </div>
  </div>`;
}
