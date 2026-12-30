"""Where 100 g of used liquid carton goes, by country and layer.

Python 3.11+, no packages, no network. Run from the repository root:
    python3 research/cartons/ledger.py
"""

import json
import random
import sys
from pathlib import Path
from statistics import fmean

HERE = Path(__file__).parent
ROOT = HERE.parents[1]
DATA = json.loads((HERE / "countries.json").read_text())
SHARED = {k: v["range"] for k, v in DATA["shared"].items()}
N = 20_000
SEED = 20261230
KINDS = ("fresh", "long")
FATES = ("back", "mill", "after", "never")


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
        mill, ordinary = max(mill + ordinary, levers["delivery"]), 0.0
        if code == "IT":  # More delivery keeps today's split between mills.
            now = chain(code, kind, v)
            total = now[0] + now[1]
            goal = max(total, levers["delivery"])
            mill, ordinary = now[0] * goal / total, now[1] * goal / total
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
        for name in ranges(code):
            b = [total(s) for _, s in simulate(code, kind, name, n // 4)]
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
            "even": summary([total(s) for _, s in simulate(code, kind, n=n // 4, even=True)]),
            "arrived": summary([100 - total(s, 3) for _, s in runs]),
            "narrowing": dict(sorted(cut.items(), key=lambda kv: -kv[1])),
        }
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


def main():
    results = {
        "note": "Grams per 100 g of clean, dry carton sold. Triples are the 5th, 50th and 95th percentiles.",
        "draws": N,
        "seed": SEED,
        "countries": {c: country(c) for c in DATA["countries"]},
        "levers": levers(),
        "no_figure": DATA["no_figure"],
    }
    (HERE / "countries-results.json").write_text(json.dumps(results, indent=1) + "\n")
    for c, r in results["countries"].items():
        f, l = r["fresh"], r["long"]
        print(f"{r['name']:14} reported {r['reported']:5}  fresh {f['back']}  long-life {l['back']}  ask for: {next(iter(l['narrowing'].items()))}")
        print("   ", {k: v["range"] for k, v in l["layers"].items()}, l["narrowing"])
    print(json.dumps(results["levers"]))
    return results


if __name__ == "__main__":
    sys.exit(0 if main() else 1)
