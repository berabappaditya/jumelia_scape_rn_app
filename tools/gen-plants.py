#!/usr/bin/env python3
"""
Generates the plant illustrations.

Why illustrations and not photographs: this repo ships no photography and has no
licence to any, and a placeholder grey tile reads as a broken app. These are
drawn from the botanical description in each plant's own record -- petal count,
bract arrangement, leaf shape -- so they are informative rather than decorative.

They are explicitly NOT a substitute for photography. The moment real, licensed
photographs exist they should replace these; `src/art.ts` is the single swap
point.

## On colour

`src/theme.ts` says eight colours and nothing invented outside them. That rule
governs the *interface*. It cannot govern a bougainvillea, which is magenta, and
recolouring it terracotta to satisfy a UI palette would be drawing a plant that
does not exist -- in an app whose entire pitch is that it does not fabricate.

So the botanical hues below are a deliberate, documented exception, and they are
confined to illustration. None of them is exported to the UI layer or reachable
from `colour`.
"""

import os
import math
import cairosvg

OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "plants")
os.makedirs(OUT, exist_ok=True)

# ---- interface palette (src/theme.ts) ----
FOREST = "#1A2E1A"
SAGE = "#5C8A5C"
SAGE_LIGHT = "#A3C9A3"
SAGE_DEEP = "#3F6B3F"
CREAM = "#FAF8F5"
CREAM_DARK = "#F0EBE4"
TERRACOTTA = "#C45D3E"
TERRACOTTA_LIGHT = "#D97A5E"
TERRACOTTA_DEEP = "#A04826"
SOIL = "#8B7355"

# ---- botanical hues: illustration only, never the UI (see module docstring) ----
BOUGAIN_BRACT = "#B0446E"
BOUGAIN_BRACT_DEEP = "#8E2F55"
ROSE_PETAL = "#D96A72"
ROSE_PETAL_DEEP = "#A83F4C"
GERBERA_PETAL = "#D9603C"
GERBERA_PETAL_DEEP = "#A83F22"
GERBERA_DISC = "#4A3524"
JASMINE_BUD = "#EAE4D6"
ADENIUM_PETAL = "#D4587E"
ADENIUM_PETAL_DEEP = "#A83358"
ADENIUM_THROAT = "#F2D9C8"
CAUDEX = "#B9A183"
CAUDEX_SHADE = "#96805F"

S = 200  # authoring grid


def leaf(cx, cy, length, width, angle, fill, vein=True):
    half = width / 2.0
    d = (
        f"M 0 0 C {half} {-length * 0.22} {half} {-length * 0.68} 0 {-length} "
        f"C {-half} {-length * 0.68} {-half} {-length * 0.22} 0 0 Z"
    )
    v = (
        f'<path d="M 0 -2 L 0 {-length * 0.84}" stroke="{FOREST}" stroke-width="{max(width * 0.055, 1)}" '
        f'stroke-linecap="round" opacity="0.22" fill="none"/>'
        if vein
        else ""
    )
    return (
        f'<g transform="translate({cx} {cy}) rotate({angle})">'
        f'<path d="{d}" fill="{fill}"/>{v}</g>'
    )


def petal_ring(cx, cy, count, inner, outer, width, fill, phase=0.0, taper=0.55):
    """`count` narrow petals radiating from (cx, cy)."""
    out = []
    for i in range(count):
        a = phase + i * (360.0 / count)
        half = width / 2.0
        d = (
            f"M {-half} {-inner} "
            f"C {-half} {-inner - (outer - inner) * 0.5} {-half * taper} {-outer} 0 {-outer} "
            f"C {half * taper} {-outer} {half} {-inner - (outer - inner) * 0.5} {half} {-inner} Z"
        )
        out.append(f'<g transform="translate({cx} {cy}) rotate({a})"><path d="{d}" fill="{fill}"/></g>')
    return "".join(out)


def rounded_petal_ring(cx, cy, count, r_in, r_out, fill, phase=0.0):
    """Broad, rounded petals -- jasmine and rose rather than gerbera."""
    out = []
    for i in range(count):
        a = phase + i * (360.0 / count)
        rr = (r_out - r_in) * 0.62
        out.append(
            f'<g transform="translate({cx} {cy}) rotate({a})">'
            f'<ellipse cx="0" cy="{-(r_in + r_out) / 2}" rx="{rr}" ry="{(r_out - r_in) / 2 + 1}" fill="{fill}"/></g>'
        )
    return "".join(out)


def backdrop(tone):
    return f'<circle cx="100" cy="100" r="97" fill="{tone}"/>'


# ------------------------------------------------------------------ plants ----

def jasmine():
    """Jasminum sambac -- a climbing shrub with opposite glossy leaves and
    white, many-petalled, strongly scented flowers picked in bud.

    The backdrop is a soft green rather than cream: sambac's flowers are white,
    and white on cream disappears at the 64px card size, which is the size that
    actually has to work."""
    g = [backdrop("#E7EFE6")]
    # Foliage: opposite pairs, which is what sambac actually does.
    g.append(leaf(100, 176, 76, 48, -36, SAGE_DEEP))
    g.append(leaf(100, 176, 76, 48, 36, SAGE))
    g.append(leaf(100, 138, 66, 42, -54, SAGE_DEEP))
    g.append(leaf(100, 138, 66, 42, 54, SAGE))
    g.append(f'<path d="M100 184 L100 76" stroke="{SAGE_DEEP}" stroke-width="5.5" stroke-linecap="round"/>')

    def bloom(cx, cy, r, petals=8):
        # A thin sage rim gives the white petals an edge; without it the bloom
        # dissolves into any pale surface behind it.
        return (
            f'<circle cx="{cx}" cy="{cy}" r="{r * 1.02}" fill="{SAGE_LIGHT}" opacity="0.55"/>'
            + rounded_petal_ring(cx, cy, petals, r * 0.16, r, CREAM)
            + f'<circle cx="{cx}" cy="{cy}" r="{r * 0.3}" fill="{JASMINE_BUD}"/>'
        )

    g.append(bloom(66, 96, 30))
    g.append(bloom(136, 108, 26))
    # One unopened bud. Sambac is picked in bud, so the bud is the form a grower
    # actually recognises and it belongs in the picture.
    g.append(
        f'<path d="M100 84 L100 62" stroke="{SAGE_DEEP}" stroke-width="4.4" stroke-linecap="round"/>'
        f'<ellipse cx="100" cy="48" rx="13" ry="22" fill="{CREAM}" stroke="{SAGE_LIGHT}" stroke-width="2.5"/>'
        f'<path d="M100 32 L100 62" stroke="{JASMINE_BUD}" stroke-width="2.4" stroke-linecap="round"/>'
    )
    return "".join(g)


def gerbera():
    """Gerbera jamesonii -- a basal rosette of lobed leaves and one large
    solitary capitulum on a leafless stem."""
    g = [backdrop("#F7E8E2")]
    # Basal rosette. Gerbera leaves come from the crown, never up the stem.
    g.append(leaf(100, 186, 60, 42, -72, SAGE_DEEP))
    g.append(leaf(100, 186, 60, 42, 72, SAGE_DEEP))
    g.append(leaf(100, 186, 54, 38, -40, SAGE))
    g.append(leaf(100, 186, 54, 38, 40, SAGE))
    g.append(f'<path d="M100 182 L100 96" stroke="{SAGE_DEEP}" stroke-width="6" stroke-linecap="round"/>')
    # One flower head, two ranks of ray florets, dark disc.
    g.append(petal_ring(100, 88, 18, 16, 60, 15, GERBERA_PETAL_DEEP, phase=10))
    g.append(petal_ring(100, 88, 18, 14, 54, 16, GERBERA_PETAL, phase=0))
    g.append(f'<circle cx="100" cy="88" r="17" fill="{GERBERA_DISC}"/>')
    g.append(f'<circle cx="100" cy="88" r="8" fill="{TERRACOTTA_DEEP}" opacity="0.55"/>')
    return "".join(g)


def rose():
    """Rosa spp. -- pinnate leaves with serrate leaflets, and a high-centred
    double bloom drawn as nested petal ranks."""
    g = [backdrop("#F4E6E4")]
    g.append(leaf(100, 180, 56, 34, -60, SAGE_DEEP))
    g.append(leaf(100, 180, 56, 34, 60, SAGE))
    g.append(leaf(100, 148, 48, 30, -68, SAGE))
    g.append(leaf(100, 148, 48, 30, 68, SAGE_LIGHT))
    g.append(f'<path d="M100 186 L100 96" stroke="{SAGE_DEEP}" stroke-width="5.5" stroke-linecap="round"/>')
    # Nested ranks, outer to inner, so the bloom reads as a double rose.
    g.append(rounded_petal_ring(100, 84, 7, 18, 58, ROSE_PETAL_DEEP, phase=25))
    g.append(rounded_petal_ring(100, 84, 7, 12, 46, ROSE_PETAL, phase=0))
    g.append(rounded_petal_ring(100, 84, 5, 6, 30, ROSE_PETAL_DEEP, phase=36))
    g.append(f'<circle cx="100" cy="84" r="9" fill="{ROSE_PETAL}"/>')
    g.append(
        f'<path d="M95 84 A 7 7 0 1 1 105 84" fill="none" stroke="{ROSE_PETAL_DEEP}" '
        f'stroke-width="3" stroke-linecap="round"/>'
    )
    return "".join(g)


def bougainvillea():
    """Bougainvillea glabra -- the colour is bracts, not petals. Three papery
    bracts per cluster, each around one small cream tubular flower. Drawing it
    as a petalled flower would teach the grower the wrong thing."""
    g = [backdrop("#F3E4EA")]
    g.append(leaf(100, 184, 62, 40, -56, SAGE_DEEP))
    g.append(leaf(100, 184, 62, 40, 56, SAGE))
    g.append(f'<path d="M100 188 L100 108" stroke="{SAGE_DEEP}" stroke-width="5" stroke-linecap="round"/>')
    g.append(f'<path d="M100 140 L64 108" stroke="{SAGE_DEEP}" stroke-width="4" stroke-linecap="round"/>')
    g.append(f'<path d="M100 132 L138 104" stroke="{SAGE_DEEP}" stroke-width="4" stroke-linecap="round"/>')

    def cluster(cx, cy, r, rot=0):
        """Three bracts at 120 degrees around one flower.

        The bracts are pointed ovates with a visible midrib, not discs. An
        earlier pass drew them rounded and the cluster read as a bunch of
        berries -- which is exactly the misidentification the illustration is
        supposed to prevent.
        """
        out = []
        for i in range(3):
            a = rot + i * 120
            tip = -r * 1.35
            out.append(
                f'<g transform="translate({cx} {cy}) rotate({a})">'
                f'<path d="M0 {-r * 0.14} '
                f'C {r * 0.72} {-r * 0.42} {r * 0.62} {-r * 1.02} 0 {tip} '
                f'C {-r * 0.62} {-r * 1.02} {-r * 0.72} {-r * 0.42} 0 {-r * 0.14} Z" '
                f'fill="{BOUGAIN_BRACT_DEEP if i == 1 else BOUGAIN_BRACT}"/>'
                f'<path d="M0 {-r * 0.2} L0 {tip * 0.9}" stroke="{BOUGAIN_BRACT_DEEP}" '
                f'stroke-width="1.8" opacity="0.5" stroke-linecap="round" fill="none"/>'
                f"</g>"
            )
        # The actual flower: small, cream, tubular, in the middle. This is the
        # part a grower keeps looking for and never finds, because the colour is
        # all bract.
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 0.19}" fill="{CREAM}"/>')
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{r * 0.08}" fill="{SAGE_LIGHT}"/>')
        return "".join(out)

    g.append(cluster(62, 104, 27, rot=-20))
    g.append(cluster(140, 98, 25, rot=25))
    g.append(cluster(101, 56, 29, rot=0))
    return "".join(g)


def adenium():
    """Adenium obesum -- the whole identity of this plant is the caudex, so the
    drawing is bottom-heavy on purpose: a fat, tapering, pale trunk sitting on
    visible splayed surface roots, with thin branches and five-lobed flowers on
    top.

    Two things are drawn deliberately rather than decoratively. The caudex is
    ABOVE the soil line, because burying it is the single most consequential
    mistake with this plant and the picture should not model the error. And the
    flowers have five broad lobes fused into a pale throat, which is what
    obesum actually does -- a many-petalled bloom would draw a double hybrid and
    imply the wrong plant to anyone matching the picture against their own.
    """
    g = [backdrop("#F6E7EA")]

    # Surface roots first, so the caudex sits on top of where they join. Splayed
    # and low -- this is the form years of caudex lifting produce.
    for x1, y1, cx, cy, x2, y2, w in (
        (78, 162, 62, 174, 46, 177, 11),
        (122, 162, 138, 174, 154, 177, 11),
        (90, 168, 76, 178, 62, 183, 8),
        (110, 168, 124, 178, 138, 183, 8),
    ):
        g.append(
            f'<path d="M{x1} {y1} Q {cx} {cy} {x2} {y2}" stroke="{CAUDEX_SHADE}" '
            f'stroke-width="{w}" stroke-linecap="round" fill="none"/>'
        )

    # The caudex. Broad and flared at the base, drawing smoothly inward to a
    # narrow top where the branches leave -- that silhouette IS the plant, and
    # drawing it as a ball would just be a pot.
    g.append(
        f'<path d="M100 174 '
        f'C 66 174 50 158 53 134 '
        f'C 56 116 82 112 94 100 '
        f'C 97 96 103 96 106 100 '
        f'C 118 112 144 116 147 134 '
        f'C 150 158 134 174 100 174 Z" fill="{CAUDEX}" '
        f'stroke="{CAUDEX_SHADE}" stroke-width="2.5"/>'
    )
    # Two faint contour lines across the swell. A flat fill reads as a pot; these
    # give it the girth the section is entirely about, without a highlight blob.
    g.append(
        f'<path d="M64 146 Q 100 158 136 146" stroke="{CAUDEX_SHADE}" stroke-width="2" '
        f'opacity="0.35" fill="none" stroke-linecap="round"/>'
        f'<path d="M72 128 Q 100 138 128 128" stroke="{CAUDEX_SHADE}" stroke-width="2" '
        f'opacity="0.25" fill="none" stroke-linecap="round"/>'
    )

    # Branches: few, thin and short. The proportion is what makes the trunk read
    # as swollen instead of making the plant read as small.
    for x2, y2 in ((64, 68), (100, 54), (138, 70)):
        g.append(
            f'<path d="M100 104 Q {(100 + x2) / 2} {80} {x2} {y2}" stroke="{CAUDEX_SHADE}" '
            f'stroke-width="5" stroke-linecap="round" fill="none"/>'
        )

    # Obovate leaves, glossy deep green, clustered at the branch ends.
    g.append(leaf(78, 84, 30, 17, -52, SAGE_DEEP))
    g.append(leaf(122, 86, 30, 17, 52, SAGE_DEEP))
    g.append(leaf(88, 72, 26, 15, -22, SAGE))
    g.append(leaf(112, 74, 26, 15, 22, SAGE))

    def bloom(cx, cy, r):
        # Five broad lobes fused into a pale throat -- what obesum actually does.
        # A many-petalled bloom would draw a double hybrid and mislead anyone
        # holding the picture up against their own plant.
        return (
            rounded_petal_ring(cx, cy, 5, r * 0.2, r, ADENIUM_PETAL_DEEP, phase=36)
            + rounded_petal_ring(cx, cy, 5, r * 0.16, r * 0.88, ADENIUM_PETAL, phase=36)
            + f'<circle cx="{cx}" cy="{cy}" r="{r * 0.3}" fill="{ADENIUM_THROAT}"/>'
        )

    g.append(bloom(61, 60, 20))
    g.append(bloom(141, 62, 19))
    g.append(bloom(100, 44, 22))
    return "".join(g)


def generic():
    """Fallback for a plant with no illustration yet. Deliberately a plain leafy
    sprig with no flower -- it must not imply a bloom the record never claimed."""
    g = [backdrop(CREAM_DARK)]
    g.append(f'<path d="M100 178 L100 60" stroke="{SAGE_DEEP}" stroke-width="6" stroke-linecap="round"/>')
    g.append(leaf(100, 166, 66, 42, -58, SAGE_DEEP))
    g.append(leaf(100, 158, 66, 42, 58, SAGE))
    g.append(leaf(100, 128, 62, 40, -50, SAGE))
    g.append(leaf(100, 120, 62, 40, 50, SAGE_LIGHT))
    g.append(leaf(100, 88, 56, 36, 0, SAGE))
    return "".join(g)


PLANTS = {
    "jasminum-sambac": jasmine,
    "gerbera-jamesonii": gerbera,
    "rosa": rose,
    "bougainvillea-glabra": bougainvillea,
    "adenium-obesum": adenium,
    "generic": generic,
}

print("plant art ->", os.path.realpath(OUT))
for name, fn in PLANTS.items():
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {S} {S}" width="{S}" height="{S}">'
        f"{fn()}</svg>"
    )
    # 480px covers a 160dp detail hero on a 3x screen.
    cairosvg.svg2png(
        bytestring=svg.encode(),
        write_to=os.path.join(OUT, f"{name}.png"),
        output_width=480,
        output_height=480,
    )
    print(f"  {name}.png")
