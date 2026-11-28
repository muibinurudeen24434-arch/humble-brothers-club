/* Renders the gallery tiles described in gallery-data.js.

   Loaded before site.js on purpose: site.js is deferred, so the tiles exist in
   the DOM before the lightbox and the reveal observers are wired up. */
(function () {
  var data = window.HBC_GALLERY;
  var grid = document.getElementById('gallery-grid') || document.querySelector('.masonry');
  if (!grid || !data || !data.length) return;

  var frag = document.createDocumentFragment();
  for (var i = 0; i < data.length; i++) {
    var item = data[i] || {};
    var b = document.createElement('button');
    b.type = 'button';
    b.className = item.cls || 'g-item reveal';
    if (item.cat) b.setAttribute('data-cat', item.cat);
    b.setAttribute('data-cap', item.cap || '');
    var extra = item.attrs || {};
    for (var k in extra) {
      if (Object.prototype.hasOwnProperty.call(extra, k)) b.setAttribute(k, extra[k]);
    }
    b.innerHTML = item.html || '';
    frag.appendChild(b);
  }
  grid.appendChild(frag);
})();
