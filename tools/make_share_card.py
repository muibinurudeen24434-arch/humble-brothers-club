#!/usr/bin/env python3
"""Render the club's social share card (1200x630) for the tenth anniversary.

Matches the site palette: navy field, antique gold, ivory type, and the
official emblem on a gold ring at the right.

    python tools/make_share_card.py            # writes og-anniversary.jpg
    python tools/make_share_card.py --preview  # also writes a PNG for checking
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

try:
    from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont, ImageOps
except ImportError:  # pragma: no cover
    sys.exit("Pillow is required: pip install Pillow")

ROOT = Path(__file__).resolve().parent.parent
EMBLEM = ROOT / "assets" / "emblems" / "club-emblem-640.webp"
OUT = ROOT / "og-anniversary.jpg"

W, H = 1200, 630
INK = (7, 22, 35)
DEEP = (11, 31, 51)
BLUE = (18, 59, 94)
GOLD = (200, 162, 74)
GOLD_PALE = (234, 217, 174)
WHITE = (255, 255, 255)

FONT_DIR = Path("C:/Windows/Fonts")


def font(names: list[str], size: int) -> ImageFont.FreeTypeFont:
    for name in names:
        path = FONT_DIR / name
        if path.exists():
            return ImageFont.truetype(str(path), size)
    return ImageFont.load_default(size)


SERIF_BOLD = ["georgiab.ttf", "timesbd.ttf", "BOOKOSB.TTF"]
SERIF_ITALIC = ["georgiai.ttf", "timesi.ttf", "BOOKOSI.TTF"]
SANS = ["segoeui.ttf", "calibri.ttf", "arial.ttf"]
SANS_BOLD = ["segoeuib.ttf", "calibrib.ttf", "arialbd.ttf"]


def background() -> Image.Image:
    """Diagonal navy-to-blue field, darker at the left edge."""
    img = Image.new("RGB", (W, H), INK)
    px = img.load()
    for x in range(W):
        t = x / (W - 1)
        eased = t ** 0.85
        r = round(INK[0] + (BLUE[0] - INK[0]) * eased)
        g = round(INK[1] + (BLUE[1] - INK[1]) * eased)
        b = round(INK[2] + (BLUE[2] - INK[2]) * eased)
        for y in range(H):
            v = y / (H - 1)
            shade = 1.0 - 0.22 * abs(v - 0.42) * 2
            px[x, y] = (
                max(0, min(255, round(r * shade))),
                max(0, min(255, round(g * shade))),
                max(0, min(255, round(b * shade))),
            )
    return img


def tracked_text(draw, xy, text, fnt, fill, tracking=0.0, anchor_left=True):
    """Draw letter-spaced text; returns the width used."""
    x, y = xy
    if not anchor_left:
        total = sum(fnt.getlength(c) + tracking for c in text) - tracking
        x -= total / 2
    for ch in text:
        draw.text((x, y), ch, font=fnt, fill=fill, anchor="ls")
        x += fnt.getlength(ch) + tracking
    return x - xy[0]


def fit_font(names, text, max_width, start, floor=24):
    size = start
    while size > floor:
        f = font(names, size)
        if f.getlength(text) <= max_width:
            return f
        size -= 2
    return font(names, floor)


def emblem_layer(size: int) -> Image.Image:
    """The seal, cropped to its disc and masked round.

    The source webp is an opaque white square, so the artwork is flattened,
    trimmed to the pixels that differ from white, and given a circular alpha
    mask (drawn at 4x and downsampled so the edge is smooth).
    """
    art = Image.open(EMBLEM)
    flat = Image.alpha_composite(
        Image.new("RGBA", art.size, (255, 255, 255, 255)), art.convert("RGBA")
    ).convert("RGB")

    diff = ImageChops.difference(flat, Image.new("RGB", flat.size, (255, 255, 255)))
    box = diff.convert("L").point(lambda v: 255 if v > 18 else 0).getbbox()
    if box:
        flat = flat.crop(box)

    scale = 4
    big = flat.resize((size * scale, size * scale), Image.LANCZOS).convert("RGBA")
    mask = Image.new("L", big.size, 0)
    ImageDraw.Draw(mask).ellipse([0, 0, big.size[0] - 1, big.size[1] - 1], fill=255)
    big.putalpha(mask)
    return big.resize((size, size), Image.LANCZOS)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--preview", action="store_true", help="also write a PNG")
    args = parser.parse_args()

    if not EMBLEM.exists():
        sys.exit(f"emblem not found: {EMBLEM}")

    img = background().convert("RGBA")
    draw = ImageDraw.Draw(img)

    # ---- emblem: soft glow, gold ring, artwork -------------------------------
    em = emblem_layer(300)
    cx, cy = 902, H // 2 - 6
    left, top = cx - em.width // 2, cy - em.height // 2

    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(glow).ellipse(
        [left - 26, top - 26, left + em.width + 26, top + em.height + 26],
        fill=(200, 162, 74, 46),
    )
    img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(26)))
    draw = ImageDraw.Draw(img)

    inset = 14
    ring = [left - inset, top - inset, left + em.width + inset, top + em.height + inset]
    draw.ellipse(ring, outline=GOLD, width=3)
    img.paste(em, (left, top), em)
    draw = ImageDraw.Draw(img)

    # ---- copy ---------------------------------------------------------------
    x = 84
    eyebrow = font(SANS_BOLD, 19)
    tracked_text(draw, (x, 150), "IKIRUN · OSUN STATE · NIGERIA", eyebrow, GOLD, 5.2)

    title_lines = ["A Decade of", "Brotherhood"]
    title_font = fit_font(SERIF_BOLD, "Brotherhood", 560, 76)
    draw.text((x, 210), title_lines[0], font=title_font, fill=WHITE, anchor="ls")
    draw.text((x, 210 + 78), title_lines[1], font=title_font, fill=WHITE, anchor="ls")

    sub = font(SERIF_ITALIC, 31)
    draw.text(
        (x, 336),
        "Humble Brothers' Club  ·  2016 – 2026",
        font=sub,
        fill=GOLD_PALE,
        anchor="ls",
    )

    draw.line([(x, 372), (x + 118, 372)], fill=GOLD, width=2)

    motto = font(SERIF_ITALIC, 29)
    draw.text((x, 418), "\u201cHumble, Progress, humble, ko ni baje.\u201d", font=motto, fill=(255, 255, 255, 220), anchor="ls")

    footer = font(SANS, 18)
    tracked_text(draw, (x, 552), "TENTH ANNIVERSARY  ·  30 OCTOBER 2026", footer, (255, 255, 255, 150), 3.4)

    # ---- hairline frame -----------------------------------------------------
    draw.rectangle([26, 26, W - 27, H - 27], outline=(200, 162, 74, 58), width=1)

    out = img.convert("RGB")
    out.save(OUT, "JPEG", quality=88, optimize=True, progressive=True)
    print(f"wrote {OUT.relative_to(ROOT)}  {out.size[0]}x{out.size[1]}  {OUT.stat().st_size // 1024} KB")

    if args.preview:
        preview = OUT.with_suffix(".png")
        out.save(preview)
        print(f"wrote {preview.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
