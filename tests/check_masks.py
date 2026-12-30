"""Reconcile the shipped masks with every reported area without downloading imagery."""

import json
from pathlib import Path
from PIL import Image


def columns(file):
    with Image.open(file) as im:
        assert im.size == (row["width"], row["width"] * 2 // 3)
        mask = im.getchannel("A")
        return [
            sum(x > 0 for x in mask.crop((i, 0, i + 1, im.height)).tobytes())
            for i in range(im.width)
        ]


rows = json.loads(Path("public/data/observations.json").read_text())
for row in rows:
    file = "public/static/watch/" + row["id"] + "-"
    mask = columns(file + "change.png")
    s = row["surface"]
    if s is None:
        assert not any(mask) and row["stats"]["cells"] is None
        continue
    count = [0]
    for n in mask:
        count.append(count[-1] + n)
    assert count == s["prefix"] and count[-1] == row["stats"]["cells"]
    early, late = [columns(file + str(i) + "-surface.png") for i in [0, 1]]
    assert sum(early) == s["before"] and sum(late) == s["after"]
    for i, visible in enumerate(s["visibleGround"]):
        assert sum(early[:i]) + sum(late[i:]) == visible
print("Matched optical/radar overlays to the exact areas for", len(rows), "sites.")
