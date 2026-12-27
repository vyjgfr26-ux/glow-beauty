/* ===== لمسة — Admin panel (لوحة تحكم) ===== */
const ADMIN = {
  open: false,
  authed: false,
  tab: 'home',
  draft: null,
  editing: null,
  confirm: null,
  busy: false,
  dirty: false,
  error: '',
  loginError: ''
};

const ADMIN_TABS = [
  { id: 'home', label: 'الرئيسية' },
  { id: 'products', label: 'المنتجات' },
  { id: 'cats', label: 'الأقسام' },
  { id: 'banners', label: 'البنرات' },
  { id: 'collections', label: 'المجموعات' },
  { id: 'settings', label: 'الإعدادات' }
];

/* ---------- helpers ---------- */
function setPath(obj, path, v) {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const k = parts[i];
    if (!cur[k] || typeof cur[k] !== 'object') cur[k] = {};
    cur = cur[k];
  }
  const last = parts[parts.length - 1];
  if (v === null || v === undefined) delete cur[last];
  else cur[last] = v;
}
function getPath(obj, path) {
  const parts = path.split('.');
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur || cur[parts[i]] === undefined || cur[parts[i]] === null) return undefined;
    cur = cur[parts[i]];
  }
  return cur ? cur[parts[parts.length - 1]] : undefined;
}
function markDirty() {
  if (!ADMIN.draft) return;
  ADMIN.dirty = true;
  renderAdmin(true);
}
function setAdminError(msg) {
  ADMIN.error = msg || '';
  renderAdmin();
}
function setAdminLoginError(msg) {
  ADMIN.loginError = msg || '';
  renderAdmin();
}
function isAdminOpen() { return ADMIN.open; }

/* ---------- open / close ---------- */
function openAdmin() {
  ADMIN.open = true;
  if (!ADMIN.draft) ADMIN.draft = contentSnapshot();
  const layer = $('#adminLayer');
  if (layer) { layer.hidden = false; layer.innerHTML = ''; }
  document.body.classList.add('admin-open');
  try { history.replaceState(null, '', '#admin'); } catch (e) {}
  const pass = adminPass();
  if (pass) {
    ADMIN.pass = pass;
    ADMIN.authed = true;
    // verify in background
    adminLogin(pass).then(ok => {
      if (!ok) { setAdminPass(''); ADMIN.authed = false; ADMIN.draft = null; setAdminLoginError('انتهت الجلسة، أدخل الرمز مرة أخرى'); renderAdmin(); }
    }).catch(() => {});
  }
  renderAdmin(true);
  setTimeout(() => {
    const f = $('#adminPassInput');
    if (f) { try { f.focus({ preventScroll: true }); } catch (e) {} }
  }, 120);
}
function doAdminLogin() {
  const f = $('#adminPassInput');
  if (!f) return;
  const pass = f.value.trim();
  if (!pass) { setAdminLoginError('أدخل الرمز الخاص بالمتجر'); return; }
  adminLogin(pass).then(ok => {
    if (!ok) { setAdminLoginError('الرمز غير صحيح'); return; }
    setAdminPass(pass);
    ADMIN.pass = pass;
    ADMIN.authed = true;
    ADMIN.draft = contentSnapshot();
    ADMIN.loginError = '';
    renderAdmin();
    toast('تم تسجيل الدخول إلى لوحة التحكم');
  }).catch(() => setAdminLoginError('تعذّر الاتصال بالخادم'));
}
function logoutAdmin() {
  setAdminPass('');
  ADMIN.pass = '';
  ADMIN.authed = false;
  ADMIN.draft = null;
  closeAdmin(false);
  toast('تم تسجيل الخروج من لوحة التحكم');
}
function closeAdmin(restore = true) {
  ADMIN.open = false;
  ADMIN.editing = null;
  ADMIN.confirm = null;
  ADMIN.error = '';
  ADMIN.loginError = '';
  const layer = $('#adminLayer');
  if (layer) { layer.hidden = true; layer.innerHTML = ''; }
  document.body.classList.remove('admin-open');
  if (restore) {
    try { history.replaceState(null, '', '#' + ui.screen); } catch (e) {}
    if (typeof go === 'function') go(ui.screen);
  }
}
function refreshAdminContent() {
  if (!ADMIN.open || ADMIN.dirty || !ADMIN.authed) return;
  ADMIN.draft = contentSnapshot();
  renderAdmin(true);
}

/* ---------- rendering ---------- */
function adminHTML() {
  if (!ADMIN.authed) return loginAdminHTML();
  return `<div class="admin-shell">
    <div class="admin-head">
      <div class="admin-top">
        <div class="admin-brand"><span class="brand-mark"><svg class="emblem"></svg></span><b>لوحة التحكم</b><small>لمسة — متجر العناية والجمال</small></div>
        <div class="admin-top-actions">
          <span class="admin-dirty">${ADMIN.dirty ? '● تغييرات غير منقولة' : '✓ محفوظة'}</span>
          <button type="button" class="btn btn-ghost btn-sm" data-aaction="admin-view">عرض الموقع</button>
          <button type="button" class="btn btn-primary btn-sm" data-aaction="admin-save" ${ADMIN.busy ? 'disabled' : ''}>حفظ ونشر</button>
        </div>
      </div>
      <nav class="admin-tabs">
        ${ADMIN_TABS.map(t => `<button type="button" class="admin-tab ${ADMIN.tab === t.id ? 'on' : ''}" data-aaction="admin-tab" data-tab="${t.id}">${t.label}</button>`).join('')}
      </nav>
    </div>
    <div class="admin-body" id="adminBody">${tabHTML(ADMIN.tab)}</div>
    ${editorModalHTML()}
    ${confirmModalHTML()}
  </div>`;
}
function loginAdminHTML() {
  return `<div class="admin-login">
      <div class="admin-login-card card">
        <div class="admin-login-brand"><span class="brand-mark"><svg class="emblem"></svg></span><b>لوحة التحكم</b><small>لمسة — متجر العناية والجمال</small></div>
        <div class="admin-field"><label>رمز الدخول</label><input class="input" id="adminPassInput" type="password" autocomplete="off" value=""></div>
        ${ADMIN.loginError ? `<div class="admin-error">${esc(ADMIN.loginError)}</div>` : ''}
        <button type="button" class="btn btn-primary btn-block" data-aaction="admin-login">دخول إلى لوحة التحكم</button>
        <button type="button" class="btn btn-ghost btn-block" data-aaction="admin-close">العودة إلى المتجر</button>
      </div>
    </div>`;
}
function renderAdmin(preserve) {
  const layer = $('#adminLayer');
  if (!layer) return;
  if (preserve) {
    const st = layer.scrollTop;
    layer.innerHTML = adminHTML();
    layer.scrollTop = st;
  } else {
    layer.innerHTML = adminHTML();
  }
}

/* ---------- tab bodies ---------- */
function fieldRow(label, inputHTML, wide) {
  return `<div class="admin-field ${wide ? 'wide' : ''}"><label>${esc(label)}</label>${inputHTML}</div>`;
}
function textInput(path, value, attrs) {
  return `<input class="input" data-afield="${path}" value="${esc(value||'')}" ${attrs || ''}>`;
}
function textArea(path, value, rows) {
  return `<textarea class="input" data-afield="${path}" rows="${rows || 3}">${esc(value||'')}</textarea>`;
}
function editTextInput(path, value, attrs) {
  return `<input class="input" data-efield="${path}" value="${esc(value || '')}" ${attrs || ''}>`;
}
function editTextArea(path, value, rows) {
  return `<textarea class="input" data-efield="${path}" rows="${rows || 3}">${esc(value || '')}</textarea>`;
}

function homeTabHTML() {
  const d = ADMIN.draft;
  const h = d.hero;
  const secPairs = [
    ['routineTitle', d.sections.routineTitle], ['weekTitle', d.sections.weekTitle], ['weekSub', d.sections.weekSub],
    ['recTitle', d.sections.recTitle],
    ['productsBadge', d.sections.productsBadge], ['productsTitle1', d.sections.productsTitle1], ['productsTitle2', d.sections.productsTitle2], ['productsSubtitle', d.sections.productsSubtitle],
    ['collectionsTitle', d.sections.collectionsTitle], ['collectionsSubtitle', d.sections.collectionsSubtitle],
    ['showroomBadge', d.sections.showroomBadge], ['showroomTitle1', d.sections.showroomTitle1], ['showroomTitle2', d.sections.showroomTitle2], ['showroomSubtitle', d.sections.showroomSubtitle]
  ];
  return `
  <div class="admin-card">
    <h4 class="admin-sec-title">${ic('i-sparkle')} قسم الرئيسية (شاشة الرئيسية)</h4>
    <div class="admin-grid2">
      ${fieldRow('الشعار العلوي', textInput('hero.badge', h.badge))}
      ${fieldRow('سطر العنوان الأول', textInput('hero.title1', h.title1))}
      ${fieldRow('سطر العنوان الثاني', textInput('hero.title2', h.title2))}
      ${fieldRow('كلمة مزينة داخل السطر الثاني', textInput('hero.titleEm', h.titleEm))}
      ${fieldRow('الوصف', textArea('hero.subtitle', h.subtitle, 2), true)}
    </div>
    ${imagePickerHTML('hero', h, 'hero')}
  </div>
  <div class="admin-card">
    <h4 class="admin-sec-title">نصوص الأقسام والإحصائيات</h4>
    <div class="admin-grid2">${secPairs.map(([k, v]) => fieldRow(k, textInput('sections.' + k, v))).join('')}</div>
    <h4 class="admin-sec-title">منتجات توصى بها في «منتجات موصى بها لك»</h4>
    <p class="admin-note">اختر من بين المنتجات لعرضها في هذا القسم (حد أقصى 8).</p>
    <div class="admin-check-grid">
      ${PRODUCTS.map(p => `<label class="admin-check ${d.sections.recIds.indexOf(p.id) >= 0 ? 'on' : ''}"><input type="checkbox" data-afield="sections.recIds" data-multi="1" value="${p.id}">${esc(p.name)}</label>`).join('')}
    </div>
  </div>`;
}

function productsTabHTML() {
  const d = ADMIN.draft;
  return `
  <div class="admin-card">
    <div class="admin-row-head">
      <h4 class="admin-sec-title">المنتجات (${d.products.length})</h4>
      <button type="button" class="btn btn-primary btn-sm" data-aaction="admin-add" data-type="product">+ منتج جديد</button>
    </div>
    ${d.products.map((p, i) => `
    <div class="admin-row">
      <span class="admin-thumb">${media(p)}</span>
      <span class="admin-row-info"><b>${esc(p.name)}</b><small>${esc(p.short)} · ${esc(p.cat)} · ${p.price} ر.س</small></span>
      <span class="admin-row-actions">
        <button type="button" class="mini-btn" data-aaction="admin-edit" data-type="product" data-idx="${i}">تعديل</button>
        <button type="button" class="mini-btn danger" data-aaction="admin-delete" data-kind="product" data-idx="${i}">حذف</button>
      </span>
    </div>`).join('')}
  </div>`;
}

function catsTabHTML() {
  const d = ADMIN.draft;
  return `
  <div class="admin-card">
    <div class="admin-row-head">
      <h4 class="admin-sec-title">الأقسام (${d.cats.length})</h4>
      <button type="button" class="btn btn-primary btn-sm" data-aaction="admin-add" data-type="cat">+ قسم جديد</button>
    </div>
    ${d.cats.map((c, i) => `
    <div class="admin-row">
      <span class="admin-thumb cat-thumb">${ic(c.icon)}</span>
      <span class="admin-row-info"><b>${esc(c.label)}</b><small>المعرّف: ${esc(c.id)}</small></span>
      <span class="admin-row-actions">
        <button type="button" class="mini-btn" data-aaction="admin-edit" data-type="cat" data-idx="${i}">تعديل</button>
        <button type="button" class="mini-btn danger" data-aaction="admin-delete" data-kind="cat" data-idx="${i}">حذف</button>
      </span>
    </div>`).join('')}
  </div>`;
}

function bannersTabHTML() {
  const d = ADMIN.draft;
  return `
  <div class="admin-card">
    <div class="admin-row-head">
      <h4 class="admin-sec-title">البنرات (${d.banners.length})</h4>
      <button type="button" class="btn btn-primary btn-sm" data-aaction="admin-add" data-type="banner">+ بانر جديد</button>
    </div>
    ${d.banners.map((b, i) => `
    <div class="admin-row">
      <span class="admin-thumb">${media(b)}</span>
      <span class="admin-row-info"><b>${esc(b.small || b.big)}</b><small>${esc(b.text)}</small></span>
      <span class="admin-row-actions">
        <button type="button" class="mini-btn" data-aaction="admin-edit" data-type="banner" data-idx="${i}">تعديل</button>
        <button type="button" class="mini-btn danger" data-aaction="admin-delete" data-kind="banner" data-idx="${i}">حذف</button>
      </span>
    </div>`).join('')}
  </div>`;
}

function collectionsTabHTML() {
  const d = ADMIN.draft;
  return `
  <div class="admin-card">
    <div class="admin-row-head">
      <h4 class="admin-sec-title">المجموعات (${d.collections.length})</h4>
      <button type="button" class="btn btn-primary btn-sm" data-aaction="admin-add" data-type="collection">+ مجموعة جديدة</button>
    </div>
    ${d.collections.map((c, i) => `
    <div class="admin-row">
      <span class="admin-thumb">${media(c)}</span>
      <span class="admin-row-info"><b>${esc(c.name)}</b><small>${esc(c.short)} · ${c.price} ر.س</small></span>
      <span class="admin-row-actions">
        <button type="button" class="mini-btn" data-aaction="admin-edit" data-type="collection" data-idx="${i}">تعديل</button>
        <button type="button" class="mini-btn danger" data-aaction="admin-delete" data-kind="collection" data-idx="${i}">حذف</button>
      </span>
    </div>`).join('')}
  </div>`;
}

function settingsTabHTML() {
  return `
  <div class="admin-card">
    <h4 class="admin-sec-title">${ic('i-shield')} تغيير رمز الدخول للوحة التحكم</h4>
    <div class="admin-grid2">
      <div class="admin-field"><label>الرمز القديم</label><input class="input" id="adminOldPass" type="password" autocomplete="off" value=""></div>
      <div class="admin-field"><label>الرمز الجديد</label><input class="input" id="adminNewPass" type="password" autocomplete="off" value=""></div>
      <div class="admin-field"><label>تأكيد الجديد</label><input class="input" id="adminNewPass2" type="password" autocomplete="off" value=""></div>
    </div>
    <button type="button" class="btn btn-primary" data-aaction="admin-change-pass">حفظ الرمص الجديد</button>
  </div>
  <div class="admin-card">
    <h4 class="admin-sec-title">${ic('i-rotate')} استعادة المحتوى الافتراضي</h4>
    <p class="admin-note">سيقوم بإزالة جميع التغييرات عبر لوحة التحكم وتعود الموقع إلى الافتراضي.</p>
    <button type="button" class="btn btn-ghost" data-aaction="admin-reset">استعادة الافتراضي</button>
  </div>
  <div class="admin-card">
    <h4 class="admin-sec-title">ملاحظة</h4>
    <p class="admin-note">كل التغييرات تنشر على الموقع فور الضغط على «حفظ ونشر» ولا حاجة لإعادة بناء.</p>
  </div>`;
}

function tabHTML(tab) {
  switch (tab) {
    case 'home': return homeTabHTML();
    case 'products': return productsTabHTML();
    case 'cats': return catsTabHTML();
    case 'banners': return bannersTabHTML();
    case 'collections': return collectionsTabHTML();
    case 'settings': return settingsTabHTML();
    default: return homeTabHTML();
  }
}

/* ---------- image picker ---------- */
function imagePickerHTML(target, obj, nameHint) {
  const preview = obj && obj.img ? `<img class="img-art" src="${obj.img}" alt="">` : art(obj && obj.art ? obj.art : 'art-gift');
  return `<div class="img-picker">
    <div class="img-picker-preview">${preview}</div>
    <div class="img-picker-side">
      <label class="btn btn-primary btn-sm">${ic('i-plus')} رفع صورة
        <input type="file" accept="image/*" data-img-target="${target}" hidden>
      </label>
      ${obj && obj.img ? `<button type="button" class="btn btn-ghost btn-sm" data-aaction="admin-img-clear" data-target="${target}">إزالة الصورة</button>` : ''}
      <p class="img-hint">${nameHint || 'ارفع صورة (JPG/PNG/WebP) وسيتم ضغطها تلقائيًا، أو اختاري رسمة جاهزة'}</p>
      <div class="art-grid">
        ${ART_CHOICES.map(a => `<button type="button" class="art-choice ${obj && obj.img ? '' : (obj && obj.art === a.id ? 'on' : '')}" data-aaction="admin-pick-art" data-target="${target}" data-art="${a.id}" aria-label="${esc(a.label)}">${art(a.id)}</button>`).join('')}
      </div>
    </div>
  </div>`;
}

/* ---------- editor modal ---------- */
function newProductDraft() {
  return { id: 'p-' + Date.now().toString(36), name: '', short: '', cat: getPath(ADMIN.draft, 'cats[0].id') || (ADMIN.draft.cats[0] ? ADMIN.draft.cats[0].id : 'skin'), art: 'art-cream', img: '', price: 99, old: 0, rating: 4.6, reviews: 0, size: '', desc: '', benefits: [], howto: '', badge: null, best: false };
}
function newCatDraft() { return { id: 'cat-' + Date.now().toString(36), label: '', icon: 'i-leaf' }; }
function newBannerDraft() { return { id: 'b-' + Date.now().toString(36), small: '', big: '', text: '', cta: 'تسوقي الآن', cat: (ADMIN.draft.cats[0] ? ADMIN.draft.cats[0].id : 'skin'), art: 'art-gift', img: '' }; }
function newCollectionDraft() { return { id: 'set-' + Date.now().toString(36), name: '', short: '', price: 99, old: 0, items: [], art: 'art-gift', img: '', badge: null, color: '#ffe7ef' }; }

function editorHTML() {
  if (!ADMIN.editing) return '';
  const t = ADMIN.editing.type;
  const d = ADMIN.editing.data;
  let body = '';
  if (t === 'product') {
    body = `
    <div class="admin-grid2">
      ${fieldRow('الاسم', editTextInput('name', d.name))}
      ${fieldRow('الوصف القصير', editTextInput('short', d.short))}
      ${fieldRow('القسم', `<select class="input" data-efield="cat">${ADMIN.draft.cats.map(c => `<option value="${esc(c.id)}" ${c.id === d.cat ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select>`)}
    </div>
    <div class="admin-grid2">
      ${fieldRow('السعر (ر.س)', editTextInput('price', String(d.price), 'type="number" min="1" step="1"'))}
      ${fieldRow('السعر القديم (ر.س)', editTextInput('old', String(d.old), 'type="number" min="0" step="1"'))}
      ${fieldRow('الحجم', editTextInput('size', d.size))}
      ${fieldRow('التقييم (من 5)', editTextInput('rating', d.rating != null ? String(d.rating) : '4.6', 'type="number" min="0" max="5" step="0.1"'))}
      ${fieldRow('عدد التقييمات', editTextInput('reviews', d.reviews != null ? String(d.reviews) : '0', 'type="number" min="0" step="1"'))}
      ${fieldRow('الشارة (اختياري)', editTextInput('badge', d.badge || ''))}
      ${fieldRow('إظهار كعلامة «الأكثر مبيعاً»', `<input type="checkbox" data-efield="best" ${d.best ? 'checked' : ''}>`)}
    </div>
    ${fieldRow('الوصف', editTextArea('desc', d.desc, 4), true)}
    ${fieldRow('الميزات (واحدة لكل سطر)', editTextArea('benefits', (d.benefits || []).join('\n'), 4), true)}
    ${fieldRow('طريقة الاستخدام', editTextArea('howto', d.howto, 4), true)}
    ${imagePickerHTML('editor', d, 'اختر صورة أو رسمة لمنتج جديد')}
    <div class="admin-modal-actions">
      <button type="button" class="btn btn-ghost" data-aaction="admin-edit-close">إلغاء</button>
      <button type="button" class="btn btn-primary" data-aaction="admin-editor-save">حفظ المنتج</button>
    </div>`;
  } else if (t === 'cat') {
    body = `
    <div class="admin-field">${fieldRow('اسم القسم', editTextInput('label', d.label))}</div>
    ${fieldRow('الأيقون', `<select class="input" data-efield="icon">${CAT_ICONS.map(i => `<option value="${esc(i.id)}" ${i.id === d.icon ? 'selected' : ''}>${esc(i.label)}</option>`).join('')}</select>`)}
    ${imagePickerHTML('editor', {}, 'لا يوجد صورة للقسم')}
    <div class="admin-modal-actions">
      <button type="button" class="btn btn-ghost" data-aaction="admin-edit-close">إلغاء</button>
      <button type="button" class="btn btn-primary" data-aaction="admin-editor-save">حفظ القسم</button>
    </div>`;
  } else if (t === 'banner') {
    body = `
    <div class="admin-grid2">
      ${fieldRow('العنوان الصغير', editTextInput('small', d.small))}
      ${fieldRow('العنوان الكبير', editTextInput('big', d.big))}
    </div>
    ${fieldRow('النص', editTextArea('text', d.text, 2), true)}
    ${fieldRow('زر الإجراء', editTextInput('cta', d.cta))}
    ${fieldRow('القسم المستهدف', `<select class="input" data-efield="cat">${ADMIN.draft.cats.map(c => `<option value="${esc(c.id)}" ${c.id === d.cat ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}</select>`)}
    ${imagePickerHTML('editor', d, 'اختر صورة أو رسمة للبانر')}
    <div class="admin-modal-actions">
      <button type="button" class="btn btn-ghost" data-aaction="admin-edit-close">إلغاء</button>
      <button type="button" class="btn btn-primary" data-aaction="admin-editor-save">حفظ البانر</button>
    </div>`;
  } else if (t === 'collection') {
    const itemBoxes = PRODUCTS.map(p => `<label class="admin-check ${d.items.indexOf(p.id) >= 0 ? 'on' : ''}"><input type="checkbox" data-efield="items" data-multi="1" value="${p.id}">${esc(p.name)}</label>`).join('');
    body = `
    <div class="admin-grid2">
      ${fieldRow('الاسم', editTextInput('name', d.name))}
      ${fieldRow('الوصف القصير', editTextInput('short', d.short))}
    </div>
    <div class="admin-grid2">
      ${fieldRow('السعر (ر.س)', editTextInput('price', String(d.price), 'type="number" min="1" step="1"'))}
      ${fieldRow('السعر القديم (ر.س)', editTextInput('old', String(d.old), 'type="number" min="0" step="1"'))}
      ${fieldRow('الشارة (اختياري)', editTextInput('badge', d.badge || ''))}
    </div>
    <div class="admin-field"><label>المنتجات المضمّنة (اختر من بينها)</label><div class="admin-check-grid">${itemBoxes}</div></div>
    ${imagePickerHTML('editor', d, 'اختر صورة أو رسمة للمجموعة')}
    <div class="admin-modal-actions">
      <button type="button" class="btn btn-ghost" data-aaction="admin-edit-close">إلغاء</button>
      <button type="button" class="btn btn-primary" data-aaction="admin-editor-save">حفظ المجموعة</button>
    </div>`;
  }
  return `<div class="admin-modal-wrap" data-aaction="admin-edit-close-wrap">
    <div class="admin-modal">
      <div class="admin-modal-head">
        <h4>${t === 'product' ? 'إضافة/تعديل منتج' : t === 'cat' ? 'إضافة/تعديل قسم' : t === 'banner' ? 'إضافة/تعديل بانر' : 'إضافة/تعديل مجموعة'}</h4>
        <button type="button" class="icon-btn soft" data-aaction="admin-edit-close" aria-label="إغلاق">${ic('i-close')}</button>
      </div>
      ${body}
    </div>
  </div>`;
}

function editorModalHTML() { return editorHTML(); }

/* ---------- editor actions ---------- */
function openEditor(type, idx) {
  const d = ADMIN.draft;
  let data = null;
  if (type === 'product') data = d.products[idx] ? cloneJSON(d.products[idx]) : newProductDraft();
  else if (type === 'cat') data = d.cats[idx] ? cloneJSON(d.cats[idx]) : newCatDraft();
  else if (type === 'banner') data = d.banners[idx] ? cloneJSON(d.banners[idx]) : newBannerDraft();
  else if (type === 'collection') data = d.collections[idx] ? cloneJSON(d.collections[idx]) : newCollectionDraft();
  else return;
  if (!data.id) { data.id = type === 'product' ? 'p-' + Date.now().toString(36) : type === 'cat' ? 'cat-' + Date.now().toString(36) : type === 'banner' ? 'b-' + Date.now().toString(36) : 'set-' + Date.now().toString(36); }
  ADMIN.editing = { type, idx, data };
  renderAdmin();
}
function validateEditor() {
  const d = ADMIN.editing.data;
  if (!d) return true;
  if (d.type === 'product') {
    if (!String(d.name || '').trim()) throw new Error('الاسم مطلوب');
    if (!Number(d.price) || Number(d.price) < 1) throw new Error('السعر يجب أن يكون أكبر من صفر');
  }
  if (d.type === 'cat') {
    if (!String(d.label || '').trim()) throw new Error('اسم القسم مطلوب');
  }
  if (d.type === 'banner') {
    if (!String(d.small || '').trim() && !String(d.big || '').trim() && !String(d.text || '').trim()) throw new Error('نص أو عنوان مطلوب');
  }
  if (d.type === 'collection') {
    if (!String(d.name || '').trim()) throw new Error('الاسم مطلوب');
    if (!Number(d.price) || Number(d.price) < 1) throw new Error('السعر يجب أن يكون أكبر من صفر');
  }
  return true;
}
const ADMIN_LIST_KEY = { product: 'products', cat: 'cats', banner: 'banners', collection: 'collections' };
function adminEditorSave() {
  try {
    if (!validateEditor()) return;
    const d = ADMIN.editing.data;
    const key = ADMIN_LIST_KEY[ADMIN.editing.type];
    const arr = ADMIN.draft[key];
    if (ADMIN.editing.idx >= 0 && ADMIN.editing.idx < arr.length) {
      arr[ADMIN.editing.idx] = d;
    } else {
      if (!arr) { arr = []; ADMIN.draft[key] = arr; }
      arr.push(d);
    }
    ADMIN.editing = null;
    markDirty();
    toast('تم حفظ التعديل');
  } catch (e) { setAdminError(e.message); }
}

/* ---------- confirm / delete ---------- */
function confirmModalHTML() {
  if (!ADMIN.confirm) return '';
  const kind = ADMIN.confirm.kind;
  const target = ADMIN.confirm.idx >= 0 ? (ADMIN.draft[ADMIN_LIST_KEY[kind]] || [])[ADMIN.confirm.idx] : null;
  return `<div class="admin-modal-wrap">
    <div class="admin-modal confirm">
      <h4>${kind === 'product' ? 'حذف المنتج؟' : kind === 'cat' ? 'حذف القسم؟' : kind === 'banner' ? 'حذف البانر؟' : 'حذف المجموعة؟'}</h4>
      <p class="admin-note">هذا الإجراء لا يمكن التراجع${target ? ` («${esc(target.name || target.label || target.small || target.big || '')}»)` : ''}.</p>
      <div class="admin-modal-actions">
        <button type="button" class="btn btn-ghost" data-aaction="admin-confirm-no">إلغاء</button>
        <button type="button" class="btn btn-danger" data-aaction="admin-confirm-yes">نعم، احذفه</button>
      </div>
    </div>
  </div>`;
}
function performDelete(kind, idx) {
  const key = ADMIN_LIST_KEY[kind];
  const arr = ADMIN.draft[key] || [];
  if (idx < 0 || idx >= arr.length) return;
  if (kind === 'product' && arr.length <= 1) { setAdminError('لا يمكن حذف المنتج الوحيد'); return; }
  if (kind === 'cat' && arr.length <= 1) { setAdminError('لا يمكن حذف القسم الوحيد'); return; }
  if (kind === 'cat') {
    const used = (ADMIN.draft.products || []).some(p => p.cat === arr[idx].id);
    if (used) { setAdminError('لا يمكن حذف هذا القسم لأنه يحتوي منتجات'); return; }
  }
  if (kind === 'banner' && arr.length <= 1) { setAdminError('لا يمكن حذف البانر الوحيد'); return; }
  if (kind === 'collection' && arr.length <= 1) { setAdminError('لا يمكن حذف المجموعة الوحيدة'); return; }
  arr.splice(idx, 1);
  ADMIN.confirm = null;
  markDirty();
}

/* ---------- actions ---------- */
function onAdminClick(e) {
  if (!ADMIN.open || !e.target.closest('#adminLayer')) return;
  const el = e.target.closest('[data-aaction]');
  if (!el) return;
  const a = el.dataset.aaction;
  switch (a) {
    case 'admin-close': closeAdmin(true); break;
    case 'admin-tab': ADMIN.tab = el.dataset.tab; ADMIN.editing = null; renderAdmin(); break;
    case 'admin-save': saveAdmin(); break;
    case 'admin-view': closeAdmin(true); break;
    case 'admin-logout': logoutAdmin(); break;
    case 'admin-login':
      doAdminLogin(); break;
    case 'admin-change-pass': changePassForm(); break;
    case 'admin-edit': openEditor(el.dataset.type, Number(el.dataset.idx || -1)); break;
    case 'admin-edit-close': ADMIN.editing = null; renderAdmin(); break;
    case 'admin-edit-close-wrap': break;
    case 'admin-editor-save': adminEditorSave(); break;
    case 'admin-add': openEditor(el.dataset.type, -1); break;
    case 'admin-delete': ADMIN.confirm = { kind: el.dataset.kind, idx: Number(el.dataset.idx || -1) }; renderAdmin(); break;
    case 'admin-confirm-yes':
      if (ADMIN.confirm) { const c = ADMIN.confirm; if (c.kind === 'reset') doResetContent(); else performDelete(c.kind, c.idx); }
      break;
    case 'admin-confirm-no': ADMIN.confirm = null; renderAdmin(); break;
    case 'admin-reset': doResetContent(); break;
    case 'admin-pick-art': {
      const target = el.dataset.target;
      if (target === 'hero') { setPath(ADMIN.draft, 'hero.img', ''); setPath(ADMIN.draft, 'hero.art', el.dataset.art); }
      else if (ADMIN.editing) { setPath(ADMIN.editing.data, 'img', ''); setPath(ADMIN.editing.data, 'art', el.dataset.art); }
      markDirty(); renderAdmin(true);
      break;
    }
    case 'admin-img-clear': {
      const target = el.dataset.target;
      if (target === 'hero') setPath(ADMIN.draft, 'hero.img', '');
      else if (ADMIN.editing) setPath(ADMIN.editing.data, 'img', '');
      markDirty(); renderAdmin(true);
      break;
    }
  }
}
function changePassForm() {
  const oldp = $('#adminOldPass');
  const newp = $('#adminNewPass');
  const n2 = $('#adminNewPass2');
  if (!oldp || !newp || !n2) return;
  if (newp.value !== n2.value) { setAdminError('الرمص الجديدين غير متطابقين'); return; }
  if (newp.value.length < 6) { setAdminError('الرمص الجديد يجب أن يكون 6 أحرف على الأقل'); return; }
  changeAdminPass(oldp.value.trim(), newp.value).then(ok => {
    if (!ok) { setAdminError('الرمص القديم غير صحيح'); return; }
    setAdminPass(newp.value);
    ADMIN.pass = newp.value;
    setAdminError('');
    toast('تم تغيير رمز الدخول');
  }).catch(() => setAdminError('تعذّر الاتصال بالخادم'));
}
function saveAdmin() {
  if (!ADMIN.authed || !ADMIN.draft) return;
  ADMIN.busy = true;
  renderAdmin();
  const data = normalizeSite(ADMIN.draft);
  saveRemoteSiteContent(ADMIN.pass, data).then(() => {
    applySiteContent(data);
    cacheSiteContent(data);
    ADMIN.dirty = false;
    toast('تم النشر — تغييراتك لاحقًا للموقع');
    renderAdmin();
  }).catch(e => {
    setAdminError('تعذّر النشر: ' + (e.message || 'خطأ'));
    if (e && e.status === 401) {
      setAdminPass('');
      ADMIN.pass = '';
      ADMIN.authed = false;
      ADMIN.draft = null;
      renderAdmin();
    }
  }).finally(() => {
    ADMIN.busy = false;
    renderAdmin();
  });
}
async function doResetContent() {
  if (!ADMIN.authed || !ADMIN.pass) { setAdminError('جلسة غير صالحة'); return; }
  try {
    const r = await resetRemoteSiteContent(ADMIN.pass);
    if (!r) { setAdminError('الرمز غير صحيح'); return; }
    clearCachedSiteContent();
    applySiteContent(defaultSiteContent());
    ADMIN.draft = contentSnapshot();
    ADMIN.dirty = false;
    ADMIN.confirm = null;
    toast('تمت استعادة المحتوى الافتراضي');
    renderAdmin();
  } catch (e) { setAdminError('تعذّر الاستعادة: ' + (e.message || 'خطأ')); }
}

/* ---------- input/change wiring for admin ---------- */
function valueFrom(t) {
  if (t.type === 'checkbox') return t.checked;
  if (t.type === 'number') { const n = parseFloat(t.value); return isFinite(n) ? n : 0; }
  return t.value;
}
function onAdminInput(e) {
  if (!ADMIN.open || !e.target.closest('#adminLayer')) return;
  const t = e.target;
  let path = null;
  let targetObj = null;
  if (t.hasAttribute('data-afield')) { path = t.getAttribute('data-afield'); targetObj = ADMIN.draft; }
  else if (t.hasAttribute('data-efield')) { path = t.getAttribute('data-efield'); targetObj = ADMIN.editing ? ADMIN.editing.data : null; }
  if (!path || !targetObj) return;
  const isMulti = (t.hasAttribute('data-multi')) && (path === 'items' || path.endsWith('.recIds'));
  if (isMulti) {
    const list = getPath(targetObj, path);
    if (!Array.isArray(list)) return;
    const id = t.value;
    if (t.type === 'checkbox') {
      if (t.checked) { if (list.indexOf(id) < 0) list.push(id); }
      else { const i = list.indexOf(id); if (i >= 0) list.splice(i, 1); }
    }
    return;
  }
  let v = valueFrom(t);
  if ((path.endsWith('.benefits') || path === 'benefits') && t.tagName === 'TEXTAREA') {
    v = v.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 8);
  }
  setPath(targetObj, path, v);
  markDirty();
}
function onAdminChange(e) {
  if (!ADMIN.open || !e.target.closest('#adminLayer')) return;
  const t = e.target;
  if (!t) return;
  if (t.type === 'file') {
    const target = t.getAttribute('data-img-target') || t.id;
    if (target && t.files && t.files.length) handleAdminImage(target, t.files[0]);
    return;
  }
}
function makeDataUrl(img, maxDim, quality) {
  let w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
  if (!w || !h) return '';
  const scale = Math.min(1, maxDim / Math.max(w, h));
  w = Math.max(1, Math.round(w * scale));
  h = Math.max(1, Math.round(h * scale));
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  let out = '';
  try { out = c.toDataURL('image/webp', quality); } catch (err) {}
  if (out && out.startsWith('data:image/webp') && out.length <= 300000) return out;
  try { out = c.toDataURL('image/jpeg', quality); } catch (err) {}
  if (out && out.length <= 300000) return out;
  return '';
}
async function compressImage(file) {
  return new Promise((resolve) => {
    if (!file || !file.type.startsWith('image/')) { resolve(''); return; }
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onerror = () => resolve('');
      img.onload = () => {
        const sizes = [[720, 0.8], [560, 0.7], [420, 0.62]];
        for (const [dim, q] of sizes) {
          const out = makeDataUrl(img, dim, q);
          if (out) return resolve(out);
        }
        resolve('');
      };
      img.src = rd.result;
    };
    rd.onerror = () => resolve('');
    rd.readAsDataURL(file);
  });
}
async function handleAdminImage(target, file) {
  const img = await compressImage(file);
  if (!img) { setAdminError('تعذّر معالجة الصورة (استخدم JPG/PNG/WebP)'); return; }
  if (target === 'hero') setPath(ADMIN.draft, 'hero.img', img);
  else if (ADMIN.editing) setPath(ADMIN.editing.data, 'img', img);
  markDirty();
  renderAdmin(true);
}

/* ---------- bootstrap wiring ---------- */
function initAdmin() {
  document.addEventListener('click', onAdminClick);
  document.addEventListener('input', onAdminInput);
  document.addEventListener('change', onAdminChange);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAdmin);
else initAdmin();
