"""Where 100 g of used liquid carton goes, by country and layer.

Python 3.11+, no packages, no network. Run from the repository root:
    python3 research/cartons/ledger.py
"""

import json
import random
from pathlib import Path
from statistics import fmean, median

HERE = Path(__file__).parent
ROOT = HERE.parents[1]
DATA = json.loads((HERE / "countries.json").read_text())
SHARED = {k: v["range"] for k, v in DATA["shared"].items()}
N = 20_000
SEED = 20261230
KINDS = ("fresh", "long")


def draw(r, rng):
    if isinstance(r, (int, float)):
        return float(r)
    if len(r) == 2:
        return rng.uniform(*r)
    return rng.triangular(r[0], r[2], r[1])


def middle(r):
    if isinstance(r, (int, float)):
        return float(r)
    return sum(r) / 2 if len(r) == 2 else r[1]


def ranges(code):
    """All uncertain inputs of one country, by name."""
    c = DATA["countries"][code]
    out = {"yield": SHARED[c["yield"]]}
    if "dirt" in c:
        out["dirt"] = SHARED[c["dirt"]]
    if "dirt_range" in c:
        out["dirt"] = c["dirt_range"]
    if "extra_dirt" in c:
        out["dirt"] = [1 - c["extra_dirt"][1], 1 - c["extra_dirt"][0]]
        out["members"] = c["members"]
        out["residue_yield"] = SHARED["residue_yield"]
        return out
    if "sorted" in c:
        out["sorted"] = c["sorted"]
    if "yield_ordinary" in c:
        out["yield_ordinary"] = SHARED[c["yield_ordinary"]]
    if "treated_kt" in c:
        out["treated_kt"] = c["treated_kt"]
    elif "residue_range" in c:
        out["residue"] = c["residue_range"]
    elif isinstance(c["residue"], str):
        out["residue"] = SHARED[c["residue"]]
    out["residue_yield"] = SHARED["residue_yield"]
    return out


def chain(code, kind, v):
    """Shares for one draw: to a carton mill, to an ordinary mill, residue treated."""
    c = DATA["countries"][code]
    clean = 1 - v["dirt"]
    ordinary = 0.0
    if code == "BE":
        fiber = c["fiber_recycled"] / c["fiber_sold"]
        mill = fiber * v["members"] * clean
        treated = (c["polyal_recycled"] / c["polyal_sold"]) / fiber
    elif code == "NL":
        treated = v["residue"]
        sent = c["reported"] / 100 / (0.62 + 0.25 * 0.9 * 0.93 * 0.8 * treated)
        mill = sent * clean
    elif code == "JP":
        mill, treated = c["arrival"][kind] * clean, v["residue"]
    elif code == "DE":
        mill = c["delivered"] / c["sold"] * clean
        left = c["delivered"] * clean * (1 - c["mix_fiber"])
        treated = min(1.0, v["treated_kt"] / left)
    else:
        gross = c["delivered"] / c["sold"] if "sold" in c else c["reported"] / 100
        mill = gross * v.get("sorted", 1.0) * clean
        ordinary = c.get("in_paper", 0) / c.get("sold", 1) * clean
        treated = v["residue"] if "residue" in v else c["residue"]
    return mill, ordinary, treated


def split(code, kind, v, layers, levers=None):
    """Grams of each layer in each place. Every layer sums to its own weight."""
    mill, ordinary, treated = chain(code, kind, v)
    y, yo, p = v["yield"], v.get("yield_ordinary", 0.0), v["residue_yield"]
    levers = levers or {}
    if "delivery" in levers:
        # More delivery keeps today's split between carton mills and ordinary ones.
        gain = max(1.0, levers["delivery"] / (mill + ordinary))
        mill, ordinary = mill * gain, ordinary * gain
    if "yield" in levers:
        y, yo = max(y, levers["yield"]), max(yo, levers["yield"])
    if "residue" in levers:
        treated = max(treated, levers["residue"])
        if ordinary:  # Treating residue needs the cartons at a carton mill.
            treated = treated * (mill + ordinary) / mill
    arrived = mill + ordinary
    out = {}
    for layer, grams in layers.items():
        if layer == "fiber":
            back = mill * y + ordinary * yo
            row = (back, arrived - back, 0.0, 1 - arrived)
        else:
            back = mill * treated * p
            row = (back, 0.0, arrived - back, 1 - arrived)
        out[layer] = tuple(grams * x for x in row)
    return out


def layers_of(kind, pick):
    c = DATA["carton"][kind]
    fiber = 100 * pick(c["fiber"])
    metal = 100 * pick(c["aluminum"]) if c["aluminum"] else 0.0
    out = {"fiber": fiber, "plastic": 100 - fiber - metal}
    return out | ({"aluminum": metal} if metal else {})


def pct(xs, q):
    xs = sorted(xs)
    i = q * (len(xs) - 1)
    lo = int(i)
    return xs[lo] + (xs[min(lo + 1, len(xs) - 1)] - xs[lo]) * (i - lo)


def simulate(code, kind, fixed=None, n=N, even=False):
    rng = random.Random(SEED)
    rs = ranges(code)
    runs = []

    def pick(r):  # 'even' drops every middle value. It tests the triangular shape.
        return draw([r[0], r[-1]] if even and not isinstance(r, (int, float)) else r, rng)

    for _ in range(n):
        # Draw everything first, so fixing one input leaves the others unchanged.
        v = {k: pick(r) for k, r in rs.items()}
        layers = layers_of(kind, pick)
        if fixed:
            v[fixed] = middle(rs[fixed])
        runs.append((layers, split(code, kind, v, layers)))
    return runs


def total(run, fate=0):
    return sum(row[fate] for row in run.values())


def middle_case(code, kind, levers=None):
    v = {k: middle(r) for k, r in ranges(code).items()}
    return split(code, kind, v, layers_of(kind, middle), levers)


def summary(xs):
    xs = sorted(xs)
    return [round(pct(xs, 0.05), 1), round(pct(xs, 0.5), 1), round(pct(xs, 0.95), 1)]


def bar(grams, back, rows):
    """Segments that sum to the layer: sure, unknown, then the losses."""
    lo, hi = pct(back, 0.05), pct(back, 0.95)
    lost = [fmean(r[i] for r in rows) for i in (1, 2, 3)]
    scale = (grams - hi) / sum(lost)
    seg = [lo, hi - lo] + [x * scale for x in lost]
    return dict(zip(("back", "unknown", "mill", "after", "never"), (round(s, 1) for s in seg)))


def country(code, n=N):
    c = DATA["countries"][code]
    out = {k: c[k] for k in ("name", "period", "reported", "counts", "refs")}
    for kind in KINDS:
        runs = simulate(code, kind, n=n)
        backs = [total(s) for _, s in runs]
        width = pct(backs, 0.95) - pct(backs, 0.05)
        cut = {}
        for name in ranges(code) if kind == "long" else ():
            b = [total(s) for _, s in simulate(code, kind, name, n // 5)]
            cut[name] = max(0, round(100 * (1 - (pct(b, 0.95) - pct(b, 0.05)) / width)))
        out[kind] = {
            "back": summary(backs),
            "layers": {
                k: {
                    "grams": round(fmean(lay[k] for lay, _ in runs), 1),
                    "range": summary([s[k][0] for _, s in runs]),
                    "bar": bar(
                        fmean(lay[k] for lay, _ in runs),
                        [s[k][0] for _, s in runs],
                        [s[k] for _, s in runs],
                    ),
                }
                for k in runs[0][0]
            },
            "even": summary([total(s) for _, s in simulate(code, kind, n=n // 5, even=True)]),
            "arrived": summary([100 - total(s, 3) for _, s in runs]),
        }
        if cut:
            out[kind]["narrowing"] = dict(sorted(cut.items(), key=lambda kv: -kv[1]))
    return out


def levers():
    """Move one lever at a time to the best middle value documented in the set."""
    codes = list(DATA["countries"])
    mids = {c: {k: middle(r) for k, r in ranges(c).items()} for c in codes}
    best = {
        "delivery": max(sum(chain(c, "long", mids[c])[:2]) for c in codes),
        "yield": SHARED["yield"][2],
        "residue": chain("BE", "long", mids["BE"])[2],
    }
    rows = {}
    for c in codes:
        base = total(middle_case(c, "long"))
        rows[c] = {"now": round(base, 1)} | {
            k: round(total(middle_case(c, "long", {k: v})) - base, 1) for k, v in best.items()
        }
        rows[c]["all"] = round(total(middle_case(c, "long", best)), 1)
    return {"best": {k: round(v, 3) for k, v in best.items()}, "gain": rows}


ASK = {
    "yield": "fiber lost at the mill",
    "members": "cartons sold outside the packaging scheme",
    "yield_ordinary": "fiber lost in ordinary paper mills",
    "dirt": "dirt and moisture in the bales",
    "residue": "plastic and aluminum recycled after the mill",
    "treated_kt": "plastic and aluminum recycled after the mill",
}


def ask(narrowing):
    """The input that narrows the range most. Two within two points are a tie: the draw decides."""
    (first, a), (second, b) = list(narrowing.items())[:2]
    return ASK[first] + (f", tied with {ASK[second]}" if a - b < 2 else "")


def rerun(codes, n, fiber=None, belgium=None, dirt=None):
    """The long-life answer with some inputs swapped. The inputs are put back afterwards."""
    be, keep = DATA["countries"]["BE"], dict(SHARED)
    keep_be = be["extra_dirt"]
    SHARED["yield"] = fiber or SHARED["yield"]
    SHARED["dirt"] = dirt or SHARED["dirt"]
    be["extra_dirt"] = belgium or keep_be
    try:
        return {c: summary([total(s) for _, s in simulate(c, "long", n=n)]) for c in codes}
    finally:
        SHARED.update(keep)
        be["extra_dirt"] = keep_be


def with_pilot_yield(n=N):
    """The answer if fiber yield followed the 2013 mill test, which we opened after fixing the ledger."""
    trials = sorted(DATA["held_out"]["pilot_yield"]["trials"])
    return rerun(DATA["countries"], n, fiber=[trials[0], median(trials), trials[-1]])


def before_correction(n=N):
    """The answer with the two inputs we had misread."""
    old = DATA["before_correction"]
    return rerun(DATA["countries"], n, fiber=old["yield"], belgium=old["BE_extra_dirt"])


def with_bale_checks(n=N):
    """France if its bales hold the stray items Citeo measured and the dirt Vienna measured."""
    b = DATA["held_out"]["bales"]
    return rerun(["FR"], n, dirt=1 - (1 - b["stray"]) * (1 - b["dirt"]))


def extract(results):
    """The small file the website reads."""
    out = {}
    for code, r in results["countries"].items():
        gain = {k: results["levers"]["gain"][code][k] for k in ("delivery", "yield", "residue")}
        lever = max(gain, key=gain.get)
        out[code] = {k: r[k] for k in ("name", "period", "reported", "counts", "refs")} | {
            "ask": ask(r["long"]["narrowing"]),
            "lever": [lever, gain[lever]],
            "note": DATA["countries"][code].get("note", ""),
            "milltest": round(results["with_pilot_yield"][code][1] - r["long"]["back"][1], 1),
        }
        for kind in KINDS:
            out[code][kind] = {
                "back": r[kind]["back"],
                "layers": {k: v["bar"] | {"range": v["range"]} for k, v in r[kind]["layers"].items()},
            }
    return {"countries": out, "noFigure": results["no_figure"]}


def chart(results):
    """Reported rate against grams that come back. Readable at phone width."""
    kind_shown = lambda r: "fresh" if r["name"] == "Japan" else "long"
    rows = sorted(results["countries"].values(), key=lambda r: -r[kind_shown(r)]["back"][1])
    x = lambda g: 24 + g * 4.4
    h = 150 + 62 * len(rows)
    css = "text{font-family:Inter,Arial,sans-serif;fill:#13171d}.s{fill:#525b69;font-size:17px}.n{font-size:20px;font-weight:600}"
    dark = "text,.n{fill:#f1f3f6}.s{fill:#b3bbc7}.bg{fill:#13171d}.t{fill:#343b46}.r{stroke:#f1f3f6}"
    e = [
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 {h}" role="img" aria-label="Reported recycling rate and grams that come back from 100 grams of long-life carton in nine countries">',
        f"<style>{css}@media(prefers-color-scheme:dark){{{dark}}}</style>",
        f'<rect class="bg" width="480" height="{h}" fill="#fff"/>',
        '<text x="24" y="36" style="font-size:23px;font-weight:700">What comes back from 100 g</text>',
        '<text class="s" x="24" y="62">Long-life carton. Bar: likely range. Line: reported %.</text>',
    ]
    for i, r in enumerate(rows):
        y = 100 + 62 * i
        # Japan's rate covers packs without foil, so compare it with those.
        lo, _, hi = r[kind_shown(r)]["back"]
        e += [
            f'<text class="n" x="24" y="{y}">{r["name"]}</text>',
            f'<text class="s" x="456" y="{y}" text-anchor="end">{lo:.0f}–{hi:.0f} g · reported {r["reported"]:.0f}%</text>',
            f'<rect class="t" x="24" y="{y + 9}" width="440" height="18" rx="4" fill="#e6e9ef"/>',
            f'<rect x="{x(0):.0f}" y="{y + 9}" width="{lo * 4.4:.1f}" height="18" rx="4" fill="#2559f2"/>',
            f'<rect x="{x(lo):.1f}" y="{y + 9}" width="{(hi - lo) * 4.4:.1f}" height="18" rx="4" fill="#8fa9f8"/>',
            f'<path class="r" d="M{x(r["reported"]):.1f} {y + 5}v26" stroke="#13171d" stroke-width="3"/>',
        ]
    e.append(f'<text class="s" x="24" y="{h - 34}">Dark blue is the low end. Pale blue is unknown.</text>')
    e.append(f'<text class="s" x="24" y="{h - 12}">Japan: chilled packs, the only ones its rate covers.</text>')
    return "\n".join(e + ["</svg>"]) + "\n"


def build(n=N):
    return {
        "note": "Grams per 100 g of clean, dry carton sold. Triples are the 5th, 50th and 95th percentiles.",
        "draws": n,
        "seed": SEED,
        "countries": {c: country(c, n) for c in DATA["countries"]},
        "levers": levers(),
        "with_pilot_yield": with_pilot_yield(),
        "with_bale_checks": with_bale_checks(),
        "before_correction": before_correction(),
        "no_figure": DATA["no_figure"],
    }


def main():
    results = build()
    (HERE / "countries-results.json").write_text(json.dumps(results, indent=1, ensure_ascii=False) + "\n")
    (ROOT / "public/data/cartons.json").write_text(json.dumps(extract(results), indent=1, ensure_ascii=False) + "\n")
    (HERE / "countries.svg").write_text(chart(results))
    for r in results["countries"].values():
        print(f"{r['name']:14} reported {r['reported']:5}%  fresh {r['fresh']['back']} g  long-life {r['long']['back']} g  {r['long']['narrowing']}")
    print("Best documented values:", results["levers"]["best"])
    for c, g in results["levers"]["gain"].items():
        print(c, g)


if __name__ == "__main__":
    main()
