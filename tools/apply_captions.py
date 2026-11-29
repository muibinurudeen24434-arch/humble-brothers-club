#!/usr/bin/env python
"""Maintain the <head> of index.html inside CI.

Two idempotent jobs:

1. Point the Organization structured data at the square club emblem
   (Google uses schema.org `logo` for the logo it shows in search) and
   version the favicon links so Google re-crawls them instead of serving
   the icon it cached long ago.
2. Ensure index.html loads gallery-captions.js with a versioned tag.

Runs inside a GitHub Actions runner, so the 124 KB page never has to pass
through an API client. Every edit is checked against the exact number of
characters it intends to change.
"""
import json
import re
import sys

PATH = "index.html"
BASE = "https://www.humblebrothersclub.com.ng"

LOGO_OLD = '"logo": "%s/og-image.jpg"' % BASE
LOGO_NEW = (
    '"logo": {\n'
    '    "@type": "ImageObject",\n'
    '    "url": "%s/favicon-512.png",\n'
    '    "width": 512,\n'
    '    "height": 512\n'
    '  }' % BASE
)

ICON_PATHS = [
    "/favicon.ico",
    "/favicon-48.png",
    "/favicon-192.png",
    "/favicon-512.png",
    "/apple-touch-icon.png",
]
ICON_VERSION = "?v=4"

GOOD = '<script src="/gallery-captions.js?v=2" defer></script>'
PLAIN = '<script src="/gallery-captions.js" defer></script>'


def fail(msg):
    print("ABORT: " + msg)
    sys.exit(1)


def replace_once(text, old, new, label):
    count = text.count(old)
    if count != 1:
        fail("expected exactly one %s, found %d" % (label, count))
    after = text.replace(old, new)
    if after.replace(new, old, 1) != text:
        fail("editing %s touched something else" % label)
    return after


def fix_head(text):
    notes = []

    if LOGO_OLD in text:
        text = replace_once(text, LOGO_OLD, LOGO_NEW, "Organization logo line")
        notes.append("Organization logo -> favicon-512.png")
    elif ('"url": "%s/favicon-512.png"' % BASE) in text:
        notes.append("Organization logo already points at the emblem")
    else:
        fail("could not find the Organization logo line")

    for path in ICON_PATHS:
        plain = 'href="%s"' % path
        busted = 'href="%s%s"' % (path, ICON_VERSION)
        if busted in text:
            continue
        text = replace_once(text, plain, busted, path + " link")
        notes.append(path + " -> " + ICON_VERSION)

    blocks = re.findall(
        r'<script type="application/ld\+json">(.*?)</script>', text, re.S
    )
    if not blocks:
        fail("no JSON-LD block found")
    for block in blocks:
        try:
            json.loads(block)
        except ValueError as exc:
            fail("structured data no longer parses: %s" % exc)

    return text, notes


def fix_captions(text):
    notes = []

    if 'src="/gallery-captions.js defer"' in text:
        fail("malformed caption tag is back; repair it before versioning")

    if GOOD in text:
        return text, notes

    if PLAIN in text:
        text = replace_once(text, PLAIN, GOOD, "caption tag")
        notes.append("caption tag -> ?v=2")
        return text, notes

    if text.count("</body>") != 1:
        fail("expected exactly one </body>, found %d" % text.count("</body>"))

    cut = text.index("</body>")
    after = text[:cut] + GOOD + "\n" + text[cut:]

    if len(after) != len(text) + len(GOOD) + 1:
        fail("insertion length guard failed")
    if after[:cut] != text[:cut] or after[cut + len(GOOD) + 1:] != text[cut:]:
        fail("insertion touched something other than the insertion point")

    notes.append("inserted the versioned caption tag")
    return after, notes


def main():
    with open(PATH, encoding="utf-8", newline="") as fh:
        before = fh.read()

    text, notes = fix_head(before)
    text, caption_notes = fix_captions(text)
    notes.extend(caption_notes)

    if text == before:
        print("Nothing to change.")
        return

    if text[:200] != before[:200] or text[-200:] != before[-200:]:
        fail("an edit reached outside the expected regions")

    with open(PATH, "w", encoding="utf-8", newline="") as fh:
        fh.write(text)

    print("index.html %d -> %d characters" % (len(before), len(text)))
    for note in notes:
        print("* " + note)


if __name__ == "__main__":
    main()
