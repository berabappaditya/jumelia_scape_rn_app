#!/usr/bin/env python3
"""
Generates the shop's tool illustrations.

Same pipeline as gen-plants.py: SVG written here, rasterised with cairosvg. Edit
this file and run `npm run art`; never touch the PNGs, because the next run
overwrites them.

Shop *plants* reuse the drawings in assets/plants. These are generic drawings of
a kind of tool, not pictures of a product. When there is real stock with real
photographs, `src/shop/art.ts` is the place to swap them in.
"""

import os
import cairosvg

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "shop")
os.makedirs(OUT, exist_ok=True)

# ---- interface palette (src/theme.ts) ----
FOREST = "#1A2E1A"
FOREST_LIGHT = "#2D4A2D"
SAGE = "#5C8A5C"
SAGE_LIGHT = "#A3C9A3"
SAGE_DEEP = "#3F6B3F"
TERRACOTTA = "#C45D3E"
TERRACOTTA_LIGHT = "#D97A5E"
TERRACOTTA_DEEP = "#A04826"
SOIL_LIGHT = "#B09A7D"
SOIL_DEEP = "#6B5A40"

# ---- metal: illustration only, never the UI ----
STEEL = "#B9C2BD"
STEEL_LIGHT = "#DCE2DE"
STEEL_DEEP = "#8A958F"
WATER = "#7FB0C4"

S = 200


def backdrop(tone):
    return f'<circle cx="100" cy="100" r="97" fill="{tone}"/>'


def handle(x, y, w, h, fill=TERRACOTTA, shade=TERRACOTTA_DEEP):
    """A vertical grip with a hanging hole and a shaded edge."""
    return (
        f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{w / 2}" fill="{fill}"/>'
        f'<rect x="{x + w * 0.62}" y="{y + 6}" width="{w * 0.2}" height="{h - 14}" rx="{w * 0.1}" fill="{shade}" opacity="0.55"/>'
        f'<circle cx="{x + w / 2}" cy="{y + h - 11}" r="3.6" fill="{shade}"/>'
    )


def secateurs():
    """Bypass pattern: a curved cutting blade passing a hooked counter-blade."""
    g = [backdrop("#E7EFE6"), '<g transform="rotate(28 100 100)">']
    g.append(f'<path d="M94 104 C 78 124 70 146 74 176" stroke="{TERRACOTTA_DEEP}" stroke-width="15" stroke-linecap="round" fill="none"/>')
    g.append(f'<path d="M106 104 C 122 124 130 146 126 176" stroke="{TERRACOTTA}" stroke-width="15" stroke-linecap="round" fill="none"/>')
    # Hooked counter-blade, then the cutting blade in front of it.
    g.append(f'<path d="M110 106 C 92 92 84 66 88 38 C 95 40 98 46 98 54 C 100 74 108 86 120 96 Z" fill="{STEEL_DEEP}"/>')
    g.append(f'<path d="M88 106 C 100 88 104 62 118 28 C 132 56 130 84 112 108 Z" fill="{STEEL_LIGHT}"/>')
    g.append(f'<path d="M118 28 C 132 56 130 84 112 108 L 106 104 C 120 82 124 58 118 28 Z" fill="{STEEL}"/>')
    g.append(f'<circle cx="100" cy="105" r="11" fill="{FOREST_LIGHT}"/><circle cx="100" cy="105" r="4" fill="{STEEL_LIGHT}"/>')
    g.append("</g>")
    return "".join(g)


def trowel():
    g = [backdrop("#F3E8DF"), '<g transform="rotate(38 100 100)">']
    g.append(f'<path d="M100 106 L100 84" stroke="{STEEL_DEEP}" stroke-width="9" stroke-linecap="round"/>')
    g.append(f'<path d="M78 84 C 72 54 82 28 100 14 C 118 28 128 54 122 84 C 114 92 86 92 78 84 Z" fill="{STEEL}"/>')
    g.append(f'<path d="M100 14 C 118 28 128 54 122 84 C 116 90 108 91 100 91 Z" fill="{STEEL_DEEP}" opacity="0.5"/>')
    g.append(f'<path d="M100 28 L100 80" stroke="{STEEL_LIGHT}" stroke-width="4" stroke-linecap="round"/>')
    g.append(handle(88, 104, 24, 80))
    g.append("</g>")
    return "".join(g)


def hand_fork():
    g = [backdrop("#E9EEDF"), '<g transform="rotate(-34 100 100)">']
    for d in ("M100 94 L100 24", "M100 88 C 78 84 76 70 76 30", "M100 88 C 122 84 124 70 124 30"):
        g.append(f'<path d="{d}" stroke="{STEEL_DEEP}" stroke-width="9" stroke-linecap="round" fill="none"/>')
        g.append(f'<path d="{d}" stroke="{STEEL_LIGHT}" stroke-width="3" stroke-linecap="round" fill="none"/>')
    g.append(f'<path d="M100 110 L100 90" stroke="{STEEL_DEEP}" stroke-width="10"/>')
    g.append(handle(88, 104, 24, 80, SAGE, SAGE_DEEP))
    g.append("</g>")
    return "".join(g)


def watering_can():
    """Long spout with a rose on the end: the rose is the point of the thing."""
    g = [backdrop("#E3EDF0")]
    g.append(f'<path d="M104 78 C 112 34 170 44 158 104 C 156 122 150 132 144 138" stroke="{SAGE_DEEP}" stroke-width="9" fill="none" stroke-linecap="round"/>')
    g.append(f'<path d="M92 140 L48 78" stroke="{SAGE_DEEP}" stroke-width="13" stroke-linecap="round"/>')
    g.append(f'<path d="M34 84 L58 64 L48 58 L28 74 Z" fill="{TERRACOTTA}"/>')
    g.append(f'<path d="M82 84 L148 84 L154 158 C 154 166 76 166 76 158 Z" fill="{SAGE}"/>')
    g.append(f'<path d="M122 84 L148 84 L154 158 C 154 163 138 164 124 164 Z" fill="{SAGE_DEEP}" opacity="0.5"/>')
    g.append(f'<ellipse cx="115" cy="84" rx="33" ry="8" fill="{FOREST_LIGHT}"/>')
    for x, y in ((24, 92), (34, 102), (22, 112), (36, 122), (26, 132)):
        g.append(f'<path d="M{x} {y} C {x + 5} {y + 7} {x + 3} {y + 11} {x} {y + 11} C {x - 3} {y + 11} {x - 5} {y + 7} {x} {y} Z" fill="{WATER}"/>')
    return "".join(g)


def sprayer():
    g = [backdrop("#F7EBDD")]
    g.append(f'<path d="M72 98 C 62 112 60 124 60 138 L60 164 C 60 172 66 176 74 176 L126 176 C 134 176 140 172 140 164 L140 138 C 140 124 138 112 128 98 Z" fill="{SAGE_LIGHT}"/>')
    g.append(f'<path d="M60 134 L140 134 L140 164 C 140 172 134 176 126 176 L74 176 C 66 176 60 172 60 164 Z" fill="{WATER}"/>')
    g.append(f'<path d="M100 88 L100 168" stroke="{SAGE_DEEP}" stroke-width="3" opacity="0.6"/>')
    g.append(f'<rect x="80" y="80" width="40" height="20" rx="5" fill="{FOREST_LIGHT}"/>')
    g.append(f'<path d="M68 48 L122 48 C 136 48 142 58 142 70 L128 70 C 126 66 122 66 118 66 L114 82 L88 82 L88 66 L68 66 Z" fill="{TERRACOTTA}"/>')
    g.append(f'<path d="M84 66 C 80 78 74 84 66 88" stroke="{TERRACOTTA_DEEP}" stroke-width="7" stroke-linecap="round" fill="none"/>')
    g.append(f'<rect x="58" y="50" width="12" height="14" rx="3" fill="{TERRACOTTA_DEEP}"/>')
    for x, y, r in ((46, 57, 3.4), (34, 48, 3), (34, 66, 3), (22, 57, 2.6), (24, 40, 2.4), (24, 74, 2.4)):
        g.append(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{WATER}"/>')
    return "".join(g)


def gloves():
    def glove(tx, rot, palm, cuff, shade):
        return (
            f'<g transform="translate({tx} 0) rotate({rot} 100 110)">'
            f'<path d="M72 118 L52 92" stroke="{palm}" stroke-width="17" stroke-linecap="round"/>'
            f'<path d="M78 70 L78 118 M93 56 L93 118 M108 58 L108 118 M122 72 L122 118" stroke="{palm}" stroke-width="14" stroke-linecap="round"/>'
            f'<path d="M71 92 L129 92 L127 146 L75 146 Z" fill="{palm}"/>'
            f'<path d="M85.5 78 L85.5 104 M100.5 72 L100.5 104 M115 80 L115 104" stroke="{shade}" stroke-width="2.4" stroke-linecap="round"/>'
            f'<rect x="69" y="142" width="64" height="30" rx="7" fill="{cuff}"/>'
            f'<path d="M71 152 L131 152" stroke="{shade}" stroke-width="2.4" opacity="0.5"/></g>'
        )

    return "".join([
        backdrop("#EAEFE4"),
        '<g transform="translate(16 14) scale(.84)">',
        glove(28, 16, SOIL_LIGHT, SAGE_DEEP, SOIL_DEEP),
        glove(-26, -10, TERRACOTTA_LIGHT, FOREST_LIGHT, TERRACOTTA_DEEP),
        "</g>",
    ])


TOOLS = {
    "secateurs": secateurs,
    "trowel": trowel,
    "hand-fork": hand_fork,
    "watering-can": watering_can,
    "sprayer": sprayer,
    "gloves": gloves,
}

print("shop art ->", os.path.realpath(OUT))
for name, fn in TOOLS.items():
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}" width="{S}" height="{S}">'
        f"{fn()}</svg>"
    )
    cairosvg.svg2png(
        bytestring=svg.encode(),
        write_to=os.path.join(OUT, f"{name}.png"),
        output_width=480,
        output_height=480,
    )
    print(f"  {name}.png")
