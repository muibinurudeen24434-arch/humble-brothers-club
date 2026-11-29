# Humble Brothers' Club, Ikirun — website
Single-page static site, published from `main` by GitHub Pages at
https://www.humblebrothersclub.com.ng.

The page markup lives in `index.html`. Its styling lives in `site.css`, its
behaviour (sticky header, mobile menu, scroll reveals, lightbox) in `site.js`,
and the gallery photos in `gallery-data.js`, which `site-gallery.js` renders
into the page. The page references all of them — keep this order when editing:

```html
<link rel="stylesheet" href="/site.css?v=5">          <!-- in <head> -->

<script src="/gallery-data.js?v=3"></script>          <!-- before </body> -->
<script src="/site-gallery.js?v=2"></script>
<script src="/site.js" defer></script>
```

The two gallery scripts are deliberately **not** deferred: they must run before
`site.js`, so the tiles are already in the DOM when the lightbox and the reveal
observers are set up. If you change `gallery-data.js`, `site-gallery.js` or
`site.css`, bump its `?v=`, or browsers (in-app webviews especially) may keep
the cached copy.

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

## Members add photos themselves
A member can put a photo on the site from a phone without touching any code:

1. Tap **“Members can add a photo to this gallery”** under the gallery, or open
   <https://github.com/muibinurudeen24434-arch/humble-brothers-club/issues/new?template=add-photo.md>.
2. Drag the photo into the issue, write a short label and a caption, submit.

One photo per issue. `.github/workflows/add-gallery-photo.yml` then downloads
the photo, writes `assets/gallery/<slug>.jpg` plus the 480 px and full-width
WebP pair, adds one entry at the top of `gallery-data.js`, commits to `main`
(so Pages republishes), replies on the issue and closes it. The site updates a
minute or two later.

Only an issue opened by someone with access to the repository is published
(`OWNER`, `MEMBER` or `COLLABORATOR`). Add a member once under
**Settings → Collaborators → Add people**; the **Triage** role is enough — the
workflow commits with its own token, so the member never needs push access to
code. Anybody else's issue is left alone and nothing is committed.

To remove a photo, delete its entry from `gallery-data.js` and its three files
in `assets/gallery/`.

To try the intake without GitHub, point it at any image URL, then undo with
`git checkout gallery-data.js` and `rm` the new files:

```bash
ISSUE_TITLE="[photo] Nikkah" ISSUE_AUTHOR_ASSOCIATION=OWNER ISSUE_BODY="### Short label

Nikkah · Ikirun

### Caption

Members arrived for the nikkah.

### The photo

![p](https://example.com/photo.jpg)" python tools/add_gallery_photo.py
```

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
- Keep the `<svg>` with `#i-expand` — it is the small icon before the label.
- The `<span class="g-cap">` is styled by `site.css` as a solid bar under the
  photo; nothing else is needed to show it.
- Upload the `.webp` files first (GitHub's web upload works from a phone), then
  edit `gallery-data.js`.

## Gallery captions
Each tile is a photo with a solid caption bar underneath, not an overlay, so
the photo is never covered and the emblem is never clipped. Everything about
the bar (padding, colour, type size, icon) is in the gallery block of
`site.css`; there is no extra caption script to keep in step.

## Not published
`members folders/` (source photos and hand-written member notes) and
`backups/` are listed in `.gitignore` and must stay out of the repo — they
contain personal phone numbers.
