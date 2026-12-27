/* ===== لمسة — Mascot, gift, bag & hero composition ===== */
(function () {
  const html = `
<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;overflow:hidden">

<symbol id="art-heart" viewBox="0 0 240 210">
  <ellipse cx="120" cy="193" rx="62" ry="8" fill="#e2749c" opacity=".14"/>
  <path d="M200 44l3.4 9.6L213 57l-9.6 3.4L200 70l-3.4-9.6L187 57l9.6-3.4z" fill="#ffc3d6"/>
  <path d="M40 32l2.6 7.4L50 42l-7.4 2.6L40 52l-2.6-7.4L30 42l7.4-2.6z" fill="#ffc3d6"/>
  <circle cx="216" cy="98" r="4" fill="#ffd2e1"/>
  <circle cx="24" cy="104" r="3" fill="#ffd2e1"/>
  <path d="M48 130c-14 4-18 16-8 22 7 4 15-1 18-9Z" fill="#f586ad"/>
  <path d="M192 130c14 4 18 16 8 22-7 4-15-1-18-9Z" fill="#f586ad"/>
  <path d="M120 176C64 142 36 112 34 82 33 56 52 40 74 40c17 0 32 11 46 28 14-17 29-28 46-28 22 0 41 16 40 42-2 30-30 60-86 94Z" fill="url(#gHeart)"/>
  <path d="M120 176C64 142 36 112 34 82 33 56 52 40 74 40c17 0 32 11 46 28 14-17 29-28 46-28 22 0 41 16 40 42-2 30-30 60-86 94Z" fill="url(#gHeartShade)"/>
  <ellipse cx="82" cy="72" rx="28" ry="14" transform="rotate(-27 82 72)" fill="#fff" opacity=".5"/>
  <ellipse cx="158" cy="128" rx="24" ry="10" transform="rotate(-35 158 128)" fill="#ff8fb3" opacity=".35"/>
  <circle cx="60" cy="90" r="5" fill="#fff" opacity=".45"/>
  <path d="M88 110q11-12 22 0" fill="none" stroke="#7c2849" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M132 110q11-12 22 0" fill="none" stroke="#7c2849" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M111 128q9 9 18 0" fill="none" stroke="#7c2849" stroke-width="4.5" stroke-linecap="round"/>
  <ellipse cx="82" cy="130" rx="12" ry="7" fill="#ff6b94" opacity=".45"/>
  <ellipse cx="160" cy="130" rx="12" ry="7" fill="#ff6b94" opacity=".45"/>
</symbol>

<symbol id="art-gift" viewBox="0 0 200 200">
  <ellipse cx="100" cy="182" rx="64" ry="9" fill="#e2749c" opacity=".2"/>
  <rect x="48" y="96" width="104" height="78" rx="14" fill="url(#gPink)"/>
  <path d="M58 112v48" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".35"/>
  <rect x="38" y="74" width="124" height="34" rx="13" fill="url(#gRose)"/>
  <ellipse cx="100" cy="76" rx="58" ry="9" fill="#ffe9ef" opacity=".8"/>
  <rect x="90" y="74" width="20" height="100" fill="#ef6a98"/>
  <rect x="93" y="74" width="5" height="100" fill="#fff" opacity=".28"/>
  <rect x="38" y="86" width="124" height="12" fill="#ea5d8e" opacity=".92"/>
  <path d="M100 76C84 44 50 42 58 68c4 12 24 14 42 8Z" fill="url(#gPinkDeep)"/>
  <path d="M100 76c16-32 50-34 42-8-4 12-24 14-42 8Z" fill="url(#gPinkDeep)"/>
  <path d="M100 76C88 58 68 54 66 66c10-4 22-1 34 10Z" fill="#fff" opacity=".25"/>
  <path d="M100 76c12-18 32-22 34-10-10-4-22-1-34 10Z" fill="#fff" opacity=".25"/>
  <circle cx="100" cy="77" r="10" fill="#ee6797"/>
  <circle cx="97" cy="74" r="3" fill="#fff" opacity=".5"/>
  <use href="#emblem" x="58" y="124" width="22" height="28" color="#fff" opacity=".85"/>
  <path d="M132 54l2.6 7.2L142 64l-7.4 2.8L132 74l-2.6-7.2L122 64l7.4-2.8z" fill="#ffd0e0"/>
</symbol>

<symbol id="art-bag" viewBox="0 0 200 200">
  <ellipse cx="100" cy="182" rx="58" ry="9" fill="#e2749c" opacity=".2"/>
  <path d="M74 72C74 36 126 36 126 72" fill="none" stroke="url(#gRose)" stroke-width="7" stroke-linecap="round"/>
  <path d="M52 76h96l-8 96c-.5 6-5 9-11 9H71c-6 0-10.5-3-11-9L52 76Z" fill="url(#gPink)"/>
  <path d="M130 82l6 88c-.3 5-4 8-9 8h-12c5-2 7-5 7.4-10L118 80Z" fill="#c94d7d" opacity=".16"/>
  <rect x="48" y="68" width="104" height="16" rx="7" fill="#ffd0df"/>
  <path d="M64 92v66" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".4"/>
  <use href="#emblem" x="84" y="96" width="32" height="42" color="#fff" opacity=".95"/>
  <path d="M156 50l2.8 7.6 7.6 2.8-7.6 2.8L156 71l-2.8-7.8-7.6-2.8 7.6-2.8z" fill="#ffc6d8"/>
  <path d="M36 108l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2z" fill="#ffd2e1"/>
</symbol>

<symbol id="art-magnifier" viewBox="0 0 80 80">
  <circle cx="34" cy="34" r="23" fill="#fff" opacity=".35" stroke="#fff" stroke-width="6"/>
  <circle cx="34" cy="34" r="20" fill="#ffe7ef" opacity=".75"/>
  <path d="M51 51l16 16" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
  <path d="M22 28c4-8 14-12 22-8" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/>
</symbol>

<symbol id="art-hero" viewBox="24 62 352 292">
  <circle cx="210" cy="182" r="168" fill="url(#gGlow)"/>
  <circle cx="214" cy="170" r="126" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="10"/>
  <circle cx="58" cy="204" r="12" fill="url(#gPink)" opacity=".7"/>
  <circle cx="56" cy="200" r="4" fill="#fff" opacity=".5"/>
  <circle cx="352" cy="166" r="8" fill="url(#gPink)" opacity=".6"/>
  <g transform="translate(306 86) rotate(24) scale(1.05)"><path d="M0 22C0 6 12-6 30-8 28 12 18 22 4 24 1 24.4 0 23 0 22Z" fill="url(#gPetal)"/></g>
  <g transform="translate(72 236) rotate(70) scale(.78)"><path d="M0 22C0 6 12-6 30-8 28 12 18 22 4 24 1 24.4 0 23 0 22Z" fill="url(#gPetal)" opacity=".85"/></g>
  <path d="M58 294v22c0 20 66 36 146 36s146-16 146-36v-22H58Z" fill="url(#gPodiumSide)"/>
  <ellipse cx="204" cy="294" rx="146" ry="38" fill="url(#gPodiumTop)"/>
  <ellipse cx="204" cy="294" rx="146" ry="38" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="3"/>
  <ellipse cx="204" cy="292" rx="112" ry="26" fill="#fff" opacity=".22"/>
  <use href="#art-serum" x="48" y="96" width="212" height="212"/>
  <use href="#art-cream" x="152" y="138" width="204" height="204"/>
  <g transform="translate(332 254) rotate(-32) scale(.8)"><path d="M0 22C0 6 12-6 30-8 28 12 18 22 4 24 1 24.4 0 23 0 22Z" fill="url(#gPetal)"/></g>
  <g transform="translate(46 172) rotate(120) scale(.52)"><path d="M0 22C0 6 12-6 30-8 28 12 18 22 4 24 1 24.4 0 23 0 22Z" fill="url(#gPetal)" opacity=".8"/></g>
  <path d="M354 98l4 10.5 10.5 4-10.5 4-4 10.5-4-10.5-10.5-4 10.5-4z" fill="#fff" opacity=".9"/>
  <path d="M48 76l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff" opacity=".8"/>
</symbol>
</svg>`;
  document.getElementById('spriteHost').insertAdjacentHTML('afterbegin', html);
})();
