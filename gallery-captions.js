/* Gallery captions - Humble Brothers' Club, Ikirun
 *
 * Every gallery tile carries a short caption in its <span class="g-cap">,
 * now a solid bar beneath the photo rather than an overlay on it. This file
 * only guarantees that the bar stays visible if an older stylesheet is cached;
 * the look of the bar lives in site.css. Nothing is added to the DOM, and the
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
      /* never let a cached rule hide the bar */
      '.g-item .g-cap{opacity:1!important;transform:none!important}',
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
