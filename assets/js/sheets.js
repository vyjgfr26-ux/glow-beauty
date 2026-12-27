/* ===== لمسة — Sheets part 1: manager, cart, checkout, success, product, collections ===== */
const SHEETS = {};

function openSheet(type, data = null) {
  ui.sheet = type;
  ui.sheetData = data;
  ui.lastFocus = document.activeElement;
  if (type === 'product') ui.pqty = 1;
  if (type === 'checkout') ui.checkoutError = '';
  if (type === 'edit-profile' || type === 'account-info') { ui.profileError = ''; ui.accountError = ''; }
  if (type === 'addresses') { ui.addressError = ''; ui.addressEditing = null; }
  if (type === 'help') { ui.msgError = ''; }
  if (type === 'rewards') ui.rewardsMsg = '';
  if (type === 'cart') { ui.couponMsg = ''; ui.couponInput = ''; }
  if (type === 'zoom') {
    ui.zoom = ui.zoomBase; ui.zoomX = 0; ui.zoomY = 0; ui.zoomPoint = -1;
  }
  renderSheet(true);
  $('#sheet').classList.add('open');
  $('#overlay').classList.add('open');
  document.body.classList.add('locked');
  setTimeout(() => {
    if (!ui.sheet) return;
    const target = $('#sheetBody .sheet-head-focus') || $('#sheetBody input:not([type=radio]):not([type=checkbox]), #sheetBody button, #sheet');
    if (target) { try { target.focus({ preventScroll: true }); } catch (e) {} }
  }, 140);
}

function closeSheet() {
  if (!ui.sheet) return;
  ui.sheet = null; ui.sheetData = null;
  ui.checkoutBusy = false;
  $('#sheet').classList.remove('open');
  $('#overlay').classList.remove('open');
  document.body.classList.remove('locked');
  if (ui.lastFocus && document.contains(ui.lastFocus)) { try { ui.lastFocus.focus({ preventScroll: true }); } catch (e) {} }
  setTimeout(() => { if (!ui.sheet) $('#sheetBody').innerHTML = ''; }, 400);
}

function renderSheet(scrollTop = false) {
  if (!ui.sheet) return;
  const fn = SHEETS[ui.sheet];
  if (!fn) return;
  const out = fn(ui.sheetData);
  $('#sheetTitle').textContent = out.title;
  $('#sheetBody').innerHTML = out.body;
  if (scrollTop) $('#sheetBody').scrollTop = 0;
  if (ui.sheet === 'zoom') initZoomInteractions();
}

function syncSheetFav(id) {
  if (!ui.sheet) return;
  $$(`#sheetBody [data-action="toggle-fav"][data-id="${id}"]`).forEach(b => {
    const on = state.favorites.includes(id);
    b.classList.toggle('fav-on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}

/* ---------- CART ---------- */
SHEETS.cart = function () {
  const t = totals();
  if (!t.count) {
    return {
      title: 'سلة التسوق',
      body: `<div class="empty-mini">
        ${art('art-bag')}
        <h3>سلتك فارغة</h3>
        <p>لم تضيفي أي منتجات بعد. اكتشفي منتجاتنا ومجموعاتنا المميزة وابدئي التسوق.</p>
        <button type="button" class="btn btn-primary" data-action="go-products-close">تصفّحي المنتجات ${ic('i-chev-left')}</button>
      </div>`
    };
  }
  const lines = t.lines.map(l => `<div class="cart-item">
    <div class="cart-media">${media(l)}</div>
    <div class="cart-info">
      <h4>${esc(l.name)}</h4>
      <p class="c-sub">${esc(l.short || '')}</p>
      <span class="price">${money(l.price)}</span>
    </div>
    <div class="qty" role="group" aria-label="كمية ${esc(l.name)}">
      <button type="button" data-action="qty-dec" data-id="${l.id}" aria-label="تقليل الكمية">${ic('i-minus')}</button>
      <b>${l.qty}</b>
      <button type="button" data-action="qty-inc" data-id="${l.id}" aria-label="زيادة الكمية">${ic('i-plus')}</button>
    </div>
    <button type="button" class="cart-remove" data-action="cart-remove" data-id="${l.id}" aria-label="حذف ${esc(l.name)}">${ic('i-trash')}</button>
  </div>`).join('');

  const after = Math.max(0, t.subtotal - t.discount);
  const remaining = Math.max(0, 200 - after);
  const shipNote = t.freeShip ? 'الشحن مجاني بفضل كود الخصم' : remaining > 0 ? `أضيفي منتجات بقيمة ${remaining} ر.س للحصول على شحن مجاني` : 'مبروك! حصلتِ على شحن مجاني';
  const shipPct = t.freeShip ? 100 : Math.min(100, Math.round((after / 200) * 100));

  const couponArea = t.coupon
    ? `<div class="coupon-applied"><span>${ic('i-check-circle')} تم تطبيق ${esc(t.coupon.title)} — ${esc(t.coupon.code)}</span><button type="button" data-action="remove-coupon">إزالة</button></div>`
    : `<div class="coupon-row">
        <input class="input" id="couponInput" placeholder="كود الخصم" aria-label="كود الخصم" value="${esc(ui.couponInput)}" autocomplete="off">
        <button type="button" class="btn btn-soft" data-action="apply-coupon">تطبيق</button>
      </div>
      ${ui.couponMsg ? `<p class="coupon-msg">${esc(ui.couponMsg)}</p>` : ''}
      <p class="coupon-msg" style="color:#b47d93;font-weight:500">استبدلي نقاطك من «مكافآتك» للحصول على أكواد خصم.</p>`;

  const body = `${lines}
    <div class="free-ship-note">${ic('i-truck')} ${shipNote}</div>
    <div class="free-ship-bar"><i style="width:${shipPct}%"></i></div>
    ${couponArea}
    <div class="summary">
      <div class="sum-row"><span>المجموع الفرعي</span><b>${money(t.subtotal)}</b></div>
      ${t.discount ? `<div class="sum-row"><span>الخصم</span><b class="green">- ${money(t.discount)}</b></div>` : ''}
      <div class="sum-row"><span>الشحن</span><b class="${t.shipping === 0 ? 'green' : ''}">${t.shipping === 0 ? 'مجاني' : money(t.shipping)}</b></div>
      <div class="sum-row total"><span>الإجمالي</span><b>${money(t.total)}</b></div>
    </div>
    <button type="button" class="btn btn-primary btn-block mt-12" data-action="go-checkout">${ic('i-card')} إتمام الطلب ${ic('i-chev-left')}</button>
    <p class="sheet-lead mt-8" style="text-align:center;margin-bottom:0">${ic('i-shield')} دفع آمن · إمكانية الدفع عند الاستلام</p>`;
  return { title: 'سلة التسوق', body };
};

/* ---------- CHECKOUT ---------- */
SHEETS.checkout = function () {
  const t = totals();
  if (!t.count) {
    return SHEETS.cart();
  }
  const defAddr = state.addresses.find(a => a.def) || state.addresses[0] || {};
  const miniLines = t.lines.map(l => `<div class="sum-row"><span>${esc(l.name)} × ${l.qty}</span><b>${money(l.price * l.qty)}</b></div>`).join('');
  const body = `<form id="checkoutForm" data-form="checkout" novalidate>
    <div class="summary" style="margin-top:0">
      ${miniLines}
      ${t.discount ? `<div class="sum-row"><span>الخصم (${esc(t.coupon.code)})</span><b class="green">- ${money(t.discount)}</b></div>` : ''}
      <div class="sum-row"><span>الشحن</span><b class="${t.shipping === 0 ? 'green' : ''}">${t.shipping === 0 ? 'مجاني' : money(t.shipping)}</b></div>
      <div class="sum-row total"><span>الإجمالي</span><b>${money(t.total)}</b></div>
    </div>

    <h4 class="pd-sec-title">${ic('i-pin')} عنوان التوصيل</h4>
    <div class="form-error ${ui.checkoutError ? 'show' : ''}" id="checkoutError" role="alert">${esc(ui.checkoutError)}</div>
    <div class="field"><label for="coName">الاسم الكامل</label><input class="input" id="coName" name="name" autocomplete="name" value="${esc(state.profile.name)}"></div>
    <div class="row-2">
      <div class="field"><label for="coPhone">رقم الجوال</label><input class="input" id="coPhone" name="phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" value="${esc(defAddr.phone || state.profile.phone)}"></div>
      <div class="field"><label for="coCity">المدينة</label><input class="input" id="coCity" name="city" autocomplete="address-level2" value="${esc(defAddr.city || 'الرياض')}"></div>
    </div>
    <div class="field"><label for="coAddress">العنوان التفصيلي</label><textarea class="input" id="coAddress" name="address" autocomplete="street-address">${esc(defAddr.details || '')}</textarea></div>

    <h4 class="pd-sec-title">${ic('i-card')} طريقة الدفع</h4>
    <label class="pay-opt"><input type="radio" name="pay" value="cod" checked>${ic('i-cash')} الدفع عند الاستلام<small>الأنسب لك</small></label>
    <label class="pay-opt"><input type="radio" name="pay" value="card">${ic('i-card')} مدى / فيزا<small>دفع تجريبي آمن</small></label>

    <button class="btn btn-primary btn-block mt-12" type="submit" id="placeOrderBtn">${ic('i-check')} تأكيد الطلب · ${money(t.total)}</button>
    <p class="sheet-lead" style="text-align:center;margin:8px 0 0">بالضغط على «تأكيد الطلب» أنت توافقين على سياسة الاستبدال والاسترجاع.</p>
  </form>`;
  return { title: 'إتمام الطلب', body };
};

/* ---------- SUCCESS ---------- */
SHEETS.success = function (o) {
  const itemCount = o.items.reduce((s, i) => s + i.qty, 0);
  const shapes = ['#petal-shape', '#i-heart', '#petal-shape', '#i-sparkle', '#petal-shape', '#i-heart', '#petal-shape', '#i-sparkle', '#petal-shape', '#i-heart'];
  const confetti = shapes.map((sym, i) => `<i class="confetti" style="--x:${6 + i * 9.4}%;--d:${(i % 5) * .12}s;--s:${12 + (i % 3) * 5}px;--c:${i % 2 ? '#f18bb0' : '#ffb3cd'};--r:${(i % 2 ? 25 : -35)}deg"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="${sym}"/></svg></i>`).join('');
  const body = `<div class="success-wrap">
    ${confetti}
    <div class="success-ring">${ic('i-check')}</div>
    <h3>شكراً لكِ، تم تأكيد طلبك!</h3>
    <p>سنبدأ بتجهيز طلبكِ بعناية وسيصلكِ في أقرب وقت.<br>يمكنك متابعة حالة الطلب من حسابك في أي وقت.</p>
    <div class="success-meta">
      <span>${ic('i-bag')} طلب رقم <span dir="ltr">#${esc(o.id)}</span></span>
      <span>${ic('i-gift')} +${o.earnedPoints} نقطة مكافآت</span>
      <span>${ic('i-truck')} ${o.shipping === 0 ? 'شحن مجاني' : `الشحن ${o.shipping} ر.س`}</span>
    </div>
    <div class="summary success-sum">
      <div class="sum-row"><span>عدد المنتجات</span><b>${itemCount}</b></div>
      <div class="sum-row"><span>الإجمالي</span><b>${money(o.total)}</b></div>
      <div class="sum-row"><span>طريقة الدفع</span><b>${esc(o.payment)}</b></div>
    </div>
    <div class="sheet-actions mt-12">
      <button type="button" class="btn btn-ghost" data-action="continue-shopping">متابعة التسوق</button>
      <button type="button" class="btn btn-primary" data-action="open-order" data-id="${esc(o.id)}">عرض الطلب ${ic('i-chev-left')}</button>
    </div>
  </div>`;
  return { title: 'تم تأكيد الطلب', body };
};

/* ---------- PRODUCT DETAILS ---------- */
SHEETS.product = function (id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return { title: 'المنتج', body: '' };
  const on = state.favorites.includes(p.id);
  const cat = (CATS.find(c => c.id === p.cat) || {}).label || '';
  const total = p.price * ui.pqty;
  const body = `<div class="pd-media">
      ${p.badge ? `<span class="badge pcard-badge">${ic('i-sparkle')} ${esc(p.badge)}</span>` : ''}
      <button type="button" class="heart-btn ${on ? 'fav-on' : ''}" data-action="toggle-fav" data-id="${p.id}" aria-pressed="${on}" aria-label="${on ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}" style="top:10px;right:10px;width:36px;height:36px">${ic('i-heart')}</button>
      ${media(p)}
    </div>
    <div class="pd-head">
      <div>
        <h3>${esc(p.name)}</h3>
        <p class="pd-sub">${esc(p.short)} · ${esc(cat)}</p>
        ${starsHTML(p.rating, p.reviews)}
      </div>
    </div>
    <div class="pd-price-row"><span class="price">${money(p.price)}</span><span class="size">${esc(p.size)}</span></div>
    <span class="pd-stock">${ic('i-check-circle')} متوفر — جاهز للشحن</span>
    <p class="pd-desc">${esc(p.desc)}</p>
    <h4 class="pd-sec-title">${ic('i-heart')} لماذا ستحبينه؟</h4>
    <ul class="pd-benefits">${(p.benefits || []).map(b => `<li>${ic('i-check')} ${esc(b)}</li>`).join('')}</ul>
    <h4 class="pd-sec-title">${ic('i-help')} طريقة الاستخدام</h4>
    <p class="pd-howto">${esc(p.howto)}</p>
    <div class="pd-buy">
      <div class="qty" role="group" aria-label="الكمية">
        <button type="button" data-action="pqty-dec" aria-label="تقليل الكمية">${ic('i-minus')}</button>
        <b>${ui.pqty}</b>
        <button type="button" data-action="pqty-inc" aria-label="زيادة الكمية">${ic('i-plus')}</button>
      </div>
      <button type="button" class="btn btn-primary" data-action="pd-add" data-id="${p.id}">${ic('i-bag')} أضيفي للسلة · ${total} ر.س</button>
    </div>`;
  return { title: 'تفاصيل المنتج', body };
};

/* ---------- COLLECTIONS ---------- */
SHEETS.collections = function () {
  const body = `<p class="sheet-lead">وفّري أكثر مع مجموعات مختارة بعناية تناسب روتينك اليومي، كل ما تحتاجينه في مكان واحد.</p>
    ${COLLECTIONS.map(c => `<div class="set-card">
      <div class="set-media">${media(c)}${c.badge ? `<span class="badge" style="top:4px;left:4px;font-size:7.5px;padding:2px 5px">${esc(c.badge)}</span>` : ''}</div>
      <div class="set-copy">
        <h4>${esc(c.name)}</h4>
        <p>${esc(c.short)}</p>
        <div class="set-prices"><span class="price">${money(c.price)}</span>${c.old > c.price ? `<span class="old-price">${c.old} ر.س</span>` : ''}</div>
        <button type="button" class="btn btn-primary btn-sm" data-action="add-collection" data-id="${c.id}">${ic('i-plus')} أضيفي المجموعة للسلة</button>
      </div>
    </div>`).join('')}
    <div class="hash-note">${ic('i-gift')} جميع المجموعات تغلّف بتغليف هدايا أنيق ومجاني.</div>`;
  return { title: 'مجموعات العناية', body };
};
