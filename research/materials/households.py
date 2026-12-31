"""Extract every household group from the 2024 State of Recycling report.

The report has three things the site needs, on three pages:
  p. 24, Figure 14: tons generated and tons recycled, printed as numbers
  p. 23, Figure 13: tons lost at sorting plants, drawn as bars without numbers
  p. 19, Figure 11 and p. 59 of the method: the share a sorting plant sells on

The bars are vector shapes, so their lengths can be read from the file. The script
stops if a bar disagrees with a printed number or with the assumed sorting share.
Needs pdftotext and pdftocairo from Poppler.
"""

import hashlib
import json
import re
import subprocess
import urllib.request
from pathlib import Path

URL = (
    "https://recyclingpartnership.org/wp-content/uploads/dlm_uploads/2024/01/"
    "Recycling-Partnership-State-of-Recycling-Report-1.12.24.pdf"
)
SHA256 = "ff685317510af31e9f4bcd7df0f42440195476dc4eb7ccea378f1f8315d9c137"
OUT = Path("public/data/households.json")

# Key, the group's name in Figure 14 and the share sorting plants sell on.
# The shares are assumptions of the study, method p. 59. Rows keep the figure's order.
GROUPS = [
    ("cardboard", "Cardboard", 0.90),
    ("paper", "Mixed Paper", 0.90),
    ("carton", "Aseptic & Gabletop", 0.70),
    ("glass", "Glass Containers", 0.90),
    ("steel", "Steel Cans", 0.96),
    ("can", "Aluminum Cans", 0.90),
    ("pet", "PET Bottles", 0.85),
    ("clear", "Non-bottle PET", 0.60),
    ("jug", "HDPE Natural Bottles", 0.93),
    ("detergent", "HDPE Colored Bottles", 0.93),
    ("tub", "Polypropylene Containers", 0.80),
    ("other", "Plastics 3-7 (minus Polypropylene)", 0.65),
    ("bulky", "Bulky Rigid Plastics", 0.70),
    ("film", "Film & Flexible", 0.40),
]
# Part of these comes back through deposit machines and skips the sorting plant.
DEPOSIT = {"glass", "can", "pet"}


def report():
    file = Path(".cache/households") / URL.rsplit("/", 1)[1]
    if not file.exists():
        file.parent.mkdir(parents=True, exist_ok=True)
        request = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
        file.write_bytes(urllib.request.urlopen(request, timeout=60).read())
    digest = hashlib.sha256(file.read_bytes()).hexdigest()
    assert digest == SHA256, f"The report changed. Review it first: {digest}"
    return file


def poppler(tool, page, file, *flags):
    command = [tool, *flags, "-f", str(page), "-l", str(page), str(file), "-"]
    return subprocess.run(command, capture_output=True, text=True, check=True).stdout


def printed(file):
    """Tons generated and recycled from the table in Figure 14."""
    rows = {}
    for line in poppler("pdftotext", 24, file, "-layout").splitlines():
        cells = re.split(r"\s{2,}", line.strip())
        if len(cells) > 3 and re.fullmatch(r"[\d,]+", cells[1]):
            name = cells[0].rstrip("*")
            rows[name] = [int(cell.replace(",", "")) for cell in cells[1:3]]
    return rows


def drawn(file):
    """Length of each colored bar in Figure 13, from the top row down."""
    parts = {"rgb(0": "sold", "rgb(14": "lost", "rgb(100": "home"}
    bars = {}
    for path in re.findall(r"<path[^>]*/>", poppler("pdftocairo", 23, file, "-svg")):
        fill = re.search(r'fill="(rgb\(\d+)', path)
        numbers = re.findall(r"-?[\d.]+", re.search(r' d="([^"]*)"', path)[1])
        points = [float(n) for n in numbers]
        x, y = points[0::2], points[1::2]
        if not fill or fill[1] not in parts or not 4 <= len(x) <= 6:
            continue
        if 10 < max(y) - min(y) < 11:
            bars.setdefault(round(min(y)), {})[parts[fill[1]]] = max(x) - min(x)
    return [bars[y] for y in sorted(bars)]


file = report()
table, bars = printed(file), drawn(file)
assert len(bars) == len(GROUPS) and all(len(bar) == 3 for bar in bars), bars
scale = sum(table[name][0] for _, name, _ in GROUPS) / sum(
    sum(bar.values()) for bar in bars
)
out = {}
for (key, name, sorts), bar in zip(GROUPS, bars):
    generated, sold = table[name]
    lost = round(bar["lost"] * scale, -2)
    assert abs(bar["sold"] * scale - sold) < 0.001 * generated, name
    if key not in DEPOSIT:
        assert abs(sold / sorts - sold - lost) < 0.001 * generated, name
    out[key] = {
        "group": name,
        "generated": generated,
        "sold": sold,
        "sorts": sorts,
        "lost": int(lost),
        "deposit": key in DEPOSIT,
    }
    print(f"{name:36}{sold / generated:8.2%} sold {(sold + lost) / generated:8.2%} in")
total = table["TOTAL"]
assert abs(sum(row["generated"] for row in out.values()) - total[0]) <= 3
assert abs(sum(row["sold"] for row in out.values()) - total[1]) <= 3
OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
