"""How much of a German liquid carton can come back? Standard library only.

Reads inputs.json, prints the tables in GERMANY.md and writes results.json.
Pass --svg PATH to draw the figure.
"""
import argparse
import json
import random
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
KEYS = ("bale_impurity", "fiber_yield", "fiber_share", "polyal_yield")
CLOSURES = (2022, 2024)
CARTON, SHARED = "beverage cartons", "other paper composites"


def polyal_limit(row, plants, share, foreign=True):
    """Rejects that plants could accept, in kt of clean, dry plastic and aluminum."""
    return plants + (row["abroad"] * (1 - share) if foreign else 0)


def returned(row, plants, impurity, fiber_yield, share, polyal_yield, foreign=True):
    """Material that comes back, as a share of cartons used."""
    clean = row["delivered"] * (1 - impurity)
    rejects = min(clean * (1 - share), polyal_limit(row, plants, share, foreign))
    return (clean * share * fiber_yield + rejects * polyal_yield) / row["used"]


def no_loss(row, plants, share, foreign=True):
    return returned(row, plants, 0, 1, share, 1, foreign)


def bounds(data, year):
    """Low, central and high value for each input in one year."""
    known = data["fiber_share"]
    share = known.get(year) or known[min(known, key=lambda y: abs(int(y) - int(year)))]
    ranges = {k: list(data["ranges"][k]) for k in KEYS}
    ranges["fiber_share"][1] = share
    return ranges


def interval(row, plants, ranges, foreign=True, fixed=None):
    """Range over the corners and the points where the plant limit starts to bind."""
    grid = {k: [v[0], v[2]] for k, v in ranges.items()}
    grid["fiber_share"].append(ranges["fiber_share"][1])
    for k, v in (fixed or {}).items():
        grid[k] = [v]
    values = []
    for impurity, y, share, p in product(*(grid[k] for k in KEYS)):
        limit = polyal_limit(row, plants, share, foreign)
        switch = 1 - limit / (row["delivered"] * (1 - share))
        for c in (impurity, switch):
            if min(grid["bale_impurity"]) <= c <= max(grid["bale_impurity"]):
                values.append(returned(row, plants, c, y, share, p, foreign))
    return min(values), max(values)


def central(row, plants, ranges, foreign=False, **change):
    # The central case fills German plants only. Foreign PolyAl recycling is undocumented.
    x = {k: ranges[k][1] for k in KEYS} | change
    return returned(row, plants, *(x[k] for k in KEYS), foreign)


def missing_number(row, plants, ranges):
    """Swing when one input moves, and range removed when one input is known."""
    low, high = interval(row, plants, ranges)
    out = {}
    for k in KEYS:
        ends = [central(row, plants, ranges, **{k: ranges[k][i]}) for i in (0, 2)]
        a, b = interval(row, plants, ranges, fixed={k: ranges[k][1]})
        out[k] = {"swing": abs(ends[1] - ends[0]), "narrowing": (high - low) - (b - a)}
    return out


def draws(row, plants, ranges, n=20000, seed=1):
    rng = random.Random(seed)
    v = sorted(
        returned(row, plants, *(rng.uniform(ranges[k][0], ranges[k][2]) for k in KEYS))
        for _ in range(n)
    )
    return v[int(0.025 * n)], v[n // 2], v[int(0.975 * n)]


def closure_test(rates):
    years = rates["years"]
    change = {
        s: {y: round(v[i + 1] - v[i], 1) for i, y in enumerate(years[1:])}
        for s, v in rates.items()
        if s != "years"
    }
    controls = [s for s in change if s not in (CARTON, SHARED)]
    lowest_ever = min(change[s][y] for s in controls for y in years[1:])
    out = {}
    for y in years[1:]:
        c = change[CARTON][y]
        same_year = min(change[s][y] for s in controls)
        out[y] = {
            "carton": c,
            "lowest control that year": same_year,
            "lowest control in any year": lowest_ever,
            "passes": c < same_year and c < lowest_ever,
            "a listed closure": y in CLOSURES,
        }
    return out


def analyze(data):
    out = {"years": {}, "register": {}, "missing": {}}
    for group, target in (("uba", "years"), ("register", "register")):
        for year, row in data[group].items():
            plants = data["polyal_nameplate"].get(year, 0.0)
            ranges = bounds(data, year)
            share = ranges["fiber_share"][1]
            everything = {"used": row["used"], "delivered": row["used"], "abroad": 0}
            low, high = interval(row, plants, ranges)
            german = interval(row, plants, ranges, foreign=False)
            limit = polyal_limit(row, plants, share)
            out[target][year] = {
                "rejects without a documented plant, kt": max(
                    0, row["delivered"] * (1 - share) - limit
                ),
                "reported": row["delivered"] / row["used"],
                "no-loss ceiling": no_loss(row, plants, share),
                "no-loss ceiling, highest fiber share": max(
                    no_loss(row, plants, s) for s in ranges["fiber_share"]
                ),
                "no-loss ceiling, German PolyAl plants only": no_loss(
                    row, plants, share, False
                ),
                "low": low,
                "central": central(row, plants, ranges),
                "high": high,
                "high, German PolyAl plants only": german[1],
                "independent draws": draws(row, plants, ranges),
                "every carton collected clean": returned(
                    everything, plants, 0, ranges["fiber_yield"][1], share,
                    ranges["polyal_yield"][1], False,
                ),
            }
            if int(year) >= 2021 and not (group == "register" and year == "2023"):
                out["missing"][year] = missing_number(row, plants, ranges)
    out["closures"] = closure_test(data["register_rates_percent"])
    before, after = data["destinations"]["2023"], data["destinations"]["2024"]
    out["destinations"] = data["destinations"]
    out["destination change, kt"] = {k: after[k] - before[k] for k in before}
    nl, g = data["netherlands_2020"], data["german_check_inputs"]
    predicted = returned(
        {**nl, "abroad": 0}, 0, g["bale_impurity"], g["fiber_yield"], g["fiber_share"], 0
    )
    out["Dutch check"] = {
        "predicted": predicted,
        "Dutch fiber": nl["pulp_fiber"] / nl["used"],
        "Dutch pulp": nl["pulp_dry"] / nl["used"],
    }
    r, y18 = data["residual_bin"], data["uba"]["2018"]
    out["residual bin, kt"] = {
        "all composite packaging found": r["composites_total"] * r["packaging_share"],
        "cartons if bales were clean": y18["used"] - y18["delivered"],
        "cartons if bales were 29.1% other matter": y18["used"]
        - y18["delivered"] * (1 - data["ranges"]["bale_impurity"][1]),
    }
    return out


def show(out):
    pct = lambda v: f"{100 * v:5.1f}"
    print("Percent of cartons used\nyear     reported  ceiling    low  central   high   draws 95%")
    for group in ("years", "register"):
        for y, r in out[group].items():
            d = r["independent draws"]
            tag = "" if group == "years" else "*"
            print(f"{y + tag:8} {pct(r['reported'])}    {pct(r['no-loss ceiling'])}  {pct(r['low'])}"
                  f"  {pct(r['central'])}   {pct(r['high'])}   {pct(d[0])} to {pct(d[2])}")
    print("* dual-system register")
    for y, m in out["missing"].items():
        print("\nMissing number,", y)
        for k, v in sorted(m.items(), key=lambda kv: -kv[1]["swing"]):
            print(f"  {k:14} swing {pct(v['swing'])}  narrowing {pct(v['narrowing'])}")
    print("\nMill closures")
    for y, r in out["closures"].items():
        print(" ", y, r)
    for k in ("destination change, kt", "Dutch check", "residual bin, kt"):
        print(k, {a: round(b, 3) for a, b in out[k].items()})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--svg", type=Path)
    args = parser.parse_args()
    data = json.loads((HERE / "inputs.json").read_text())
    result = analyze(data)
    (HERE / "results.json").write_text(json.dumps(result, indent=2) + "\n")
    show(result)
    if args.svg:
        from figure import draw

        args.svg.write_text(draw(result))
