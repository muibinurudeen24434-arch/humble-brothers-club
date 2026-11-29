/* Gallery captions - Humble Brothers' Club, Ikirun
 *
 * The page already renders a short caption inside every gallery tile
 * (<span class="g-cap">), but site.css holds it at opacity:0 and only reveals
 * it on hover, so on a desktop the photos look uncaptioned. Touch devices
 * already show it permanently.
 *
 * This file makes those existing captions permanently visible instead of
 * printing a second caption on top of them. Nothing is added to the DOM; the
 * long caption still comes from data-cap in the lightbox.
 */
(function () {
  'use strict';

  var STYLE_ID = 'hbc-gallery-captions';

  function init() {
    if (document.getElementById(STYLE_ID)) return;
    if (!document.querySelector('.g-item')) return;

    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = [
      /* show the caption that is already in the markup */
      '.g-item .g-cap{opacity:1!important;transform:none!important}',
      '.g-item:hover .g-cap,.g-item:focus-visible .g-cap{transform:none!important}',
      /* legibility over photographs */
      '.g-item .g-cap{background:linear-gradient(180deg,rgba(7,22,35,0) 0%,rgba(7,22,35,.5) 34%,rgba(7,22,35,.94) 100%)!important;color:#fff!important}',
      /* a tile without a caption is just a photo */
      '.g-item:not(:has(.g-cap))::after{content:none}'
    ].join('\n');
    document.head.appendChild(style);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
