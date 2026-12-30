# What survives the mill?

[Source notes](../../docs/SOURCES.md) identify the original reports. Keep national sorting estimates separate from factory yields and sale prices. Record the function of the finished material and the alternative before calculating savings.

## European observations

From the repository root install `requests` from [the research dependencies](../requirements.txt) and run `python3 research/materials/eurostat.py`. The extractor uses Eurostat JSON-stat tables, preserving each value and status as a pair. It stores source responses under `.cache/eurostat`. Point `EURO_CACHE` at an empty directory for a fresh revision.

[The checked snapshot](../../public/data/europe.json) includes the EU aggregate and every member state. A null value is an unresolved cell. Do not copy an EU average into an empty national result. Eurostat revises the series, so inspect the diff and the source flags before changing a baseline test.

For portable batteries, select `env_waspb` with `freq=A`, `time=2024`, `waste=W1606B` and `wst_oper=COL`. Store both tonnes and the reported percentage. Its denominator is average annual sales weight over 2022–24. Never substitute a metal yield or the single year's sales.

## Process comparisons

[impact.ts](../../public/src/impact.ts) holds study values with the recovered route first. [units.ts](../../public/src/units.ts) controls presentation. Keep the table, process detail and item view on the same data. The [tests](../../tests/evidence.test.ts) exercise scope, units, missing values and direction. Add a counterexample whenever a new route reverses the result for a material.
