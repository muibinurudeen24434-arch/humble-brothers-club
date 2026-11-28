#!/usr/bin/env python3
"""Ensure index.html loads gallery-captions.js with a well-formed, versioned tag.

Runs inside a GitHub Actions runner, so the 137 KB page never has to pass
through an API client. Every edit is checked against the exact number of
characters it intends to add.

Why the ?v=2: GitHub Pages caches assets for around ten minutes and some
in-app browsers cache far longer, so a same-name file can keep serving the old
build. Changing the URL forces a fresh fetch.
"""

import sys

PATH = "index.html"
GOOD = '<script src="/gallery-captions.js?v=2" defer></script>'
PLAIN = '<script src="/gallery-captions.js" defer></script>'
VERSION = "?v=2"


def fail(msg):
    print("ABORT: " + msg)
    sys.exit(1)


def write(text, note):
    with open(PATH, "w", encoding="utf-8", newline="") as fh:
        fh.write(text)
    print(note)


with open(PATH, encoding="utf-8", newline="") as fh:
    before = fh.read()

if 'src="/gallery-captions.js defer' in before:
    fail("malformed caption tag is back; repair it before versioning")

if GOOD in before:
    print("Caption tag already versioned - nothing to do.")
    sys.exit(0)

if PLAIN in before:
    if before.count(PLAIN) != 1:
        fail("found %d plain caption tags" % before.count(PLAIN))
    after = before.replace(PLAIN, GOOD)
    if len(after) != len(before) + len(VERSION):
        fail("versioning changed the wrong number of characters")
    if after.replace(GOOD, PLAIN) != before:
        fail("versioning touched something else")
    write(after, "Versioned the caption tag: %d -> %d bytes" % (len(before), len(after)))
    sys.exit(0)

# No tag at all: insert a versioned one.
if before.count("</body>") != 1:
    fail("expected exactly one </body>, found %d" % before.count("</body>"))

cut = before.rindex("</body>")
after = before[:cut] + GOOD + "\n" + before[cut:]

if len(after) != len(before) + len(GOOD) + 1:
    fail("insertion length guard failed")
if after[:cut] != before[:cut] or after[cut + len(GOOD) + 1:] != before[cut:]:
    fail("insertion touched something other than the insertion point")

write(after, "Inserted the caption tag: %d -> %d bytes" % (len(before), len(after)))
