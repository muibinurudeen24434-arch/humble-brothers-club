gallery-data.js is generated from `index.html` by `tools/extract_gallery.py`.

What it does: it collects every `<button class="g-item ...">` tile out of the
gallery, writes one entry per photo here, empties the `.masonry` container in
the page, and adds two script tags before `site.js`:

```html
<script src="/gallery-data.js"></script>
<script src="/site-gallery.js"></script>
<script src="/site.js" defer></script>
```

They are deliberately not deferred, so the tiles exist in the DOM before
`site.js` wires up the lightbox and the reveal observers. If any assumption
fails the script writes `tools/gallery_log.txt` and exits without touching
`index.html`; the log is committed either way.
