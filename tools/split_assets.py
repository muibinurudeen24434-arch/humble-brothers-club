#!/usr/bin/env python3
"""Move index.html's inline CSS and JS into site.css and site.js.

Runs on a GitHub Actions runner so the 197 KB page never passes through an
API client. Nothing is written unless every check passes; the workflow puts
the result on a review branch, never on main.

Both output files sit at the repo root on purpose: that keeps every relative
url(...) in the CSS resolving exactly as it did inline.

Only inline classic scripts move. The JSON-LD structured-data block and any
script with a src stay exactly where they are.
"""

import pathlib
import re
import sys

PAGE = pathlib.Path("index.html")
CSS_OUT = pathlib.Path("site.css")
JS_OUT = pathlib.Path("site.js")

STYLE_RE = r"<style\b([^>]*)>(.*?)</style>"
SCRIPT_RE = r"<script\b([^>]*)>(.*?)</script>"


def fail(msg):
    print("ABORT: " + msg)
    sys.exit(1)


def squash(text):
    return re.sub(r"\s+", "", text)


def is_movable_script(attrs):
    """True only for inline classic scripts, which are safe to relocate."""
    if "src=" in attrs:
        return False
    kind = re.search(r'type="([^"]+)"', attrs)
    if kind is None:
        return True
    return kind.group(1) in ("text/javascript", "application/javascript")


src = PAGE.read_text(encoding="utf-8")

# Refuse anything the split would silently change meaning for.
for attrs, _body in re.findall(STYLE_RE, src, re.S):
    if attrs.strip():
        fail("<style> with attributes: " + attrs.strip())

for attrs, _body in re.findall(SCRIPT_RE, src, re.S):
    if is_movable_script(attrs):
        continue
    if "src=" in attrs:
        continue
    if "application/ld+json" in attrs:
        continue
    fail("non-classic inline script: " + attrs.strip())

style_blocks = [b for _a, b in re.findall(STYLE_RE, src, re.S)]
script_blocks = [
    body for attrs, body in re.findall(SCRIPT_RE, src, re.S)
    if is_movable_script(attrs)
]

if not style_blocks:
    fail("no inline <style> blocks found")
if not script_blocks:
    fail("no inline <script> blocks found")
if "document.write" in "".join(script_blocks):
    fail("inline script uses document.write")

css = "\n\n".join(b.strip("\n") for b in style_blocks).strip() + "\n"
js = "\n\n".join(b.strip("\n") for b in script_blocks).strip() + "\n"

if len(css) < 2000:
    fail("extracted CSS looks too small: %d bytes" % len(css))
if len(js) < 200:
    fail("extracted JS looks too small: %d bytes" % len(js))


def absolutise(match):
    quote, path = match.group(1), match.group(2)
    return "url(" + quote + "/" + path + quote + ")"


css = re.sub(
    r"url\((['\"]?)(?!https?:|data:|/|#)([^)'\"]+)\1\)",
    absolutise,
    css,
)

# Content guarantees, whitespace-insensitive: JS identical, CSS intact
# (absolutising url() only ever adds a slash).
if squash(js) != squash("".join(script_blocks)):
    fail("JS content changed during the split")
if len(squash(css)) < len(squash("".join(style_blocks))):
    fail("CSS content lost characters during the split")


def drop_movable_script(match):
    if is_movable_script(match.group(1)):
        return ""
    return match.group(0)


page = re.sub(STYLE_RE, "", src, flags=re.S)
page = re.sub(SCRIPT_RE, drop_movable_script, page, flags=re.S)

if "<style" in page:
    fail("a <style> block survived removal")
if page.count("application/ld+json") != src.count("application/ld+json"):
    fail("structured-data script block changed")
if page.count("<script") != src.count("<script") - len(script_blocks):
    fail("script tag count does not add up")

LINK = '<link rel="stylesheet" href="/site.css">\n'
SCRIPT = '<script src="/site.js" defer></script>\n'

page = page.replace("</head>", LINK + "</head>", 1)
if LINK not in page:
    fail("could not insert the stylesheet link")

anchor = '<script src="/gallery-captions.js"'
if anchor in page:
    page = page.replace(anchor, SCRIPT + anchor, 1)
else:
    page = page.replace("</body>", SCRIPT + "</body>", 1)
if SCRIPT not in page:
    fail("could not insert the script tag")

if len(page) >= len(src):
    fail("page did not shrink: %d bytes" % len(page))

CSS_OUT.write_text(css, encoding="utf-8")
JS_OUT.write_text(js, encoding="utf-8")
PAGE.write_text(page, encoding="utf-8")

print("index.html %d -> %d bytes" % (len(src), len(page)))
print("site.css %d bytes, site.js %d bytes" % (len(css), len(js)))
print("moved style blocks: %d, script blocks: %d" % (len(style_blocks), len(script_blocks)))
print("JSON-LD blocks kept: %d" % page.count("application/ld+json"))
