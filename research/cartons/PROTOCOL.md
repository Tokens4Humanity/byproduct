# Protocol, written before the calculation

Written 30 December 2026. While looking for reachable sources the author had already read the published figures below, including the reported rates, the 2024 export shares and the Palurec nameplate. Rough mental arithmetic on the 2023 ceiling came with that reading. The rules here were fixed before any script ran. They are not a blind preregistration.

## Question

Germany reports that about 70% of its liquid cartons are recycled. The figure counts weight handed to a recycler. What does the far end of the chain allow? How much carton mass can come back as usable material, given what a carton is made of and what the plants can take?

## Quantities

For each year, `U` is cartons used, `D` is weight delivered for material recycling and `X` is the part of `D` sent abroad. `f` is the fiber share of a clean carton. The rest is plastic and aluminum, called PolyAl once the mill has removed the fiber. `K` is the nameplate of the German PolyAl plants. `c` is the share of a delivered bale that is not carton, meaning moisture, food, dirt and other materials. `y` is the share of fiber that leaves the mill as pulp.

1. **Reported rate.** `D / U`.
2. **No-loss ceiling.** `(D·f + min(D·(1−f), K + X·(1−f))) / U`. Every bale is pure carton, no fiber is lost, every PolyAl plant runs full on German rejects alone and foreign plants recycle all rejects from exported cartons. Each assumption favors recycling.
3. **Range with losses.** The same balance with `c` and `y` at the lowest and highest values found in documents. PolyAl output runs from zero to the limit in step 2, because no plant publishes its throughput. Combine the worst corners. This needs no assumption about independence between inputs.
4. **Perfect collection.** Repeat with every used carton delivered clean.

## Input ranges

| Input | Low | Central | High | Reason |
| --- | --- | --- | --- | --- |
| `c` | 15% | 29.1% | 38% | Lowest carton type in the Dutch 2016 measurements, Dutch bale average, Dutch net-to-gross ratio for 2020 |
| `y` | 70% | 80% | 100% | Laboratory board yield already in this repository, Dutch mill balance, no loss |
| `f` | 70% | German value for the year | 74.6% | Industry figure cited by Deutsche Umwelthilfe, UBA, Wageningen |
| PolyAl yield | 0 | 80% of what fits in the plants | 100% | Unknown, the assumption used by Wageningen, no loss |

## Decisions fixed in advance

- **Gap.** If the reported rate lies above the no-loss ceiling, the reported rate cannot be a rate of material return. If it lies inside, the claim fails and the result is null for that year.
- **Mill capacity.** Two German mills that took cartons closed, one in 2022 and one in 2024. If domestic mill capacity limits the reported rate, the carton rate should fall in both years by more than any control stream in the same year and by more than any control stream in any year. Controls are the other materials counted by the same register, without other paper composites, which used the same kind of mill. If only one closure passes, domestic capacity is not a reliable upper bound.
- **Placebo.** The carton rate must not pass the same test in 2020, 2021 or 2023, when no such mill closed.
- **Missing number.** Rank the inputs by how far the result moves when one input crosses its range, and by how much the range narrows when one input is known. Name one as the most important only if it comes first on both measures in every year from 2021 to 2024.
- **Check against a measured case.** Apply German inputs to the Dutch 2020 tonnage and compare with the Dutch pulp estimate. An error above 5 points on the central value is a failure.
- **Robustness.** Use the dual-system register instead of the UBA totals. Drop foreign PolyAl recycling. Replace the worst-case range with independent uniform draws.

## What would change the conclusion

A published plant throughput above nameplate, a German bale analysis showing much cleaner cartons, or evidence that rejects were turned into new material before 2021 would raise the ceiling.
