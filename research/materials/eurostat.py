"""Reproduce the published national context. Preserve missing observations and status flags."""

import json
import os
from pathlib import Path

import requests

cache = Path(os.environ.get("EURO_CACHE", ".cache/eurostat"))
cache.mkdir(exist_ok=True, parents=True)
tables = [
    "env_waspacr",
    "env_waspac",
    "env_wasmun",
    "env_waseleeos",
    "env_wasfw",
    "env_wastrt",
    "env_waspb",
]


def load(dataset):
    file = cache / (dataset + ".json")
    if not file.exists():
        r = requests.get(
            "https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/"
            + dataset,
            params={"lang": "en", "sinceTimePeriod": "2022"},
            timeout=60,
        )
        r.raise_for_status()
        file.write_bytes(r.content)
    return json.loads(file.read_text())


datasets = {name: load(name) for name in tables}


def get(name, **kwargs):
    j = datasets[name]
    selections = {"freq": "A", "time": "2024", "geo": geo, **kwargs}
    pos = 0
    assert set(j["id"]) == set(selections)
    for k, n in zip(j["id"], j["size"]):
        idx = j["dimension"][k]["category"]["index"]
        if selections[k] not in idx:
            return [None, ""]
        pos = pos * n + idx[selections[k]]
    return [j["value"].get(str(pos)), j.get("status", {}).get(str(pos), "")]


out = {}
for geo in [
    "EU27_2020",
    "AT",
    "BE",
    "BG",
    "HR",
    "CY",
    "CZ",
    "DK",
    "EE",
    "FI",
    "FR",
    "DE",
    "EL",
    "HU",
    "IE",
    "IT",
    "LV",
    "LT",
    "LU",
    "MT",
    "NL",
    "PL",
    "PT",
    "RO",
    "SK",
    "SI",
    "ES",
    "SE",
]:
    entry = {"name": datasets[tables[0]]["dimension"]["geo"]["category"]["label"][geo]}
    for waste in [
        "W150102",
        "W150101",
        "W15010401",
        "W15010402",
        "W150107",
        "W150104",
        "W1501",
    ]:
        entry[waste] = {
            "rate": get(tables[0], waste=waste, unit="RT_TGT2025"),
            **{
                op: get(tables[1], waste=waste, unit="T", wst_oper=op)
                for op in [
                    "GEN",
                    "RCY",
                    "RCY_NAT",
                    "RCY_EU_FOR",
                    "RCY_NEU",
                    "RCV_E_PAC",
                ]
            },
        }
    entry["cityWaste"] = {
        op: get(tables[2], unit="KG_HAB", wst_oper=op)
        for op in ["GEN", "DSP_L_OTH", "DSP_I_RCV_E", "RCY_C_D"]
    }
    entry["electronic"] = {
        op: get(tables[3], waste="EE6", unit="T", wst_oper=op)
        for op in ["COL", "RCY", "TRT_NEU", "PRP_REU"]
    }
    entry["smallIT"] = {
        op: get("env_waseleeos", waste="EE_SITTE", unit="T", wst_oper=op)
        for op in ["COL", "RCY", "RCY_PRP_REU", "TRT_NEU", "PRP_REU"]
    }
    # Keep the published rate. Revisions and different reporting periods
    # can produce totals greater than the amount collected in the same year.
    entry["smallIT"]["rate"] = get(
        "env_waseleeos", waste="EE_SITTE", unit="PC", wst_oper="RCY_PRP_REU"
    )
    entry["portable"] = {
        unit: get("env_waspb", unit=unit, wst_oper="COL", waste="W1606B")
        for unit in ["PC", "T"]
    }
    entry["food"] = get(
        "env_wasfw",
        waste="W091_092_101_FD",
        unit="KG_HAB",
        wst_oper="COL",
        nace_r2="HH",
    )
    for waste in ["W072", "W076", "W103"]:
        entry[waste] = {
            op: get("env_wastrt", waste=waste, unit="T", wst_oper=op, hazard="HAZ_NHAZ")
            for op in ["TRT", "RCV_R", "RCV_E", "DSP_I", "DSP_L", "DSP_OTH", "RCV_B"]
        }
    out[geo] = entry
Path("public/data/europe.json").write_text(
    json.dumps(out, ensure_ascii=False, indent=2) + "\n"
)
for k in ["PL", "EU27_2020", "DE"]:
    print(k, out[k]["W150102"], out[k]["electronic"], out[k]["cityWaste"])
