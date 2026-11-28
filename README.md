# Humble Brothers' Club, Ikirun — website
Single-page static site, published from `main` by GitHub Pages at
https://www.humblebrothersclub.com.ng.

The page markup lives in `index.html`. Its styling lives in `site.css`, its
behaviour (sticky header, mobile menu, scroll reveals, lightbox) in `site.js`,
and the gallery caption tweak in `gallery-captions.js`. The page references
all three — keep these in place when editing:

```html
<link rel="stylesheet" href="/site.css">              <!-- in <head> -->
<script src="/site.js" defer></script>                <!-- before </body> -->
<script src="/gallery-captions.js?v=2" defer></script>
```

If you change `gallery-captions.js`, bump the `?v=` number, otherwise browsers
(and in-app webviews in particular) may keep the cached copy for a long time.

Preview locally from the project root:
```bash
python -m http.server 8000    # then open http://127.0.0.1:8000
```

## Files
- `index.html` — page markup
- `site.css` — design system and every component style
- `site.js` — header, menu, reveal-on-scroll, hero parallax, lightbox
- `gallery-captions.js` — reveals the per-photo caption that `site.css`
  otherwise only shows on hover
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
`member-card`, the gallery tile beside the other member tiles, and the
leader card after the last `leader-card`.
3. Commit the two new `.webp` files together with `index.html`, then push.
All portraits are served as a 480 px and a full-width WebP pair picked by
`srcset`/`sizes`, so don't add plain `<img src="….jpg">` tags by hand. The
original JPEGs stay in `assets/members/` as sources; they are not loaded by the
page.

## Gallery captions
Each gallery tile carries its short label inside `<span class="g-cap">`, plus a
longer `data-cap` that the lightbox displays. `site.css` keeps `.g-cap` hidden
until hover, so on a desktop the photos looked uncaptioned;
`gallery-captions.js` overrides that and shows the label permanently. To change
how the band looks (height, gradient strength, type size), edit the rules in
that file rather than fighting `site.css`.

## Editing the page without a local checkout (optional)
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
