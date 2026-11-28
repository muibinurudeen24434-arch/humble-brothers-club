#!/usr/bin/env python3
"""Ensure index.html loads gallery-captions.js with a well-formed tag.

Runs inside a GitHub Actions runner, so the 197 KB page never has to pass
through an API client. Guarded: every edit is checked to differ from the
original by exactly the characters it intends to add or remove.
"""

import sys

PATH = "index.html"
GOOD = '<script src="/gallery-captions.js" defer></script>'
# The first pass dropped a quote, so the browser requested a file called
# "gallery-captions.js defer" and captions never loaded.
BROKEN = '<script src="/gallery-captions.js defer></script>'


def fail(msg):
    print("ABORT: " + msg)
    sys.exit(1)


with open(PATH, encoding="utf-8", newline="") as fh:
    before = fh.read()

if BROKEN in before:
    if GOOD in before:
        fail("both the broken and the correct tag are present")
    if before.count(BROKEN) != 1:
        fail("found %d broken tags" % before.count(BROKEN))
    after = before.replace(BROKEN, GOOD)
    if len(after) != len(before) + 1:
        fail("quote repair changed the wrong number of characters")
    with open(PATH, "w", encoding="utf-8", newline="") as fh:
        fh.write(after)
    print("Repaired the caption tag: %d -> %d bytes" % (len(before), len(after)))
    sys.exit(0)

if GOOD in before:
    print("Caption tag already correct - nothing to do.")
    sys.exit(0)

# No tag at all yet: insert it.
if before.count("</body>") != 1:
    fail("expected exactly one </body>, found %d" % before.count("</body>"))

cut = before.rindex("</body>")
after = before[:cut] + GOOD + "\n" + before[cut:]

if len(after) != len(before) + len(GOOD) + 1:
    fail("insertion length guard failed")
if after[:cut] != before[:cut] or after[cut + len(GOOD) + 1:] != before[cut:]:
    fail("insertion touched something other than the insertion point")

with open(PATH, "w", encoding="utf-8", newline="") as fh:
    fh.write(after)

print("Inserted the caption tag: %d -> %d bytes" % (len(before), len(after)))
