"""Render square favicons from the club emblem.

Google shows a square icon only (PNG/ICO, >48x48 recommended), so the WebP
emblem is cropped to its artwork, padded slightly, and flattened onto the
club's navy so the icon reads on light and dark browser chrome.

Usage: python tools/make_favicons.py
"""

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / "assets" / "emblems" / "club-emblem-640.webp"
NAVY = (11, 31, 51, 255)  # #0B1F33


def load_artwork() -> Image.Image:
    img = Image.open(SOURCE).convert("RGBA")
    # Crop to the visible artwork, ignoring the emblem's transparent margin.
    bbox = img.split()[3].getbbox() or img.getbbox()
    return img.crop(bbox)


def square(img: Image.Image, size: int, padding: float = 0.04) -> Image.Image:
    inner = max(1, round(size * (1 - 2 * padding)))
    art = img.copy()
    art.thumbnail((inner, inner), Image.LANCZOS)
    canvas = Image.new("RGBA", (size, size), NAVY)
    canvas.alpha_composite(art, ((size - art.width) // 2, (size - art.height) // 2))
    return canvas


def main() -> None:
    art = load_artwork()
    print(f"source artwork: {art.width}x{art.height}")

    outputs = {
        ROOT / "favicon-48.png": 48,
        ROOT / "favicon-192.png": 192,
        ROOT / "favicon-512.png": 512,
        ROOT / "apple-touch-icon.png": 180,
    }
    rendered = {}
    for path, size in outputs.items():
        icon = square(art, size)
        icon.save(path, "PNG", optimize=True)
        rendered[size] = icon
        print(f"{path.name}: {size}x{size} ({path.stat().st_size} bytes)")

    rendered[512].save(
        ROOT / "favicon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48)],
    )
    ico = ROOT / "favicon.ico"
    print(f"{ico.name}: multi-size ICO ({ico.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
