"""Regenerate the hand-drawn box outlines in src/theme/rustic.css.

Each outline is a vector SVG used as a 9-slice border-image (18px corners, `round` repeat).
The middle of each edge is a wobble that repeats seamlessly, so it keeps the same scribble at any box
size and stays smooth at any zoom. Corners overshoot slightly; a faint second stroke adds the sketch.

Usage: python3 scripts/rustic-outlines.py   (rewrites the six outline URLs in place, in this order:
light A, light B, light hover, dark A, dark B, dark hover)
"""
import math
import random
import re
from urllib.parse import quote

N = 156  # svg size (px)
C = 18  # corner slice
P = 9  # line distance from the svg edge (the ::after sits 9px outside the box)
SEG = N - 2 * C  # repeating middle of each edge
CSS = "src/theme/rustic.css"
COLORS = {"light": "#9d8f74", "light-hover": "#5f533f", "dark": "#7a705e", "dark-hover": "#b0a693"}


def wobble(t, terms):
    """Periodic over one tile: 0 at both ends with matching slope, so tiles join seamlessly."""
    return sum(a * math.sin(2 * math.pi * k * t + ph) - a * math.sin(ph) for a, k, ph in terms)


def edge_points(terms, steps=40):
    return [(C + SEG * i / steps, P + wobble(i / steps, terms)) for i in range(steps + 1)]


def place(pts, side):
    """Points drawn along the top edge, moved to `side`."""
    return {
        "top": lambda x, y: (x, y),
        "bottom": lambda x, y: (x, N - y),
        "left": lambda x, y: (y, x),
        "right": lambda x, y: (N - y, x),
    }[side], pts


def path(pts):
    return "M" + " L".join(f"{x:.2f} {y:.2f}" for x, y in pts)


def outline(seed, color):
    rnd = random.Random(seed)
    strokes = []
    for side in ("top", "right", "bottom", "left"):
        move, _ = place([], side)
        main = edge_points([(rnd.uniform(0.55, 0.8), 1, rnd.uniform(0, 6.28)), (rnd.uniform(0.25, 0.4), 2, rnd.uniform(0, 6.28)), (rnd.uniform(0.1, 0.18), 5, rnd.uniform(0, 6.28))])
        # Run a little past each corner, like a quick pen stroke.
        start = (P - rnd.uniform(1.2, 3.0), P + rnd.uniform(-0.7, 0.7))
        end = (N - P + rnd.uniform(1.2, 3.0), P + rnd.uniform(-0.7, 0.7))
        pts = [start, (C - 6, P + rnd.uniform(-0.3, 0.3))] + main + [(N - C + 6, P + rnd.uniform(-0.3, 0.3)), end]
        strokes.append((path([move(x, y) for x, y in pts]), 1.5, 1))
        # Faint second pass, slightly inside.
        sketch = edge_points([(rnd.uniform(0.4, 0.7), 1, rnd.uniform(0, 6.28)), (rnd.uniform(0.2, 0.35), 2, rnd.uniform(0, 6.28))])
        strokes.append((path([move(x, y + 0.9) for x, y in sketch]), 0.9, 0.45))
    body = "".join(
        f"<path d='{d}' fill='none' stroke='{color}' stroke-width='{w}' stroke-opacity='{o}' stroke-linecap='round' stroke-linejoin='round'/>" for d, w, o in strokes
    )
    svg = f"<svg xmlns='http://www.w3.org/2000/svg' width='{N}' height='{N}' viewBox='0 0 {N} {N}'>{body}</svg>"
    return 'url("data:image/svg+xml,' + quote(svg, safe=" =:/,.'-") + '")'


if __name__ == "__main__":
    urls = iter([
        outline(11, COLORS["light"]), outline(29, COLORS["light"]), outline(11, COLORS["light-hover"]),
        outline(11, COLORS["dark"]), outline(29, COLORS["dark"]), outline(11, COLORS["dark-hover"]),
    ])
    css = open(CSS).read()
    pattern = re.compile(r'url\("data:image/svg\+xml,[^"]*width=\'\d+\' height=\'\d+\' viewBox=\'0 0 (\d+) \1\'%3E[^"]*"\)')
    count = 0

    def swap(m):
        global count
        if m.group(1) == "400":  # the row/cell frame, not an outline
            return m.group(0)
        count += 1
        return next(urls)

    css = pattern.sub(swap, css)
    open(CSS, "w").write(css)
    print(f"replaced {count} outlines")
