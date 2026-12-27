/* ===== لمسة — Beauty artwork part 2: makeup & hair care ===== */
(function () {
  const html = `
<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;overflow:hidden">

<symbol id="art-lip" viewBox="0 0 200 200">
  <ellipse cx="100" cy="181" rx="46" ry="8" fill="#e2749c" opacity=".2"/>
  <g transform="rotate(14 144 112)">
    <rect x="139" y="58" width="7" height="86" rx="3.5" fill="url(#gRose)"/>
    <rect x="132" y="38" width="21" height="36" rx="9" fill="url(#gPink)"/>
    <rect x="136" y="42" width="5" height="24" rx="2.5" fill="#fff" opacity=".4"/>
    <path d="M132 142c0-11 21-11 21 0l-3.5 19c-1.5 8-12.5 8-14 0L132 142Z" fill="url(#gPinkDeep)"/>
    <ellipse cx="138" cy="147" rx="3" ry="8" fill="#fff" opacity=".35"/>
  </g>
  <rect x="66" y="84" width="38" height="74" rx="15" fill="url(#gPinkDeep)"/>
  <rect x="66" y="44" width="38" height="46" rx="11" fill="url(#gRose)"/>
  <rect x="70" y="50" width="8" height="32" rx="4" fill="#fff" opacity=".45"/>
  <path d="M72 90c-2 16-2 40 0 56" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".4"/>
  <use href="#emblem" x="76" y="102" width="18" height="24" color="#fff" opacity=".95"/>
  <rect x="76" y="132" width="18" height="3.5" rx="1.7" fill="#fff" opacity=".5"/>
</symbol>

<symbol id="art-shampoo" viewBox="0 0 200 200">
  <ellipse cx="100" cy="181" rx="44" ry="8" fill="#e2749c" opacity=".2"/>
  <rect x="64" y="76" width="72" height="96" rx="20" fill="url(#gPink)"/>
  <rect x="86" y="58" width="28" height="22" rx="7" fill="url(#gRose)"/>
  <rect x="82" y="50" width="36" height="11" rx="5.5" fill="url(#gRose)"/>
  <path d="M114 50h16c4 0 6 3 6 7v4h-22Z" fill="url(#gRose)"/>
  <rect x="69" y="80" width="62" height="88" rx="17" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="2"/>
  <path d="M76 94c-3 16-3 44 0 60" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".42"/>
  <use href="#emblem" x="86" y="98" width="28" height="34" color="#fff" opacity=".95"/>
  <rect x="84" y="140" width="32" height="4" rx="2" fill="#fff" opacity=".5"/>
</symbol>

<symbol id="art-hairoil" viewBox="0 0 200 200">
  <ellipse cx="100" cy="180" rx="38" ry="7" fill="#e2749c" opacity=".2"/>
  <rect x="76" y="66" width="48" height="106" rx="16" fill="url(#gOil)"/>
  <rect x="88" y="42" width="24" height="26" rx="6" fill="url(#gRose)"/>
  <rect x="84" y="34" width="32" height="13" rx="6.5" fill="url(#gRose)"/>
  <rect x="79" y="70" width="42" height="98" rx="14" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>
  <path d="M86 82c-3 14-3 42 0 58" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".48"/>
  <rect x="83" y="98" width="34" height="42" rx="9" fill="#fff" opacity=".55"/>
  <use href="#emblem" x="90" y="106" width="20" height="26" color="#e2608d"/>
  <rect x="89" y="146" width="22" height="4" rx="2" fill="#fff" opacity=".5"/>
</symbol>

<symbol id="art-lipstick" viewBox="0 0 200 200">
  <ellipse cx="100" cy="180" rx="42" ry="8" fill="#e2749c" opacity=".2"/>
  <path d="M84 94V62c0-13 13-20 23-15l8 10v37Z" fill="url(#gPinkDeep)"/>
  <path d="M89 78c1-10 3-18 9-24" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".4" fill="none"/>
  <rect x="82" y="88" width="36" height="18" rx="4" fill="url(#gGold)"/>
  <rect x="76" y="104" width="48" height="68" rx="12" fill="url(#gRose)"/>
  <rect x="80" y="112" width="8" height="48" rx="4" fill="#fff" opacity=".42"/>
  <use href="#emblem" x="89" y="124" width="22" height="28" color="#fff" opacity=".95"/>
  <rect x="82" y="166" width="36" height="5" rx="2.5" fill="#d97494" opacity=".4"/>
</symbol>

<symbol id="art-blush" viewBox="0 0 200 200">
  <ellipse cx="100" cy="180" rx="58" ry="9" fill="#e2749c" opacity=".2"/>
  <circle cx="96" cy="98" r="62" fill="url(#gRose)"/>
  <circle cx="96" cy="98" r="48" fill="#f492b5"/>
  <circle cx="96" cy="98" r="48" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
  <path d="M54 76c10-20 30-32 54-30" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".5" fill="none"/>
  <path d="M96 122c-16-12-26-22-26-34 0-8 6-14 14-14 6 0 10 3 12 8 2-5 6-8 12-8 8 0 14 6 14 14 0 12-10 22-26 34Z" fill="#ffd3e0" opacity=".9"/>
  <circle cx="148" cy="148" r="22" fill="url(#gWhite)"/>
  <path d="M136 138c6-6 18-6 24 0" stroke="#f3b3c8" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle cx="148" cy="148" r="22" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>
</symbol>

<symbol id="art-mask" viewBox="0 0 200 200">
  <ellipse cx="100" cy="178" rx="64" ry="9" fill="#e2749c" opacity=".2"/>
  <rect x="54" y="92" width="92" height="74" rx="24" fill="url(#gPink)"/>
  <path d="M60 112v38" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".42"/>
  <rect x="46" y="68" width="108" height="36" rx="16" fill="url(#gRose)"/>
  <ellipse cx="100" cy="70" rx="54" ry="12" fill="#ffe9ef"/>
  <ellipse cx="100" cy="70" rx="40" ry="8" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2"/>
  <use href="#emblem" x="88" y="108" width="24" height="30" color="#fff" opacity=".95"/>
  <path d="M27 150c5-8 13-8 18 0 5-8 13-8 18 0" stroke="#f5a5be" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M138 152c4-7 11-7 15 0 4-7 11-7 15 0" stroke="#f5a5be" stroke-width="4" fill="none" stroke-linecap="round"/>
</symbol>
</svg>`;
  document.getElementById('spriteHost').insertAdjacentHTML('afterbegin', html);
})();
