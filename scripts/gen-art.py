#!/usr/bin/env python3
"""Generate Monster Scope pixel art: pack icon, item icon, UI icons, particles, thumbnail."""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
BP = ROOT / "packs" / "BP"
RP = ROOT / "packs" / "RP"
ART = ROOT / "art"
ITEM_DIR = RP / "textures" / "items"
UI_DIR = RP / "textures" / "ui"
PARTICLE_DIR = RP / "textures" / "particle"

CLEAR = (0, 0, 0, 0)
OUTLINE = (6, 9, 20, 255)
NAVY_DARK = (10, 15, 32, 255)
NAVY = (16, 24, 48, 255)
NAVY_LIGHT = (26, 38, 72, 255)
INDIGO = (42, 48, 98, 255)
BORDER_GOLD = (146, 102, 38, 255)
GOLD = (232, 182, 74, 255)
GOLD_HI = (255, 226, 126, 255)
GOLD_DARK = (126, 82, 26, 255)
PURPLE = (139, 92, 246, 255)
PURPLE_DARK = (66, 38, 128, 255)
PURPLE_LIGHT = (201, 178, 255, 255)
CYAN = (98, 230, 255, 255)
CYAN_DARK = (34, 126, 158, 255)
CYAN_DEEP = (18, 68, 94, 255)
WHITE = (246, 252, 255, 255)
GRAY = (140, 156, 182, 255)
GRAY_DARK = (66, 76, 98, 255)
RED = (240, 74, 84, 255)
RED_DARK = (118, 28, 44, 255)
ORANGE = (255, 142, 62, 255)
GREEN = (96, 224, 132, 255)
GREEN_DARK = (34, 112, 68, 255)
AMBER = (255, 196, 92, 255)
AMBER_DARK = (132, 82, 26, 255)
STEEL = (188, 204, 226, 255)
BROWN = (104, 58, 28, 255)
BROWN_LIGHT = (146, 88, 42, 255)

FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_JP = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"

QUESTION = [
    "01110",
    "10001",
    "00001",
    "00010",
    "00100",
    "00100",
    "00000",
    "00100",
]


def rounded_rect_mask(size: int, radius: int) -> Image.Image:
    mask = Image.new("L", (size, size), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, size - 1, size - 1), radius=radius, fill=255
    )
    return mask


def make_pack_icon_32() -> Image.Image:
    size = 32
    img = Image.new("RGBA", (size, size), CLEAR)
    d = ImageDraw.Draw(img)

    # Rounded viewfinder tile.
    d.rounded_rectangle((1, 1, 30, 30), radius=4, fill=OUTLINE)
    d.rounded_rectangle((2, 2, 29, 29), radius=3, fill=NAVY_DARK)
    d.rounded_rectangle((3, 3, 28, 28), radius=3, fill=NAVY)
    d.rounded_rectangle((4, 4, 27, 27), radius=2, outline=BORDER_GOLD, width=1)
    d.rounded_rectangle((6, 6, 25, 25), radius=2, fill=(12, 19, 40, 255))

    # Corner viewfinder brackets.
    for (x0, y0, dx, dy) in ((4, 4, 1, 1), (27, 4, -1, 1), (4, 27, 1, -1), (27, 27, -1, -1)):
        for k in range(4):
            px = x0 + dx * k
            py = y0
            if 0 <= px < 32 and 0 <= py < 32:
                img.putpixel((px, py), CYAN)
            px = x0
            py = y0 + dy * k
            if 0 <= px < 32 and 0 <= py < 32:
                img.putpixel((px, py), CYAN)

    # Scanner reticle ring (gold) around the monster eye.
    cx, cy = 15.5, 15.5
    for y in range(32):
        for x in range(32):
            dist = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if 10.0 <= dist <= 11.6:
                img.putpixel((x, y), GOLD if dist < 11.1 else GOLD_DARK)
            elif 9.2 <= dist < 10.0:
                img.putpixel((x, y), OUTLINE)

    # Reticle ticks at cardinal directions.
    for (x0, y0, x1, y1) in (
        (15, 2, 16, 4),
        (15, 27, 16, 29),
        (2, 15, 4, 16),
        (27, 15, 29, 16),
    ):
        d.rectangle((x0, y0, x1, y1), fill=GOLD_HI)

    # Monster eye: violet sclera, cyan iris, vertical slit pupil.
    for y in range(32):
        for x in range(32):
            dx = (x + 0.5 - cx) / 8.6
            dy = (y + 0.5 - cy) / 5.6
            r = dx * dx + dy * dy
            if r <= 1.0:
                img.putpixel((x, y), PURPLE_DARK if r > 0.78 else PURPLE)
            if r <= 0.74:
                img.putpixel((x, y), PURPLE_LIGHT if r > 0.58 else PURPLE)
            # iris
            di = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if di <= 4.1:
                img.putpixel((x, y), CYAN_DARK if di > 3.2 else CYAN)
            if di <= 2.1:
                img.putpixel((x, y), CYAN)
            # pupil
            if abs(x + 0.5 - cx) <= 0.95 and abs(y + 0.5 - cy) <= 3.6:
                img.putpixel((x, y), OUTLINE)
            # eye shine
            if (x, y) in ((13, 12), (14, 12), (13, 13)):
                img.putpixel((x, y), WHITE)

    # Tiny fangs under the eye.
    for x in (11, 12, 19, 20):
        img.putpixel((x, 22), WHITE)
        img.putpixel((x, 23), (214, 224, 240, 255))
    img.putpixel((11, 24), (180, 192, 214, 255))
    img.putpixel((20, 24), (180, 192, 214, 255))

    # Sparkles.
    for (sx, sy, color) in ((25, 7, CYAN), (6, 24, GOLD_HI), (25, 24, PURPLE_LIGHT)):
        img.putpixel((sx, sy), color)
        for ox, oy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if 0 <= sx + ox < 32 and 0 <= sy + oy < 32:
                img.putpixel((sx + ox, sy + oy), color if (ox == 0 or oy == 0) else color)

    return img


def make_item_sprite_16() -> Image.Image:
    img = Image.new("RGBA", (16, 16), CLEAR)
    px = img.load()

    def setp(x: int, y: int, c) -> None:
        if 0 <= x < 16 and 0 <= y < 16:
            px[x, y] = c

    def rect(x0: int, y0: int, x1: int, y1: int, c) -> None:
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                setp(x, y, c)

    # Handheld viewfinder body.
    rect(2, 2, 13, 11, OUTLINE)
    # rounded corners
    for (x, y) in ((2, 2), (13, 2), (2, 11), (13, 11)):
        setp(x, y, CLEAR)
    rect(3, 3, 12, 10, GOLD_DARK)
    rect(4, 4, 11, 9, NAVY)
    # gold frame corners
    for (x, y) in ((3, 3), (12, 3), (3, 10), (12, 10)):
        setp(x, y, GOLD_HI)
    setp(4, 3, GOLD)
    setp(11, 3, GOLD)
    setp(4, 10, GOLD)
    setp(11, 10, GOLD)
    setp(3, 4, GOLD)
    setp(12, 4, GOLD)
    setp(3, 9, GOLD)
    setp(12, 9, GOLD)

    # Purple monster-eye lens.
    cx, cy = 7.5, 6.5
    for y in range(2, 12):
        for x in range(2, 14):
            dist = math.hypot(x + 0.5 - cx, y + 0.5 - cy)
            if dist <= 3.65:
                setp(x, y, OUTLINE)
            if dist <= 3.05:
                setp(x, y, PURPLE_DARK)
            if dist <= 2.45:
                setp(x, y, PURPLE)
            if dist <= 1.85:
                setp(x, y, CYAN_DARK)
            if dist <= 1.3:
                setp(x, y, CYAN)
            if abs(x + 0.5 - cx) <= 0.55 and abs(y + 0.5 - cy) <= 2.1:
                setp(x, y, OUTLINE)
            if (x, y) in ((6, 5), (6, 6)):
                setp(x, y, WHITE)

    # Indicator LED and handle.
    setp(11, 9, CYAN)
    setp(10, 9, GOLD)
    rect(5, 12, 10, 15, OUTLINE)
    rect(6, 12, 9, 15, BROWN)
    rect(6, 12, 7, 15, BROWN_LIGHT)
    setp(6, 14, GOLD_HI)
    setp(9, 14, GOLD_DARK)
    # Sparkle on the upper right.
    for (x, y, c) in ((14, 1, CYAN), (15, 1, CYAN), (14, 2, CYAN), (14, 0, CYAN), (13, 1, CYAN_DARK), (15, 2, CYAN_DARK)):
        setp(x, y, c)
    return img

def badge_base(edge: tuple[int, int, int, int], inner: tuple[int, int, int, int]) -> Image.Image:
    img = Image.new("RGBA", (32, 32), CLEAR)
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((1, 1, 30, 30), radius=7, fill=OUTLINE)
    d.rounded_rectangle((2, 2, 29, 29), radius=6, fill=edge)
    d.rounded_rectangle((4, 4, 27, 27), radius=5, fill=NAVY_DARK)
    d.rounded_rectangle((6, 6, 25, 25), radius=4, fill=inner)
    return img


def make_icon_boss() -> Image.Image:
    img = badge_base(GOLD, (30, 20, 48, 255))
    px = img.load()

    def setp(x: int, y: int, c) -> None:
        if 0 <= x < 32 and 0 <= y < 32:
            px[x, y] = c

    # Crown.
    for y in range(10, 17):
        for x in range(7, 25):
            if 9 + abs(x - 15) * 0.55 <= y or y >= 14:
                if 8 <= x <= 24 and 10 <= y <= 21:
                    setp(x, y, GOLD)
    # points
    for tx in (8, 15, 22):
        for y in range(8, 15):
            w = max(0, (14 - y) // 3)
            for x in range(tx - w, tx + w + 1):
                setp(x, y, GOLD_HI if y < 11 else GOLD)
    # crown band
    for x in range(8, 25):
        for y in range(18, 22):
            setp(x, y, GOLD_HI if y == 18 else GOLD_DARK)
    # jewels
    for (x, y) in ((11, 19), (20, 19), (15, 15)):
        setp(x, y, RED)
        setp(x + 1, y, RED)
        setp(x, y + 1, RED_DARK)
        setp(x + 1, y + 1, RED_DARK)
    setp(15, 16, WHITE)
    # purple cushion line
    for x in range(10, 23):
        setp(x, 24, PURPLE)
    return img


def make_icon_hostile() -> Image.Image:
    img = badge_base(RED_DARK, (44, 18, 28, 255))
    px = img.load()

    def setp(x: int, y: int, c) -> None:
        if 0 <= x < 32 and 0 <= y < 32:
            px[x, y] = c

    # Three red claw slashes.
    for offset, start_x in ((0, 8), (5, 12), (10, 16)):
        for i in range(15):
            x = start_x + i
            y = 8 + i - offset // 2
            if 6 <= x <= 25 and 6 <= y <= 25:
                setp(x, y, RED)
                setp(x + 1, y, RED)
                if i < 2 or i > 12:
                    setp(x, y, ORANGE)
                    setp(x + 1, y, ORANGE)
                if i in (6, 7, 8):
                    setp(x, y, WHITE)
    return img


def make_icon_neutral() -> Image.Image:
    img = badge_base(AMBER, (40, 28, 16, 255))
    px = img.load()

    def setp(x: int, y: int, c) -> None:
        if 0 <= x < 32 and 0 <= y < 32:
            px[x, y] = c

    # Shield silhouette.
    for y in range(7, 25):
        if y <= 13:
            width = 8
        else:
            width = max(0, 8 - int((y - 13) * 0.75))
        for x in range(16 - width, 16 + width):
            edge = x in (16 - width, 16 + width - 1) or y == 7 or y == 24
            setp(x, y, OUTLINE if edge else AMBER)
    for y in range(9, 23):
        if y <= 13:
            width = 6
        else:
            width = max(0, 6 - int((y - 13) * 0.7))
        for x in range(16 - width, 16 + width):
            setp(x, y, AMBER if abs(x - 15.5) < 4 else GOLD_DARK)
    # Center star.
    for (x, y) in (
        (15, 11), (16, 11),
        (15, 12), (16, 12), (14, 12), (17, 12),
        (15, 13), (16, 13),
        (13, 14), (14, 14), (15, 14), (16, 14), (17, 14), (18, 14),
        (15, 15), (16, 15), (14, 15), (17, 15),
        (14, 16), (17, 16), (13, 17), (18, 17),
    ):
        setp(x, y, WHITE if y <= 12 else GOLD_HI)
    return img


def make_icon_passive() -> Image.Image:
    img = badge_base(GREEN_DARK, (16, 42, 28, 255))
    px = img.load()

    def setp(x: int, y: int, c) -> None:
        if 0 <= x < 32 and 0 <= y < 32:
            px[x, y] = c

    # Stem.
    for y in range(15, 25):
        setp(15, y, GREEN_DARK)
        setp(16, y, GREEN)
    # Left leaf.
    for y in range(10, 17):
        for x in range(8, 16):
            dx = (x - 12) / 4.6
            dy = (y - 13) / 3.2
            if dx * dx + dy * dy <= 1.0:
                setp(x, y, GREEN if y < 15 else GREEN_DARK)
    # Right leaf.
    for y in range(14, 22):
        for x in range(15, 25):
            dx = (x - 19.5) / 5.0
            dy = (y - 17.5) / 3.4
            if dx * dx + dy * dy <= 1.0:
                setp(x, y, GREEN if y < 19 else GREEN_DARK)
    # Leaf veins.
    for i in range(5):
        setp(10 + i, 13 - i // 2, GREEN_DARK if i % 2 else WHITE)
        setp(17 + i, 18 - i // 2, GREEN_DARK if i % 2 else WHITE)
    return img


def make_icon_unknown() -> Image.Image:
    img = badge_base(GRAY_DARK, (20, 26, 42, 255))
    px = img.load()
    for row, bits in enumerate(QUESTION):
        for col, bit in enumerate(bits):
            if bit == "1":
                for oy in range(2):
                    for ox in range(2):
                        x = 11 + col * 2 + ox
                        y = 8 + row * 2 + oy
                        if 0 <= x < 32 and 0 <= y < 32:
                            px[x, y] = GRAY
    return img


def make_icon_book() -> Image.Image:
    img = badge_base(CYAN_DARK, (14, 34, 46, 255))
    px = img.load()

    def setp(x: int, y: int, c) -> None:
        if 0 <= x < 32 and 0 <= y < 32:
            px[x, y] = c

    # Book body.
    for y in range(8, 25):
        for x in range(9, 24):
            if x == 9 or y == 24 or x == 23:
                setp(x, y, OUTLINE)
            elif x <= 11:
                setp(x, y, GOLD_DARK if x == 10 else GOLD)
            elif y <= 10:
                setp(x, y, CYAN)
            else:
                setp(x, y, CYAN_DARK)
    # Pages edge.
    for y in range(11, 23):
        setp(22, y, WHITE if y % 3 else PURPLE_LIGHT)
    # Bookmark ribbon.
    for y in range(8, 17):
        setp(15, y, RED)
        setp(16, y, RED)
    setp(15, 17, RED_DARK)
    setp(16, 17, RED_DARK)
    # Cover emblem.
    for (x, y) in ((18, 14), (19, 14), (18, 15), (19, 15), (18, 16), (19, 16)):
        setp(x, y, GOLD_HI)
    return img


def make_icon_arrow(direction: str) -> Image.Image:
    img = badge_base(CYAN_DARK, (14, 30, 46, 255))
    px = img.load()

    def setp(x: int, y: int, c) -> None:
        if 0 <= x < 32 and 0 <= y < 32:
            px[x, y] = c

    if direction == "back":
        # Left arrow.
        for i in range(11):
            y0 = 15 - i
            y1 = 16 + i
            for y in range(y0, y1 + 1):
                if 6 + i <= 25:
                    setp(6 + i, y, GOLD_HI if i < 4 else GOLD)
        for x in range(8, 26):
            for y in range(14, 18):
                setp(x, y, GOLD if y in (14, 17) else GOLD_HI)
        # clear left overlap triangle look
    else:
        for i in range(11):
            y0 = 15 - i
            y1 = 16 + i
            for y in range(y0, y1 + 1):
                if 25 - i >= 6:
                    setp(25 - i, y, GOLD_HI if i < 4 else GOLD)
        for x in range(6, 24):
            for y in range(14, 18):
                setp(x, y, GOLD if y in (14, 17) else GOLD_HI)
    return img


def make_icon_close() -> Image.Image:
    img = badge_base(GRAY_DARK, (20, 26, 42, 255))
    px = img.load()
    for i in range(11):
        for w in range(2):
            for (x, y) in ((10 + i + w, 10 + i), (21 - i - w, 10 + i)):
                if 0 <= x < 32 and 0 <= y < 32:
                    px[x, y] = GRAY if i in (0, 10) else STEEL
    return img


def make_icon_guide() -> Image.Image:
    img = badge_base(PURPLE_DARK, (24, 18, 46, 255))
    px = img.load()
    # A question/exclamation style compass star.
    for y in range(32):
        for x in range(32):
            dx, dy = abs(x - 15.5), abs(y - 15.5)
            if dx + dy <= 10 and dx + dy >= 8:
                px[x, y] = PURPLE_LIGHT
            if dx + dy <= 3:
                px[x, y] = CYAN
            if (x, y) in ((15, 15), (16, 15), (15, 16), (16, 16)):
                px[x, y] = WHITE
    for (x, y) in ((15, 6), (16, 6), (15, 7), (16, 7), (15, 24), (16, 24), (15, 25), (16, 25)):
        px[x, y] = GOLD_HI
    return img


def make_lock_texture() -> Image.Image:
    """32x32 white lock-on reticle, tinted in game."""
    img = Image.new("RGBA", (32, 32), CLEAR)
    d = ImageDraw.Draw(img)

    # Corner brackets.
    for (x0, y0, sx, sy) in ((4, 4, 1, 1), (27, 4, -1, 1), (4, 27, 1, -1), (27, 27, -1, -1)):
        for k in range(8):
            d.point((x0 + sx * k, y0), fill=(255, 255, 255, 230))
        for k in range(8):
            d.point((x0, y0 + sy * k), fill=(255, 255, 255, 230))
        # short inward ticks
        for k in range(3):
            d.point((x0 + sx * (7 + k), y0 + sy * 3), fill=(255, 255, 255, 150))
            d.point((x0 + sx * 3, y0 + sy * (7 + k)), fill=(255, 255, 255, 150))

    # Thin reticle ring with gaps.
    for y in range(32):
        for x in range(32):
            dist = math.hypot(x + 0.5 - 16, y + 0.5 - 16)
            angle = math.atan2(y + 0.5 - 16, x + 0.5 - 16)
            if 11.4 <= dist <= 12.4:
                if abs(math.cos(angle * 2)) < 0.92:
                    img.putpixel((x, y), (255, 255, 255, 150))

    # Center dot.
    for x, y in ((15, 15), (16, 15), (15, 16), (16, 16)):
        img.putpixel((x, y), (255, 255, 255, 240))
    # Cardinal pips.
    for (x, y) in ((15, 1), (16, 1), (15, 2), (16, 2), (15, 29), (16, 29), (15, 30), (16, 30), (1, 15), (1, 16), (2, 15), (2, 16), (29, 15), (29, 16), (30, 15), (30, 16)):
        img.putpixel((x, y), (255, 255, 255, 210))
    return img


def make_spark_texture() -> Image.Image:
    img = Image.new("RGBA", (16, 16), CLEAR)
    px = img.load()
    cx, cy = 7.5, 7.5
    for y in range(16):
        for x in range(16):
            dx = abs(x + 0.5 - cx)
            dy = abs(y + 0.5 - cy)
            if dx + dy <= 1.2:
                px[x, y] = (255, 255, 255, 255)
            elif dx + dy <= 2.2:
                px[x, y] = (255, 255, 255, 230)
            elif dx <= 0.8 and dy <= 4.5:
                px[x, y] = (255, 255, 255, 190)
            elif dy <= 0.8 and dx <= 4.5:
                px[x, y] = (255, 255, 255, 190)
            elif dx + dy <= 4.5:
                px[x, y] = (255, 255, 255, 80)
    return img


def pixel_text(
    text: str,
    size: int,
    scale: int,
    color,
    shadow=(4, 8, 18, 255),
):
    font = ImageFont.truetype(FONT_B, size)
    box = font.getbbox(text)
    w = box[2] - box[0] + 3
    h = box[3] - box[1] + 3
    mask = Image.new("L", (w, h), 0)
    ImageDraw.Draw(mask).text((1 - box[0], 1 - box[1]), text, font=font, fill=255)
    mask = mask.point(lambda v: 255 if v >= 110 else 0)
    low = Image.new("RGBA", (w + 1, h + 1), (0, 0, 0, 0))
    shadow_mask = Image.new("L", (w + 1, h + 1), 0)
    shadow_mask.paste(mask, (1, 1))
    low.paste(shadow, (0, 0), shadow_mask)
    low.paste(color, (0, 0), mask)
    return low.resize(((w + 1) * scale, (h + 1) * scale), Image.NEAREST)


def jp_text(text: str, size: int, color, shadow=(4, 8, 18, 255)):
    font = ImageFont.truetype(FONT_JP, size)
    box = font.getbbox(text)
    w = box[2] - box[0] + 4
    h = box[3] - box[1] + 4
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((2 - box[0] + 1, 2 - box[1] + 2), text, font=font, fill=shadow)
    d.text((2 - box[0], 2 - box[1]), text, font=font, fill=color)
    return layer


def credit_text(text: str, color=(222, 206, 162, 255), shadow=(4, 6, 12, 255)):
    font = ImageFont.truetype(FONT_B, 16)
    box = font.getbbox(text)
    w = box[2] - box[0] + 6
    h = box[3] - box[1] + 6
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((3 - box[0], 3 - box[1] + 1), text, font=font, fill=shadow)
    d.text((3 - box[0], 3 - box[1]), text, font=font, fill=color)
    return layer


def draw_thumbnail(logo32: Image.Image) -> Image.Image:
    width, height = 720, 340
    img = Image.new("RGBA", (width, height), (8, 13, 28, 255))
    d = ImageDraw.Draw(img)

    # Subtle corner glow/grid blocks.
    d.rectangle((0, 0, width - 1, height - 1), outline=(52, 46, 106, 255), width=4)
    d.rectangle((10, 10, width - 11, height - 11), outline=(30, 36, 70, 255), width=2)

    # Decorative pixel dots.
    for x in range(320, 700, 24):
        for y in (26, 314):
            d.point((x, y), fill=(58, 64, 116, 255))
            d.point((x + 1, y), fill=(58, 64, 116, 255))

    icon = logo32.resize((256, 256), Image.NEAREST)
    img.alpha_composite(icon, (36, 42))

    white = (242, 249, 255, 255)
    amber = (255, 214, 118, 255)
    purple = (201, 178, 255, 255)
    cyan = (140, 228, 250, 255)
    muted = (156, 174, 204, 255)
    dim = (104, 122, 156, 255)

    img.alpha_composite(pixel_text("MONSTER", 20, 3, white), (332, 50))
    img.alpha_composite(pixel_text("SCOPE", 20, 3, amber), (332, 110))
    img.alpha_composite(jp_text("魔物図鑑", 34, purple), (334, 178))
    img.alpha_composite(pixel_text("SCAN · COLLECT · COMPLETE", 8, 2, cyan), (336, 238))
    img.alpha_composite(pixel_text("MINECRAFT BEDROCK ADDON", 8, 2, dim), (336, 280))
    img.alpha_composite(credit_text("NATUNOA Studio / natu079"), (336, 295))
    return img


def main() -> None:
    for directory in (ITEM_DIR, UI_DIR, PARTICLE_DIR, ART):
        directory.mkdir(parents=True, exist_ok=True)

    logo_rgba = make_pack_icon_32()
    draw_thumbnail(logo_rgba).convert("RGB").save(ART / "mcpedl_thumbnail_720x340.png")
    logo = logo_rgba.convert("RGB")
    logo.resize((512, 512), Image.NEAREST).save(ART / "pack_icon_512.png")
    logo.resize((1024, 1024), Image.NEAREST).save(ART / "pack_icon_1024.png")
    logo.resize((256, 256), Image.NEAREST).save(BP / "pack_icon.png")
    logo.resize((256, 256), Image.NEAREST).save(RP / "pack_icon.png")

    make_item_sprite_16().resize((64, 64), Image.NEAREST).save(ITEM_DIR / "ms_scope.png")

    make_lock_texture().save(PARTICLE_DIR / "ms_lock.png")
    make_spark_texture().save(PARTICLE_DIR / "ms_spark.png")

    icons = {
        "ms_icon_boss": make_icon_boss(),
        "ms_icon_hostile": make_icon_hostile(),
        "ms_icon_neutral": make_icon_neutral(),
        "ms_icon_passive": make_icon_passive(),
        "ms_icon_unknown": make_icon_unknown(),
        "ms_icon_book": make_icon_book(),
        "ms_icon_guide": make_icon_guide(),
        "ms_icon_back": make_icon_arrow("back"),
        "ms_icon_next": make_icon_arrow("next"),
        "ms_icon_close": make_icon_close(),
    }
    for name, icon in icons.items():
        icon.resize((64, 64), Image.NEAREST).save(UI_DIR / f"{name}.png")

    print("monster-scope art generated")


if __name__ == "__main__":
    main()
