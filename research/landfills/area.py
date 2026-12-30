"""Common-pixel surface area comparisons, in hectares. Never infer waste volume."""

from rasterio.features import rasterize
import numpy as np
from scipy import ndimage as ndi


def window(site):
    w = site["width"]
    h = w * 2 // 3
    if "window" in site:
        poly = site["window"]
        if not all(0 <= x <= w and 0 <= y <= h for x, y in poly):
            raise ValueError("Study window exceeds image")
        return rasterize(
            [dict(type="Polygon", coordinates=[poly + [poly[0]]])], out_shape=(h, w)
        ).astype(bool)
    if not 0 < site["radius"] <= h * 5:
        raise ValueError("Clipped search circle")
    y, x = np.ogrid[:h, :w]
    return (x + 0.5 - w / 2) ** 2 + (y + 0.5 - h / 2) ** 2 <= (site["radius"] / 10) ** 2


def clear(a, b, roi):
    return ndi.binary_erosion(a["valid"] & b["valid"], np.ones((5, 5), bool)) & roi


def vegetation(e):
    red = e["rgb"][:, :, 0]
    return (e["nir"] - red) / np.maximum(0.05, e["nir"] + red)


def surface(a, b, roi, mask):
    valid = clear(a, b, roi)
    if valid.sum() * 5 < roi.sum() * 4:
        return None

    def exposed(e, cut):
        return valid & (e["scl"] != 6) & (vegetation(e) < cut)

    # Sensitivity to plausible cutoffs matters more than a fractional-pixel difference.
    def compare(cut):
        early, late = exposed(a, cut), exposed(b, cut)
        return int(late.sum()) - int(early.sum())

    early, late = exposed(a, 0.25), exposed(b, 0.25)
    deltas = [compare(cut) for cut in (0.20, 0.25, 0.30)]
    floor = max(9, 0.01 * valid.sum())
    status = (
        "bigger"
        if min(deltas) > floor
        else "smaller"
        if max(deltas) < -floor
        else "unclear"
    )
    # Cumulative count to the left of each column. The viewer clips the mask to the later image.
    columns = np.r_[0, mask.sum(axis=0).cumsum()].tolist()
    # Start with the entire later image. Each step to the right replaces
    # one column of late cells with the same column from the early image.
    change_by_column = early.sum(axis=0) - late.sum(axis=0)
    visible = (late.sum() + np.r_[0, change_by_column.cumsum()]).tolist()
    return dict(
        before=int(early.sum()),
        after=int(late.sum()),
        gained=int((~early & late).sum()),
        lost=int((early & ~late).sum()),
        usable=int(valid.sum()),
        direction=status,
        sensitivity=deltas,
        prefix=columns,
        visibleGround=visible,
    )
