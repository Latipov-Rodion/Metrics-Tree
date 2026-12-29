"""
Generate per-post Open Graph images for the blog (1200x630), so each post gets
a branded share card with its own title instead of the generic og-image.png.

    python generate_blog_og.py

Reads the `title:` frontmatter from blog-src/*.md (RU), blog-src/en/*.md (EN) and
blog-src/uz/*.md (UZ) and writes:
  blog-og/<slug>.png        — RU posts  → used as og:image for /blog/<slug>
  blog-og/en/<slug>.png      — EN posts  → used as og:image for /en/blog/<slug>

  blog-og/uz/<slug>.png      — UZ posts  → used as og:image for /uz/blog/<slug>

build-blog.mjs picks these up automatically when present. Colors and fonts: og_brand.py.
"""
from PIL import Image, ImageDraw
import os, re
from og_brand import BG, VIOLET, LAVENDER, TEXT, MUTED, draw_text, wrap, logo_mark

ROOT = os.path.dirname(os.path.abspath(__file__))
W, H = 1200, 630
SS = 2  # рисуем в 2 раза крупнее и уменьшаем — ровные края
LABEL = {'ru': 'Гайд по продуктовым метрикам', 'en': 'Product metrics guide', 'uz': 'Mahsulot metrikalari bo‘yicha qo‘llanma'}


def parse_title(path):
    with open(path, encoding='utf-8') as fh:
        txt = fh.read()
    m = re.search(r'^title:\s*(.+)$', txt, re.M)
    return m.group(1).strip() if m else None


def render(title, lang):
    img = Image.new('RGB', (W * SS, H * SS), BG)
    d = ImageDraw.Draw(img)
    s = lambda v: int(round(v * SS))
    pad = 80

    d.rectangle([0, 0, s(12), s(H)], fill=VIOLET)                 # left accent stripe
    logo_mark(d, s(pad), s(56), s(48))
    draw_text(d, (s(pad + 62), s(64)), 'MetricsTree', s(30), TEXT, weight=700)

    # Заголовок статьи — узкий заглавный, как h1 на сайте
    up = title.upper()
    size = 92 if len(up) <= 46 else 78 if len(up) <= 72 else 64
    lines = wrap(d, up, s(size), s(W - 2 * pad), kind='head', weight=900)[:4]
    y = 170
    for ln in lines:
        draw_text(d, (s(pad), s(y)), ln, s(size), TEXT, kind='head', weight=900)
        y += size + 4

    draw_text(d, (s(pad), s(H - 88)), 'metrics.rodion.uz', s(30), LAVENDER, weight=700)
    draw_text(d, (s(pad), s(H - 48)), LABEL[lang], s(24), MUTED)
    return img.resize((W, H), Image.LANCZOS)


def main():
    out = os.path.join(ROOT, 'blog-og')
    n = 0
    for lang in ('ru', 'en', 'uz'):
        src = os.path.join(ROOT, 'blog-src') if lang == 'ru' else os.path.join(ROOT, 'blog-src', lang)
        dest_dir = out if lang == 'ru' else os.path.join(out, lang)
        if not os.path.isdir(src):
            continue
        os.makedirs(dest_dir, exist_ok=True)
        for f in sorted(os.listdir(src)):
            if not f.endswith('.md'):
                continue
            title = parse_title(os.path.join(src, f))
            if not title:
                continue
            render(title, lang).save(os.path.join(dest_dir, f[:-3] + '.png'), 'PNG', optimize=True)
            n += 1
    print(f'  generated {n} blog OG images → /blog-og/')


if __name__ == '__main__':
    main()
