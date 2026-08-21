#!/usr/bin/env python3
"""
Generates the Jumelia Scape brand assets: app icon, Android adaptive layers,
splash mark and favicon.

Everything is authored as SVG here and rasterised with cairosvg, so the mark can
be regenerated at any size without a binary round-trip. Colours come from the
project palette in src/theme.ts and nothing outside it is invented.

The mark: a sprout of three leaves rising from a terracotta pot. Three leaves
because two reads as a generic "eco" logo and four crowds at 48px, and a pot
rather than soil because this is a *container* gardening product -- the pot is
the whole premise, and it is what distinguishes the mark from every other leaf.
"""

import os
import math
import cairosvg

OUT = os.path.join(os.path.dirname(__file__), "..", "assets")
os.makedirs(OUT, exist_ok=True)

# ---- palette (src/theme.ts) -------------------------------------------------
FOREST = "#1A2E1A"
FOREST_LIGHT = "#2D4A2D"
FOREST_DEEP = "#0F1E0F"
TERRACOTTA = "#C45D3E"
TERRACOTTA_LIGHT = "#D97A5E"
CREAM = "#FAF8F5"
SAGE = "#5C8A5C"
SAGE_LIGHT = "#A3C9A3"
SOIL = "#8B7355"


def leaf(cx, cy, length, width, angle, fill, opacity=1.0):
    """A leaf pointing 'up' from (cx, cy), rotated `angle` degrees clockwise.

    Two mirrored quadratic curves meeting at the tip, with a slight asymmetry so
    the pair never looks like a mechanical mirror.
    """
    half = width / 2.0
    d = (
        f"M 0 0 "
        f"C {half} {-length * 0.22} {half} {-length * 0.68} 0 {-length} "
        f"C {-half} {-length * 0.68} {-half} {-length * 0.22} 0 0 Z"
    )
    return (
        f'<g transform="translate({cx} {cy}) rotate({angle})">'
        f'<path d="{d}" fill="{fill}" opacity="{opacity}"/>'
        f'<path d="M 0 0 L 0 {-length * 0.86}" stroke="{FOREST_DEEP}" '
        f'stroke-width="{max(width * 0.05, 2)}" stroke-linecap="round" opacity="0.18"/>'
        f"</g>"
    )


def sprout(scale=1.0, cx=512, cy=560, mono=None):
    """The three-leaf sprout. Origin is the base of the stem (the soil line)."""
    s = scale
    c_side_l = mono or SAGE
    c_side_r = mono or SAGE_LIGHT
    c_mid = mono or CREAM
    c_stem = mono or SAGE
    g = []
    # Stem first so the leaves sit on top of it.
    g.append(
        f'<path d="M {cx} {cy} L {cx} {cy - 300 * s}" '
        f'stroke="{c_stem}" stroke-width="{30 * s}" stroke-linecap="round" fill="none"/>'
    )
    # Outer pair, then the upright centre leaf on top.
    g.append(leaf(cx - 8 * s, cy - 118 * s, 250 * s, 158 * s, -52, c_side_l))
    g.append(leaf(cx + 8 * s, cy - 118 * s, 250 * s, 158 * s, 52, c_side_r))
    g.append(leaf(cx, cy - 196 * s, 268 * s, 148 * s, 0, c_mid))
    return "".join(g)


def pot(scale=1.0, cx=512, cy=560, mono=None):
    """A container, not a soil arc.

    An earlier pass used a single arc and it read as a smile -- the mark looked
    like a face. A trapezoid with a rim band is unmistakably a pot, and it still
    resolves at 48px because it is two solid shapes and no outline.
    """
    s = scale
    body_c = mono or TERRACOTTA
    rim_c = mono or TERRACOTTA_LIGHT
    top_w, bot_w, h = 360 * s, 250 * s, 210 * s
    rim_h = 52 * s
    rim_over = 22 * s

    rim = (
        f'<rect x="{cx - top_w / 2 - rim_over}" y="{cy}" '
        f'width="{top_w + rim_over * 2}" height="{rim_h}" rx="{rim_h / 2}" fill="{rim_c}"/>'
    )
    y0 = cy + rim_h - 4 * s
    body = (
        f'<path d="M {cx - top_w / 2} {y0} L {cx + top_w / 2} {y0} '
        f'L {cx + bot_w / 2} {y0 + h} Q {cx + bot_w / 2} {y0 + h + 26 * s} {cx + bot_w / 2 - 30 * s} {y0 + h + 26 * s} '
        f'L {cx - bot_w / 2 + 30 * s} {y0 + h + 26 * s} Q {cx - bot_w / 2} {y0 + h + 26 * s} {cx - bot_w / 2} {y0 + h} Z" '
        f'fill="{body_c}"/>'
    )
    return rim + body


def icon_svg(bg=True, mono=False):
    m = "#000000" if mono else None
    mark = pot(1.0, mono=m) + sprout(1.0, mono=m)
    bg_layer = ""
    if bg:
        bg_layer = (
            f'<rect width="1024" height="1024" fill="{FOREST}"/>'
            f'<circle cx="512" cy="400" r="450" fill="{FOREST_LIGHT}" opacity="0.35"/>'
        )
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">'
        f"{bg_layer}{mark}</svg>"
    )


def adaptive_foreground():
    """Android adaptive foreground: the mark must sit inside the centre 66 %
    safe zone (roughly a 676px box) or the launcher mask crops it."""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">'
        f"{pot(0.86, cx=512, cy=536)}{sprout(0.86, cx=512, cy=536)}</svg>"
    )


def splash_svg():
    """Splash mark on cream. Transparent background -- app.json supplies the
    backgroundColor, so the same PNG works in light and dark."""
    body = pot(0.9, cx=512, cy=540) + sprout(0.9, cx=512, cy=540).replace(CREAM, FOREST)
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">'
        f"{body}</svg>"
    )


def write(name, svg, size):
    path = os.path.join(OUT, name)
    cairosvg.svg2png(
        bytestring=svg.encode(), write_to=path, output_width=size, output_height=size
    )
    print(f"  {name}  {size}x{size}")


print("brand assets ->", os.path.realpath(OUT))
write("icon.png", icon_svg(), 1024)
write("android-icon-foreground.png", adaptive_foreground(), 1024)
write("android-icon-monochrome.png", icon_svg(bg=False, mono=True), 1024)
write("splash-icon.png", splash_svg(), 1024)
write("favicon.png", icon_svg(), 96)

# Flat background layer for the adaptive icon.
cairosvg.svg2png(
    bytestring=(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024">'
        f'<rect width="1024" height="1024" fill="{FOREST}"/></svg>'
    ).encode(),
    write_to=os.path.join(OUT, "android-icon-background.png"),
    output_width=1024,
    output_height=1024,
)
print("  android-icon-background.png  1024x1024")
