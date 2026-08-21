#!/usr/bin/env python3
"""
Generates the UI icon set as PNG.

Why PNG and not SVG: react-native-svg is not a dependency of this app and cannot
become one right now, so the icons ship as raster and are recoloured at runtime
with `Image`'s `tintColor`. Each icon is therefore authored as a *solid black on
transparent* silhouette -- tintColor replaces every non-transparent pixel and
preserves alpha, so the colour lives in the component, not the file.

Authored on a 24x24 grid (the standard icon grid) and rasterised at 6x so they
stay crisp on a 3x screen at 26-32dp.

Every glyph is drawn from the same vocabulary as the app icon: a leaf is always
the brand leaf shape, a pot is always the brand trapezoid.
"""

import os
import cairosvg

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "icons")
os.makedirs(OUT, exist_ok=True)

SW = 1.7  # stroke width on the 24-grid


def wrap(body):
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" '
        f'fill="none" stroke="#000000" stroke-width="{SW}" '
        'stroke-linecap="round" stroke-linejoin="round">'
        f"{body}</svg>"
    )


ICONS = {
    # ---- bottom navigation ----
    # A potted plant, the same silhouette as the app icon. "My garden" is the
    # user's own plants, so the nav glyph is the product mark itself.
    "garden": """
        <path d="M5.2 12.6h13.6l-1.5 7.2a1.4 1.4 0 0 1-1.4 1.1H8.1a1.4 1.4 0 0 1-1.4-1.1z"/>
        <path d="M4.2 10.2h15.6v2.4H4.2z"/>
        <path d="M12 10.2V5.6"/>
        <path d="M12 8.1c0-2 1.5-3.6 3.4-3.9-.1 2-1.5 3.6-3.4 3.9z"/>
        <path d="M12 8.9C12 7 10.6 5.5 8.8 5.2c.1 1.9 1.4 3.4 3.2 3.7z"/>
    """,
    # Six spokes, not four. The app plans against the six Indian ritus, and a
    # four-segment "seasons" glyph would quietly contradict the whole model.
    "season": """
        <circle cx="12" cy="12" r="7.6"/>
        <path d="M12 4.4v3M12 16.6v3M18.6 8.2l-2.6 1.5M8 14.3l-2.6 1.5M18.6 15.8l-2.6-1.5M8 9.7L5.4 8.2"/>
        <circle cx="12" cy="12" r="1.9"/>
    """,
    # A magnifier over a leaf: searching the catalogue, not searching in general.
    "discover": """
        <circle cx="10.8" cy="10.8" r="6.6"/>
        <path d="M15.6 15.6l4 4"/>
        <path d="M10.8 14.1c0-2.6 1.9-4.7 4.4-5-.1 2.6-1.9 4.7-4.4 5z"/>
        <path d="M10.8 14.1c0-2.6-1.9-4.7-4.4-5 .1 2.6 1.9 4.7 4.4 5z"/>
    """,
    "settings": """
        <path d="M4 7.5h10M18 7.5h2"/>
        <path d="M4 16.5h5M13 16.5h7"/>
        <circle cx="16" cy="7.5" r="2.3"/>
        <circle cx="11" cy="16.5" r="2.3"/>
    """,
    # ---- care dimensions ----
    "water": """
        <path d="M12 3.6c3.4 4 5.6 6.8 5.6 9.4a5.6 5.6 0 0 1-11.2 0c0-2.6 2.2-5.4 5.6-9.4z"/>
        <path d="M9.2 13.6a2.9 2.9 0 0 0 2.2 2.8"/>
    """,
    "light": """
        <circle cx="12" cy="12" r="4.1"/>
        <path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8
                 M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2L5.5 5.5"/>
    """,
    # Feed: granules falling to the soil line. Not a bottle -- most Indian
    # container growers feed with compost and granular mixes, not a spray bottle.
    "feed": """
        <path d="M4.4 17.6h15.2"/>
        <path d="M12 17.6v-4.2"/>
        <path d="M12 13.4c0-2.4 1.8-4.3 4.1-4.6-.1 2.4-1.8 4.3-4.1 4.6z"/>
        <path d="M12 14.6c0-2.4-1.8-4.3-4.1-4.6.1 2.4 1.8 4.3 4.1 4.6z"/>
        <path d="M8.4 4.6v1.6M12 3.4V5M15.6 4.6v1.6"/>
    """,
    # Secateurs: curved bypass blades, which is what a gardener actually holds.
    "prune": """
        <circle cx="6.6" cy="18.4" r="2.4"/>
        <circle cx="14.4" cy="18.4" r="2.4"/>
        <path d="M8.3 16.7L18.6 6.4"/>
        <path d="M12.7 16.7L5.4 9.4"/>
        <path d="M18.6 6.4c1.4-1.4 1.4-2.9.6-3.7"/>
    """,
    "repot": """
        <path d="M6.6 12.4h10.8l-1.2 6.6a1.3 1.3 0 0 1-1.3 1H9.1a1.3 1.3 0 0 1-1.3-1z"/>
        <path d="M5.6 10.1h12.8v2.3H5.6z"/>
        <path d="M12 10.1V7.2"/>
        <path d="M15.3 5.6a4.6 4.6 0 0 0-6.6 0"/>
        <path d="M15.6 3.2l.4 2.6-2.6.2"/>
    """,
    # ---- small utility glyphs ----
    "chevron": '<path d="M9.5 5.5l6.5 6.5-6.5 6.5"/>',
    "back": '<path d="M14.5 5.5L8 12l6.5 6.5"/><path d="M8 12h11"/>',
    "check": '<path d="M4.8 12.6l4.8 4.8L19.2 7"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
}

SIZE = 144  # 24-grid at 6x -- crisp at 32dp on a 3x screen

print("icons ->", os.path.realpath(OUT))
for name, body in ICONS.items():
    cairosvg.svg2png(
        bytestring=wrap(body).encode(),
        write_to=os.path.join(OUT, f"{name}.png"),
        output_width=SIZE,
        output_height=SIZE,
    )
    print(f"  {name}.png")
