/* ===== لمسة — Sheets part 2: orders, profile, account, addresses, notifications, help, rewards, zoom ===== */

const FAQS = [
  { q: 'كيف أتابع حالة طلبي؟', a: 'افتحي «حسابي» ثم «طلباتي الأخيرة» واضغطي على «عرض الكل»، وستجدين حالة كل طلب: قيد التجهيز أو تم التوصيل، مع تفاصيل المنتجات والعنوان وطريقة الدفع.' },
  { q: 'ما مدة التوصيل وتكلفته؟', a: 'يصل طلبك داخل المدن الرئيسية خلال 1–3 أيام عمل. تكلفة الشحن 20 ر.س، والشحن مجاني تلقائياً للطلبات التي تبلغ 200 ر.س أو أكثر بعد الخصم، أو عند استخدام كود الشحن المجاني.' },
  { q: 'كيف أستبدل نقاط المكافآت؟', a: 'من «حسابي» اضغطي على «استبدل الآن»، اختاري الخصم المناسب (10%، 25%، أو شحن مجاني) ثم استخدمي الكود الناتج في سلة التسوق. تحصلين على نقطة واحدة عن كل 20 ر.س من قيمة الطلب.' },
  { q: 'هل يمكنني إرجاع أو استبدال منتج؟', a: 'نعم، يمكنك طلب الاستبدال أو الإرجاع خلال 7 أيام من الاستلام بشرط أن يكون المنتج مغلقاً وغير مستخدم. تواصلي معنا عبر نموذج الرسالة أدناه وسنرتب لك الشحن العكسي مجاناً.' },
  { q: 'كيف أعدّل عنوان التوصيل؟', a: 'من «حسابي» > «عناوين الشحن» يمكنك إضافة عنوان جديد، تعديل عنوان حالي، حذفه، أو تعيينه كعنوان افتراضي يُستخدم تلقائياً عند إتمام الطلب.' }
];

function ordersCountText(o) {
  const n = o.items.reduce((s, i) => s + (i.qty || 1), 0);
  return n === 1 ? 'منتج واحد' : n === 2 ? 'منتجان' : `${n} منتجات`;
}

/* ---------- ORDERS LIST ---------- */
SHEETS.orders = function () {
  const orders = ordersSorted();
  const body = orders.length
    ? orders.map(o => {
        const delivered = o.status === 'delivered';
        return `<button type="button" class="order-row" data-action="open-order" data-id="${esc(o.id)}">
          <span class="or-media">${media(firstItemOfOrder(o))}</span>
          <span class="or-info">
            <b>طلب <span dir="ltr">#${esc(o.id)}</span></b>
            <small>${ordersCountText(o)} · ${esc(o.date)}</small>
            <span class="pill ${delivered ? 'green' : 'amber'}">${delivered ? 'تم التوصيل' : 'قيد التجهيز'}</span>
          </span>
          <span class="or-side"><b>${esc(o.total)} <small>ر.س</small></b><span>عرض الطلب ${ic('i-chev-left')}</span></span>
        </button>`;
      }).join('')
    : `<div class="empty-mini">${art('art-bag')}<h3>لا توجد طلبات بعد</h3><p>عند إتمام أول طلب لك سيظهر هنا مع كل تفاصيله.</p><button type="button" class="btn btn-primary btn-sm" data-action="go-products-close">تصفّحي المنتجات ${ic('i-chev-left')}</button></div>`;
  return { title: `طلباتي (${orders.length})`, body: `<p class="sheet-lead">تابعي حالة طلباتكِ الحالية والسابقة، وأعيدي طلب منتجاتكِ المفضلة بضغطة واحدة.</p>${body}` };
};

/* ---------- ORDER DETAIL ---------- */
SHEETS.order = function (id) {
  const o = state.orders.find(x => String(x.id) === String(id));
  if (!o) return { title: 'تفاصيل الطلب', body: '<p class="sheet-lead">لم نعثر على هذا الطلب.</p>' };
  const delivered = o.status === 'delivered';
  const steps = ['تم الطلب', 'قيد التجهيز', 'تم الشحن', 'تم التوصيل'];
  const activeCount = delivered ? 4 : 2;
  const items = o.items.map(it => {
    const p = getItem(it.id);
    if (!p) return '';
    const qty = it.qty || 1;
    return `<div class="order-item-row">
      <span class="oi-media">${media(p)}</span>
      <span class="oi-info"><b>${esc(p.name)}</b><small>الكمية: <span dir="ltr">${qty} × ${p.price} ر.س</span></small></span>
      <span class="oi-price">${p.price * qty} ر.س</span>
    </div>`;
  }).join('');
  const sub = typeof o.subtotal === 'number' ? o.subtotal : o.items.reduce((s, it) => { const p = getItem(it.id); return s + (p ? p.price * (it.qty || 1) : 0); }, 0);
  const disc = o.discount || 0;
  const ship = o.shipping || 0;
  const body = `
    <div class="order-detail-head">
      <h3>طلب <span dir="ltr">#${esc(o.id)}</span></h3>
      <span class="pill ${delivered ? 'green' : 'amber'}">${orderStatusLabel(o.status)}</span>
    </div>
    <div class="steps" aria-label="مراحل الطلب">
      ${steps.map((s, i) => `<div class="step ${i < activeCount ? 'on' : ''}"><i></i>${s}</div>`).join('')}
    </div>
    <div class="detail-section">
      <h4>${ic('i-bag')} المنتجات (${ordersCountText(o)})</h4>
      ${items}
    </div>
    <div class="detail-section">
      <h4>${ic('i-card')} ملخص الدفع</h4>
      <div class="sum-row"><span>المجموع الفرعي</span><b>${money(sub)}</b></div>
      ${disc ? `<div class="sum-row"><span>الخصم</span><b class="green">- ${money(disc)}</b></div>` : ''}
      <div class="sum-row"><span>الشحن</span><b class="${ship === 0 ? 'green' : ''}">${ship === 0 ? 'مجاني' : money(ship)}</b></div>
      <div class="sum-row total"><span>الإجمالي</span><b>${money(o.total)}</b></div>
    </div>
    <div class="detail-section">
      <h4>${ic('i-truck')} التوصيل والدفع</h4>
      <p class="detail-line"><span>التاريخ:</span> ${esc(o.date)}</p>
      <p class="detail-line"><span>العنوان:</span> ${esc(o.address || '—')}</p>
      <p class="detail-line"><span>طريقة الدفع:</span> ${esc(o.payment || 'الدفع عند الاستلام')}</p>
      ${o.customer ? `<p class="detail-line"><span>المستلمة:</span> ${esc(o.customer)}${o.phone ? ' · ' + esc(o.phone) : ''}</p>` : ''}
    </div>
    <div class="sheet-actions">
      <button type="button" class="btn btn-ghost" data-action="open-orders">${ic('i-chev-right')} كل الطلبات</button>
      <button type="button" class="btn btn-primary" data-action="reorder" data-id="${esc(o.id)}">${ic('i-bag')} إعادة الطلب</button>
    </div>`;
  return { title: 'تفاصيل الطلب', body };
};

/* ---------- EDIT PROFILE ---------- */
SHEETS['edit-profile'] = function () {
  const p = state.profile;
  const body = `<form data-form="edit-profile" novalidate>
    <div class="acct-mini">
      <span class="avatar" aria-hidden="true">${esc(profileInitial(p.name))}</span>
      <span><b>${esc(p.name)}</b><span dir="ltr">${esc(p.email)}</span></span>
    </div>
    <p class="sheet-lead">حدّثي بياناتك الشخصية وسنستخدمها في طلباتكِ وتواصلكِ معنا.</p>
    <div class="form-error ${ui.profileError ? 'show' : ''}" id="profileError" role="alert">${esc(ui.profileError)}</div>
    <div class="field"><label for="pfName">الاسم الكامل</label><input class="input" id="pfName" name="name" autocomplete="name" value="${esc(p.name)}"></div>
    <div class="field"><label for="pfEmail">البريد الإلكتروني</label><input class="input" id="pfEmail" name="email" type="email" dir="ltr" autocomplete="email" value="${esc(p.email)}"></div>
    <div class="field"><label for="pfPhone">رقم الجوال</label><input class="input" id="pfPhone" name="phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" value="${esc(p.phone)}"></div>
    <div class="sheet-actions mt-12">
      <button type="button" class="btn btn-ghost" data-action="close-sheet">إلغاء</button>
      <button type="submit" class="btn btn-primary">${ic('i-check')} حفظ التعديلات</button>
    </div>
  </form>`;
  return { title: 'تعديل الملف الشخصي', body };
};

/* ---------- ACCOUNT INFO ---------- */
SHEETS['account-info'] = function () {
  const p = state.profile;
  const body = `<div class="acct-mini">
      <span class="avatar" aria-hidden="true">${esc(profileInitial(p.name))}</span>
      <span><b>${esc(p.name)}</b><span>عضوة مميزة · ${state.points} نقطة</span></span>
    </div>
    <div class="detail-section">
      <h4>${ic('i-user')} معلومات الحساب</h4>
      <p class="detail-line"><span>الاسم:</span> ${esc(p.name)}</p>
      <p class="detail-line"><span>البريد الإلكتروني:</span> <span dir="ltr">${esc(p.email)}</span></p>
      <p class="detail-line"><span>رقم الجوال:</span> <span dir="ltr">${esc(p.phone)}</span></p>
      <p class="detail-line"><span>العضوية:</span> عضوة مميزة ${ic('i-crown')}</p>
      <p class="detail-line"><span>تاريخ الانضمام:</span> يناير 2025</p>
    </div>
    <h4 class="pd-sec-title">${ic('i-shield')} تغيير كلمة المرور</h4>
    <form data-form="account-info" novalidate>
      <div class="form-error ${ui.accountError ? 'show' : ''}" id="accountError" role="alert">${esc(ui.accountError)}</div>
      <div class="field"><label for="pwCur">كلمة المرور الحالية</label><input class="input" id="pwCur" type="password" autocomplete="current-password" placeholder="••••••••"></div>
      <div class="row-2">
        <div class="field"><label for="pwNew">كلمة المرور الجديدة</label><input class="input" id="pwNew" type="password" autocomplete="new-password" placeholder="6 أحرف على الأقل"></div>
        <div class="field"><label for="pwConfirm">تأكيد كلمة المرور</label><input class="input" id="pwConfirm" type="password" autocomplete="new-password" placeholder="أعيدي كتابتها"></div>
      </div>
      <button type="submit" class="btn btn-primary btn-block mt-8">${ic('i-check')} حفظ كلمة المرور</button>
    </form>
    <div class="hash-note mt-12">${ic('i-shield')} بياناتك محفوظة على جهازك فقط، ولا تتم مشاركتها مع أي طرف آخر.</div>`;
  return { title: 'معلومات الحساب', body };
};

/* ---------- ADDRESSES ---------- */
SHEETS.addresses = function () {
  const editingNew = ui.addressEditing === 'new';
  const editingAddr = editingNew ? null : state.addresses.find(a => a.id === ui.addressEditing);
  const list = state.addresses.length
    ? state.addresses.map(a => `<div class="addr-card">
        <div class="addr-top">
          <span class="setting-ico" style="width:30px;height:30px">${ic(a.label === 'العمل' ? 'i-bag' : 'i-pin')}</span>
          <b>${esc(a.label)}</b>
          ${a.def ? `<span class="pill green">${ic('i-check')} الافتراضي</span>` : ''}
        </div>
        <p>${esc(a.name)} · <span dir="ltr">${esc(a.phone)}</span><br>${esc(a.city)} — ${esc(a.details)}</p>
        <div class="addr-actions">
          <button type="button" data-action="address-edit" data-id="${a.id}">${ic('i-edit')} تعديل</button>
          ${a.def ? '' : `<button type="button" class="def" data-action="address-default" data-id="${a.id}">${ic('i-check-circle')} تعيين افتراضي</button>`}
          ${state.addresses.length > 1 ? `<button type="button" class="danger" data-action="address-delete" data-id="${a.id}">${ic('i-trash')} حذف</button>` : ''}
        </div>
      </div>`).join('')
    : `<p class="sheet-lead" style="text-align:center">لا توجد عناوين محفوظة بعد. أضيفي عنوانك الأول لتسريع الطلبات.</p>`;

  let form = '';
  if (editingNew || editingAddr) {
    const v = editingAddr || { label: '', name: state.profile.name, phone: state.profile.phone, city: '', details: '', def: state.addresses.length === 0 };
    form = `<form class="addr-form" data-form="address" novalidate>
      <div class="form-error ${ui.addressError ? 'show' : ''}" id="addressError" role="alert">${esc(ui.addressError)}</div>
      <div class="row-2">
        <div class="field"><label for="adLabel">اسم العنوان</label><input class="input" id="adLabel" name="label" placeholder="المنزل / العمل" value="${esc(v.label)}"></div>
        <div class="field"><label for="adName">الاسم الكامل</label><input class="input" id="adName" name="name" autocomplete="name" value="${esc(v.name)}"></div>
      </div>
      <div class="row-2">
        <div class="field"><label for="adPhone">رقم الجوال</label><input class="input" id="adPhone" name="phone" type="tel" inputmode="tel" dir="ltr" autocomplete="tel" value="${esc(v.phone)}"></div>
        <div class="field"><label for="adCity">المدينة</label><input class="input" id="adCity" name="city" autocomplete="address-level2" placeholder="الرياض" value="${esc(v.city)}"></div>
      </div>
      <div class="field"><label for="adDetails">العنوان التفصيلي</label><textarea class="input" id="adDetails" name="details" placeholder="الحي، الشارع، رقم المبنى، الشقة">${esc(v.details)}</textarea></div>
      <label class="pay-opt" style="margin-bottom:10px"><input type="checkbox" id="adDef" ${v.def ? 'checked' : ''} style="accent-color:#e65b8e;width:16px;height:16px;margin:0"> تعيين كعنوان افتراضي</label>
      <div class="sheet-actions">
        <button type="button" class="btn btn-ghost" data-action="address-cancel">إلغاء</button>
        <button type="submit" class="btn btn-primary">${ic('i-check')} ${editingNew ? 'إضافة العنوان' : 'حفظ العنوان'}</button>
      </div>
    </form>`;
  } else {
    form = `<button type="button" class="btn btn-primary btn-block mt-8" data-action="address-new">${ic('i-plus')} إضافة عنوان جديد</button>`;
  }

  const body = `<p class="sheet-lead">أضيفي عناوين التوصيل المفضلة لديكِ، وعيّني عنواناً افتراضياً ليُستخدم تلقائياً عند إتمام الطلب.</p>
    ${list}
    ${form}`;
  return { title: 'عناوين الشحن', body };
};

/* ---------- NOTIFICATIONS ---------- */
SHEETS.notifications = function () {
  const s = state.settings;
  const rows = [
    { key: 'offers', icon: 'i-gift', title: 'العروض والتخفيضات', desc: 'تصلكِ أحدث العروض الحصرية وأكواد الخصم أولاً بأول' },
    { key: 'orders', icon: 'i-truck', title: 'تحديثات الطلبات', desc: 'إشعارات بحالة طلبكِ وخطوات الشحن والتوصيل' },
    { key: 'favorites', icon: 'i-heart', title: 'تذكير بالمنتجات المفضلة', desc: 'ننبهكِ عند توفر منتجات مفضلتكِ أو تغيّر أسعارها' }
  ];
  const body = `<p class="sheet-lead">اختاري الإشعارات التي ترغبين في استلامها من لمسة. يمكنكِ تغيير ذلك في أي وقت.</p>
    <div class="settings-card card" style="padding:4px 13px;background:#fff;border-radius:20px">
      ${rows.map(r => `<div class="switch-row">
        <span class="setting-ico">${ic(r.icon)}</span>
        <span class="s-copy"><h4>${r.title}</h4><p>${r.desc}</p></span>
        <button type="button" class="switch ${s[r.key] ? 'on' : ''}" role="switch" aria-checked="${s[r.key] ? 'true' : 'false'}" aria-label="${r.title}" data-action="toggle-setting" data-key="${r.key}"></button>
      </div>`).join('')}
    </div>
    <div class="hash-note mt-12">${ic('i-bell')} تُحفظ تفضيلاتك تلقائياً على جهازك.</div>`;
  return { title: 'الإشعارات', body };
};

/* ---------- HELP & SUPPORT ---------- */
SHEETS.help = function () {
  const faqs = FAQS.map((f, i) => `<details class="faq" ${i === 0 ? 'open' : ''}><summary>${esc(f.q)} ${ic('i-chev-left')}</summary><p>${esc(f.a)}</p></details>`).join('');
  const contact = `<div class="help-cta">
      <a href="mailto:care@lamsa.sa?subject=${encodeURIComponent('استفسار من تطبيق لمسة')}">${ic('i-mail')} راسلينا بالبريد</a>
      <a href="tel:+966500000000">${ic('i-phone')} اتصلينا</a>
    </div>`;
  const msgForm = ui.msgSent
    ? `<div class="detail-section" style="text-align:center;margin-top:12px">
        <div class="success-ring" style="width:60px;height:60px;margin-bottom:8px">${ic('i-check')}</div>
        <h4 style="justify-content:center;margin-bottom:4px">وصلتنا رسالتك!</h4>
        <p class="sheet-lead" style="margin-bottom:10px">شكراً لتواصلك معنا، سنرد على بريدك الإلكتروني خلال 24 ساعة كحد أقصى.</p>
        <button type="button" class="btn btn-soft btn-sm" data-action="help-reset">${ic('i-edit')} إرسال رسالة أخرى</button>
      </div>`
    : `<h4 class="pd-sec-title">${ic('i-edit')} أرسلي لنا رسالة</h4>
      <form data-form="help" novalidate>
        <div class="form-error ${ui.msgError ? 'show' : ''}" id="helpError" role="alert">${esc(ui.msgError)}</div>
        <div class="row-2">
          <div class="field"><label for="hpName">الاسم</label><input class="input" id="hpName" autocomplete="name" value="${esc(state.profile.name)}"></div>
          <div class="field"><label for="hpEmail">البريد الإلكتروني</label><input class="input" id="hpEmail" type="email" dir="ltr" autocomplete="email" value="${esc(state.profile.email)}"></div>
        </div>
        <div class="field"><label for="hpMsg">رسالتك</label><textarea class="input" id="hpMsg" placeholder="اكتبي استفسارك أو ملاحظتك هنا..."></textarea></div>
        <button type="submit" class="btn btn-primary btn-block">${ic('i-mail')} إرسال الرسالة</button>
      </form>`;
  const body = `<p class="sheet-lead">أسئلة شائعة وإجابات سريعة، وإن لم تجدي ما تبحثين عنه ففريق لمسة سعيد بخدمتك.</p>
    ${faqs}
    ${contact}
    ${msgForm}`;
  return { title: 'المساعدة والدعم', body };
};

/* ---------- REWARDS ---------- */
SHEETS.rewards = function () {
  const pts = state.points;
  const active = state.coupons.filter(c => !c.used);
  const used = state.coupons.filter(c => c.used);
  const cards = REWARDS.map(r => {
    const owned = active.find(c => c.code === r.code);
    const can = pts >= r.cost && !owned;
    let btn;
    if (owned) btn = `<button type="button" class="btn btn-soft" disabled>${ic('i-check')} مُستبدل</button>`;
    else if (!can) btn = `<button type="button" class="btn btn-ghost" disabled title="تحتاجين ${r.cost - pts} نقطة إضافية">نقاط غير كافية</button>`;
    else btn = `<button type="button" class="btn btn-primary" data-action="redeem-reward" data-id="${r.id}">استبدال</button>`;
    return `<div class="reward-card">
      <span class="reward-ico">${ic(r.icon)}</span>
      <span class="r-copy"><h4>${esc(r.title)}</h4><p>${esc(r.desc)} · <b>${r.cost} نقطة</b></p></span>
      ${btn}
    </div>`;
  }).join('');
  const activeHTML = active.length
    ? active.map(c => {
        const applied = state.appliedCoupon === c.code;
        return `<div class="coupon-item">
          <span><span class="coupon-code">${esc(c.code)}</span><br><small style="font-weight:600;color:#b08296">${esc(c.title)}</small></span>
          <span class="coupon-acts">
            ${applied
              ? `<span class="pill green">${ic('i-check')} مطبّق</span>`
              : `<button type="button" class="coupon-use" data-action="use-coupon" data-code="${esc(c.code)}">استخدام</button>`}
            <button type="button" class="copy-btn" data-action="copy-coupon" data-code="${esc(c.code)}">${ic('i-edit')} نسخ</button>
          </span>
        </div>`;
      }).join('')
    : `<p class="sheet-lead" style="margin-bottom:0">لا توجد أكواد نشطة حالياً، استبدلي نقاطك من القائمة أعلاه.</p>`;
  const usedHTML = used.length
    ? used.map(c => `<div class="coupon-item used"><span class="coupon-code">${esc(c.code)}</span><span class="pill pink">مستخدم</span></div>`).join('')
    : '';
  const body = `<div class="points-hero">
      ${art('art-gift')}
      <span><b>${pts}</b><span>نقطة مكافآت متاحة لديكِ</span></span>
    </div>
    <h4 class="sub-title">${ic('i-gem')} استبدلي نقاطك</h4>
    ${cards}
    <h4 class="sub-title">${ic('i-gift')} أكوادك النشطة</h4>
    ${activeHTML}
    ${used.length ? `<h4 class="sub-title">${ic('i-clock')} أكواد مستخدمة</h4>${usedHTML}` : ''}
    <div class="hash-note mt-12">${ic('i-sparkle')} تحصلين على 5% من قيمة كل طلب كنقاط مكافآت تلقائياً.</div>`;
  return { title: 'مكافآتي', body };
};

/* ---------- ZOOM DETAILS ---------- */
const ZOOM_NOTES = [
  'زبدة الشيا: تغذي البشرة بعمق وتمنحها مرونة ونعومة تدوم طوال اليوم.',
  'فيتامين E: مضاد أكسدة طبيعي يحمي البشرة من الجفاف والعوامل الخارجية.',
  'حماية يومية: طبقة خفيفة تحافظ على إشراقة البشرة وتحميها قبل المكياج.'
];
SHEETS.zoom = function () {
  const v = VIEWS_3D[ui.view3d] || VIEWS_3D[0];
  const pi = typeof ui.zoomPoint === 'number' ? ui.zoomPoint : -1;
  const body = `<p class="sheet-lead">قرّبي المنتج واستكشفي تفاصيله عن قرب، واسحبي لتحريكه داخل الإطار.</p>
    <div class="zoom-view" id="zoomView" tabindex="0" aria-label="عارض مكبّر للمنتج. اسحبي لتحريك المنتج">
      <div class="zoom-art" id="zoomArt">${art(v.art)}</div>
    </div>
    <div class="zoom-controls">
      <button type="button" class="z-btn" data-action="zoom-out" aria-label="تصغير">${ic('i-minus')}</button>
      <input type="range" id="zoomRange" min="0.8" max="2.4" step="0.05" value="${ui.zoom}" aria-label="مستوى التكبير">
      <button type="button" class="z-btn" data-action="zoom-in" aria-label="تكبير">${ic('i-plus')}</button>
      <button type="button" class="z-btn" data-action="zoom-reset" aria-label="إعادة الضبط">${ic('i-rotate')}</button>
    </div>
    <p class="zoom-hint" id="zoomHint">${ui.zoom.toFixed(2)}× — اسحبي لتحريك المنتج، أو استخدمي شريط التكبير</p>
    <div class="zoom-points">
      <button type="button" class="zp ${pi === 0 ? 'on' : ''}" data-action="zoom-point" data-point="0">${ic('i-leaf')} زبدة الشيا</button>
      <button type="button" class="zp ${pi === 1 ? 'on' : ''}" data-action="zoom-point" data-point="1">${ic('i-drop')} فيتامين E</button>
      <button type="button" class="zp ${pi === 2 ? 'on' : ''}" data-action="zoom-point" data-point="2">${ic('i-shield')} حماية يومية</button>
    </div>
    <div class="zoom-note" id="zoomNote">${pi >= 0 ? ZOOM_NOTES[pi] : 'اضغطي على أي مكوّن أعلاه لمعرفة المزيد عنه.'}</div>`;
  return { title: 'تكبير التفاصيل', body };
};
