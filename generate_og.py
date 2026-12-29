"""
Generate the static og-image.png — 1200x630 PNG in the site style (brand.css).
Run locally after changing the copy or the metric count; commit the PNG.

    python generate_og.py

Draws directly with Pillow, fonts come from /fonts (see og_brand.py).
"""
from PIL import Image, ImageDraw
import os
from og_brand import (BG, PANEL, CHIP, CHIP_LINE, VIOLET, BLUE, LAVENDER, TEXT, MUTED,
                      draw_text, text_width, logo_mark)

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'og-image.png')
W, H = 1200, 630
SS = 2  # рисуем в 2 раза крупнее и уменьшаем — ровные края


def main():
    img = Image.new('RGB', (W * SS, H * SS), BG)
    d = ImageDraw.Draw(img)
    s = lambda v: int(round(v * SS))
    pad = 72

    # Brand row
    logo_mark(d, s(pad), s(56), s(56))
    draw_text(d, (s(pad + 72), s(66)), 'MetricsTree', s(34), TEXT, weight=700)

    # Headline — узкий заглавный, как h1 на сайте
    draw_text(d, (s(pad), s(156)), 'PRODUCT METRICS', s(116), TEXT, kind='head', weight=900)
    draw_text(d, (s(pad), s(264)), 'CALCULATOR', s(116), VIOLET, kind='head', weight=900)

    # Subline
    draw_text(d, (s(pad), s(418)), '69 metrics with formulas, industry benchmarks and a plain verdict', s(30), LAVENDER)

    # Metric chips
    x, y = pad, 482
    for name in ('LTV', 'CAC', 'MRR', 'NRR', 'Churn', 'Runway', 'Rule of 40'):
        w = text_width(d, name, s(24), weight=700) / SS + 40
        d.rounded_rectangle([s(x), s(y), s(x + w), s(y + 46)], radius=s(23), fill=CHIP, outline=CHIP_LINE, width=s(1.5))
        draw_text(d, (s(x + 20), s(y + 8)), name, s(24), LAVENDER, weight=700)
        x += w + 10

    # Right card — пример результата
    cx, cy, cw, ch = 852, 132, 276, 262
    d.rounded_rectangle([s(cx), s(cy), s(cx + cw), s(cy + ch)], radius=s(24), fill=BLUE)
    draw_text(d, (s(cx + 26), s(cy + 22)), 'LTV : CAC', s(22), LAVENDER, weight=700)
    draw_text(d, (s(cx + 26), s(cy + 44)), '4.0X', s(104), TEXT, kind='head', weight=900)
    for i, (h, col) in enumerate(((26, LAVENDER), (42, LAVENDER), (34, LAVENDER), (58, TEXT))):
        bx = cx + 26 + i * 58
        d.rounded_rectangle([s(bx), s(cy + ch - 24 - h), s(bx + 46), s(cy + ch - 24)], radius=s(6), fill=col)

    # Footer
    draw_text(d, (s(pad), s(H - 64)), 'metrics.rodion.uz', s(26), TEXT, weight=700)
    tag = 'Free · no signup · RU · EN · UZ'
    tw = text_width(d, tag, s(24)) / SS
    draw_text(d, (s(W - pad - tw), s(H - 62)), tag, s(24), MUTED)

    img = img.resize((W, H), Image.LANCZOS)
    img.save(OUT, 'PNG', optimize=True)
    print(f'OK  {OUT}  ({os.path.getsize(OUT) / 1024:.1f} KB, {W}x{H})')


if __name__ == '__main__':
    main()
