/* ===== لمسة — Gradient defs, UI icons & brand emblem (injected as inline SVG sprite) ===== */
(function () {
  const html = `
<svg class="sprite" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;overflow:hidden">
<defs>
  <linearGradient id="gPink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffdbe7"/><stop offset=".5" stop-color="#ffb0c8"/><stop offset="1" stop-color="#ee6f9a"/></linearGradient>
  <linearGradient id="gPinkDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f795b8"/><stop offset="1" stop-color="#e2568a"/></linearGradient>
  <linearGradient id="gRose" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2f5"/><stop offset=".35" stop-color="#fbc7d5"/><stop offset=".7" stop-color="#e88ba5"/><stop offset="1" stop-color="#f9c1d1"/></linearGradient>
  <linearGradient id="gWhite" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffe4ec"/></linearGradient>
  <radialGradient id="gHeart" cx=".35" cy=".25" r=".9"><stop offset="0" stop-color="#fff2f7"/><stop offset=".45" stop-color="#ffb5cd"/><stop offset="1" stop-color="#ec6594"/></radialGradient>
  <linearGradient id="gHeartShade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d84b7d" stop-opacity="0"/><stop offset="1" stop-color="#c83f72" stop-opacity=".35"/></linearGradient>
  <linearGradient id="gOil" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9c2"/><stop offset=".5" stop-color="#ffc9d8"/><stop offset="1" stop-color="#f08cae"/></linearGradient>
  <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff0dd"/><stop offset=".5" stop-color="#f4c09b"/><stop offset="1" stop-color="#e7a57d"/></linearGradient>
  <radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".6" stop-color="#ffe1ec" stop-opacity=".55"/><stop offset="1" stop-color="#ffe1ec" stop-opacity="0"/></radialGradient>
  <linearGradient id="gPodiumSide" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7b6cc"/><stop offset="1" stop-color="#fbd3e0"/></linearGradient>
  <linearGradient id="gPodiumTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6f9"/><stop offset=".5" stop-color="#ffdfea"/><stop offset="1" stop-color="#f7b3c9"/></linearGradient>
  <linearGradient id="gPetal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd4e2"/><stop offset="1" stop-color="#f38fb1"/></linearGradient>
</defs>

<!-- brand emblem: three leaves -->
<symbol id="emblem" viewBox="0 0 40 40">
  <path fill="currentColor" d="M20 36c-1.2-8-1.2-17 0-30 5.6 6.6 5.6 19 0 30Z"/>
  <path fill="currentColor" d="M18.6 36C11.8 32.6 6.6 25.4 5.6 17.4 12.8 19.6 17.8 26.6 18.6 36Z" opacity=".92"/>
  <path fill="currentColor" d="M21.4 36c6.8-3.4 12-10.6 13-18.6-7.2 2.2-12.2 9.2-13 18.6Z" opacity=".92"/>
  <circle cx="20" cy="37.4" r="1.4" fill="currentColor"/>
</symbol>

<!-- floating petal -->
<symbol id="petal-shape" viewBox="0 0 40 40">
  <path d="M4 30C4 16 14 6 36 4 34 24 24 34 10 36 7 36.6 4 34 4 30Z" fill="url(#gPetal)"/>
  <path d="M10 30C16 22 22 16 30 10" stroke="#fff" stroke-opacity=".55" stroke-width="1.6" fill="none" stroke-linecap="round"/>
</symbol>

<!-- UI icons (24x24, stroke) -->
<symbol id="i-home" viewBox="0 0 24 24"><path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></symbol>
<symbol id="i-bag" viewBox="0 0 24 24"><path d="M6 8h12l1 12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></symbol>
<symbol id="i-heart" viewBox="0 0 24 24"><path d="M12 20s-7.5-4.7-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.3 12 20 12 20z"/></symbol>
<symbol id="i-cube" viewBox="0 0 24 24"><path d="M12 2.5 21 7v10l-9 4.5L3 17V7z"/><path d="M3 7l9 4.5L21 7"/><path d="M12 11.5v10"/></symbol>
<symbol id="i-user" viewBox="0 0 24 24"><path d="M20 21a8 8 0 0 0-16 0"/><circle cx="12" cy="8" r="4"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></symbol>
<symbol id="i-sliders" viewBox="0 0 24 24"><path d="M4 7h8M17 7h3M4 17h3M11 17h9"/><circle cx="14.5" cy="7" r="2.3"/><circle cx="8.5" cy="17" r="2.3"/></symbol>
<symbol id="i-sparkle" viewBox="0 0 24 24"><path d="M11 3l1.9 5.4L18 10l-5.1 1.9L11 17l-1.9-5.1L4 10l5.1-1.6z" fill="currentColor" stroke="none"/><path d="M18.5 14l.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9z" fill="currentColor" stroke="none"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7"/></symbol>
<symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></symbol>
<symbol id="i-chev-left" viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5"/></symbol>
<symbol id="i-chev-right" viewBox="0 0 24 24"><path d="M9.5 5.5 16 12l-6.5 6.5"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9z" fill="currentColor" stroke="none"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
<symbol id="i-trash" viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/></symbol>
<symbol id="i-edit" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></symbol>
<symbol id="i-crown" viewBox="0 0 24 24"><path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/></symbol>
<symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></symbol>
<symbol id="i-bell" viewBox="0 0 24 24"><path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2.5h-15z"/><path d="M10 21h4"/></symbol>
<symbol id="i-help" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.4 9.3a2.7 2.7 0 1 1 3.8 2.4c-.8.5-1.2 1-1.2 2"/><circle cx="12" cy="17" r=".6" fill="currentColor"/></symbol>
<symbol id="i-gift" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12"/><path d="M12 8C10 4 6 4 6 6.5S10 8 12 8zm0 0c2-4 6-4 6-1.5S14 8 12 8z"/></symbol>
<symbol id="i-rotate" viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.5-5.8"/><path d="M20 4v5h-5"/></symbol>
<symbol id="i-zoom" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5M8 11h6M11 8v6"/></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="i-arrow-left" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></symbol>
<symbol id="i-leaf" viewBox="0 0 24 24"><path d="M5 19c0-9 5-14 14-14 0 9-5 14-14 14z"/><path d="M5 19c3-5 6-8 11-10"/></symbol>
<symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/></symbol>
<symbol id="i-lipstick" viewBox="0 0 24 24"><path d="M9 21h6v-9H9z"/><path d="M10 12V6l4-3 1 3.5V12"/></symbol>
<symbol id="i-truck" viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17.5" cy="18" r="1.8"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/></symbol>
<symbol id="i-card" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18"/></symbol>
<symbol id="i-cash" viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v.01M18 14.5v.01"/></symbol>
<symbol id="i-hand" viewBox="0 0 24 24"><path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V10M11 10V4.5a1.5 1.5 0 0 1 3 0V10M14 10V6a1.5 1.5 0 0 1 3 0v7.5c0 4-2.5 6.5-6 6.5-2.5 0-4-1-5.5-3L4 14a1.6 1.6 0 0 1 2.4-2L8 13.5"/></symbol>
<symbol id="i-expand" viewBox="0 0 24 24"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></symbol>
<symbol id="i-check-circle" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.3l2.8 2.8L16.2 9"/></symbol>
<symbol id="i-eye" viewBox="0 0 24 24"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="3"/><path d="M4 8l8 5.5L20 8"/></symbol>
<symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 4h4l1.5 4-2 1.5c1 2.5 2.5 4 5 5l1.5-2 4 1.5v4c0 1-1 2-2 2C10 20 4 14 4 6c0-1 0-2 1-2z"/></symbol>
<symbol id="i-grid" viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="2"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="2"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="2"/></symbol>
<symbol id="i-gem" viewBox="0 0 24 24"><path d="M7 4h10l4 6-9 10L3 10z"/><path d="M3 10h18M9 4l3 6 3-6"/></symbol>
</svg>`;
  document.getElementById('spriteHost').insertAdjacentHTML('afterbegin', html);
})();
