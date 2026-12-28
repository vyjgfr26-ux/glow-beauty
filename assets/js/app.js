/* ===== لمسة — Actions, forms, 3D viewer, zoom & app bootstrap ===== */

/* ---------- screen refresh helpers ---------- */
function refreshScreen(name) {
  if (ui.screen === name && SCREENS.includes(name)) renderScreen(name);
}

/* ---------- banner rotation ---------- */
function manageBannerTimer() {
  if (ui.bannerTimer) { clearInterval(ui.bannerTimer); ui.bannerTimer = null; }
  if (ui.screen !== 'products') return;
  ui.bannerTimer = setInterval(() => {
    if (ui.screen !== 'products' || ui.sheet || document.hidden) return;
    ui.banner = (ui.banner + 1) % BANNERS.length;
    renderBanner();
  }, 5200);
}

/* ---------- products filters ---------- */
function applyFilterToUI() {
  const input = $('#searchInput');
  if (input) input.value = ui.query;
  const clearBtn = $('.search-clear');
  if (clearBtn) clearBtn.hidden = !ui.query.trim();
  const filterBtn = $('.search-filter');
  if (filterBtn) filterBtn.classList.toggle('active', !!ui.query.trim() || ui.prodCat !== 'all');
  $$('.cats .chip').forEach(c => {
    const on = c.dataset.cat === ui.prodCat;
    c.classList.toggle('active', on);
    c.setAttribute('aria-selected', on ? 'true' : 'false');
  });
}
function clearFilters() {
  ui.query = '';
  ui.prodCat = 'all';
  applyFilterToUI();
  renderProductsArea();
}
function goCategory(cat) {
  ui.prodCat = CATS.some(c => c.id === cat) ? cat : 'all';
  ui.query = '';
  applyFilterToUI();
  renderProductsArea();
  const anchor = $('.search-wrap');
  if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/* ---------- coupons & rewards ---------- */
function applyCoupon(raw) {
  const code = String(raw || '').trim().toUpperCase();
  ui.couponInput = raw || '';
  if (!code) { ui.couponMsg = 'أدخلي كود الخصم أولاً.'; }
  else {
    const def = couponDef(code);
    const live = state.coupons.find(c => c.code === code && !c.used);
    if (!def) ui.couponMsg = 'هذا الكود غير صحيح. تأكدي من كتابته بشكل صحيح.';
    else if (!live) {
      ui.couponMsg = (state.coupons.some(c => c.code === code) || state.usedCoupons.includes(code))
        ? 'هذا الكود مستخدم من قبل.'
        : 'هذا الكود غير متاح في حسابك. استبدلي نقاطك من صفحة المكافآت للحصول عليه.';
    } else {
      state.appliedCoupon = code;
      ui.couponMsg = '';
      save();
      toast(`تم تطبيق كود ${code}`, 'i-check-circle');
    }
  }
  if (ui.sheet === 'cart') renderSheet();
}
function redeemReward(id) {
  const r = REWARDS.find(x => x.id === id);
  if (!r) return;
  if (state.points < r.cost) { toast('نقاطك لا تكفي لهذا العرض', 'i-gift'); return; }
  if (state.coupons.some(c => c.code === r.code && !c.used)) { toast('لديك كود نشط لهذا العرض بالفعل', 'i-gift'); return; }
  state.points -= r.cost;
  state.coupons.push({ code: r.code, rewardId: r.id, title: r.title, earnedAt: Date.now(), used: false });
  state.usedCoupons = state.usedCoupons.filter(c => c !== r.code);
  save();
  renderSheet();
  refreshScreen('account');
  toast(`تم استبدال ${r.cost} نقطة بكود ${r.code}`, 'i-gift');
}
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => legacyCopy(text));
  }
  return Promise.resolve(legacyCopy(text));
}
function legacyCopy(text) {
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (e) { return false; }
}

/* ---------- orders ---------- */
function reorder(id) {
  const o = state.orders.find(x => String(x.id) === String(id));
  if (!o) return;
  let added = 0;
  o.items.forEach(it => {
    if (getItem(it.id)) { addToCart(it.id, it.qty || 1, true); added += it.qty || 1; }
  });
  if (!added) { toast('منتجات هذا الطلب غير متوفرة حالياً', 'i-bell'); return; }
  openSheet('cart');
  toast('تمت إضافة منتجات الطلب إلى سلتك', 'i-bag');
}

/* ---------- 3D stage interactions ---------- */
function apply3dTransform(dragging = false) {
  const m = $('#model3d');
  if (!m) return;
  m.style.transform = `rotateX(${ui.tilt.toFixed(1)}deg) rotateY(${ui.angle.toFixed(1)}deg)${dragging ? ' scale(1.03)' : ''}`;
}
function reset3d(silent = false) {
  ui.angle = 0;
  ui.tilt = (VIEWS_3D[ui.view3d] || {}).tilt || 0;
  ui.dragged3d = false;
  const m = $('#model3d');
  if (m) { m.style.transform = ''; m.classList.add('auto'); }
  if (!silent) toast('تمت إعادة الدوران التلقائي', 'i-rotate');
}
function setView3d(i) {
  if (!VIEWS_3D[i]) return;
  ui.view3d = i;
  const v = VIEWS_3D[i];
  const use = $('#artUse3d');
  if (use) use.setAttribute('href', '#' + v.art);
  $$('.thumbs .thumb').forEach((t, j) => {
    t.classList.toggle('active', j === i);
    t.setAttribute('aria-selected', j === i ? 'true' : 'false');
  });
  reset3d(true);
  toast(`عرض: ${v.label}`, 'i-cube');
}
function init3dStage() {
  const stage = $('#stage3d');
  if (!stage) return;
  const model = $('#model3d');
  ui.angle = 0;
  ui.tilt = (VIEWS_3D[ui.view3d] || {}).tilt || 0;
  ui.dragged3d = false;
  if (model) model.classList.add('auto');

  let active = false, pid = null, sx = 0, sy = 0, sa = 0, st = 0;
  stage.addEventListener('pointerdown', e => {
    if (e.target.closest('button, a, input')) return;
    if (e.button && e.button !== 0) return;
    active = true;
    pid = e.pointerId;
    sx = e.clientX; sy = e.clientY; sa = ui.angle; st = ui.tilt;
    try { stage.setPointerCapture(pid); } catch (err) {}
    stage.classList.add('dragging');
    if (model) model.classList.remove('auto');
    ui.dragged3d = true;
  });
  stage.addEventListener('pointermove', e => {
    if (!active || e.pointerId !== pid) return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    ui.angle = sa + dx * 0.65;
    ui.tilt = Math.max(-22, Math.min(22, st - dy * 0.22));
    apply3dTransform(true);
  });
  const end = () => {
    if (!active) return;
    active = false;
    stage.classList.remove('dragging');
    try { if (pid != null) stage.releasePointerCapture(pid); } catch (err) {}
    pid = null;
    apply3dTransform(false);
  };
  stage.addEventListener('pointerup', end);
  stage.addEventListener('pointercancel', end);
  stage.addEventListener('lostpointercapture', () => { if (active) { active = false; stage.classList.remove('dragging'); apply3dTransform(false); } });
  stage.addEventListener('keydown', e => {
    const k = e.key;
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      e.preventDefault();
      if (k === 'ArrowLeft') ui.angle -= 15;
      if (k === 'ArrowRight') ui.angle += 15;
      if (k === 'ArrowUp') ui.tilt = Math.max(-22, ui.tilt - 6);
      if (k === 'ArrowDown') ui.tilt = Math.min(22, ui.tilt + 6);
      if (model) model.classList.remove('auto');
      ui.dragged3d = true;
      apply3dTransform(false);
    } else if (k === 'Enter' || k === ' ') {
      e.preventDefault();
      reset3d();
    }
  });
  stage.addEventListener('dblclick', e => {
    if (e.target.closest('button')) return;
    reset3d();
  });
}

/* ---------- zoom sheet interactions ---------- */
function applyZoom() {
  const a = $('#zoomArt');
  if (a) a.style.transform = `translate(${ui.zoomX.toFixed(1)}px, ${ui.zoomY.toFixed(1)}px) scale(${ui.zoom.toFixed(2)})`;
  const r = $('#zoomRange');
  if (r && Math.abs(parseFloat(r.value) - ui.zoom) > 0.001) r.value = String(ui.zoom);
  const h = $('#zoomHint');
  if (h) h.textContent = `${ui.zoom.toFixed(2)}× — اسحبي لتحريك المنتج، أو استخدمي شريط التكبير`;
}
function setZoom(v) {
  ui.zoom = Math.max(0.8, Math.min(2.4, Math.round(v * 100) / 100));
  if (ui.zoom <= 1.05) { ui.zoomX = 0; ui.zoomY = 0; }
  applyZoom();
}
function initZoomInteractions() {
  const view = $('#zoomView');
  if (!view) return;
  applyZoom();
  let active = false, pid = null, sx = 0, sy = 0, ox = 0, oy = 0;
  view.addEventListener('pointerdown', e => {
    if (e.button && e.button !== 0) return;
    active = true; pid = e.pointerId;
    sx = e.clientX; sy = e.clientY; ox = ui.zoomX; oy = ui.zoomY;
    try { view.setPointerCapture(pid); } catch (err) {}
    view.classList.add('dragging');
  });
  view.addEventListener('pointermove', e => {
    if (!active || e.pointerId !== pid) return;
    const limX = 60 + (ui.zoom - 1) * 26, limY = 55;
    ui.zoomX = Math.max(-limX, Math.min(limX, ox + (e.clientX - sx)));
    ui.zoomY = Math.max(-limY, Math.min(limY, oy + (e.clientY - sy)));
    applyZoom();
  });
  const end = () => { active = false; pid = null; view.classList.remove('dragging'); };
  view.addEventListener('pointerup', end);
  view.addEventListener('pointercancel', end);
  view.addEventListener('lostpointercapture', end);
}

/* ---------- form helpers & submit handlers ---------- */
function setFormError(id, msg) {
  const el = document.getElementById(id);
  if (!el) return;
  el.textContent = msg || '';
  el.classList.toggle('show', !!msg);
}
const FORMS = {};

FORMS['edit-profile'] = function (form) {
  const nameEl = form.querySelector('#pfName'), emailEl = form.querySelector('#pfEmail'), phoneEl = form.querySelector('#pfPhone');
  const name = nameEl.value.trim().replace(/\s+/g, ' ');
  const email = emailEl.value.trim();
  const phone = phoneEl.value.trim();
  const errs = [];
  const badName = name.length < 2; nameEl.classList.toggle('err', badName); if (badName) errs.push('يرجى كتابة الاسم الكامل (حرفان على الأقل)');
  const badEmail = !isEmail(email); emailEl.classList.toggle('err', badEmail); if (badEmail) errs.push('يرجى إدخال بريد إلكتروني صحيح');
  const badPhone = !isPhone(phone); phoneEl.classList.toggle('err', badPhone); if (badPhone) errs.push('رقم الجوال يجب أن يتكون من 9 إلى 15 رقماً');
  ui.profileError = errs.join('، ');
  setFormError('profileError', ui.profileError);
  if (errs.length) { (form.querySelector('.input.err') || nameEl).focus(); return; }
  state.profile = { ...state.profile, name, email, phone };
  state.addresses.forEach(a => { if (a.def) { a.name = name; a.phone = phone; } });
  save();
  closeSheet();
  refreshScreen('account');
  toast('تم تحديث ملفك الشخصي بنجاح', 'i-check-circle');
};

FORMS['account-info'] = function (form) {
  const cur = form.querySelector('#pwCur'), nw = form.querySelector('#pwNew'), cf = form.querySelector('#pwConfirm');
  const vCur = cur.value, vNew = nw.value, vCf = cf.value;
  const errs = [];
  const badCur = !vCur; cur.classList.toggle('err', badCur); if (badCur) errs.push('أدخلي كلمة المرور الحالية');
  const badNew = vNew.length < 6; nw.classList.toggle('err', badNew); if (badNew) errs.push('كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل');
  const badCf = !vCf || vCf !== vNew; cf.classList.toggle('err', badCf); if (badCf) errs.push('كلمتا المرور الجديدتان غير متطابقتين');
  if (!badNew && !badCur && vNew === vCur) { nw.classList.add('err'); errs.push('اختاري كلمة مرور جديدة مختلفة عن الحالية'); }
  ui.accountError = errs.join('، ');
  setFormError('accountError', ui.accountError);
  if (errs.length) { (form.querySelector('.input.err') || cur).focus(); return; }
  form.reset();
  form.querySelectorAll('.input').forEach(el => el.classList.remove('err'));
  ui.accountError = '';
  setFormError('accountError', '');
  toast('تم تحديث كلمة المرور بنجاح', 'i-shield');
};

FORMS['address'] = function (form) {
  const get = id => form.querySelector('#' + id);
  const labelEl = get('adLabel'), nameEl = get('adName'), phoneEl = get('adPhone'), cityEl = get('adCity'), detailsEl = get('adDetails'), defEl = get('adDef');
  const label = labelEl.value.trim() || 'المنزل';
  const name = nameEl.value.trim();
  const phone = phoneEl.value.trim();
  const city = cityEl.value.trim();
  const details = detailsEl.value.trim();
  const errs = [];
  const checks = [
    [nameEl, name.length < 2, 'يرجى كتابة اسم المستلمة'],
    [phoneEl, !isPhone(phone), 'رقم الجوال يجب أن يتكون من 9 إلى 15 رقماً'],
    [cityEl, city.length < 2, 'يرجى كتابة المدينة'],
    [detailsEl, details.length < 5, 'يرجى كتابة العنوان التفصيلي (الحي، الشارع، رقم المبنى)']
  ];
  checks.forEach(([el, bad, msg]) => { el.classList.toggle('err', bad); if (bad) errs.push(msg); });
  ui.addressError = errs.join('، ');
  setFormError('addressError', ui.addressError);
  if (errs.length)       { (form.querySelector('.input.err') || nameEl).focus(); return; }
  const wantDef = !!(defEl && defEl.checked);
  if (ui.addressEditing === 'new' || !state.addresses.some(a => a.id === ui.addressEditing)) {
    const id = 'addr-' + Date.now().toString(36);
    const isDef = wantDef || state.addresses.length === 0;
    if (isDef) state.addresses.forEach(a => { a.def = false; });
    state.addresses.push({ id, label, name, phone, city, details, def: isDef });
    toast('تمت إضافة العنوان بنجاح', 'i-pin');
  } else {
    const a = state.addresses.find(x => x.id === ui.addressEditing);
    if (a) {
      if (wantDef) state.addresses.forEach(x => { x.def = false; });
      Object.assign(a, { label, name, phone, city, details, def: wantDef || state.addresses.length === 1 });
      if (!state.addresses.some(x => x.def) && state.addresses[0]) state.addresses[0].def = true;
    }
    toast('تم تحديث العنوان بنجاح', 'i-pin');
  }
  save();
  ui.addressEditing = null;
  ui.addressError = '';
  renderSheet();
};

FORMS['help'] = function (form) {
  const msgEl = form.querySelector('#hpMsg');
  const msg = msgEl.value.trim();
  const bad = msg.length < 5;
  msgEl.classList.toggle('err', bad);
  ui.msgError = bad ? 'اكتبي رسالتك أولاً (5 أحرف على الأقل) حتى نتمكن من مساعدتك.' : '';
  setFormError('helpError', ui.msgError);
  if (bad) { msgEl.focus(); return; }
  ui.msgSent = true;
  renderSheet();
  toast('تم إرسال رسالتك، سنعاود التواصل معك قريباً', 'i-mail');
};

function submitCheckout(form) {
  if (ui.checkoutBusy) return;
  const nameEl = form.querySelector('#coName'), phoneEl = form.querySelector('#coPhone'), cityEl = form.querySelector('#coCity'), addrEl = form.querySelector('#coAddress');
  const payEl = form.querySelector('input[name="pay"]:checked');
  const name = nameEl.value.trim(), phone = phoneEl.value.trim(), city = cityEl.value.trim(), addr = addrEl.value.trim();
  const pay = payEl ? payEl.value : 'cod';
  const errs = [];
  const badName = name.length < 2; nameEl.classList.toggle('err', badName); if (badName) errs.push('يرجى كتابة الاسم الكامل');
  const badPhone = !isPhone(phone); phoneEl.classList.toggle('err', badPhone); if (badPhone) errs.push('رقم الجوال يجب أن يتكون من 9 إلى 15 رقماً');
  const badCity = city.length < 2; cityEl.classList.toggle('err', badCity); if (badCity) errs.push('يرجى كتابة المدينة');
  const badAddr = addr.length < 5; addrEl.classList.toggle('err', badAddr); if (badAddr) errs.push('يرجى كتابة العنوان التفصيلي (الحي، الشارع، رقم المبنى)');
  ui.checkoutError = errs.join('، ');
  setFormError('checkoutError', ui.checkoutError);
  if (errs.length) { (form.querySelector('.input.err') || nameEl).focus(); return; }

  ui.checkoutBusy = true;
  const btn = form.querySelector('#placeOrderBtn');
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> جارٍ تأكيد الطلب...'; }

  setTimeout(() => {
    if (!ui.checkoutBusy || ui.sheet !== 'checkout') { ui.checkoutBusy = false; return; }
    ui.checkoutBusy = false;
    const t = totals();
    if (!t.count) { openSheet('cart'); return; }
    const maxId = state.orders.reduce((m, o) => Math.max(m, Number(o.id) || 0), 12456);
    const order = {
      id: String(maxId + 1),
      date: todayAr(),
      status: 'processing',
      items: state.cart.map(l => ({ id: l.id, qty: l.qty })),
      subtotal: t.subtotal,
      discount: t.discount,
      shipping: t.shipping,
      total: t.total,
      payment: pay === 'card' ? 'مدى / فيزا' : 'الدفع عند الاستلام',
      address: `${city} — ${addr}`,
      customer: name,
      phone: digits(phone)
    };
    const earned = Math.max(1, Math.floor(t.total * 0.05));
    order.earnedPoints = earned;
    state.orders.unshift(order);
    state.points += earned;
    if (t.coupon) {
      state.coupons.forEach(c => { if (c.code === t.coupon.code && !c.used) c.used = true; });
      if (!state.usedCoupons.includes(t.coupon.code)) state.usedCoupons.push(t.coupon.code);
      state.appliedCoupon = null;
    }
    state.cart = [];
    save();
    updateCartBadge();
    refreshScreen('account');
    openSheet('success', order);
  }, 950);
}

/* ---------- click delegation ---------- */
function onClick(e) {
  if (e.target.closest && e.target.closest('#adminLayer')) return;
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const a = el.dataset.action;
  switch (a) {
    case 'nav':
      e.preventDefault();
      closeSheet();
      go(el.dataset.screen);
      break;
    case 'close-sheet': closeSheet(); break;
    case 'open-cart': openSheet('cart'); break;
    case 'open-product': openSheet('product', el.dataset.id); break;
    case 'add-cart': addToCart(el.dataset.id, 1); break;
    case 'add-collection':
      addToCart(el.dataset.id, 1);
      if (ui.sheet === 'collections') renderSheet();
      break;
    case 'go-products': case 'go-products-close':
      closeSheet(); go('products');
      break;
    case 'routine-step': toggleRoutineStep(Number(el.dataset.i)); break;
    case 'toggle-fav': toggleFav(el.dataset.id, el); break;
    case 'remove-fav': toggleFav(el.dataset.id, null); break;
    case 'toggle-edit-fav': ui.editFav = !ui.editFav; renderScreen('favorites'); break;

    case 'clear-search': {
      ui.query = '';
      applyFilterToUI();
      renderProductsArea();
      const input = $('#searchInput');
      if (input) input.focus();
      break;
    }
    case 'focus-search': { const input = $('#searchInput'); if (input) input.focus(); break; }
    case 'set-cat': {
      ui.prodCat = el.dataset.cat || 'all';
      applyFilterToUI();
      renderProductsArea();
      break;
    }
    case 'banner-go': goCategory(el.dataset.cat); break;
    case 'banner-dot': {
      ui.banner = Number(el.dataset.i) || 0;
      renderBanner();
      break;
    }
    case 'show-all-products': ui.showAll = true; renderProductsArea(); break;
    case 'collapse-products': ui.showAll = false; renderProductsArea(); break;
    case 'clear-filters': clearFilters(); break;
    case 'open-collections': openSheet('collections'); break;

    case 'view3d': setView3d(Number(el.dataset.i)); break;
    case 'focus-3d': {
      const stage = $('#stage3d');
      if (stage) {
        stage.scrollIntoView({ behavior: 'smooth', block: 'center' });
        stage.focus({ preventScroll: true });
        toast('اسحبي المنتج للتدوير أو استخدمي أسهم لوحة المفاتيح', 'i-hand');
      }
      break;
    }
    case 'open-zoom': openSheet('zoom'); break;

    case 'open-orders': openSheet('orders'); break;
    case 'open-order': openSheet('order', el.dataset.id); break;
    case 'reorder': reorder(el.dataset.id); break;
    case 'open-edit-profile': openSheet('edit-profile'); break;
    case 'open-account-info': openSheet('account-info'); break;
    case 'open-addresses': openSheet('addresses'); break;
    case 'open-notifications': openSheet('notifications'); break;
    case 'open-help': openSheet('help'); break;
    case 'open-rewards': openSheet('rewards'); break;
    case 'open-admin': if (APP_DISTRIBUTION === 'web') openAdmin(); break;

    case 'qty-inc': setQty(el.dataset.id, 1); break;
    case 'qty-dec': setQty(el.dataset.id, -1); break;
    case 'cart-remove': removeFromCart(el.dataset.id); break;
    case 'apply-coupon': {
      const inp = $('#couponInput');
      applyCoupon(inp ? inp.value : '');
      break;
    }
    case 'remove-coupon':
      state.appliedCoupon = null;
      ui.couponMsg = '';
      save();
      renderSheet();
      toast('تمت إزالة الكود', 'i-close');
      break;
    case 'go-checkout': openSheet('checkout'); break;

    case 'pqty-inc': case 'pqty-dec': {
      const st = $('#sheetBody') ? $('#sheetBody').scrollTop : 0;
      ui.pqty = Math.max(1, Math.min(9, ui.pqty + (a === 'pqty-inc' ? 1 : -1)));
      renderSheet();
      if ($('#sheetBody')) $('#sheetBody').scrollTop = st;
      break;
    }
    case 'pd-add': {
      addToCart(el.dataset.id, ui.pqty);
      closeSheet();
      break;
    }
    case 'continue-shopping': closeSheet(); go('products'); break;

    case 'redeem-reward': redeemReward(el.dataset.id); break;
    case 'copy-coupon': {
      const code = el.dataset.code || '';
      copyText(code).then(ok => toast(ok ? `تم نسخ الكود ${code}` : `الكود: ${code}`, 'i-check-circle'));
      break;
    }
    case 'use-coupon': {
      const code = el.dataset.code || '';
      const live = state.coupons.find(c => c.code === code && !c.used);
      if (!live) { toast('هذا الكود لم يعد متاحاً', 'i-gift'); break; }
      state.appliedCoupon = code;
      save();
      openSheet('cart');
      toast(`تم تطبيق كود ${code}`, 'i-check-circle');
      break;
    }
    case 'toggle-setting': {
      const key = el.dataset.key;
      if (!key) break;
      state.settings[key] = !state.settings[key];
      save();
      el.classList.toggle('on', state.settings[key]);
      el.setAttribute('aria-checked', state.settings[key] ? 'true' : 'false');
      const label = { offers: 'إشعارات العروض', orders: 'تحديثات الطلبات', favorites: 'تذكيرات المفضلة' }[key] || 'الإشعارات';
      toast(state.settings[key] ? `تم تفعيل ${label}` : `تم إيقاف ${label}`, 'i-bell');
      break;
    }
    case 'address-new':
      ui.addressEditing = 'new'; ui.addressError = ''; renderSheet();
      focusAddressForm();
      break;
    case 'address-edit':
      ui.addressEditing = el.dataset.id; ui.addressError = ''; renderSheet();
      focusAddressForm();
      break;
    case 'address-cancel': ui.addressEditing = null; ui.addressError = ''; renderSheet(); break;
    case 'address-default': {
      state.addresses.forEach(x => { x.def = x.id === el.dataset.id; });
      save(); renderSheet();
      toast('تم تعيين العنوان الافتراضي', 'i-check-circle');
      break;
    }
    case 'address-delete': {
      if (state.addresses.length <= 1) { toast('لا يمكن حذف العنوان الوحيد', 'i-pin'); break; }
      const id = el.dataset.id;
      const wasDef = state.addresses.some(x => x.id === id && x.def);
      state.addresses = state.addresses.filter(x => x.id !== id);
      if (wasDef && state.addresses[0]) state.addresses[0].def = true;
      if (ui.addressEditing === id) ui.addressEditing = null;
      save(); renderSheet();
      toast('تم حذف العنوان', 'i-trash');
      break;
    }
    case 'help-reset': ui.msgSent = false; ui.msgError = ''; renderSheet(); break;

    case 'zoom-in': setZoom(ui.zoom + 0.2); break;
    case 'zoom-out': setZoom(ui.zoom - 0.2); break;
    case 'zoom-reset':
      ui.zoom = ui.zoomBase; ui.zoomX = 0; ui.zoomY = 0; applyZoom();
      break;
    case 'zoom-point': {
      const i = Number(el.dataset.point);
      if (!ZOOM_NOTES[i]) break;
      ui.zoomPoint = i;
      $$('.zoom-points .zp').forEach((b, j) => b.classList.toggle('on', j === i));
      const note = $('#zoomNote');
      if (note) note.textContent = ZOOM_NOTES[i];
      break;
    }
    default: break;
  }
}
function focusAddressForm() {
  setTimeout(() => {
    const f = $('#addressForm');
    if (!f) return;
    f.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const first = f.querySelector('#adLabel');
    if (first) { try { first.focus({ preventScroll: true }); } catch (e) {} }
  }, 80);
}

/* ---------- input & submit delegation ---------- */
function onInput(e) {
  if (e.target.closest && e.target.closest('#adminLayer')) return;
  const t = e.target;
  if (!t || !t.id) return;
  if (t.classList && t.classList.contains('input')) t.classList.remove('err');
  if (t.id === 'searchInput') {
    ui.query = t.value;
    const clearBtn = $('.search-clear');
    if (clearBtn) clearBtn.hidden = !ui.query.trim();
    const fb = $('.search-filter');
    if (fb) fb.classList.toggle('active', !!ui.query.trim() || ui.prodCat !== 'all');
    renderProductsArea();
  } else if (t.id === 'couponInput') {
    ui.couponInput = t.value;
    ui.couponMsg = '';
    const msg = $('#sheetBody .coupon-msg');
    if (msg && msg.dataset.msg) msg.remove();
  } else if (t.id === 'zoomRange') {
    setZoom(parseFloat(t.value) || 1);
  }
}
function onSubmit(e) {
  if (e.target.closest && e.target.closest('#adminLayer')) return;
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  const kind = form.dataset.form;
  if (kind === 'checkout') { submitCheckout(form); return; }
  if (FORMS[kind]) FORMS[kind](form);
}
function onKeydown(e) {
  if (e.target.closest && e.target.closest('#adminLayer')) return;
  if (e.key === 'Escape' && ui.sheet) { e.preventDefault(); closeSheet(); return; }
  if (e.key === 'Enter' && e.target && e.target.id === 'searchInput') { e.preventDefault(); e.target.blur(); }
}

/* ---------- bootstrap ---------- */
function initApp() {
  if (APP_DISTRIBUTION === 'admin') {
    $('#app').hidden = true;
    openAdmin();
    loadRemoteSiteContent().then(changed => { if (changed) refreshAdminContent(); });
    window.addEventListener('hashchange', () => {
      if (location.hash !== '#admin') history.replaceState(null, '', '#admin');
    });
    return;
  }
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('submit', onSubmit);
  document.addEventListener('keydown', onKeydown);
  window.addEventListener('hashchange', () => {
    const s = location.hash.replace('#', '');
    if (s === 'admin') { if (APP_DISTRIBUTION === 'web') openAdmin(); else go(ui.screen); return; }
    if (typeof isAdminOpen === 'function' && isAdminOpen()) closeAdmin(false);
    if (SCREENS.includes(s) && s !== ui.screen) { closeSheet(); go(s); }
  });
  const start = location.hash.replace('#', '');
  ui.screen = SCREENS.includes(start) ? start : 'home';
  SCREENS.forEach(s => { const el = document.getElementById('screen-' + s); if (el) el.hidden = s !== ui.screen; });
  syncNav();
  renderScreen(ui.screen);
  updateCartBadge();
  manageBannerTimer();
  if (start === 'admin' && APP_DISTRIBUTION === 'web') openAdmin();
  let syncing = false;
  async function syncPublished(background) {
    if (syncing || (background && (document.hidden || ADMIN.open || ui.sheet))) return;
    syncing = true;
    const changed = await loadRemoteSiteContent(background);
    syncing = false;
    if (!changed) return;
    if (!CATS.some(c => c.id === ui.prodCat)) ui.prodCat = 'all';
    if (ui.banner >= BANNERS.length) ui.banner = 0;
    if (ui.view3d >= VIEWS_3D.length) ui.view3d = 0;
    if (ui.sheet) { renderSheet(); }
    renderScreen(ui.screen);
    updateCartBadge();
    if (typeof refreshAdminContent === 'function') refreshAdminContent();
  }
  syncPublished(false);
  setInterval(() => syncPublished(true), 45000);
  document.addEventListener('visibilitychange', () => syncPublished(true));
  window.addEventListener('online', () => syncPublished(true));
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initApp);
else initApp();
