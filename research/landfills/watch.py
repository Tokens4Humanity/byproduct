"""Rebuild paired observation windows from public Copernicus data on the Planetary Computer.
Run from the repo root. This is a conservative screening rule, never a site classification.
"""

import json
import os
from pathlib import Path
from functools import lru_cache
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlparse
import numpy as np
from PIL import Image
from pyproj import Transformer
import rasterio
from rasterio.warp import reproject, Resampling
import requests
from requests.adapters import HTTPAdapter
from urllib3.util.retry import Retry
from scipy import ndimage as ndi
from area import clear, vegetation, surface, window

URL = "https://planetarycomputer.microsoft.com/api/stac/v1"
CACHE = Path(os.environ.get("WATCH_CACHE", ".cache/watch"))
CACHE.mkdir(exist_ok=True, parents=True)
OUT = Path("public/static/watch")
OUT.mkdir(exist_ok=True, parents=True)
client = requests.Session()
client.mount(
    "https://",
    HTTPAdapter(
        max_retries=Retry(
            total=4, backoff_factor=1, status_forcelist=[429, 500, 502, 503, 504]
        )
    ),
)


@lru_cache(maxsize=32)
def token(host, container):
    account = host.split(".")[0]
    r = client.get(
        f"https://planetarycomputer.microsoft.com/api/sas/v1/token/{account}/{container}",
        timeout=30,
    )
    r.raise_for_status()
    return r.json()["token"]


def read_band(f, band, geom):
    crs, x, y, w, h = geom
    key = CACHE / ("_".join(map(str, [f["id"], band, *geom])) + ".npy")
    if key.exists():
        return np.load(key)
    url = f["assets"][band]["href"]
    parsed = urlparse(url)
    sas = token(parsed.hostname, parsed.path.split("/")[1])
    dst = np.full((h, w), np.nan, dtype="float32")
    transform = rasterio.transform.from_origin(x - w * 5, y + h * 5, 10, 10)
    with rasterio.Env(
        GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR",
        GDAL_HTTP_MAX_RETRY=3,
        GDAL_HTTP_TIMEOUT=50,
        GDAL_HTTP_RETRY_DELAY=2,
    ):
        with rasterio.open(url + "?" + sas) as src:
            if not src.crs or src.transform.is_identity:
                raise ValueError(f"{f['id']}, {band} lacks a source grid")
            reproject(
                rasterio.band(src, 1),
                dst,
                dst_crs=f"EPSG:{crs}",
                dst_transform=transform,
                resampling=Resampling.nearest if band == "SCL" else Resampling.bilinear,
                dst_nodata=np.nan,
            )
    np.save(key, dst)
    return dst


def scene(sensor, site, stamp):
    collection = "sentinel-1-rtc" if sensor == "vv" else "sentinel-2-l2a"
    if "_" in stamp:
        url = f"{URL}/collections/{collection}/items/{stamp}"
        r = client.get(url, timeout=45)
        r.raise_for_status()
        return r.json()
    lon, lat = site["point"]
    params = {
        "collections": collection,
        "bbox": ",".join(
            map(str, [lon - 0.001, lat - 0.001, lon + 0.001, lat + 0.001])
        ),
        "datetime": stamp + "T00:00:00Z/" + stamp + "T23:59:59Z",
        "limit": 100,
    }
    r = client.get(URL + "/search", params=params, timeout=45)
    r.raise_for_status()
    fs = [
        f
        for f in r.json()["features"]
        if (
            f["properties"]["sat:relative_orbit"] == site["orbit"]
            if sensor == "vv"
            else site["tile"] in f["id"]
        )
    ]
    return sorted(fs, key=lambda f: f["id"])[-1]


def epoch(site, idx, geom):
    opt = scene("opt", site, site["s2"][idx])
    sar = scene("vv", site, site["s1"][idx])
    assert (
        opt["properties"]["s2:mgrs_tile"] == site["tile"]
        and sar["properties"]["sat:relative_orbit"] == site["orbit"]
    )
    names = ["B04", "B03", "B02", "B08", "SCL", "vv"]
    with ThreadPoolExecutor(int(os.environ.get("WATCH_THREADS", "1"))) as pool:
        bands = list(
            pool.map(lambda b: read_band(sar if b == "vv" else opt, b, geom), names)
        )
    # All selected S2 L2A scenes have baseline >= 04.00, offset -1000.
    assert float(opt["properties"]["s2:processing_baseline"]) >= 4
    rgb = np.maximum((np.stack(bands[:3], axis=-1) - 1000) / 10000, 0)
    nir = (bands[3] - 1000) / 10000
    scl = bands[4]
    vv = bands[5]
    valid = (
        np.isin(scl, [4, 5, 6])
        & np.isfinite(rgb).all(axis=2)
        & np.isfinite(nir)
        & np.isfinite(vv)
        & (vv > 0)
    )
    vv_db = 10 * np.log10(
        np.maximum(ndi.uniform_filter(np.where(vv > 0, vv, 0), size=5), 1e-8)
    )
    # North-up, fixed stretch across both dates. Invalid pixels stay visible in the viewer only.
    stretch = np.nan_to_num(np.clip((rgb - 0.012) / 0.38, 0, 1) ** 0.69)
    gray = np.nan_to_num(np.clip((vv_db + 24) / 26, 0, 1))
    save(site, idx, stretch)
    save(site, str(idx) + "-radar", gray)
    return dict(
        rgb=rgb,
        nir=nir,
        vv=vv_db,
        valid=valid,
        scl=scl,
        s1=sar["id"],
        s2=opt["id"],
        date=opt["properties"]["datetime"][:10],
        radarDate=sar["properties"]["datetime"][:10],
        passDir=sar["properties"]["sat:orbit_state"],
    )


def save(site, idx, data):
    Image.fromarray((data * 255).round().astype("uint8")).save(
        OUT / f"{site['id']}-{idx}.png"
    )


def detect(a, b, roi):
    """Spectral + radar change on the same grid, coherent groups only."""
    # Do not let a cloud, deep shadow, snow or no-data leak into the neighborhood average.
    valid = clear(a, b, roi)
    nd = np.abs(vegetation(a) - vegetation(b))
    rgb = np.max(np.abs(a["rgb"] - b["rgb"]), axis=2)
    optical = (nd > 0.20) | (rgb > 0.07)
    radar = np.abs(a["vv"] - b["vv"]) > 3.0
    mask = optical & radar & valid
    labels, count = ndi.label(mask, structure=np.ones((3, 3)))
    sizes = np.bincount(labels.flatten(), minlength=count + 1)
    sizes[0] = 0
    keep = (sizes >= 9)[labels]
    pct = lambda m: round(100 * np.sum(m & roi) / np.sum(roi), 1)
    stats = dict(
        valid=pct(valid),
        optical=pct(optical & valid),
        radar=pct(radar & valid),
        joint=pct(keep),
        cells=int(keep.sum()),
        clusters=int((sizes >= 9).sum()),
        cloud=pct(np.isin(a["scl"], [3, 8, 9, 10]) | np.isin(b["scl"], [3, 8, 9, 10])),
        snow=pct((a["scl"] == 11) | (b["scl"] == 11)),
    )
    # Do not let percentage rounding turn a 79.96% mask into a usable pair.
    if valid.sum() * 5 < roi.sum() * 4:
        keep[:] = False
        stats.update(optical=None, radar=None, joint=None, cells=None, clusters=None)
    return stats, keep


def classify(site, stats):
    if stats["joint"] is None:
        return "insufficient"
    if site["type"] not in ("landfill", "candidate-site"):
        return "control-triggered" if stats["clusters"] else "control-quiet"
    return "candidate" if stats["clusters"] else "quiet"


def run(site):
    lon, lat = site["point"]
    crs = 32600 + int((lon + 180) // 6) + 1
    x, y = Transformer.from_crs(4326, crs, always_xy=True).transform(lon, lat)
    w = site["width"]
    h = w * 2 // 3
    geom = (crs, round(x / 10) * 10, round(y / 10) * 10, w, h)
    roi = window(site)
    a, b = [epoch(site, i, geom) for i in [0, 1]]
    if (
        a["passDir"] != b["passDir"]
        or a["date"] >= b["date"]
        or a["radarDate"] >= b["radarDate"]
    ):
        raise ValueError("Check radar pass directions and scene ordering")
    stats, mask = detect(a, b, roi)
    area = surface(a, b, roi, mask)
    if area is not None:
        shared = clear(a, b, roi)
        for i, e in enumerate([a, b]):
            exposed = shared & (e["scl"] != 6) & (vegetation(e) < 0.25)
            save(
                site,
                str(i) + "-surface",
                exposed[:, :, None] * np.array([24, 114, 252, 116]) / 255,
            )
    color = np.array([255, 202, 18, 215]) / 255
    save(site, "change", mask[:, :, None] * color)
    status = classify(site, stats)
    print(
        site["id"],
        status,
        stats["valid"],
        stats["joint"],
        {k: v for k, v in area.items() if k not in ("prefix", "visibleGround")}
        if area
        else None,
        flush=True,
    )
    return dict(
        **{k: v for k, v in site.items() if k not in ("s1", "s2")},
        status=status,
        stats=stats,
        surface=area,
        grid=geom,
        dates=[
            {k: e[k] for k in ("s1", "s2", "date", "radarDate", "passDir")}
            for e in [a, b]
        ],
    )


if __name__ == "__main__":
    sites = json.loads(Path("research/landfills/sites.json").read_text())
    rows = [run(s) for s in sites]
    Path("public/data/observations.json").write_text(
        json.dumps(rows, indent=2, ensure_ascii=False) + "\n"
    )
