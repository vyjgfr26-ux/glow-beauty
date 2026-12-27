/* ===== لمسة — Dynamic site content, image helpers & Supabase sync ===== */
const SUPABASE_URL = 'https://gfzfmrtomjggkopzwyab.supabase.co';
const SUPABASE_KEY = 'sb_publishable_b5xxR3qkhiF1ce7FAOn5-w_Nw0nxwR5';
const CONTENT_CACHE_KEY = 'lamsa_content_v1';
const ADMIN_SESSION_KEY = 'lamsa_admin_pass_v1';

function cloneJSON(o) { return JSON.parse(JSON.stringify(o)); }

/* ---------- built-in artwork catalogue (for the admin image picker) ---------- */
const ART_CHOICES = [
  { id: 'art-hero', label: 'طقم العناية (الواجهة)' },
  { id: 'art-heart', label: 'قلب لامع' },
  { id: 'art-gift', label: 'هدية' },
  { id: 'art-bag', label: 'حقيبة تسوق' },
  { id: 'art-serum', label: 'سيروم' },
  { id: 'art-cream', label: 'كريم مفتوح' },
  { id: 'art-cream-closed', label: 'كريم مغلق' },
  { id: 'art-cream-top', label: 'كريم من الأعلى' },
  { id: 'art-cream-lid', label: 'غطاء الكريم' },
  { id: 'art-swirl', label: 'قوام الكريم' },
  { id: 'art-tube', label: 'أنبوب غسول' },
  { id: 'art-lip', label: 'تنت شفاه' },
  { id: 'art-lipstick', label: 'أحمر شفاه' },
  { id: 'art-blush', label: 'بلاشر' },
  { id: 'art-mask', label: 'ماسك' },
  { id: 'art-shampoo', label: 'شامبو' },
  { id: 'art-hairoil', label: 'زيت شعر' },
  { id: 'art-magnifier', label: 'عدسة تكبير' }
];
const ART_IDS = new Set(ART_CHOICES.map(a => a.id));
const CAT_ICONS = [
  { id: 'i-leaf', label: 'ورقة' }, { id: 'i-drop', label: 'قطرة' }, { id: 'i-lipstick', label: 'مكياج' },
  { id: 'i-heart', label: 'قلب' }, { id: 'i-gift', label: 'هدية' }, { id: 'i-sparkle', label: 'بريق' },
  { id: 'i-crown', label: 'تاج' }, { id: 'i-eye', label: 'عين' }, { id: 'i-bag', label: 'حقيبة' },
  { id: 'i-gem', label: 'جوهرة' }, { id: 'i-shield', label: 'درع' }, { id: 'i-star', label: 'نجمة' }
];
const ICON_IDS = new Set(CAT_ICONS.map(i => i.id));
const IMG_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/;

/* ---------- pristine snapshots of the built-in catalogue ---------- */
const SEED_SNAPSHOT = {
  cats: cloneJSON(CATS).filter(c => c.id !== 'all'),
  products: cloneJSON(PRODUCTS),
  banners: cloneJSON(BANNERS),
  collections: cloneJSON(COLLECTIONS)
};

function str(v, fallback = '', max = 300) {
  const s = v == null ? '' : String(v);
  return (s.trim() === '' && fallback !== '') ? fallback : s.slice(0, max);
}
function numVal(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}
function slugId(v) {
  return String(v == null ? '' : v).trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32);
}
function safeImg(src) {
  return (typeof src === 'string' && src.length > 30 && src.length < 1600000 && IMG_RE.test(src)) ? src : '';
}

/* ---------- default content ---------- */
function defaultSiteContent() {
  return {
    version: 1,
    hero: {
      badge: 'روتين اليوم', title1: 'طلتك أجمل', title2: 'في', titleEm: '3 خطوات',
      subtitle: 'اكتشفي روتينك اليومي واحصلي على بشرة تليق بجمالك',
      art: 'art-hero', img: ''
    },
    sections: {
      routineTitle: 'روتين اليوم', weekTitle: 'تقدمك هذا الأسبوع', weekSub: 'استخدمي منتجاتك اليومية',
      recTitle: 'منتجات موصى بها لك', recIds: ['lip', 'cream', 'serum', 'tube'],
      productsBadge: 'روتين اليوم', productsTitle1: 'منتجات العناية', productsTitle2: 'التي تحبينها',
      productsSubtitle: 'اختاري من مجموعتنا المختارة لبشرة أكثر صحة وإشراقاً.',
      collectionsTitle: 'مجموعات العناية', collectionsSubtitle: 'كل ما تحتاجينه في مكان واحد',
      showroomBadge: 'روتين اليوم', showroomTitle1: 'اكتشفي منتجاتك', showroomTitle2: 'بتجربة ثلاثية الأبعاد',
      showroomSubtitle: 'دوري، اقتربي، واستكشفي كل تفصيلة وكأنك تمسكين المنتج بيدك.'
    },
    cats: SEED_SNAPSHOT.cats.map(c => ({ id: c.id, label: c.label, icon: c.icon })),
    products: SEED_SNAPSHOT.products.map(p => ({
      ...cloneJSON(p), img: '', old: 0, best: ['cream', 'serum', 'tube'].includes(p.id)
    })),
    banners: SEED_SNAPSHOT.banners.map(b => ({
      ...cloneJSON(b), art: 'art-' + (b.art || 'gift'), img: ''
    })),
    collections: SEED_SNAPSHOT.collections.map(c => ({ ...cloneJSON(c), img: '' }))
  };
}

/* ---------- normalization (defensive: remote JSON can be anything) ---------- */
function normProduct(p, catIds, fallbackCat) {
  if (!p || typeof p !== 'object') return null;
  const name = str(p.name, '', 60).trim();
  if (!name) return null;
  const id = slugId(p.id) || ('p-' + Math.random().toString(36).slice(2, 8));
  const rating = Math.min(5, Math.max(0, Math.round(numVal(p.rating, 4.8) * 10) / 10));
  return {
    id, name,
    short: str(p.short, '', 90).trim() || name,
    cat: catIds.has(p.cat) ? p.cat : fallbackCat,
    art: ART_IDS.has(p.art) ? p.art : 'art-cream',
    img: safeImg(p.img),
    price: Math.max(1, Math.round(numVal(p.price, 99))),
    old: Math.max(0, Math.round(numVal(p.old, 0))),
    rating, reviews: Math.max(0, Math.round(numVal(p.reviews, 0))),
    size: str(p.size, '', 24).trim(),
    desc: str(p.desc, '', 600).trim(),
    benefits: Array.isArray(p.benefits) ? p.benefits.map(b => str(b, '', 100).trim()).filter(Boolean).slice(0, 6) : [],
    howto: str(p.howto, '', 500).trim(),
    badge: str(p.badge, '', 24).trim() || null,
    best: !!p.best
  };
}

function normalizeSite(raw) {
  const d = defaultSiteContent();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return d;

  /* hero */
  const h = (raw.hero && typeof raw.hero === 'object') ? raw.hero : {};
  const hero = {
    badge: str(h.badge, d.hero.badge, 40).trim() || d.hero.badge,
    title1: str(h.title1, d.hero.title1, 60).trim() || d.hero.title1,
    title2: str(h.title2, d.hero.title2, 40).trim(),
    titleEm: str(h.titleEm, d.hero.titleEm, 40).trim(),
    subtitle: str(h.subtitle, d.hero.subtitle, 180).trim(),
    art: ART_IDS.has(h.art) ? h.art : 'art-hero',
    img: safeImg(h.img)
  };

  /* sections text */
  const rs = (raw.sections && typeof raw.sections === 'object') ? raw.sections : {};
  const ds = d.sections;
  const sections = {};
  ['routineTitle', 'weekTitle', 'weekSub', 'recTitle', 'productsBadge', 'productsTitle1', 'productsTitle2',
    'productsSubtitle', 'collectionsTitle', 'collectionsSubtitle', 'showroomBadge', 'showroomTitle1',
    'showroomTitle2', 'showroomSubtitle'].forEach(k => {
    const max = /subtitle/i.test(k) || k === 'weekSub' ? 180 : 70;
    sections[k] = str(rs[k], ds[k], max).trim() || ds[k];
  });
  sections.recIds = Array.isArray(rs.recIds) ? rs.recIds.map(String).slice(0, 8) : ds.recIds.slice();

  /* categories */
  let cats = [];
  if (Array.isArray(raw.cats)) {
    const seen = new Set();
    raw.cats.forEach((c, i) => {
      if (!c || typeof c !== 'object') return;
      let id = slugId(c.id) || ('cat-' + (i + 1));
      if (id === 'all') id = 'cat-' + (i + 1);
      while (seen.has(id)) id += '-' + (i + 1);
      const label = str(c.label, '', 40).trim();
      if (!label) return;
      seen.add(id);
      cats.push({ id, label, icon: ICON_IDS.has(c.icon) ? c.icon : 'i-leaf', img: safeImg(c.img), art: ART_IDS.has(c.art) ? c.art : '' });
    });
  }
  if (!cats.length) cats = d.cats.map(cloneJSON);
  const catIds = new Set(cats.map(c => c.id));

  /* products */
  let products = [];
  if (Array.isArray(raw.products)) {
    const seen = new Set();
    raw.products.forEach((p, i) => {
      const np = normProduct(p, catIds, cats[0].id);
      if (!np) return;
      while (seen.has(np.id)) np.id += '-' + (i + 1);
      seen.add(np.id);
      products.push(np);
    });
  }
  if (!products.length) {
    products = d.products.map(cloneJSON);
    products.forEach(p => { if (!catIds.has(p.cat)) p.cat = cats[0].id; });
  }
  const productIds = new Set(products.map(p => p.id));
  sections.recIds = sections.recIds.filter(id => productIds.has(id));
  if (!sections.recIds.length) sections.recIds = products.slice(0, 4).map(p => p.id);

  /* banners */
  let banners = [];
  if (Array.isArray(raw.banners)) {
    raw.banners.slice(0, 6).forEach(b => {
      if (!b || typeof b !== 'object') return;
      const big = str(b.big, '', 70).trim();
      const small = str(b.small, '', 50).trim();
      if (!small && !big) return;
      banners.push({
        small, big,
        text: str(b.text, '', 140).trim(),
        cta: str(b.cta, 'تسوقي الآن', 40).trim() || 'تسوقي الآن',
        cat: catIds.has(b.cat) ? b.cat : cats[0].id,
        art: ART_IDS.has(b.art) ? b.art : 'art-gift',
        img: safeImg(b.img)
      });
    });
  }
  if (!banners.length) banners = d.banners.map(cloneJSON);

  /* collections */
  let collections = [];
  if (Array.isArray(raw.collections)) {
    const seen = new Set();
    raw.collections.slice(0, 12).forEach((c, i) => {
      if (!c || typeof c !== 'object') return;
      const name = str(c.name, '', 70).trim();
      if (!name) return;
      let id = slugId(c.id) || ('set-' + (i + 1));
      while (seen.has(id)) id += '-' + (i + 1);
      seen.add(id);
      collections.push({
        id, name,
        short: str(c.short, '', 120).trim(),
        price: Math.max(1, Math.round(numVal(c.price, 99))),
        old: Math.max(0, Math.round(numVal(c.old, 0))),
        items: Array.isArray(c.items) ? c.items.map(String).filter(x => productIds.has(x)).slice(0, 12) : [],
        art: ART_IDS.has(c.art) ? c.art : 'art-gift',
        img: safeImg(c.img),
        badge: str(c.badge, '', 26).trim() || null,
        color: /^#[0-9a-fA-F]{6}$/.test(String(c.color || '')) ? c.color : '#ffe7ef'
      });
    });
  }
  if (!collections.length) collections = d.collections.map(cloneJSON);

  return { version: 1, hero, sections, cats, products, banners, collections };
}

/* ---------- effective site content ---------- */
let SITE = defaultSiteContent();
const ROUTINE_PRODUCT_IDS = ['tube', 'serum', 'cream'];

function syncRoutineSteps() {
  ROUTINE_STEPS.forEach((s, i) => {
    const p = PRODUCTS.find(x => x.id === ROUTINE_PRODUCT_IDS[i]) || PRODUCTS[i];
    if (p) {
      s.sub = p.short || s.sub;
      s.art = p.art || s.art;
      s.img = p.img || '';
      s.productId = p.id;
    } else {
      s.img = '';
      s.productId = null;
    }
  });
}

function routineItem(s) {
  const p = s && s.productId ? PRODUCTS.find(x => x.id === s.productId) : null;
  if (p) return p;
  return { art: (s && s.art) || 'art-gift', img: (s && s.img) || '', name: '' };
}

function applySiteContent(raw) {
  SITE = normalizeSite(raw);
  CATS.splice(0, CATS.length, { id: 'all', label: 'الكل', icon: 'i-grid' }, ...SITE.cats.map(c => ({ ...c })));
  PRODUCTS.splice(0, PRODUCTS.length, ...SITE.products.map(cloneJSON));
  BANNERS.splice(0, BANNERS.length, ...SITE.banners.map(cloneJSON));
  COLLECTIONS.splice(0, COLLECTIONS.length, ...SITE.collections.map(cloneJSON));
  syncRoutineSteps();
}

function contentSnapshot() {
  return cloneJSON({
    version: 1, hero: SITE.hero, sections: SITE.sections, cats: SITE.cats,
    products: SITE.products, banners: SITE.banners, collections: SITE.collections
  });
}

function bestSellerIds() {
  const flagged = SITE.products.filter(p => p.best).map(p => p.id);
  return flagged.length ? flagged : PRODUCTS.slice(0, 3).map(p => p.id);
}

/* ---------- media rendering: uploaded image or built-in SVG artwork ---------- */
function media(item, cls = '') {
  const it = item || {};
  if (it.img) return `<img class="img-art ${cls}" src="${it.img}" alt="${esc(it.name || it.big || '')}" loading="lazy">`;
  return art(it.art || 'art-gift', cls);
}

/* ---------- local cache ---------- */
function cacheSiteContent(data) {
  try { localStorage.setItem(CONTENT_CACHE_KEY, JSON.stringify(data)); } catch (e) {}
}
function readCachedSiteContent() {
  try {
    const raw = localStorage.getItem(CONTENT_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}
function clearCachedSiteContent() {
  try { localStorage.removeItem(CONTENT_CACHE_KEY); } catch (e) {}
}

/* ---------- Supabase (PostgREST RPC + table read) ---------- */
function sbHeaders(extra) {
  const h = { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json' };
  if (extra) Object.keys(extra).forEach(k => { h[k] = extra[k]; });
  return h;
}
async function sbRpc(fn, body) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: sbHeaders(), body: JSON.stringify(body || {})
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const err = new Error((data && (data.message || data.error)) || ('HTTP ' + res.status));
    err.status = res.status; err.code = data && data.code;
    throw err;
  }
  return data;
}
async function adminLogin(pass) {
  const r = await sbRpc('lamsa_admin_login', { p_pass: String(pass || '') });
  return r === true;
}
async function saveRemoteSiteContent(pass, data) {
  return sbRpc('lamsa_save_content', { p_pass: String(pass || ''), p_data: data });
}
async function resetRemoteSiteContent(pass) {
  return sbRpc('lamsa_reset_content', { p_pass: String(pass || '') });
}
async function changeAdminPass(oldPass, newPass) {
  return sbRpc('lamsa_change_pass', { p_old: String(oldPass || ''), p_new: String(newPass || '') });
}

/* Fetch published content. Returns true when the effective site changed. */
let publishedRevision;
async function loadRemoteSiteContent(checkRevision = false) {
  try {
    const url = `${SUPABASE_URL}/rest/v1/lamsa_content?id=eq.main&select=updated_at`;
    const before = SITE;
    if (checkRevision && publishedRevision !== undefined) {
      const check = await fetch(url, { headers: sbHeaders(), cache:'no-store' });
      if (!check.ok || ((await check.json())[0]?.updated_at || null) === publishedRevision) return false;
    }
    const res = await fetch(url + ',data', {
      headers: sbHeaders(), cache: 'no-store'
    });
    if (!res.ok) return false;
    const rows = await res.json();
    if (!Array.isArray(rows) || before !== SITE) return false;
    if (checkRevision && (ADMIN.open || ui.sheet || document.activeElement?.matches('input,textarea'))) return false;
    publishedRevision = rows[0]?.updated_at || null;
    // Reset deletes the remote row; a successful empty read supersedes the cache.
    const norm = normalizeSite(rows.length ? rows[0].data : defaultSiteContent());
    const changed = JSON.stringify(norm) !== JSON.stringify(SITE);
    applySiteContent(norm);
    cacheSiteContent(norm);
    return changed;
  } catch (e) { return false; }
}

function adminPass() {
  try { return sessionStorage.getItem(ADMIN_SESSION_KEY) || ''; } catch (e) { return ''; }
}
function setAdminPass(p) {
  try { p ? sessionStorage.setItem(ADMIN_SESSION_KEY, p) : sessionStorage.removeItem(ADMIN_SESSION_KEY); } catch (e) {}
}

/* Apply cached content immediately so returning visitors see the latest edits without flicker. */
(function initCachedContent() {
  try {
    const cached = readCachedSiteContent();
    applySiteContent(cached || defaultSiteContent());
  } catch (e) {
    try { applySiteContent(defaultSiteContent()); } catch (e2) {}
  }
})();
