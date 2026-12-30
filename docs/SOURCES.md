# Evidence and calculations

The [register](../public/data/sources.json) contains the public reports, table locators and original pages. [Item stories](../public/src/stories.ts) link the claim to the receipts. [Stats](../public/src/Stats.tsx) handles national estimates. [Process data](../public/src/impact.ts) keeps manufacturing burdens separate.

## Where the material goes

- **US households.** The Recycling Partnership's 2024 *State of Recycling* report, pp. 22–24 (`usres`, `usresMethod`). Divide estimated annual tons recovered through sales or qualifying deposits by tons generated in the same residential category. The carton estimate is 35,762 / 422,553, or 8.46%. Flexible packaging is 4,569 / 4,787,126, or about 0.095%. This study stops before a buyer's final manufacturing yield. Its scope excludes categories such as commercial cardboard.
- **US disposal.** EPA 2018 tables (`epa`), particularly tables 1 and 7, cover wider waste streams. Entries in the app use thousands of US short tons before display conversion. Combustion with energy recovery, landfill, recycling, composting and other management are distinct. EPA reports no separate recycling weight for aluminum foil and closures. Never infer that figure by subtracting rounded totals.
- **Aluminum foil.** The Florida sorting model (`flfoil`, Table 11) allocates 21.29% of foil mass to pre-sort rejects, 12.82% to fiber rejects and 28.93% + 0.30% to residue. Their sum is 63.34%. Some 25.59% enters the can stream versus 75.20% of beverage cans. It measures a facility process across foil products. It cannot establish a national yogurt-lid rate. See `orFurnace` on oxidation and `frSmall` for Citeo's small-format route.
- **Liquid cartons.** Industry design averages (`cartonSpec`, p. 3) give 74% board, 22% plastic and 4% foil for a shelf-stable carton and 80% board, 20% plastic for chilled. A layer's share is not its recovery. The Carton Council's access survey (`cartonAccess`) and the household mass study above count different things. Eunomia's 2020 report for Zero Waste Europe (`cartonRate`, table 1.1) recalculates estimates for Germany, Spain and Sweden. It excludes later pulping losses.
- **Pizza boxes.** WestRock's mill study (`pizzaStudy`) measures paper strength at different proportions of greasy board in the furnish. It is an industry source. Cheese and liners still have to come out.
- **EU.** Eurostat `env_waspacr` uses the 2025 target definition for 2024 data. `env_waspac` reports masses and processing locations. National totals can include exported material. `env_wasmun` is household and similar waste per resident. `env_waseleeos` reports electrical equipment. Inspect [the exact filters](../research/materials/eurostat.py) and [snapshot](../public/data/europe.json). Status flags belong to each observation. Aggregates cannot fill an individual missing cell.

## Recycling versus production

| Data | Boundary |
| --- | --- |
| Uekert et al. (2023), supporting information tables S1–13 and S27 (`polyData`) | Modeled resin production. Each row uses energy, GHG, minimum selling price, potential human toxicity and yield. Chemical inputs are separate from toxicity. The boundary excludes collection and sorting. |
| US EPA WARM v16 (2023), containers, packaging and non-durable goods (`warm`) | Process energy and its associated emissions. See exhibits 1-11 and 1-15, 2-13 and 2-18 to 2-24, 3-13, 3-18 and 3-22. These comparisons exclude transport, other process emissions and forest carbon. The fuels used can reverse the direction of a comparison. |
| EPA WARM v16 food (`compModel`) | Modeled composting versus landfill per equal weight of discarded food, including carbon credits. A negative value is a net modeled credit. |
| Sorting plant illustration, September 2022 (`mrfMoney`, p. 14) | A sample market value for a sorted commodity. It cannot substitute for a production cost or disposal fee. |

For a matched pair the change is `100 × (recovered – reference) / abs(reference)`. A kilogram is 1 / 0.45359237 pounds. A US short ton is 2,000 pounds and a metric tonne is 1,000 kilograms. One international table Btu is 1,055.05585262 joules. Energy in kWh is an energy equivalent, including fuels. Ratios of equal mass units retain the same number in both markets.

For office paper EPA models 59.7 units retained from 100 collected, leaving 40.3 outside the output. It does not specify the final destination of all that mass. WARM already includes aluminum can losses in energy factors, so we suppress a separate yield rather than implying perfect recovery.

For example, the enzymatic PET model gives 3.95 versus 3.40 units of CO₂e per unit of material, a 16% increase. Energy falls from 107 to 62.8 MJ/kg. Compare this with mechanical PET before drawing a conclusion about the polymer.

A bad trade requires a verified penalty in cost and climate for the same modeled output. A mixed finding identifies opposing effects. A lower burden describes only the measured stages. Unknowns stay open. Supply comparable data, a study boundary and the unit of useful output to resolve a missing comparison. The raw flags are `net_negative_efficiency` and `chemical_burden`.

## Physical evidence

[Reproduce the satellite windows and negative controls](../research/landfills/). A change in bare ground does not establish a waste volume. The 2022 Sunset Park filing lists five destinations for rejects. Its 2025 filing has different inbound and outbound totals. We do not calculate a recovery rate from them.

[Photo sources](../NOTICE) and [illustrations](VISUALS.md) are kept separate. The real package example shows the print and physical markings. It cannot verify current packaging everywhere.
