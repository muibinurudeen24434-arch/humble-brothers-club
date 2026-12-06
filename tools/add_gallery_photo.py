#!/usr/bin/env python3
"""Publish a gallery photo from a GitHub issue.

A member opens an issue from the "Add a photo" template, drops a photo into it
and writes what happened. The workflow in .github/workflows/add-gallery-photo.yml
runs this script, which:

  1. refuses issues not opened by a club collaborator,
  2. downloads the first image in the issue,
  3. writes assets/gallery/<slug>.jpg plus the 480 px and full WebP pair,
  4. inserts one entry at the top of gallery-data.js,
  5. prints the message to post back on the issue.

Run it by hand to test without GitHub:

    ISSUE_TITLE="[photo] Nikkah in Ikirun" \
    ISSUE_BODY="### Caption
    A sentence about the day.

    https://example.com/photo.jpg" \
    ISSUE_AUTHOR_ASSOCIATION=OWNER \
    python tools/add_gallery_photo.py
"""

from __future__ import annotations

import io
import json
import os
import re
import sys
import unicodedata
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
GALLERY_DIR = ROOT / "assets" / "gallery"
DATA_FILE = ROOT / "gallery-data.js"
SIZES = "(max-width:400px) 92vw, (max-width:640px) 45vw, (max-width:1080px) 31vw, 23vw"
SMALL_WIDTH = 480
MAX_WIDTH = 1280
ALLOWED_ASSOCIATIONS = {"OWNER", "MEMBER", "COLLABORATOR"}

MD_IMAGE_RE = re.compile(r"!\[[^\]]*\]\([^)]*\)")
MD_LINK_RE = re.compile(r"\[([^\]]*)\]\([^)]*\)")
URL_ANY_RE = re.compile(r"https?://\S+")

URL_RE = re.compile(
    r"https?://(?:"
    r"github\.com/user-attachments/assets/[0-9a-zA-Z-]+"
    r"|[^\s()<>\"']+?\.(?:jpe?g|png|webp|heic|heif)(?:\?[^\s()<>\"']*)?"
    r")",
    re.I,
)
HEADING_RE = re.compile(r"^#{1,6}\s*(.+?)\s*$")


def fail(message: str) -> None:
    print(message)
    write_outputs(added="false", message=message)
    sys.exit(0)


def write_outputs(**values: str) -> None:
    target = os.environ.get("GITHUB_OUTPUT")
    if not target:
        return
    with open(target, "a", encoding="utf-8") as handle:
        for key, value in values.items():
            handle.write(f"{key}={value}\n")


def sections(body: str) -> dict[str, str]:
    """Split an issue body into heading -> text, ignoring bare headings."""
    found: dict[str, str] = {}
    current = ""
    buffer: list[str] = []
    for line in body.splitlines():
        match = HEADING_RE.match(line.strip())
        if match:
            if current:
                found[current] = "\n".join(buffer).strip()
            current = match.group(1).strip().lower()
            buffer = []
        else:
            buffer.append(line)
    if current:
        found[current] = "\n".join(buffer).strip()
    return found


def field(body: str, *names: str) -> str:
    """Read '### Name' (issue form) or 'Name: value' (plain text)."""
    parts = sections(body)
    for name in names:
        key = name.lower()
        if parts.get(key):
            return parts[key].strip()
    for name in names:
        pattern = re.compile(rf"^{re.escape(name)}\s*:\s*(.+)$", re.I | re.M)
        match = pattern.search(body)
        if match:
            return match.group(1).strip()
    return ""


def clean(text: str, limit: int | None = None) -> str:
    """Drop markdown images, links and bare URLs so a label stays a label."""
    text = MD_IMAGE_RE.sub(" ", text)
    text = MD_LINK_RE.sub(r"\1", text)
    text = URL_ANY_RE.sub(" ", text)
    text = re.sub(r"[`*_]+|^#+\s*", "", text)
    text = re.sub(r"\s+", " ", text).strip(" -·•\t")
    if limit is not None and len(text) > limit:
        cut = text[:limit].rsplit(" ", 1)[0].rstrip(",.;:")
        text = cut or text[:limit]
    return text


def slugify(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug[:48].strip("-") or "photo"


def escape(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
    )


def download(url: str) -> bytes:
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "humble-brothers-club-gallery", "Accept": "image/*,*/*"},
    )
    with urllib.request.urlopen(request, timeout=60) as response:
        data = response.read()
    if len(data) > 20 * 1024 * 1024:
        fail("That photo is larger than 20 MB. Please send a smaller copy.")
    return data


def main() -> None:
    try:
        from PIL import Image, ImageOps
    except ImportError:
        fail("Pillow is missing on the runner; check the workflow's pip step.")

    title = os.environ.get("ISSUE_TITLE", "").strip()
    body = os.environ.get("ISSUE_BODY", "") or ""
    association = os.environ.get("ISSUE_AUTHOR_ASSOCIATION", "").strip().upper()

    if association not in ALLOWED_ASSOCIATIONS:
        fail("This issue was opened by someone without access to the club's repository, so nothing was published.")

    if not DATA_FILE.exists():
        fail("gallery-data.js was not found in this checkout.")

    clean_title = re.sub(r"^\s*\[photo\]\s*", "", title, flags=re.I).strip()
    caption = clean(field(body, "Caption", "What happened") or "") or clean_title or "A day with Humble Brothers' Club, Ikirun."
    label = clean(field(body, "Short label", "Label") or "", 80) or clean_title[:80] or "Humble Brothers' Club"
    urls = URL_RE.findall(body)
    if not urls:
        fail("No photo was found in this issue. Drag the photo into the box and submit again.")

    url = urls[0].rstrip(".,);]")
    slug = slugify(label or clean_title or "club-photo")

    source = DATA_FILE.read_text(encoding="utf-8")
    if f'assets/gallery/{slug}-full.webp' in source:
        fail(f"A photo named “{slug}” is already in the gallery, so nothing was added.")
    # The workflow also runs when an issue is edited; that must not add the same
    # photo twice if the label changed between submissions.
    if json.dumps(caption, ensure_ascii=False) in source:
        fail("This photo is already in the gallery, so nothing was added.")

    try:
        data = download(url)
        image = Image.open(io.BytesIO(data))
        image.load()
        # Phone cameras store the sensor reading plus an EXIF Orientation tag
        # instead of rotating the pixels, so apply that rotation before the
        # WebP conversion or portrait photos arrive lying on their side.
        image = ImageOps.exif_transpose(image)
        image = image.convert("RGB")
    except Exception as exc:  # noqa: BLE001 - report anything to the issue
        fail(f"The photo could not be read ({type(exc).__name__}). Try posting it again as a JPG or PNG.")

    GALLERY_DIR.mkdir(parents=True, exist_ok=True)
    image.save(GALLERY_DIR / f"{slug}.jpg", quality=88, optimize=True)

    full = image.copy()
    if full.width > MAX_WIDTH:
        height = round(full.height * MAX_WIDTH / full.width)
        full = full.resize((MAX_WIDTH, height), Image.LANCZOS)
    full.save(GALLERY_DIR / f"{slug}-full.webp", "WEBP", quality=78, method=6)

    small = image.copy()
    if small.width > SMALL_WIDTH:
        height = round(small.height * SMALL_WIDTH / small.width)
        small = small.resize((SMALL_WIDTH, height), Image.LANCZOS)
    small.save(GALLERY_DIR / f"{slug}-480.webp", "WEBP", quality=72, method=6)


    full_path = f"assets/gallery/{slug}-full.webp"
    small_path = f"assets/gallery/{slug}-480.webp"
    alt = escape(label)
    html = (
        f'<img src="{full_path}" '
        f'srcset="{small_path} {min(image.width, SMALL_WIDTH)}w, {full_path} {full.width}w" '
        f'sizes="{SIZES}" alt="{alt}" loading="lazy">'
        f'<span class="g-cap"><svg aria-hidden="true"><use href="#i-expand"/></svg>{escape(label)}</span>'
    )
    entry = {
        "cls": "g-item reveal",
        "cat": "events",
        "cap": caption,
        "html": html,
    }
    block = " {\n" + "".join(
        f"  {json.dumps(key, ensure_ascii=False)}: {json.dumps(value, ensure_ascii=False)},\n"
        for key, value in entry.items()
    ) + " },\n"

    marker = "window.HBC_GALLERY = [\n"
    index = source.find(marker)
    if index < 0:
        fail("gallery-data.js does not look like the expected array; nothing was added.")
    updated = source[: index + len(marker)] + block + source[index + len(marker) :]
    DATA_FILE.write_text(updated, encoding="utf-8")

    print(f"Added {slug} with the label “{label}”.")
    write_outputs(
        added="true",
        label=label.replace("\n", " "),
        message=(
            f"Thank you — this photo is now in the gallery as “{label}”. "
            "The site updates within a minute."
        ),
    )


if __name__ == "__main__":
    main()
