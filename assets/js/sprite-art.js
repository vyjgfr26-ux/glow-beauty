/* ===== لمسة — Skincare artwork part 1: tubes, serum & cream jar views ===== */
(function () {
  const html = `
<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;overflow:hidden">

<symbol id="art-tube" viewBox="0 0 200 200">
  <ellipse cx="100" cy="181" rx="46" ry="8" fill="#e2749c" opacity=".22"/>
  <path d="M64 38c0-5 4-8 9-8h54c5 0 9 3 9 8l-8 111c-.6 7-5 11-12 11H86c-7 0-11.4-4-12-11L64 38Z" fill="url(#gPink)"/>
  <path d="M117 30h10c5 0 9 3 9 8l-8 111c-.6 7-5 11-12 11h-9c6-2 8-6 8.5-12L123 38c.3-3-.5-6-6-8Z" fill="#c94d7d" opacity=".16"/>
  <rect x="63" y="26" width="74" height="12" rx="4.5" fill="url(#gRose)"/>
  <g stroke="#e79ab1" stroke-width="1.2" opacity=".55"><path d="M75 28v8M86 28v8M98 28v8M110 28v8M122 28v8"/></g>
  <rect x="80" y="157" width="40" height="22" rx="8" fill="url(#gPinkDeep)"/>
  <rect x="84" y="160" width="10" height="16" rx="5" fill="#fff" opacity=".25"/>
  <path d="M81 46c-4 24-3 66 1 98" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".42" fill="none"/>
  <use href="#emblem" x="87" y="66" width="26" height="32" color="#fff" opacity=".95"/>
  <rect x="86" y="106" width="28" height="4" rx="2" fill="#fff" opacity=".55"/>
  <rect x="90" y="115" width="20" height="4" rx="2" fill="#fff" opacity=".38"/>
</symbol>

<symbol id="art-serum" viewBox="0 0 200 200">
  <ellipse cx="100" cy="181" rx="40" ry="7" fill="#e2749c" opacity=".22"/>
  <rect x="87" y="18" width="26" height="38" rx="13" fill="url(#gWhite)"/>
  <rect x="91" y="22" width="7" height="26" rx="3.5" fill="#fff" opacity=".85"/>
  <rect x="82" y="51" width="36" height="15" rx="6" fill="url(#gRose)"/>
  <rect x="86" y="54" width="10" height="8" rx="4" fill="#fff" opacity=".45"/>
  <rect x="86" y="63" width="28" height="18" rx="5" fill="url(#gRose)"/>
  <rect x="67" y="76" width="66" height="94" rx="22" fill="url(#gPink)"/>
  <rect x="71" y="80" width="58" height="86" rx="19" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>
  <path d="M78 92c-3 18-3 48 0 66" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".45"/>
  <path d="M121 94c2 14 2 40 0 56" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".22"/>
  <rect x="72" y="157" width="56" height="9" rx="4.5" fill="#fff" opacity=".22"/>
  <use href="#emblem" x="88" y="101" width="24" height="30" color="#fff" opacity=".95"/>
  <rect x="87" y="139" width="26" height="4" rx="2" fill="#fff" opacity=".5"/>
</symbol>

<symbol id="art-cream" viewBox="0 0 200 200">
  <ellipse cx="96" cy="178" rx="74" ry="10" fill="#e2749c" opacity=".2"/>
  <g transform="rotate(22 152 126)">
    <rect x="134" y="78" width="38" height="96" rx="19" fill="url(#gRose)"/>
    <ellipse cx="153" cy="82" rx="19" ry="7" fill="#ffe8ef"/>
    <rect x="140" y="88" width="8" height="72" rx="4" fill="#fff" opacity=".35"/>
    <rect x="158" y="88" width="5" height="72" rx="2.5" fill="#d76f92" opacity=".22"/>
  </g>
  <path d="M52 108h100v44c0 15-10 22-24 22H76c-14 0-24-7-24-22v-44Z" fill="url(#gPink)"/>
  <rect x="52" y="108" width="100" height="14" rx="7" fill="#ffd3e1" opacity=".7"/>
  <ellipse cx="102" cy="106" rx="50" ry="13" fill="#ffe6ee"/>
  <ellipse cx="102" cy="104" rx="42" ry="9.5" fill="#f7a8c1"/>
  <path d="M62 102c4-13 20-12 27-6 4-14 26-15 31-3 10-4 22 5 17 12-8 9-26 11-40 7-14 6-29 2-35-10Z" fill="url(#gWhite)"/>
  <path d="M94 94c2-13 15-18 19-8 3-6 12-2 8 8-5 8-18 9-27 0Z" fill="#fff"/>
  <path d="M80 104c10 4 22 4 34 0M102 94c7 2 14 2 21 0" stroke="#f0bccd" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>
  <path d="M63 116v40" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".4"/>
  <path d="M138 118v34" stroke="#c8487a" stroke-width="6" stroke-linecap="round" opacity=".12"/>
  <use href="#emblem" x="88" y="122" width="28" height="34" color="#fff" opacity=".95"/>
  <rect x="87" y="160" width="30" height="4" rx="2" fill="#fff" opacity=".45"/>
</symbol>

<symbol id="art-cream-closed" viewBox="0 0 200 200">
  <ellipse cx="100" cy="178" rx="62" ry="9" fill="#e2749c" opacity=".2"/>
  <rect x="54" y="98" width="92" height="68" rx="22" fill="url(#gPink)"/>
  <path d="M59 114v34" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".4"/>
  <rect x="46" y="64" width="108" height="42" rx="17" fill="url(#gRose)"/>
  <ellipse cx="100" cy="66" rx="54" ry="12" fill="#ffe9ef"/>
  <ellipse cx="100" cy="66" rx="40" ry="8" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="2"/>
  <path d="M56 86c10 6 78 6 88 0" stroke="#fff" stroke-width="3" opacity=".35" fill="none"/>
  <rect x="58" y="72" width="10" height="24" rx="5" fill="#fff" opacity=".4"/>
  <use href="#emblem" x="87" y="114" width="26" height="32" color="#fff" opacity=".95"/>
</symbol>

<symbol id="art-cream-top" viewBox="0 0 200 200">
  <ellipse cx="100" cy="174" rx="64" ry="10" fill="#e2749c" opacity=".18"/>
  <circle cx="100" cy="100" r="68" fill="url(#gRose)"/>
  <circle cx="100" cy="100" r="55" fill="url(#gPink)"/>
  <circle cx="100" cy="100" r="55" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2.5"/>
  <path d="M55 78c8-20 30-33 52-32" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".5"/>
  <use href="#emblem" x="79" y="72" width="42" height="52" color="#fff" opacity=".95"/>
</symbol>

<symbol id="art-swirl" viewBox="0 0 200 200">
  <ellipse cx="100" cy="174" rx="64" ry="10" fill="#e2749c" opacity=".18"/>
  <circle cx="100" cy="102" r="68" fill="url(#gRose)"/>
  <circle cx="100" cy="102" r="56" fill="#f39ab8"/>
  <circle cx="100" cy="102" r="52" fill="url(#gWhite)"/>
  <path d="M100 52c22 6 38 26 36 48-2 20-20 34-38 30-16-3-24-18-17-29 6-9 20-8 24 0 3 6-2 12-8 11" fill="none" stroke="#f6b9cc" stroke-width="8" stroke-linecap="round"/>
  <path d="M100 50c-12-8-4-20 6-14 6-10 18 2 8 12" fill="#fff"/>
  <path d="M62 82c8-16 22-26 40-28" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7" fill="none"/>
</symbol>

<symbol id="art-cream-lid" viewBox="0 0 200 200">
  <ellipse cx="100" cy="174" rx="72" ry="11" fill="#e2749c" opacity=".2"/>
  <path d="M34 98v20c0 28 30 50 66 50s66-22 66-50V98H34Z" fill="url(#gRose)"/>
  <ellipse cx="100" cy="98" rx="66" ry="50" fill="#ffeef3"/>
  <ellipse cx="100" cy="98" rx="54" ry="40" fill="url(#gPink)"/>
  <ellipse cx="100" cy="98" rx="54" ry="40" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>
  <path d="M55 76c10-16 28-26 46-26" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55" fill="none"/>
  <use href="#emblem" x="82" y="74" width="36" height="44" color="#fff" opacity=".95"/>
</symbol>
</svg>`;
  document.getElementById('spriteHost').insertAdjacentHTML('afterbegin', html);
})();
