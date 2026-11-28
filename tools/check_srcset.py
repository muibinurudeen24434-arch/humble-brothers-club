"""Check every srcset in index.html against the real pixel width of its files.

Browsers trust the `w` descriptor when choosing a candidate, so a descriptor
copied from another photo silently makes the browser pick the wrong file.

Usage:
    python tools/check_srcset.py          # report only, exit 1 on mismatch
    python tools/check_srcset.py --write  # rewrite bad descriptors in place
"""

from __future__ import annotations

import argparse
import html
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "index.html"

SRCSET_RE = re.compile(r'srcset="([^"]*)"')
CANDIDATE_RE = re.compile(r"^\s*(\S+)\s+(\d+)w\s*$")


def real_width(url: str) -> int | None:
    if url.startswith(("data:", "http://", "https://")):
        return None
    path = ROOT / html.unescape(url.split("?")[0])
    if not path.is_file():
        return None
    with Image.open(path) as img:
        return img.width


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--write", action="store_true", help="fix bad descriptors")
    args = parser.parse_args()

    text = PAGE.read_text(encoding="utf-8")
    checked = fixed = missing = 0
    replacements: list[tuple[str, str]] = []

    for match in SRCSET_RE.finditer(text):
        value = match.group(1)
        candidates = [c for c in value.split(",") if c.strip()]
        changed = False
        rebuilt = []
        for candidate in candidates:
            found = CANDIDATE_RE.match(candidate)
            if not found:
                rebuilt.append(candidate)
                continue
            url, declared = found.group(1), int(found.group(2))
            actual = real_width(url)
            if actual is None:
                missing += 1
                print(f"  ? cannot measure: {url}")
                rebuilt.append(candidate)
                continue
            checked += 1
            if actual != declared:
                changed = True
                fixed += 1
                print(f"  ! {url}: declared {declared}w, actual {actual}w")
                rebuilt.append(candidate.replace(f"{declared}w", f"{actual}w", 1))
            else:
                rebuilt.append(candidate)
        if changed:
            new_value = ", ".join(c.strip() for c in rebuilt)
            replacements.append((match.group(0), f'srcset="{new_value}"'))

    for old, new in replacements:
        text = text.replace(old, new, 1)
    if args.write and replacements:
        PAGE.write_text(text, encoding="utf-8")

    print(f"\n{checked} descriptors checked, {fixed} mismatched, {missing} unmeasurable")
    if args.write and replacements:
        print(f"rewrote {len(replacements)} srcset attributes in index.html")
    return 1 if (fixed and not args.write) else 0


if __name__ == "__main__":
    sys.exit(main())
