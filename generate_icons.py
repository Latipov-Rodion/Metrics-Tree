"""
Generate PWA / Apple-touch icons and favicon.ico — the bar-chart mark from
favicon.svg on the site background (colors: og_brand.py). Run once locally; commit the resulting PNGs.

    python generate_icons.py

Produces (at repo root):
  icon-192.png         — PWA manifest icon (any + maskable)
  icon-512.png         — PWA manifest icon (any + maskable)
  apple-touch-icon.png — 180x180 for iOS home screen
  favicon.ico          — 16/32/48 for old browsers

No external SVG converter needed — drawn directly with Pillow.
"""
from PIL import Image, ImageDraw
import os
from og_brand import BG as BRAND_BG, logo_mark

ROOT = os.path.dirname(__file__)

BG = BRAND_BG + (255,)


def render(size):
    """Render the icon at the given square size."""
    # Draw at 1024 then downscale for crisp edges.
    S = 1024
    img = Image.new('RGBA', (S, S), BG)
    d = ImageDraw.Draw(img)
    # Знак — как favicon.svg, внутри безопасной зоны maskable-иконки (центр ~80%).
    pad = 152
    logo_mark(d, pad, pad, S - 2 * pad)
    if size != S:
        img = img.resize((size, size), Image.LANCZOS)
    return img


def main():
    targets = {
        'icon-192.png': 192,
        'icon-512.png': 512,
        'apple-touch-icon.png': 180,
    }
    for name, size in targets.items():
        out = os.path.join(ROOT, name)
        render(size).save(out, 'PNG')
        print(f'  wrote {name} ({size}x{size})')

    # Multi-resolution favicon.ico (index.html references /favicon.ico): знак во весь
    # квадрат, без полей maskable-иконки, иначе в 16 px он неразличим.
    S = 512
    ico = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    logo_mark(ImageDraw.Draw(ico), 0, 0, S)
    ico.resize((256, 256), Image.LANCZOS).save(os.path.join(ROOT, 'favicon.ico'),
                                               sizes=[(16, 16), (32, 32), (48, 48)])
    print('  wrote favicon.ico (16/32/48)')


if __name__ == '__main__':
    main()
