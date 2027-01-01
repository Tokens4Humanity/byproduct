#!/usr/bin/env python3
"""How many fills does a glass water bottle need to beat a plastic one?

Standard library only. The stage numbers below were read by eye from Figure 4
(page 10) of Ferrara, De Feo and Picone, Recycling 2021, 6, 50. They are part of
a picture, so no script can pull them out of the PDF. This script checks the
file it was given, checks the numbers against the printed totals, recalculates
the results and writes public/data/refill.json. It does not share code with
public/src/refill.ts.

    python3 research/refill/breakeven.py [path/to/recycling-06-00050.pdf]
"""

import hashlib
import json
import math
import sys
import urllib.error
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
URL = "https://mdpi-res.com/d_attachment/recycling/recycling-06-00050/article_deploy/recycling-06-00050.pdf"
SHA256 = "7c5a713b232288f32b7b836a9e8917a21edd8ff96f363ab154eefc0a0d0b6756"

FILLS = 7  # the bottler replaces about 14% of bottles each round (page 6)
REPLACED = 0.14
GLASS_GRAMS = 450
PET_GRAMS = {"still": 22.8, "sparkling": 25.7}  # Table 2, page 5
KM_STILL = 213  # page 5
KM_SPARKLING_TEXT = 186  # page 5, disagrees with Table 4
KM_SPARKLING = 150.3  # from Table 4, see distance_check()
LOCAL_KM = 30
LOWEST_SHARE = 0.35

# Figure 4, per litre: packaging, bottling plant, transport, end of life,
# then the total printed above the bar. None means the bar has no label.
FIGURE = {
    "co2": ("g CO2e per litre", {
        "still": ((95.0, 10.7, 109.2, -24.3, 190.7), (109.0, 6.2, 55.5, 17.9, 188.5)),
        "sparkling": ((95.0, 10.7, 84.7, -24.3, 166.1), (122.6, 6.2, 43.2, 19.9, 191.9)),
    }),
    "fossil": ("g oil eq per litre", {
        "still": ((25.2, None, 37.2, -3.9, 61.2), (51.8, None, 18.7, -9.5, 62.7)),
        "sparkling": ((25.2, None, 28.8, -3.9, 52.8), (58.4, None, 14.6, -10.7, 64.0)),
    }),
    "particles": ("mg PM2.5 eq per litre", {
        "still": ((201.0, 19.1, 115.4, -28.7, 306.8), (130.5, 8.2, 60.6, -19.5, 179.8)),
        "sparkling": ((201.0, 19.1, 89.3, -28.7, 280.6), (146.7, 8.2, 45.3, -21.8, 178.5)),
    }),
    "acid": ("mg SO2 eq per litre", {
        "still": ((535.1, 42.3, 266.6, -92.1, 752.0), (334.5, 25.3, 138.4, -44.8, 453.4)),
        "sparkling": ((535.1, 42.3, 206.7, -92.1, 692.0), (376.2, 25.3, 105.3, -50.2, 456.6)),
    }),
}

# Table 4 (page 6), kg km per litre: first delivery, second delivery, empties back.
TABLE4 = {
    "still": {"glass": (361.3, 50.1, 144.1), "pet": (228.9, 31.7)},
    "sparkling": {"glass": (255.0, 50.1, 101.7), "pet": (162.1, 31.7)},
}

# Tua, Grosso and Rigamonti, Procedia CIRP 90 (2020): Figure 5 (climate, glass
# refilled n times as a percent of throwaway glass) and the loss rates.
THROWAWAY = {
    "km": 200,
    "year": 2017,
    "ratio": [[1, 103], [2, 65], [3, 52], [4, 46], [5, 42], [6, 40], [7, 38],
              [8, 37], [9, 35], [10, 35], [15, 32], [20, 31], [25, 30], [30, 30]],
    "lost": 1.31,
    "rejected": 1.82,
    "cap": 30,
}


def read_pdf(argv):
    if len(argv) > 1:
        return Path(argv[1]).read_bytes()
    request = urllib.request.Request(URL, headers={"User-Agent": "byproduct-research"})
    try:
        with urllib.request.urlopen(request, timeout=60) as response:
            return response.read()
    except (urllib.error.URLError, TimeoutError) as error:
        sys.exit(
            f"Could not download the paper ({error}). The publisher often refuses "
            f"scripts.\nSave {URL} in a browser and run:\n"
            "  python3 research/refill/breakeven.py path/to/the.pdf"
        )


def stages():
    """The four stage values for each bar, checked against the printed totals."""
    out = {}
    for impact, (unit, waters) in FIGURE.items():
        out[impact] = {"unit": unit}
        for water, bars in waters.items():
            row = {}
            for system, (made, plant, road, end, total) in zip(("glass", "pet"), bars):
                if plant is None:
                    # Derived: the unlabelled bar is the total minus the other three.
                    plant = round(total - made - road - end, 1)
                values = [made, plant, road, end]
                assert abs(sum(values) - total) <= 0.15, (impact, water, system, sum(values), total)
                row[system] = values
                row[system + "Total"] = total
            out[impact][water] = row
    # The same bottling line handles both waters, so the derived bars must match.
    for system in ("glass", "pet"):
        assert out["fossil"]["still"][system][1] == out["fossil"]["sparkling"][system][1]
    return out


def distance_check():
    """Sparkling distance three ways: the ratio of kg km times the still km."""
    still, sparkling = TABLE4["still"], TABLE4["sparkling"]
    ways = [
        KM_STILL * sparkling["glass"][0] / still["glass"][0],
        KM_STILL * sparkling["glass"][2] / still["glass"][2],
        KM_STILL * sparkling["pet"][0] / still["pet"][0],
    ]
    # The third is a little high because the sparkling plastic bottle and cap
    # are 3.4 g heavier, which this ratio leaves in.
    assert all(abs(km - KM_SPARKLING) < 0.6 for km in ways), ways
    assert all(abs(km - KM_SPARKLING_TEXT) > 30 for km in ways), ways
    return ways


def parts(data, impact, water):
    made, plant, road, end = data[impact][water]["glass"]
    return made + end, plant, road, sum(data[impact][water]["pet"])


def breakeven(bottle, room, share=1.0):
    """Fills where glass equals plastic, or None if it never does.

    room is what plastic leaves for the glass bottle and its extras.
    """
    left = room - (1 - share) * bottle
    return FILLS * share * bottle / left if left > 0 else None


def results(data):
    found = {}
    for impact in FIGURE:
        for water in ("still", "sparkling"):
            bottle, plant, road, pet = parts(data, impact, water)
            full = breakeven(bottle, pet - plant - road)
            low = breakeven(bottle, pet - plant - road, LOWEST_SHARE)
            fills = math.ceil(full)
            other = math.inf if low is None else math.ceil(low)
            bound = "exact" if other == fills else "at most" if other < fills else "at least"
            found[impact, water] = (full, low, fills, bound)
    return found


def at_km(data, impact, km, share=1.0):
    """Still water at another distance: a straight line through both distances."""
    bottle, plant, road, pet = parts(data, impact, "still")
    new = {}
    for system in ("glass", "pet"):
        far = data[impact]["still"][system][2]
        near = data[impact]["sparkling"][system][2]
        new[system] = far + (far - near) / (KM_STILL - KM_SPARKLING) * (km - KM_STILL)
    pet_new = pet - data[impact]["still"]["pet"][2] + new["pet"]
    return breakeven(bottle, pet_new - plant - new["glass"], share)


def chart(data):
    """Write distance.svg: fills needed against delivery distance, still water."""
    left, top, width, height, km_max, fill_max = 60, 40, 520, 280, 400, 20

    def x(km):
        return left + width * km / km_max

    def y(fills):
        return top + height * (1 - fills / fill_max)

    def line(impact, a, b, share):
        """Points from a km to b km, stopping where the line leaves the chart."""
        points = []
        for km in range(a, b + 1):
            fills = at_km(data, impact, km, share)
            if fills is None or fills > fill_max:
                break
            points.append(f"{x(km):.1f},{y(fills):.1f}")
        return " ".join(points)

    low, high = round(KM_SPARKLING), KM_STILL
    svg = [
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 390" font-family="sans-serif" font-size="12">',
        '<rect width="620" height="390" fill="#fff"/>',
        '<text x="12" y="22" font-size="14" font-weight="bold">Fills a 1 L glass bottle needs to match plastic (still water)</text>',
    ]
    for f in range(0, fill_max + 1, 5):
        svg.append(f'<path d="M{left} {y(f):.1f}H{left + width}" stroke="#ddd"/>')
        svg.append(f'<text x="{left - 8}" y="{y(f) + 4:.1f}" text-anchor="end">{f}</text>')
    for km in range(0, km_max + 1, 100):
        svg.append(f'<text x="{x(km):.1f}" y="{top + height + 18}" text-anchor="middle">{km}</text>')
    for impact, colour in (("co2", "#111"), ("fossil", "#1a5fd0")):
        for a, b, dash in ((0, low, ' stroke-dasharray="5 4"'), (low, high, ""), (high, km_max, ' stroke-dasharray="5 4"')):
            svg.append(f'<polyline fill="none" stroke="{colour}" stroke-width="2.5"{dash} points="{line(impact, a, b, 1.0)}"/>')
        svg.append(f'<polyline fill="none" stroke="{colour}" stroke-dasharray="1 4" points="{line(impact, 0, km_max, 0.5)}"/>')
    svg.append(f'<path d="M{left} {y(FILLS):.1f}H{left + width}" stroke="#c22" stroke-width="1.5"/>')
    svg.append(f'<text x="{left + 6}" y="{y(FILLS) - 6:.1f}" fill="#c22">{FILLS} fills: this bottler</text>')
    svg.append(f'<text x="{left + width / 2}" y="356" text-anchor="middle">Delivery distance, km. Solid: between the study\'s two distances. Dashed: our estimate.</text>')
    svg.append('<text x="12" y="372" fill="#666">Black: CO2e. Blue: fossil fuel. Dots: only half of the packaging figure is the bottle.</text>')
    svg.append('<text x="12" y="386" fill="#666">Ferrara et al. 2021, Campania.</text>')
    svg.append("</svg>")
    (HERE / "distance.svg").write_text("\n".join(svg) + "\n", encoding="utf-8")


def main():
    pdf = read_pdf(sys.argv)
    digest = hashlib.sha256(pdf).hexdigest()
    if digest != SHA256:
        sys.exit(f"This is not the checked copy of the paper: SHA-256 {digest}, expected {SHA256}")
    data = stages()
    print("Paper checksum and printed totals: ok")
    print("Sparkling distance from Table 4: "
          + ", ".join(f"{km:.1f}" for km in distance_check())
          + f" km (the text says {KM_SPARKLING_TEXT})")

    print(f"\nFills to match plastic (the bottler manages {FILLS})")
    for (impact, water), (full, low, fills, bound) in results(data).items():
        low_text = "never" if low is None else f"{low:.2f}"
        print(f"  {impact:9} {water:9} share 1: {full:5.2f}  share {LOWEST_SHARE}: {low_text:>5}  -> {bound} {fills}")

    for impact in ("co2", "fossil"):
        print(f"\nStill water {impact} by distance (share 1 / share 0.5)")
        for km in (0, 100, 150, 213, 300, 400):
            a, b = at_km(data, impact, km), at_km(data, impact, km, 0.5)
            print(f"  {km:3} km: {a:5.2f} / " + ("never" if b is None else f"{b:.2f}"))

    loss = THROWAWAY["lost"] + THROWAWAY["rejected"]
    print(f"\nNorthern Italy loses {loss:.2f} bottles per 100 each round: about {100 / loss:.1f} fills on average")

    record = {
        "fills": FILLS,
        "replaced": REPLACED,
        "glass": GLASS_GRAMS,
        "pet": PET_GRAMS,
        "km": {"still": KM_STILL, "sparkling": KM_SPARKLING},
        "kmText": {"still": KM_STILL, "sparkling": KM_SPARKLING_TEXT},
        "local": LOCAL_KM,
        "impacts": data,
        "throwaway": THROWAWAY,
    }
    (ROOT / "public/data/refill.json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    chart(data)
    print("\nWrote public/data/refill.json and research/refill/distance.svg")


if __name__ == "__main__":
    main()
