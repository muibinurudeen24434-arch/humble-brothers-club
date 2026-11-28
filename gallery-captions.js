/* Visible gallery captions - Humble Brothers' Club, Ikirun
 *
 * Lifts the caption each gallery tile already carries in data-cap into a short
 * line under the photo. The lightbox keeps showing the full caption.
 *
 * To activate, add ONE line just before </body> in index.html:
 *   <script src="/gallery-captions.js" defer></script>
 *
 * Until that line exists this file does nothing.
 */
(function () {
  'use strict';

  var MAX = 96;

  function short(text) {
    text = String(text || '').replace(/\s+/g, ' ').trim();
    if (text.length <= MAX) return text;
    return text.slice(0, MAX).replace(/\s+\S*$/, '') + '\u2026';
  }

  function init() {
    var grid = document.getElementById('masonry');
    if (!grid) return;

    var style = document.createElement('style');
    style.textContent =
      '.g-cap{' +
        'display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;' +
        'overflow:hidden;margin:.5rem .15rem 0;' +
        'font-family:var(--font-sans,system-ui,sans-serif);' +
        'font-size:.8125rem;line-height:1.45;font-weight:400;' +
        'color:var(--muted,#5D6B78);letter-spacing:.01em;text-align:left;' +
      '}' +
      '.g-item:hover .g-cap,.g-item:focus-visible .g-cap{color:var(--ink,#0B1F33);}';
    document.head.appendChild(style);

    var tiles = grid.querySelectorAll('.g-item');
    Array.prototype.forEach.call(tiles, function (tile) {
      if (tile.querySelector('.g-cap')) return;
      var text = short(tile.getAttribute('data-cap'));
      if (!text) return;
      var span = document.createElement('span');
      span.className = 'g-cap';
      span.textContent = text;
      tile.appendChild(span);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
