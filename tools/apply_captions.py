#!/usr/bin/env python3
"""Insert the gallery-captions.js script tag into index.html.

Runs inside a GitHub Actions runner, so the 197 KB page never has to pass
through an API client. Guarded: it refuses to write anything unless the
result is provably an insertion of the single line and nothing else.
"""

import sys

PATH = "index.html"
TAG = '<script src="/gallery-captions.js" defer="script" defer></script>'.replace('" defer="script"', '')
LINE = TAG + "\n"


def fail(msg):
    print("ABORT: " + msg)
    sys.exit(1)


with open(PATH, encoding="utf-8", newline="") as fh:
    before = fh.read()

if "gallery-captions.js" in before:
    print("Already references gallery-captions.js - nothing to do.")
    sys.exit(0)

closers = before.count("</body>")
if closers != 1:
    fail("expected exactly one </body>, found %d" % closers)

cut = before.rindex("</body>")
after = before[:cut] + LINE + before[cut:]

# The only permitted change is the inserted line.
if len(after) != len(before) + len(LINE):
    fail("length guard failed")
if after[:cut] != before[:cut]:
    fail("prefix changed")
if after[cut + len(LINE):] != before[cut:]:
    fail("suffix changed")
if after.count("</body>") != 1:
    fail("closer count changed")

with open(PATH, "w", encoding="utf-8", newline="") as fh:
    fh.write(after)

print("Inserted script tag: %d -> %d bytes" % (len(before), len(after)))

# run-1
