/* ===== لمسة — Screens part 2: Products, 3D Showroom & Account ===== */

/* ---------- PRODUCTS ---------- */
function renderProducts() {
  const sec = SITE.sections;
  const h = SITE.hero;
  const heroTitle = [esc(h.title1), esc(h.title2)].filter(Boolean).join('<br>');
  return `
  <div class="hero hero-products">
    ${PETALS}
    <div class="hero-art">${media({ art: h.art, img: h.img, name: 'صورة القسم الرئيسي' })}</div>
    <div class="hero-copy">
      <span class="eyebrow">${ic('i-sparkle')} ${esc(sec.productsBadge)}</span>
      <h1>${heroTitle}</h1>
      <p>${esc(sec.productsSubtitle)}</p>
    </div>
  </div>

  <div class="search-wrap">
    <div class="search-box">
      ${ic('i-search')}
      <input id="searchInput" type="search" inputmode="search" placeholder="ابحثي عن منتج..." aria-label="ابحثي عن منتج" value="${esc(ui.query)}" autocomplete="off">
      <button type="button" class="search-clear" data-action="clear-search" aria-label="مسح البحث" ${ui.query ? '' : 'hidden'}>${ic('i-close')}</button>
      <button type="button" class="search-filter ${ui.query || ui.prodCat !== 'all' ? 'active' : ''}" data-action="focus-search" aria-label="البحث في المنتجات">${ic('i-sliders')}</button>
    </div>
  </div>

  <div class="cats" role="tablist" aria-label="أقسام المنتجات">
    ${CATS.map(c => `<button type="button" class="chip ${ui.prodCat === c.id ? 'active' : ''}" data-action="set-cat" data-cat="${c.id}" role="tab" aria-selected="${ui.prodCat === c.id}">${c.img || c.art ? media(c, 'cat-image') : ic(c.icon)} ${esc(c.label)}</button>`).join('')}
  </div>

  <div id="bannerBox"></div>
  <div id="productsArea"></div>

  <div class="collections-cta">
    <div class="cta-copy">
      <h3>مجموعات العناية</h3>
      <p>كل ما تحتاجينه في مكان واحد</p>
      <button type="button" class="btn btn-primary" data-action="open-collections">اكتشفي المجموعات ${ic('i-chev-left')}</button>
    </div>
    <div class="cta-art">${art('art-gift')}</div>
  </div>`;
}

function filteredProducts() {
  const q = normalizeAr(ui.query);
  return PRODUCTS.filter(p => {
    const catOk = ui.prodCat === 'all' || p.cat === ui.prodCat;
    const hay = normalizeAr([p.name, p.short, p.desc, ...(p.benefits || [])].join(' '));
    return catOk && (!q || hay.includes(q));
  });
}

function bannerHTML() {
  const i = ((ui.banner % BANNERS.length) + BANNERS.length) % BANNERS.length;
  const b = BANNERS[i];
  let artEl = '';
  if (b.img) artEl = `<div class="banner-art">${media(b)}</div>`;
  else if (b.art === 'art-heart') artEl = `<div class="banner-art heart">${art(b.art)}</div>`;
  else if (b.art === 'art-gift') artEl = `<div class="banner-art gift">${art(b.art)}</div>`;
  else artEl = `<div class="banner-art">${art(b.art)}</div>`;
  return `<div class="banner">
    <div class="banner-slide" data-banner="${i}">
      ${artEl}
      <div class="banner-copy">
        <h3>${esc(b.small)}<span>${esc(b.big)}</span></h3>
        <p>${esc(b.text)}</p>
        <button type="button" class="btn btn-primary" data-action="banner-go" data-cat="${b.cat}">${esc(b.cta)} ${ic('i-chev-left')}</button>
      </div>
    </div>
    <div class="banner-dots" role="tablist" aria-label="شرائح العروض">
      ${BANNERS.map((_, j) => `<button type="button" class="${j === i ? 'on' : ''}" data-action="banner-dot" data-i="${j}" aria-label="العرض ${j + 1}" aria-selected="${j === i}"></button>`).join('')}
    </div>
  </div>`;
}
function renderBanner() {
  const el = $('#bannerBox');
  if (el) el.innerHTML = bannerHTML();
}

function productsAreaHTML() {
  const q = ui.query.trim();
  const filtering = ui.prodCat !== 'all' || !!q;
  const showAll = !!ui.showAll;
  const list = filteredProducts();
  let items, title, headAction = '';

  if (filtering) {
    items = list;
    title = q ? 'نتائج البحث' : (CATS.find(c => c.id === ui.prodCat) || {}).label || 'المنتجات';
    headAction = `<button type="button" class="link-btn" data-action="clear-filters">مسح الفلتر ${ic('i-close')}</button>`;
  } else if (showAll) {
    items = list;
    title = 'كل المنتجات';
    headAction = `<button type="button" class="link-btn" data-action="collapse-products">الأكثر مبيعاً ${ic('i-chev-left')}</button>`;
  } else {
    const bid = bestSellerIds();
    items = bid.map(id => list.find(p => p.id === id)).filter(Boolean);
    title = 'الأكثر مبيعاً';
    headAction = `<button type="button" class="link-btn" data-action="show-all-products">عرض الكل ${ic('i-chev-left')}</button>`;
  }

  const note = (filtering || showAll)
    ? `<div class="grid-note"><span>${items.length === 1 ? 'منتج واحد' : items.length === 2 ? 'منتجان' : `${items.length} منتجات`}${q ? ` لـ «${esc(q)}»` : ''}</span>${filtering ? `<button type="button" data-action="clear-filters">عرض الكل</button>` : ''}</div>`
    : '';

  const listHTML = items.length
    ? `<div class="grid-3">${items.map(p => productCardHTML(p, 'grid')).join('')}</div>`
    : `<div class="card empty-mini">
        <h3>لا توجد نتائج مطابقة</h3>
        <p>لم نعثر على منتجات تطابق بحثك، جرّبي كلمة أخرى أو تصفّحي جميع الأقسام.</p>
        <button type="button" class="btn btn-primary btn-sm" data-action="clear-filters">مسح الفلتر</button>
      </div>`;

  return `${note}
    <div class="section-head">
      <h2><span class="mini-fire">${ic('i-sparkle')}</span> ${esc(title)}</h2>
      ${headAction}
    </div>
    ${listHTML}`;
}
function renderProductsArea() {
  const el = $('#productsArea');
  if (el) el.innerHTML = productsAreaHTML();
}
function afterProductsRender() {
  renderBanner();
  renderProductsArea();
}

/* ---------- 3D SHOWROOM ---------- */
function renderShowroom() {
  const sec = SITE.sections;
  const v = VIEWS_3D[ui.view3d] || VIEWS_3D[0];
  const fp = PRODUCTS.find(p => p.id === 'cream') || PRODUCTS[0] || { id: 'cream', name: 'كريم النهار', short: 'لحماية وإشراقة تدوم', price: 129, rating: 4.8 };
  const h = SITE.hero;
  const heroTitle = [esc(sec.showroomTitle1), esc(sec.showroomTitle2)].filter(Boolean).join('<br>');
  return `
  <div class="hero hero-3d">
    ${PETALS}
    <div class="hero-art">
      <span class="ring"></span>
      ${media({ art: h.art, img: h.img, name: 'صورة القسم الرئيسي' })}
      <span class="badge-3d">3D</span>
    </div>
    <div class="hero-copy">
      <span class="eyebrow">${ic('i-sparkle')} ${esc(sec.showroomBadge)}</span>
      <h1>${heroTitle}</h1>
      <p>${esc(sec.showroomSubtitle)}</p>
    </div>
  </div>

  <section class="viewer card" aria-label="عارض المنتج ثلاثي الأبعاد">
    <div class="viewer-top">
      <div class="viewer-title">
        <h3>${esc(fp.name || 'كريم النهار')}</h3>
        <p class="sub">${esc(fp.short || '')}</p>
        ${starsHTML(fp.rating || 4.8, null)}
        <div class="price">${(fp.price != null ? fp.price : 0)} <small>ر.س</small></div>
        <div class="viewer-actions">
          <button type="button" class="mini-chip" data-action="open-product" data-id="${esc(fp.id || 'cream')}">${ic('i-bag')} عرض المنتج</button>
          <button type="button" class="mini-chip" data-action="add-cart" data-id="${esc(fp.id || 'cream')}">${ic('i-plus')} أضيفي للسلة</button>
        </div>
      </div>
      <span class="pill-3d">${ic('i-cube')} 3D</span>
    </div>

    <div class="stage" id="stage3d" tabindex="0" role="application" aria-label="عارض ثلاثي الأبعاد لكريم النهار. اسحبي يميناً أو يساراً للتدوير، أو استخدمي الأسهم">
      <span class="halo"></span>
      <span class="petal" style="top:14%;left:9%;width:20px;height:20px;transform:rotate(40deg)"><svg viewBox="0 0 40 40"><use href="#petal-shape"/></svg></span>
      <span class="petal" style="bottom:24%;right:8%;width:18px;height:18px;transform:rotate(-60deg)"><svg viewBox="0 0 40 40"><use href="#petal-shape"/></svg></span>
      <div class="stage-podium"></div>
      <div class="model3d auto" id="model3d">
        <svg viewBox="0 0 200 200" aria-hidden="true"><use href="#${v.art}" id="artUse3d"/></svg>
      </div>
      <div class="drag-hint">${ic('i-hand')} اسحبي للتدوير</div>
      <button type="button" class="expand-btn" data-action="open-zoom" aria-label="تكبير التفاصيل">${ic('i-expand')}</button>
    </div>

    <div class="thumbs" role="tablist" aria-label="زوايا عرض المنتج">
      ${VIEWS_3D.map((vw, i) => `<button type="button" class="thumb ${i === ui.view3d ? 'active' : ''}" data-action="view3d" data-i="${i}" role="tab" aria-selected="${i === ui.view3d}" aria-label="عرض ${vw.label}">
        <svg viewBox="0 0 200 200" aria-hidden="true"><use href="#${vw.art}"/></svg><small>${vw.label}</small>
      </button>`).join('')}
    </div>
  </section>

  <div class="quick-grid">
    <button type="button" class="quick-card" data-action="focus-3d">
      <span class="quick-ico">${ic('i-cube')}</span>
      <span class="quick-copy"><b>عرض ثلاثي الأبعاد</b><small>استكشفي المنتج من جميع الزوايا</small></span>
      <span class="arrow">${ic('i-chev-left')}</span>
    </button>
    <button type="button" class="quick-card" data-action="open-zoom">
      <span class="quick-ico">${ic('i-zoom')}</span>
      <span class="quick-copy"><b>تكبير التفاصيل</b><small>شاهدي المكونات والتفاصيل عن قرب</small></span>
      <span class="arrow">${ic('i-chev-left')}</span>
    </button>
  </div>

  <div class="promo-banner">
    <div class="promo-art">
      ${art('art-heart')}
      <svg class="mag" viewBox="0 0 80 80" aria-hidden="true"><use href="#art-magnifier"/></svg>
    </div>
    <div class="promo-copy">
      <h3>اكتشفي أكثر</h3>
      <p>جرّبي خاصية العرض ثلاثي الأبعاد لجميع منتجاتك المفضلة</p>
      <button type="button" class="btn btn-primary" data-action="go-products">تصفّحي المنتجات ${ic('i-chev-left')}</button>
    </div>
  </div>`;
}

/* ---------- ACCOUNT ---------- */
function orderMiniHTML(o) {
  const count = o.items.reduce((s, i) => s + (i.qty || 1), 0);
  const delivered = o.status === 'delivered';
  const names = o.items.map(i => (getItem(i.id) || {}).name).filter(Boolean).slice(0, 2).join(' + ');
  const more = o.items.length > 2 ? ' وغيرها' : '';
  return `<div class="order-mini card">
    <div class="order-media">${media(firstItemOfOrder(o))}<span class="mini-count">${count}</span></div>
    <div class="order-main">
      <span class="order-status ${delivered ? '' : 'processing'}">${delivered ? ic('i-check-circle') : ic('i-clock')} ${orderStatusLabel(o.status)}</span>
      <div class="count">${count} ${count === 1 ? 'منتج' : 'منتجات'} · ${esc(names)}${more}</div>
      <div class="date">${esc(o.date)}</div>
    </div>
    <div class="order-side">
      <span class="order-no">#${esc(o.id)}</span>
      <button type="button" class="btn btn-primary" data-action="open-order" data-id="${esc(o.id)}">عرض الطلب ${ic('i-chev-left')}</button>
    </div>
  </div>`;
}

function renderAccount() {
  const favCount = state.favorites.length;
  const orders = ordersSorted();
  const last = orders[0];
  const firstName = String(state.profile.name || '').trim().split(/\s+/)[0] || 'سارة';
  return `
  <div class="hero hero-account">
    ${PETALS}
    <span class="sparkle" style="top:10%;left:36%;width:15px;height:15px">${ic('i-sparkle')}</span>
    <div class="hero-art"><span class="ring"></span>${art('art-heart')}</div>
    <div class="hero-copy">
      <h1>مرحباً ${esc(firstName)} <svg class="ic fill" aria-hidden="true"><use href="#i-heart"/></svg></h1>
      <p>من الرائع وجودك معنا دائمًا<br>جمالك يلهمنا</p>
    </div>
  </div>

  <section class="profile-card card" aria-label="الملف الشخصي">
    <div class="avatar" aria-hidden="true">${esc(profileInitial(state.profile.name))}</div>
    <div class="profile-info">
      <h3>${esc(state.profile.name)}</h3>
      <span class="email" dir="ltr">${esc(state.profile.email)}</span>
      <span class="member-pill">${ic('i-crown')} عضوة مميزة</span>
    </div>
    <button type="button" class="edit-btn" data-action="open-edit-profile">${ic('i-edit')} تعديل</button>
  </section>

  <section class="stats-card card" aria-label="إحصائيات حسابك">
    <div class="stat"><span class="stat-ico">${ic('i-heart')}</span><b>${favCount}</b><span>${favCount === 1 ? 'منتج مفضل' : 'منتجات مفضلة'}</span></div>
    <div class="stat"><span class="stat-ico">${ic('i-cube')}</span><b>${orders.length}</b><span>${orders.length === 1 ? 'طلب سابق' : 'طلبات سابقة'}</span></div>
    <div class="stat"><span class="stat-ico">${ic('i-gift')}</span><b>${state.points}</b><span>نقطة مكافآت</span></div>
  </section>

  <section class="promo-banner reward" aria-label="مكافآتك">
    <div class="promo-art">${art('art-gift')}</div>
    <div class="promo-copy">
      <h3>مكافآتك بانتظارك!</h3>
      <p>لديك ${state.points} نقطة ويمكنك استبدالها بخصومات رائعة</p>
    </div>
    <button type="button" class="btn btn-primary" data-action="open-rewards">استبدل الآن ${ic('i-chev-left')}</button>
  </section>

  <section aria-label="طلباتي الأخيرة">
    <div class="section-head">
      <h2>${ic('i-cube')} طلباتي الأخيرة</h2>
      <button type="button" class="link-btn" data-action="open-orders">عرض الكل ${ic('i-chev-left')}</button>
    </div>
    ${last ? orderMiniHTML(last) : `<div class="card empty-mini"><h3>لا توجد طلبات بعد</h3><p>ابدئي التسوق واطلبي منتجاتك المفضلة</p><button type="button" class="btn btn-primary btn-sm" data-action="go-products">تصفّحي المنتجات</button></div>`}
  </section>

  <section aria-label="الإعدادات">
    <div class="section-head">
      <h2>${ic('i-sliders')} الإعدادات</h2>
    </div>
    <div class="settings-card card">
      <button type="button" class="setting-row" data-action="open-account-info">
        <span class="setting-ico">${ic('i-user')}</span>
        <span class="setting-txt"><b>معلومات الحساب</b><small>الاسم، البريد الإلكتروني، كلمة المرور</small></span>
        ${ic('i-chev-left', 'chev')}
      </button>
      <button type="button" class="setting-row" data-action="open-addresses">
        <span class="setting-ico">${ic('i-pin')}</span>
        <span class="setting-txt"><b>عناوين الشحن</b><small>إدارة عناوينك</small></span>
        ${ic('i-chev-left', 'chev')}
      </button>
      <button type="button" class="setting-row" data-action="open-notifications">
        <span class="setting-ico">${ic('i-bell')}</span>
        <span class="setting-txt"><b>الإشعارات</b><small>العروض والتنبيهات المفضلة لديك</small></span>
        ${ic('i-chev-left', 'chev')}
      </button>
      <button type="button" class="setting-row" data-action="open-help">
        <span class="setting-ico">${ic('i-help')}</span>
        <span class="setting-txt"><b>المساعدة والدعم</b><small>نحن هنا لمساعدتك دائمًا</small></span>
        ${ic('i-chev-left', 'chev')}
      </button>
      ${APP_DISTRIBUTION === 'web' ? `<button type="button" class="setting-row" data-action="open-admin">
        <span class="setting-ico">${ic('i-sliders')}</span>
        <span class="setting-txt"><b>لوحة تحكم الموقع</b><small>تعديل الأقسام والمنتجات والصور وتنشر التغييرات فوراً</small></span>
        ${ic('i-chev-left', 'chev')}
      </button>` : ''}
    </div>
  </section>`;
}
