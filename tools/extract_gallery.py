#!/usr/bin/env python3
"""Move the gallery tiles out of index.html into gallery-data.js.

Runs on a GitHub runner (see .github/workflows/gallery-data.yml) because the
page is too large to rewrite comfortably through the API. Every assumption is
checked first: if the page does not look exactly as expected the script writes
tools/gallery_log.txt and exits non-zero *without* touching index.html.

Tiles are removed one by one rather than as one span, so an invisible character
between two tiles cannot block the migration; any such gap is logged with its
codepoints instead.
"""
import html as html_mod
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
PAGE = ROOT / "index.html"
DATA = ROOT / "gallery-data.js"
RENDERER = ROOT / "site-gallery.js"
LOG = ROOT / "tools" / "gallery_log.txt"

SITE_JS = '<script src="/site.js" defer></script>'
LOADER = ('<script src="/gallery-data.js"></script>\n'
          '<script src="/site-gallery.js"></script>\n')
PLACEHOLDER = '<!-- gallery tiles are rendered from gallery-data.js by site-gallery.js -->'

RENDERER_JS = u'''/* Renders the gallery tiles described in gallery-data.js.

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
'''

lines = []


def log(msg):
    lines.append(str(msg))


def finish(code):
    LOG.write_text("\n".join(lines) + "\n", encoding="utf-8")
    sys.exit(code)


def fail(msg):
    log("ABORT: " + str(msg))
    finish(1)


def tag_end(src, i):
    """Index of the '>' that closes the tag starting at i, quotes respected."""
    quote = None
    j = i
    while j < len(src):
        c = src[j]
        if quote:
            if c == quote:
                quote = None
        elif c in "\"'":
            quote = c
        elif c == ">":
            return j
        j += 1
    raise ValueError("unterminated tag at offset %d" % i)


ATTR_RE = re.compile(r'([-:\w]+)(?:\s*=\s*"([^"]*)")?')


def parse_attrs(tag):
    inner = tag[len("<button"):]
    if inner.endswith(">"):
        inner = inner[:-1]
    inner = inner.rstrip("/")
    attrs = {}
    for name, val in ATTR_RE.findall(inner):
        if not name or name == "button":
            continue
        attrs[name] = "" if val is None else val
    return attrs


def main():
    page = PAGE.read_text(encoding="utf-8")
    log("index.html is %d bytes" % len(page.encode("utf-8")))

    if "gallery-data.js" in page:
        fail("index.html already loads gallery-data.js; migration looks done")
    if page.count(SITE_JS) != 1:
        fail("expected exactly one site.js tag, found %d" % page.count(SITE_JS))

    tiles = []
    pos = 0
    while True:
        i = page.find("<button", pos)
        if i < 0:
            break
        e = tag_end(page, i)
        attrs = parse_attrs(page[i:e + 1])
        if "g-item" in attrs.get("class", "").split():
            close = page.find("</button>", e)
            if close < 0:
                fail("unclosed gallery tile at offset %d" % i)
            end = close + len("</button>")
            tiles.append({
                "start": i,
                "end": end,
                "attrs": attrs,
                "inner": page[e + 1:close],
            })
            pos = end
        else:
            pos = e + 1

    log("gallery tiles parsed: %d" % len(tiles))
    if len(tiles) < 5:
        fail("only %d tiles parsed, expected the whole gallery" % len(tiles))
    counted = len(re.findall(r'class="[^"]*\bg-item\b', page))
    if counted != len(tiles):
        fail("class=g-item appears %d times but %d tiles parsed" % (counted, len(tiles)))

    for a, b in zip(tiles, tiles[1:]):
        gap = page[a["end"]:b["start"]]
        if gap.strip():
            log("gap at %d, %d chars: ascii=%s codepoints=%s"
                % (a["end"], len(gap), ascii(gap[:40]),
                   sorted(set(hex(ord(c)) for c in gap))))

    containers = re.findall(r'<div\b[^>]*class="[^"]*\bmasonry\b[^"]*"[^>]*>', page)
    if len(containers) != 1:
        fail("expected one .masonry container, found %d" % len(containers))
    container = containers[0]
    if page.find(container) > tiles[0]["start"]:
        fail("the first tile comes before the .masonry container")

    new_container = container
    if "id=" not in container:
        new_container = container[:-1] + ' id="gallery-grid">'

    entries = []
    for t in tiles:
        attrs = dict(t["attrs"])
        cls = attrs.pop("class", "g-item reveal")
        cat = html_mod.unescape(attrs.pop("data-cat", ""))
        cap = html_mod.unescape(attrs.pop("data-cap", ""))
        entry = {
            "cls": cls,
            "cat": cat,
            "cap": cap,
        }
        if attrs:
            entry["attrs"] = dict((k, html_mod.unescape(v)) for k, v in attrs.items())
        entry["html"] = t["inner"].strip()
        entries.append(entry)

    labels = sum(1 for e in entries if 'class="g-cap"' in e["html"])
    caps = sum(1 for e in entries if e["cap"])
    log("entries with a .g-cap label: %d" % labels)
    log("entries with a lightbox caption: %d" % caps)
    if labels == 0:
        fail("no tile keeps its .g-cap label; extraction looks wrong")
    if len(set(e["cat"] for e in entries)) < 2:
        fail("every tile has the same data-cat; parsing looks wrong")

    data_js = ("/* Generated from index.html by tools/extract_gallery.py.\n"
               "   One object per gallery photo: cls, cat, cap and the tile markup. */\n"
               "window.HBC_GALLERY = "
               + json.dumps(entries, indent=1, ensure_ascii=False)
               + ";\n")

    removed = 0
    new_page = page
    for t in reversed(tiles):
        removed += t["end"] - t["start"]
        new_page = new_page[:t["start"]] + new_page[t["end"]:]
    new_page = (new_page[:tiles[0]["start"]] + PLACEHOLDER
                + new_page[tiles[0]["start"]:])
    new_page = new_page.replace(container, new_container, 1)
    new_page = new_page.replace(SITE_JS, LOADER + SITE_JS, 1)

    if re.search(r'class="[^"]*\bg-item\b', new_page):
        fail("tiles are still present after the rewrite")
    if new_page.count(PLACEHOLDER) != 1:
        fail("placeholder was not inserted exactly once")
    if new_page.count("</html>") != 1:
        fail("page lost its closing </html>")
    if new_page.count("application/ld+json") != page.count("application/ld+json"):
        fail("JSON-LD block count changed")
    if new_page.count("site-gallery.js") != 1 or new_page.count("gallery-data.js") != 1:
        fail("loader tags were not inserted exactly once")
    expected = (len(page) - removed + len(PLACEHOLDER) + len(LOADER)
                + len(new_container) - len(container))
    if len(new_page) != expected:
        fail("bytes do not reconcile: expected %d, got %d" % (expected, len(new_page)))

    DATA.write_text(data_js, encoding="utf-8")
    if not RENDERER.exists():
        RENDERER.write_text(RENDERER_JS, encoding="utf-8")
        log("wrote site-gallery.js")
    PAGE.write_text(new_page, encoding="utf-8")

    log("wrote gallery-data.js: %d bytes, %d entries" % (len(data_js.encode("utf-8")), len(entries)))
    log("index.html: %d -> %d bytes" % (len(page.encode("utf-8")), len(new_page.encode("utf-8"))))
    log("container now: %s" % new_container)
    log("OK")
    finish(0)


main()
