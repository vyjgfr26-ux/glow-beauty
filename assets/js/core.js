/* ===== لمسة — Core: state, helpers, cart math, navigation ===== */
const STORAGE_KEY = 'lamsa_store_v1';
const SCREENS = ['home', 'products', 'favorites', 'showroom', 'account'];

const ui = {
  screen: 'home',
  prodCat: 'all',
  query: '',
  banner: 0,
  bannerTimer: null,
  editFav: false,
  view3d: 0,
  angle: 0, tilt: -4,
  dragged3d: false,
  zoom3d: false,
  zoomBase: 1.35,
  zoom: 1.35, zoomX: 0, zoomY: 0, zoomPoint: -1,
  showAll: false,
  msgError: '', msgSent: false,
  sheet: null, sheetData: null,
  pqty: 1,
  couponInput: '',
  couponMsg: '',
  checkoutError: '',
  checkoutBusy: false,
  profileError: '',
  accountError: '',
  addressEditing: null,
  addressError: '',
  msgSent: false,
  rewardsMsg: ''
};

function seedState() { return JSON.parse(JSON.stringify(SEED_STATE)); }
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const saved = JSON.parse(raw);
    const base = seedState();
    const s = { ...base, ...saved };
    s.profile = { ...base.profile, ...(saved.profile || {}) };
    s.settings = { ...base.settings, ...(saved.settings || {}) };
    ['favorites', 'cart', 'orders', 'routine', 'addresses', 'coupons', 'usedCoupons'].forEach(k => {
      if (!Array.isArray(s[k])) s[k] = base[k];
    });
    if (typeof s.points !== 'number') s.points = 320;
    if (typeof s.weekDone !== 'number') s.weekDone = 4;
    return s;
  } catch (e) { return seedState(); }
}
let state = loadState();
function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {} }

/* ---------- tiny DOM / formatting helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const ART_VB = { 'art-hero': '0 0 352 292', 'art-heart': '0 0 240 210' };
const art = (name, cls = '') => `<svg class="${cls}" viewBox="${ART_VB[name] || '0 0 200 200'}" aria-hidden="true"><use href="#${name}"/></svg>`;
const money = (n) => `${Number(n).toLocaleString('en-US')} <small>ر.س</small>`;
const starsHTML = (rating, reviews) => `<span class="rating" aria-label="التقييم ${rating} من 5"><span class="stars">${ic('i-star').repeat(5)}</span><span>${rating}</span>${reviews ? `<small>(${reviews})</small>` : ''}</span>`;
const normalizeAr = (s) => String(s || '').trim().toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه');
const todayAr = () => {
  try { return new Intl.DateTimeFormat('ar-EG-u-ca-gregory-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date()); }
  catch (e) { return '27 ديسمبر 2026'; }
};
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
const digits = (v) => String(v || '').replace(/[\s\-()]/g, '').replace(/^\+/, '');
const isPhone = (v) => /^\d{9,15}$/.test(digits(v));

function toast(msg, icon = 'i-heart') {
  const host = $('#toasts');
  if (!host) return;
  while (host.children.length >= 3) host.firstElementChild.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `${ic(icon)}<span>${esc(msg)}</span>`;
  host.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, 2400);
}

/* ---------- data lookups ---------- */
function getItem(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (p) return { ...p, kind: 'product' };
  const c = COLLECTIONS.find(x => x.id === id);
  if (c) return { ...c, kind: 'collection', name: c.name };
  return null;
}
function couponDef(code) {
  return REWARDS.find(r => r.code === String(code || '').toUpperCase()) || null;
}
function cartDetailed() {
  const lines = state.cart.map(l => { const it = getItem(l.id); return it ? { ...it, qty: l.qty } : null; }).filter(Boolean);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  return { lines, count, subtotal };
}
function totals() {
  const { lines, count, subtotal } = cartDetailed();
  let discount = 0, freeShip = false, coupon = null;
  const code = state.appliedCoupon;
  if (code) {
    const def = couponDef(code);
    const owned = state.coupons.find(c => c.code === code && !c.used);
    if (def && owned) {
      coupon = def;
      if (def.id === 'off10') discount = Math.round(subtotal * 0.10);
      else if (def.id === 'off25') discount = Math.round(subtotal * 0.25);
      else if (def.id === 'ship') freeShip = true;
    }
  }
  const after = Math.max(0, subtotal - discount);
  const shipping = (count === 0 || after >= 200 || freeShip) ? 0 : 20;
  return { lines, count, subtotal, discount, shipping, total: after + shipping, coupon, freeShip };
}
function ordersSorted() { return state.orders.slice(); }
function orderStatusLabel(status) { return status === 'delivered' ? 'تم التوصيل' : 'قيد التجهيز'; }
function firstItemOfOrder(o) {
  const first = o && o.items && o.items[0];
  const it = first ? getItem(first.id) : null;
  return it || { art: 'art-gift', img: '', name: '' };
}
function firstArtOfOrder(o) { return firstItemOfOrder(o).art || 'art-gift'; }
function profileInitial(name) {
  const n = String(name || 'س').trim();
  return n ? n.charAt(0) : 'س';
}

/* ---------- global UI sync ---------- */
function updateCartBadge(bump = false) {
  const el = $('#cartCount');
  if (!el) return;
  const { count } = cartDetailed();
  el.textContent = count > 99 ? '99+' : String(count);
  el.style.background = count ? '#5d1d3f' : '#c9a3b4';
  if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
}
function syncNav() {
  $$('.nav-item').forEach(b => {
    const on = b.dataset.screen === ui.screen;
    b.classList.toggle('active', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
}
function syncFavButtons(id) {
  const on = state.favorites.includes(id);
  $$(`[data-action="toggle-fav"][data-id="${id}"]`).forEach(b => {
    b.classList.toggle('fav-on', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.setAttribute('aria-label', on ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة');
  });
}
function go(screen) {
  if (!SCREENS.includes(screen)) screen = 'home';
  const changed = ui.screen !== screen;
  ui.screen = screen;
  SCREENS.forEach(s => { const el = document.getElementById('screen-' + s); if (el) el.hidden = s !== screen; });
  syncNav();
  renderScreen(screen);
  if (changed) window.scrollTo({ top: 0, behavior: 'auto' });
  try { history.replaceState(null, '', '#' + screen); } catch (e) {}
  manageBannerTimer();
  updateCartBadge();
}
function renderScreen(screen = ui.screen) {
  const el = document.getElementById('screen-' + screen);
  if (!el) return;
  const fns = { home: renderHome, products: renderProducts, favorites: renderFavorites, showroom: renderShowroom, account: renderAccount };
  if (fns[screen]) el.innerHTML = fns[screen]();
  if (screen === 'showroom') init3dStage();
  if (screen === 'products') afterProductsRender();
}

/* ---------- cart / favorites / routine actions ---------- */
function addToCart(id, qty = 1, silent = false) {
  const it = getItem(id);
  if (!it) return;
  const line = state.cart.find(l => l.id === id);
  if (line) line.qty += qty; else state.cart.push({ id, qty });
  save();
  updateCartBadge(true);
  if (!silent) toast(`تمت إضافة «${it.name}» إلى السلة`, 'i-bag');
  if (ui.sheet === 'cart' || ui.sheet === 'checkout') renderSheet();
}
function setQty(id, delta) {
  const line = state.cart.find(l => l.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) state.cart = state.cart.filter(l => l.id !== id);
  save(); updateCartBadge();
  if (ui.sheet === 'cart' || ui.sheet === 'checkout') renderSheet();
}
function removeFromCart(id) {
  const it = getItem(id);
  state.cart = state.cart.filter(l => l.id !== id);
  save(); updateCartBadge();
  if (it) toast(`تم حذف «${it.name}» من السلة`, 'i-trash');
  if (ui.sheet === 'cart' || ui.sheet === 'checkout') renderSheet();
}
function toggleFav(id, btn) {
  const on = state.favorites.includes(id);
  if (on) state.favorites = state.favorites.filter(x => x !== id);
  else state.favorites.unshift(id);
  save();
  const it = getItem(id);
  const nowOn = !on;
  if (ui.screen === 'favorites') {
    renderScreen('favorites');
  } else {
    syncFavButtons(id);
    if (btn) {
      btn.classList.remove('pop'); void btn.offsetWidth;
      if (nowOn) btn.classList.add('pop');
    }
  }
  syncSheetFav(id);
  toast(nowOn ? `أُضيف «${it ? it.name : ''}» إلى المفضلة` : `أُزيل «${it ? it.name : ''}» من المفضلة`, nowOn ? 'i-heart' : 'i-heart');
  if (ui.sheet === 'edit-profile') renderSheet();
}
function toggleRoutineStep(i) {
  const before = state.routine.every(Boolean);
  state.routine[i] = !state.routine[i];
  const after = state.routine.every(Boolean);
  if (after && !before && !state.dayCounted) { state.weekDone = Math.min(7, state.weekDone + 1); state.dayCounted = true; }
  else if (!after && before && state.dayCounted) { state.weekDone = Math.max(0, state.weekDone - 1); state.dayCounted = false; }
  save();
  renderScreen('home');
  if (after && !before) toast('رائع! أتممتِ روتين اليوم كاملًا', 'i-check-circle');
  else if (!after && state.routine[i]) toast('أحسنتِ، خطوة أخرى مكتملة', 'i-check');
}
