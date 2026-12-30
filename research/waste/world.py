"""Build the 2022 municipal generation globe. No disposal allocation is implied."""

import hashlib
import json
import math
import sys
import warnings
from pathlib import Path

import numpy as np
import openpyxl
import requests
import shapefile
from shapely import contains_xy
from shapely.geometry import shape

PUBLIC = Path(__file__).resolve().parents[2] / "public"
SOURCES = {
    "country.xlsx": (
        "https://datacatalogfiles.worldbank.org/ddh-published/0039597/DR0095901/What_a_Waste_3.0_COUNTRY_Dataset_%26_Codebook.xlsx",
        "42ec5fb213bbf79b9f6d860c24da3d19fc7f7e0ed274fdea9d73791e356172ee",
    ),
    "world.zip": (
        "https://naturalearth.s3.amazonaws.com/50m_cultural/ne_50m_admin_0_countries.zip",
        "5fed433373581fa648920435f937d95f2d3c0200e067409c6478dcdf1b853139",
    ),
}
STEP = 1.65  # arc degrees. Longitudinal spacing increases towards the poles.
NAMES = {
    "EGY": "Egypt",
    "VEN": "Venezuela",
    "KOR": "South Korea",
    "RUS": "Russia",
    "IRN": "Iran",
    "GMB": "The Gambia",
    "BHS": "The Bahamas",
    "SOM": "Somalia",
    "SYR": "Syria",
    "YEM": "Yemen",
    "FSM": "Micronesia",
    "LAO": "Laos",
    "COD": "DR Congo",
    "COG": "Republic of the Congo",
}


def get_inputs(folder):
    folder.mkdir(exist_ok=True, parents=True)
    for filename, (url, digest) in SOURCES.items():
        local = folder / filename
        if not local.exists():
            res = requests.get(url, timeout=100)
            res.raise_for_status()
            local.write_bytes(res.content)
        if hashlib.sha256(local.read_bytes()).hexdigest() != digest:
            raise ValueError(f"{filename} changed. Review source and scope first.")


def grid():
    points = []
    for i in range(-54, 55):
        lat = i * STEP
        n = round(360 / STEP * math.cos(math.radians(lat)))
        points.extend([(360 * (j + 0.5) / n - 180, lat) for j in range(n)])
    return np.array(points)


def export(folder):
    get_inputs(folder)
    book = openpyxl.load_workbook(
        folder / "country.xlsx", read_only=True, data_only=True
    )
    _, fields, *rows = book["Country dataset"].values
    assert fields[11] == "msw_total_msw_generated_tonnes_year_projected_2022"
    assert fields[12] == "population_number_of_people_2022"
    assert len({r[0] for r in rows}) == len(rows) == 217
    assert abs(sum(r[11] for r in rows) - 2334815688.106) < 0.01
    anchors = {"CHI": (-2.32, 49.36), "GIB": (-5.35, 36.14)}
    lons, lats = grid().T
    cells = {}
    codes = {r[0] for r in rows}
    with shapefile.Reader(str(folder / "world.zip")) as shp:
        for record in shp.iterShapeRecords():
            meta = record.record.as_dict()
            iso = meta["ISO_A3_EH"]
            if meta["ADM0_A3"] == "KOS":
                iso = "XKX"
            if iso in ("GGY", "JEY"):
                iso = "CHI"
            if iso not in anchors:
                anchors[iso] = (meta["LABEL_X"], meta["LABEL_Y"])
            # No-data areas use an explicit neutral color.
            with warnings.catch_warnings():
                warnings.filterwarnings("ignore", category=RuntimeWarning)
                geom = shape(record.shape.__geo_interface__)
                a, b, c, d = geom.bounds
                candidates = np.where(
                    (lons >= a) & (lons <= c) & (lats >= b) & (lats <= d)
                )[0]
                inside = contains_xy(geom, lons[candidates], lats[candidates])
            for i in candidates[inside]:
                cells[i] = iso if iso in codes else ""
    assert not (codes - anchors.keys()), codes - anchors.keys()
    countries = []
    for r in sorted(rows, key=lambda x: -x[11]):
        iso = r[0]
        assert r[11] > 0 and r[12] > 0
        countries.append(
            {
                "code": iso,
                "name": NAMES.get(iso, r[2]).strip(),
                "tonnes": round(r[11], 3),
                "people": round(r[12]),
                "lon": round(anchors[iso][0], 2),
                "lat": round(anchors[iso][1], 2),
            }
        )
    indices = {r["code"]: i for i, r in enumerate(countries)}
    # Compact triples. Positions are hundredths of a degree. -1 has no row.
    tiles = [
        [round(lons[i] * 100), round(lats[i] * 100), indices.get(cells[i], -1)]
        for i in sorted(cells)
    ]
    data = {"year": 2022, "step": STEP, "countries": countries}
    (PUBLIC / "data" / "tiles.json").write_text(
        json.dumps(tiles, separators=(",", ":")) + "\n"
    )
    target = PUBLIC / "data" / "world.json"
    target.write_text(
        json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n"
    )
    print(
        len(countries),
        "economies,",
        len(tiles),
        "tiles,",
        len(set(cells.values()) - {""}),
        "tiled",
    )


if __name__ == "__main__":
    export(Path(sys.argv[1]))
