"""Turn a script font into the inline SVG signature used by the site.

    pip install fonttools
    python3 tools/signature.py Parisienne-Regular.ttf > signature.svg

Then paste the output over the <!-- SIGNATURE --> block in index.html.

What it does: pulls the outlines for "Omar Mohamed" out of the TTF, bakes them
into one SVG (the ink, #sign-omar) plus a mask of the same outlines (#sign-write)
that script.js animates with stroke-dashoffset to write the name on. Each
glyph's outline length and its slice of the writing time are baked in too, so
the page needs no font file and no measuring at runtime.

Swapping the face = run this with a different TTF and paste the result.
"""
import sys
import math
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.basePen import BasePen
from fontTools.misc.bezierTools import calcQuadraticArcLength, calcCubicArcLength

TEXT = "Omar Mohamed"
WRITE_MS = 1150    # how long the whole name takes to write
TRACK = 1.0        # advance multiplier, to tighten or loosen the letters
PEN_RATIO = 0.115  # brush width as a share of the em (bigger = reveals faster)
PAD_RATIO = 0.02   # padding around the name, share of the em
INK_STROKE = 0.9   # px of outline added to the ink, so a thin script reads on a phone


class LengthPen(BasePen):
    """Total outline length, so the dash can be baked in."""

    def __init__(self, glyphSet):
        super().__init__(glyphSet)
        self.total = 0.0
        self.prev = (0.0, 0.0)
        self.first = (0.0, 0.0)

    def _moveTo(self, pt):
        self.prev = pt
        self.first = pt

    def _lineTo(self, pt):
        self.total += math.hypot(pt[0] - self.prev[0], pt[1] - self.prev[1])
        self.prev = pt

    def _curveToOne(self, p1, p2, p3):
        self.total += calcCubicArcLength(self.prev, p1, p2, p3)
        self.prev = p3

    def _qCurveToOne(self, p1, p2):
        self.total += calcQuadraticArcLength(self.prev, p1, p2)
        self.prev = p2

    def _closePath(self):
        self.total += math.hypot(self.prev[0] - self.first[0], self.prev[1] - self.first[1])
        self.prev = self.first

    def _endPath(self):
        pass


def fmt(v):
    s = "%.1f" % v
    return s[:-2] if s.endswith(".0") else s


def main(path):
    font = TTFont(path)
    upem = font["head"].unitsPerEm
    cmap = font.getBestCmap()
    hmtx = font["hmtx"]
    glyphset = font.getGlyphSet()
    pen_width = upem * PEN_RATIO
    pad = upem * PAD_RATIO

    items, x = [], 0.0
    for ch in TEXT:
        if ch == " ":
            x += hmtx[cmap[ord("n")]][0] * 0.5
            continue
        gname = cmap[ord(ch)]
        bpen = BoundsPen(glyphset)
        glyphset[gname].draw(bpen)
        if not bpen.bounds:
            x += hmtx[gname][0] * TRACK
            continue
        xmin, ymin, xmax, ymax = bpen.bounds
        items.append({"g": gname, "x": x, "bbox": (xmin + x, -ymax, xmax + x, -ymin)})
        x += hmtx[gname][0] * TRACK

    minx = min(i["bbox"][0] for i in items) - pad
    miny = min(i["bbox"][1] for i in items) - pad
    maxx = max(i["bbox"][2] for i in items) + pad
    maxy = max(i["bbox"][3] for i in items) + pad
    W, H = maxx - minx, maxy - miny

    for i in items:
        spen = SVGPathPen(glyphset, ntos=fmt)
        glyphset[i["g"]].draw(TransformPen(spen, (1, 0, 0, -1, i["x"] - minx, -miny)))
        i["d"] = spen.getCommands()
        lpen = LengthPen(glyphset)
        glyphset[i["g"]].draw(lpen)
        i["len"] = lpen.total

    total = sum(i["len"] for i in items)
    t = 0.0
    for i in items:
        i["delay"] = t / total * WRITE_MS
        i["dur"] = max(110.0, i["len"] / total * WRITE_MS)
        t += i["len"]

    vb = "0 0 %s %s" % (fmt(W), fmt(H))
    paths = "".join(
        '\n      <path d="%s" stroke="currentColor" stroke-width="%s" '
        'vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" />'
        % (i["d"], INK_STROKE) for i in items)
    pens = "".join(
        '\n        <path class="pen" style="--len:%s;--d:%sms;--dur:%sms" d="%s" />'
        % (fmt(round(i["len"])), fmt(round(i["delay"])), fmt(round(i["dur"])), i["d"]) for i in items)

    print(f"""<!-- ============ SIGNATURE ============
     "Omar Mohamed" as real outlines, generated from the script face by
     tools/signature.py. Nothing is downloaded for it.
       #sign-omar  the ink
       #sign-write the brush that draws it on (stroke-dashoffset, see script.js)
     ============================================== -->
<svg class="sign-defs" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    <symbol id="sign-omar" viewBox="{vb}">{paths}
    </symbol>
    <mask id="sign-write" maskUnits="userSpaceOnUse" x="0" y="0" width="{fmt(W)}" height="{fmt(H)}">
      <g fill="none" stroke="#fff" stroke-width="{fmt(pen_width)}" stroke-linecap="round" stroke-linejoin="round">{pens}
      </g>
    </mask>
  </defs>
</svg>""")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    main(sys.argv[1])
