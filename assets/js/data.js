/* ===== لمسة — Products, collections, rewards & seed data ===== */
const CATS = [
  { id: 'all', label: 'الكل', icon: 'i-grid' },
  { id: 'skin', label: 'العناية بالبشرة', icon: 'i-leaf' },
  { id: 'hair', label: 'العناية بالشعر', icon: 'i-drop' },
  { id: 'makeup', label: 'المكياج', icon: 'i-lipstick' }
];

const PRODUCTS = [
  {
    id: 'tube', name: 'غسول الوجه المنعش', short: 'تنظيف عميق ولطيف', cat: 'skin', art: 'art-tube',
    price: 89, rating: 4.7, reviews: 284, size: '150 مل',
    desc: 'غسول يومي لطيف يزيل الشوائب والمكياج دون أن يجفف بشرتك، بتركيبة غنية بماء الورد والجلسرين النباتي.',
    benefits: ['تنظيف عميق بدون جفاف', 'يوازن إفراز الزيوت', 'مناسب للبشرة الحساسة'],
    howto: 'ضعي كمية بحجم حبة الحمص على يدك المبللة، دلكي وجهك بحركات دائرية لطيفة ثم اغسلي بالماء الفاتر.',
    tone: 'fresh'
  },
  {
    id: 'serum', name: 'سيروم الترطيب', short: 'بخلاصة الورد', cat: 'skin', art: 'art-serum',
    price: 129, rating: 4.7, reviews: 452, size: '30 مل',
    desc: 'سيروم خفيف سريع الامتصاص بخلاصة الورد الدمشقي وحمض الهيالورونيك، يمنح بشرتك ترطيباً عميقاً ولمعاناً صحياً.',
    benefits: ['ترطيب يدوم 24 ساعة', 'يوحد لون البشرة', 'ملمس خفيف غير دهني'],
    howto: 'بعد تنظيف الوجه، ضعي 3–4 قطرات على وجهك ورقبتك ودلكي بلطف حتى الامتصاص، صباحاً ومساءً.',
    badge: null
  },
  {
    id: 'cream', name: 'كريم النهار', short: 'لحماية وإشراقة تدوم', cat: 'skin', art: 'art-cream',
    price: 129, rating: 4.8, reviews: 320, size: '50 مل',
    desc: 'كريم نهاري غني بزبدة الشيا وفيتامين E يحمي بشرتك ويمنحها إشراقة طبيعية تدوم طوال اليوم.',
    benefits: ['حماية من الجفاف والعوامل الخارجية', 'إشراقة فورية بدون لمعان', 'قوام مخملي سريع الامتصاص'],
    howto: 'ضعي كمية صغيرة على الوجه والرقبة بعد السيروم، ودلكي بلطف صباحاً قبل المكياج.',
    badge: null
  },
  {
    id: 'lip', name: 'تنت الشفاه والخدود', short: 'بلون الورد الطبيعي', cat: 'makeup', art: 'art-lip',
    price: 129, rating: 4.8, reviews: 612, size: '8 مل',
    desc: 'تنت ثنائي الاستخدام للشفاه والخدود بلمسة كريمية خفيفة ولون وردي طبيعي يليق بإطلالتك اليومية.',
    benefits: ['لون طبيعي قابل للتدرج', 'مرطب بزيت الأرغان', 'ثبات يدوم حتى 8 ساعات'],
    howto: 'ضعي نقطة على منتصف الشفاه ووزعيها بأطراف أصابعك، أو نقطة صغيرة على الخدود ودمجيها.',
    badge: 'الأكثر مبيعاً'
  },
  {
    id: 'mask', name: 'ماسك الورد المغذي', short: 'ترطيب عميق خلال 10 دقائق', cat: 'skin', art: 'art-mask',
    price: 109, rating: 4.7, reviews: 209, size: '75 مل',
    desc: 'ماسك ليلي غني ببتلات الورد وزبدة الكاكاو يجدد البشرة ويملؤها بالنضارة خلال عشر دقائق فقط.',
    benefits: ['ترطيب مكثف وسريع', 'يهدئ البشرة المجهدة', 'رائحة ورد منعشة'],
    howto: 'وزعي طبقة متوسطة على وجه نظيف، اتركيه 10–15 دقيقة ثم اغسلي بالماء الفاتر مرتين أسبوعياً.',
    badge: null
  },
  {
    id: 'shampoo', name: 'شامبو الترطيب الوردي', short: 'تنظيف لطيف للشعر الجاف', cat: 'hair', art: 'art-shampoo',
    price: 79, rating: 4.6, reviews: 198, size: '300 مل',
    desc: 'شامبو خالٍ من الكبريتات ينظف الشعر بلطف ويغذيه بخلاصة الصبار والبروتين النباتي لنعومة تدوم.',
    benefits: ['تنظيف لطيف بدون قساوة', 'يقلل الهيشان والتقصف', 'رائحة زهرية منعشة'],
    howto: 'ضعي كمية مناسبة على شعر مبلل، دلكي فروة الرأس بأطراف الأصابع ثم اشطفي جيداً بالماء الفاتر.',
    badge: null
  },
  {
    id: 'oil', name: 'زيت الشعر المغذي', short: 'لمعان ونعومة من الجذور', cat: 'hair', art: 'art-hairoil',
    price: 95, rating: 4.7, reviews: 143, size: '100 مل',
    desc: 'زيت خفيف بخلاصة الأرغان وجوز الهند يغذي الشعر الجاف ويمنحه لمعاناً ونعومة من أول استخدام.',
    benefits: ['يغذي الأطراف الجافة', 'لا يترك ملمساً دهنياً', 'يحمي من حرارة التصفيف'],
    howto: 'ضعي قطرات قليلة على راحة يدك ودلكي أطراف الشعر أو كامل الشعر قبل التصفيف.',
    badge: null
  },
  {
    id: 'lipstick', name: 'أحمر الشفاه المخملي', short: 'لون غني يدوم طويلاً', cat: 'makeup', art: 'art-lipstick',
    price: 99, rating: 4.9, reviews: 231, size: '3.5 غ',
    desc: 'أحمر شفاه بقوام مخملي غني باللون ونباتات مغذية، يمنحك تغطية كاملة يدوم لونها لساعات طويلة.',
    benefits: ['تغطية كاملة بطبقة واحدة', 'لا يجفف الشفاه', 'ثبات طويل بدون تفتيح'],
    howto: 'ارسمي الشفاه من المنتصف إلى الخارج ثم املئي الحواف، يمكنك وضع طبقة ثانية لعمق أكبر.',
    badge: null
  },
  {
    id: 'blush', name: 'بلاشر الخدود الوردي', short: 'لمسة ناعمة مشرقة', cat: 'makeup', art: 'art-blush',
    price: 85, rating: 4.8, reviews: 176, size: '6 غ',
    desc: 'بلاشر مضغوط بلمسة حريرية ولون وردي هادئ يضيف للخدود إشراقة طبيعية تدوم طوال اليوم.',
    benefits: ['قابل للبناء من خفيف إلى واضح', 'ملمس حريري سهل الدمج', 'مناسب لجميع درجات البشرة'],
    howto: 'خذي كمية قليلة بفرشاة ناعمة، انفضي الزائد ثم ادمجي بلطف على أعلى الخدود.',
    badge: null
  }
];

const COLLECTIONS = [
  { id: 'set-routine', name: 'مجموعة الروتين الكامل', short: 'غسول + سيروم + كريم نهاري', price: 289, old: 347, items: ['tube', 'serum', 'cream'], art: 'art-gift', badge: 'الأكثر طلباً', color: '#ffe7ef' },
  { id: 'set-glow', name: 'مجموعة الإشراق', short: 'سيروم الترطيب + كريم النهار', price: 229, old: 258, items: ['serum', 'cream'], art: 'art-serum', badge: 'توفير 29 ر.س', color: '#ffedf2' },
  { id: 'set-rose', name: 'مجموعة الورد للمكياج', short: 'تنت الشفاه والخدود + بلاشر وردي', price: 169, old: 214, items: ['lip', 'blush'], art: 'art-bag', badge: 'توفير 45 ر.س', color: '#fff0f5' }
];

const BANNERS = [
  { small: 'إشراق طبيعي', big: 'كل يوم', text: 'منتجات مختارة لبشرة أكثر نضارة', cta: 'تسوقي الآن', cat: 'skin', art: 'hero' },
  { small: 'روتين ليلي', big: 'مغذٍ', text: 'أعيدي لبشرتك راحتها مع مجموعتنا المسائية', cta: 'اكتشفي الآن', cat: 'skin', art: 'heart' },
  { small: 'وصل حديثاً', big: 'مجموعة الورد', text: 'ألوان ناعمة ومكونات طبيعية لمكياجك اليومي', cta: 'تسوقي المكياج', cat: 'makeup', art: 'gift' }
];

const REWARDS = [
  { id: 'off10', title: 'خصم 10%', desc: 'على إجمالي طلبك القادم', cost: 150, code: 'LAMSA10', icon: 'i-gift' },
  { id: 'off25', title: 'خصم 25%', desc: 'على إجمالي طلبك القادم', cost: 300, code: 'LAMSA25', icon: 'i-gem' },
  { id: 'ship', title: 'شحن مجاني', desc: 'لكل الطلبات بدون حد أدنى', cost: 200, code: 'FREESHIP', icon: 'i-truck' }
];

const ROUTINE_STEPS = [
  { id: 'tube', title: 'تنظيف البشرة', sub: 'غسول الوجه المنعش', mins: '1 دقيقة', art: 'art-tube' },
  { id: 'serum', title: 'سيروم الترطيب', sub: 'بخلاصة الورد', mins: '2 دقيقة', art: 'art-serum' },
  { id: 'cream', title: 'كريم النهار', sub: 'لحماية وإشراقة تدوم', mins: '1 دقيقة', art: 'art-cream' }
];

const VIEWS_3D = [
  { art: 'art-cream', label: 'مفتوح', tilt: -6 },
  { art: 'art-cream-closed', label: 'مغلق', tilt: 0 },
  { art: 'art-cream-top', label: 'من الأعلى', tilt: 12 },
  { art: 'art-swirl', label: 'القوام', tilt: 0 },
  { art: 'art-cream-lid', label: 'الغطاء', tilt: -10 }
];

const SEED_ORDERS = [
  { id: '12456', date: '10 أبريل 2025', status: 'delivered', items: [{ id: 'tube', qty: 1 }, { id: 'serum', qty: 1 }, { id: 'cream', qty: 1 }], subtotal: 347, discount: 0, shipping: 0, total: 347, payment: 'الدفع عند الاستلام', address: 'الرياض — حي الياسمين، شارع الورد، مبنى 12' },
  { id: '12455', date: '28 مارس 2025', status: 'delivered', items: [{ id: 'lip', qty: 1 }, { id: 'blush', qty: 1 }], subtotal: 214, discount: 0, shipping: 0, total: 214, payment: 'مدى / فيزا', address: 'الرياض — حي الياسمين، شارع الورد، مبنى 12' },
  { id: '12448', date: '12 مارس 2025', status: 'delivered', items: [{ id: 'cream', qty: 2 }], subtotal: 258, discount: 0, shipping: 0, total: 258, payment: 'الدفع عند الاستلام', address: 'الرياض — حي الياسمين، شارع الورد، مبنى 12' },
  { id: '12431', date: '25 فبراير 2025', status: 'delivered', items: [{ id: 'shampoo', qty: 1 }, { id: 'oil', qty: 1 }], subtotal: 174, discount: 0, shipping: 0, total: 174, payment: 'الدفع عند الاستلام', address: 'الرياض — حي الياسمين، شارع الورد، مبنى 12' },
  { id: '12402', date: '3 فبراير 2025', status: 'delivered', items: [{ id: 'mask', qty: 1 }], subtotal: 109, discount: 0, shipping: 0, total: 109, payment: 'مدى / فيزا', address: 'الرياض — حي الياسمين، شارع الورد، مبنى 12' }
];

const SEED_PROFILE = { name: 'سارة أحمد', email: 'sara.ahmed@gmail.com', phone: '0551234567' };

const SEED_STATE = {
  profile: { ...SEED_PROFILE },
  favorites: ['cream', 'serum', 'tube', 'lip'],
  cart: [],
  orders: SEED_ORDERS,
  points: 320,
  routine: [true, true, false],
  weekDone: 4,
  dayCounted: false,
  addresses: [
    { id: 'addr-1', label: 'المنزل', name: 'سارة أحمد', phone: '0551234567', city: 'الرياض', details: 'حي الياسمين، شارع الورد، مبنى 12، شقة 4', def: true }
  ],
  settings: { offers: true, orders: true, favorites: false },
  coupons: [],
  appliedCoupon: null,
  usedCoupons: []
};
