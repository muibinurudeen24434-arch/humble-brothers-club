# Humble Brothers' Club, Ikirun — website
Single-page static site, published from `main` by GitHub Pages at
https://www.humblebrothersclub.com.ng.

The page markup lives in `index.html`. Its styling lives in `site.css`, its
behaviour (sticky header, mobile menu, scroll reveals, lightbox) in `site.js`,
and the gallery photos in `gallery-data.js`, which `site-gallery.js` renders
into the page. The page references all of them — keep this order when editing:

```html
<link rel="stylesheet" href="/site.css?v=3">          <!-- in <head> -->

<script src="/gallery-data.js?v=3"></script>          <!-- before </body> -->
<script src="/site-gallery.js?v=2"></script>
<script src="/site.js" defer></script>
<script src="/gallery-captions.js?v=4" defer></script>
```

The two gallery scripts are deliberately **not** deferred: they must run before
`site.js`, so the tiles are already in the DOM when the lightbox and the reveal
observers are set up. If you change `gallery-data.js`, `site-gallery.js` or
`gallery-captions.js`, bump its `?v=`, or browsers (in-app webviews especially)
may keep the cached copy.

Preview locally from the project root:
```bash
python -m http.server 8000    # then open http://127.0.0.1:8000
```

## Files
- `index.html` — page markup
- `site.css` — design system and every component style
- `site.js` — header, menu, reveal-on-scroll, hero parallax, lightbox
- `gallery-data.js` — one object per gallery photo
- `site-gallery.js` — builds the gallery tiles from `gallery-data.js`
- `gallery-captions.js` — shows each photo's short caption permanently
- `og-anniversary.jpg`, `og-banner.jpg`, `og-image.jpg` — social preview images
- `tools/` — photo and asset helpers

## Adding a member
1. Run the helper with the member's photo:
  ```bash
  python tools/member_photo.py photos/new-member.jpg \
      --name "Ade Bello" --occupation "Trader"
  ```
Add `--role "Chairman" --bio "Chairs the house."` for an office holder.
It writes `assets/members/webp/<slug>-480.webp` and `<slug>-full.webp` (a
single `-full` file if the photo is already under 480 px) and prints the
markup for the roll of members, the gallery and (if `--role` is given) the
executive cards.
2. Paste the printed blocks into `index.html`: the member card after the last
`member-card`, the leader card after the last `leader-card`, and the gallery
tile into `gallery-data.js` as one more entry (see below).
3. Commit the new `.webp` files together with the pages you edited, then push.
All photos are served as a 480 px and a full-width WebP pair picked by
`srcset`/`sizes`, so don't add plain `<img src="….jpg">` tags by hand. The
original JPEGs stay in `assets/members/` as sources; they are not loaded by the
page.

## Adding a gallery photo
No `index.html` edit is needed — add one entry to the array in
`gallery-data.js` and upload the image:

```js
{
  cls: 'g-item reveal',
  cat: 'events',                        // events | emblem
  cap: 'The sentence the lightbox shows under the photo.',
  html: '<img src="assets/gallery/nikkah-1-full.webp" ' +
        'srcset="assets/gallery/nikkah-1-480.webp 480w, assets/gallery/nikkah-1-full.webp 1200w" ' +
        'sizes="(max-width:400px) 92vw, (max-width:640px) 45vw, (max-width:1080px) 31vw, 23vw" ' +
        'alt="Short description" loading="lazy">' +
        '<svg aria-hidden="true"><use href="#i-expand"></use></svg>' +
        '<span class="g-cap">Short label</span>'
}
```

Notes:
- Order in the array is the order on the page.
- `cat` must be `events` (any group or outing photo) or `emblem`. Those are
the only kinds left in the gallery: the solo portraits were removed, and the
members and officers are introduced in the Leadership section instead.
- The filter bar has one button per `cat` (`events`, `emblem`); the `All
  Photos` button shows everything. If a new category is used, add its button in
  `index.html` too, or the photo shows only under `All Photos`.
- The `<span class="g-cap">` is the short label over the photo; `cap` is the
  longer text in the lightbox.
- Keep the `<svg>` with `#i-expand` — it is the icon that appears on hover.
- Upload the `.webp` files first (GitHub's web upload works from a phone), then
  edit `gallery-data.js`.

## Gallery captions
Each tile is a photo with a solid caption bar underneath, not an overlay, so
the photo is never covered and the emblem is never clipped. The bar's look
(padding, colour, type size, icon) is in the gallery block of `site.css`;
`gallery-captions.js` only stops a stale cached rule from hiding it.

## Editing through GitHub only (optional)
`.github/workflows/apply-captions.yml` runs `tools/apply_captions.py` on a
GitHub runner whenever that script changes. It exists only to repair or
version the captions `<script>` tag inside the large `index.html`, which is
awkward to edit through the GitHub API. It is idempotent, changes nothing when
the tag is already correct, and both files can be deleted if you prefer no
automation.

## Not published
`members folders/` (source photos and hand-written member notes) and
`backups/` are listed in `.gitignore` and must stay out of the repo — they
contain personal phone numbers.
