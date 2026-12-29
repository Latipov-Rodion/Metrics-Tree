"""
Общие цвета и шрифты для картинок сайта (og-image, иконки, обложки блога).
Стиль — как у сайта: /brand.css (вариант 9 rodion.uz). Шрифты берём из /fonts,
те же вариативные woff2, что грузит сайт; Pillow читает их напрямую.

Латиница и кириллица лежат в разных файлах-подмножествах, поэтому текст
рисуется кусками: каждый кусок своим файлом (см. draw_text / text_width).
"""
from PIL import ImageFont
import os

ROOT = os.path.dirname(os.path.abspath(__file__))

BG = (8, 7, 15)             # #08070f — фон
PANEL = (16, 14, 38)        # #100e26 — тёмные блоки
CHIP = (28, 25, 64)         # #1c1940 — чипы
CHIP_LINE = (42, 37, 96)    # #2a2560
VIOLET = (124, 92, 255)     # #7c5cff — акцент
BLUE = (47, 75, 255)        # #2f4bff
LAVENDER = (207, 211, 255)  # #cfd3ff
TEXT = (255, 255, 255)
MUTED = (150, 152, 190)

_FILES = {
    ('text', 'latin'): 'sofia-sans-latin.woff2',
    ('text', 'cyr'): 'sofia-sans-cyrillic.woff2',
    ('head', 'latin'): 'sofia-sans-xcond-latin.woff2',
    ('head', 'cyr'): 'sofia-sans-xcond-cyrillic.woff2',
}
_cache = {}


def _font(kind, script, size, weight):
    key = (kind, script, size, weight)
    if key not in _cache:
        f = ImageFont.truetype(os.path.join(ROOT, 'fonts', _FILES[(kind, script)]), size)
        f.set_variation_by_axes([weight])
        _cache[key] = f
    return _cache[key]


def _is_cyr(ch):
    return '\u0400' <= ch <= '\u04ff' or ch == '\u2116'


def _runs(text):
    """Разбить строку на куски одной письменности; пробелы и знаки идут с соседом."""
    runs, cur, cur_script = [], '', 'latin'
    for ch in text:
        script = 'cyr' if _is_cyr(ch) else ('latin' if ch.isalnum() else None)
        if script and script != cur_script and cur.strip():
            runs.append((cur, cur_script))
            cur = ''
        if script:
            cur_script = script
        cur += ch
    if cur:
        runs.append((cur, cur_script))
    return runs


def text_width(draw, text, size, kind='text', weight=400):
    return sum(draw.textlength(part, font=_font(kind, script, size, weight)) for part, script in _runs(text))


def draw_text(draw, xy, text, size, fill, kind='text', weight=400):
    """Нарисовать строку (латиница + кириллица), вернуть её ширину."""
    x, y = xy
    x0 = x
    for part, script in _runs(text):
        f = _font(kind, script, size, weight)
        draw.text((x, y), part, fill=fill, font=f)
        x += draw.textlength(part, font=f)
    return x - x0


def wrap(draw, text, size, max_w, kind='text', weight=400):
    lines, cur = [], ''
    for word in text.split():
        trial = (cur + ' ' + word).strip()
        if text_width(draw, trial, size, kind, weight) <= max_w:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = word
    if cur:
        lines.append(cur)
    return lines


def logo_mark(draw, x, y, s, bg=PANEL):
    """Знак MetricsTree: три столбика на тёмной плитке (как favicon.svg), s — сторона."""
    k = s / 64.0
    draw.rounded_rectangle([x, y, x + s, y + s], radius=14 * k, fill=bg)
    for bx, top, col in ((14, 28, BLUE), (27, 18, VIOLET), (40, 36, LAVENDER)):
        draw.rounded_rectangle([x + bx * k, y + top * k, x + (bx + 10) * k, y + 48 * k], radius=2 * k, fill=col)
    draw.rounded_rectangle([x + 10 * k, y + 50 * k, x + 54 * k, y + 52 * k], radius=1 * k, fill=CHIP_LINE)
