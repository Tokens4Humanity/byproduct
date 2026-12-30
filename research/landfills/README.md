# Did the exposed surface grow or shrink?

Compare the same ground on two dates. A footprint of exposed soil can grow during grading or shrink when a dump is covered. It cannot measure tonnage, landfill height or illegal dumping.

Use Python 3.12 from the repository root.

```sh
python3 -m pip install -r research/requirements.txt
python3 research/landfills/watch.py
python3 tests/check_masks.py
```

[sites.json](sites.json) pins coordinates, radar orbit, optical tile, acquisition IDs and a study area in grid pixels. The outlines were traced for visual comparison. They are not property or permit boundaries. A point plus radius provides an alternative. The current projection supports the northern hemisphere. A new search can use ISO dates temporarily. Resolve to exact scene IDs before publishing.

The pipeline requests public [Planetary Computer](https://planetarycomputer.microsoft.com/) catalog records and short-lived read tokens. It caches aligned arrays in `.cache/watch`. Set `WATCH_CACHE` to change the directory and `WATCH_THREADS` to limit downloads. Keep signed URLs and raw arrays out of git.

## Reproduce the measurement

1. Reproject Sentinel-2 L2A visible bands, near infrared, scene classes and Sentinel-1 RTC VV on the same north-up 10 m UTM grid. Check tile, dates, processing baseline, pass direction and relative orbit. Subtract the 1000 offset from the optical values for these scenes. Average radar power over a 5 by 5 neighborhood before converting it to decibels.
2. Keep clear land and water classes 4–6 with usable data from both sensors at both epochs. Erode the common mask two cells to avoid contaminated neighbors. Insufficient common coverage (under 80% of the window) suppresses the result.
3. Require an absolute change above 0.20 in NDVI or above 0.07 in a visible reflectance band together with a radar change above 3 dB. Discard eight-connected groups smaller than nine cells. The percentage uses the whole study area as denominator. The viewer counts the cells to the right of its divider from exact column totals.
4. Separately count non-water cells with NDVI below 0.25 on each date. Require the same direction at 0.20, 0.25 and 0.30 with the smallest absolute shift exceeding both nine cells and 1% of common clear area. Each cell covers 100 m². No direction is assigned when those checks fail.
5. To measure the blue overlay at the divider, start with the full later count. For each column revealed on the left, subtract the later count in that column and add the earlier count. The endpoints must exactly match the two full images. The on-screen sum at any other point combines dates. Only the two endpoints determine the overall trend.

View [the watch](https://byproduct.io/landfills). The [quarry](https://byproduct.io/landfills?site=sloan) and [stadium](https://byproduct.io/landfills?site=stadium) trigger the same detector. The snow and cloud examples should abstain. A detector change must report its effects on all controls.

## Confirmation

A `candidate-site` is a search target. A `candidate` is a sensor result at a target. Both need checking. Add a human finding only in [reviews.json](../../public/data/reviews.json) with the site ID, type, reviewer, date, exact ordered scene IDs, a public independent source and a precise finding. Supported types are Expansion, Dumping, Capping, Closure and Remediation. [Validation](../../public/src/observation.ts) checks metadata and scene binding. A human must verify independence, meaning and authorization to publish the credit. Retire a review when the pair changes.

The five Pennsylvania destinations are in the [2022 sorting plant record](../../public/data/sources.json) under `nyResidue`. Reported deliveries predate the imagery. The model cannot identify that shipment.

[Chisholm Trail](https://byproduct.io/landfills?site=chisholm) in Wise County, Texas is a separate proposed site. The study circle covers a 475 m radius around the [2024 aviation filing point](https://www.tceq.texas.gov/downloads/permitting/waste-permits/pendingpermitappsfiles/msw-2421-nodresponse-2.pdf#page=23) at 33°02′50.40″ N, 97°32′33.05″ W. The images predate the September 2026 hearing packet. [The record](https://www.tceq.texas.gov/downloads/agency/decisions/agendas/backup/2026/2026-0937-msw-info.pdf#page=48) identifies soil mining on site. Even a strong joint change there would be insufficient evidence of waste placement.
