# Municipal waste generation

[Landfill Watch](https://byproduct.io/landfills) opens with the amount of municipal solid waste generated since the page opened. The counter, the globe and the satellite viewer answer different questions.

## Reproduce the data

Use Python 3.12 from the repository root.

```sh
python3 -m pip install -r research/requirements.txt
python3 research/waste/world.py .cache/waste
npm test
```

[world.py](world.py) checks the source hashes before reading the workbook and map. The published files are [world.json](../../public/data/world.json) and [tiles.json](../../public/data/tiles.json). [The calculation tests](../../tests/world.test.ts) cover the inputs, units, geographic indices and rank order. The browser test checks the counter, country selection, keyboard and held mouse controls.

## Counter

The [World Bank’s What a Waste 3.0](https://www.worldbank.org/en/publication/what-a-waste) estimates **2.56 billion metric tonnes of municipal solid waste generated in 2022**. Divide 2,560,000,000,000 kg by 31,536,000 seconds and then by 0.45359237 for pounds. Rounded for display, that is 81,177 kg or 178,965 lb per second.

The counter multiplies the unrounded rate by elapsed time on the page, excluding pauses. It uses a steady average. The heap and falling objects illustrate accumulation. They do not measure volume or identify a final destination. Material later reused, recycled, burned or buried may already be included in generation. Satellite checks below use dated observations and an independent mask.

## National estimates

The [World Bank database](https://datacatalog.worldbank.org/search/dataset/0039597/what-a-waste-global-database) supplies the [country workbook](https://datacatalogfiles.worldbank.org/ddh-published/0039597/DR0095901/What_a_Waste_3.0_COUNTRY_Dataset_%26_Codebook.xlsx). Extract the following columns from the Country dataset sheet for all 217 economies.

| Column | Meaning |
| --- | --- |
| A and C | Economy code and display name |
| L | `msw_total_msw_generated_tonnes_year_projected_2022` |
| M | `population_number_of_people_2022` |

The annual projections sum to about 2,334,815,688 tonnes. The Bank adjusts **aggregate** estimates for missing flows, including uncollected waste and informal collection. It leaves the country database separate. See [the report, pp. 6–7 and Appendix C](https://documents1.worldbank.org/curated/en/099031926140025768/pdf/P501986-ef2864e0-591b-4258-9e00-75af80be0e56.pdf#page=42). We do not scale up individual countries to close this gap.

For total generation, convert each annual mass to weight per second. For per-person generation, divide annual weight by resident population and 365. The rankings use the underlying quantities before display rounding. Visitors can contribute waste without being counted as residents.

## Geography and shading

[Natural Earth Admin 0 at 1:50m](https://www.naturalearthdata.com/downloads/50m-cultural-vectors/) defines the land shapes. Latitude rows are 1.65° apart. The grid uses fewer longitude points near the poles. Each compact row stores longitude and latitude in hundredths of a degree and the zero-based economy index. A missing assignment uses −1 and appears gray.

Of the 4,352 sampled land points, 3,973 have a country estimate. The points represent 155 economies. The remaining 62 get small markers using the map’s label coordinates, with explicit anchors for Gibraltar and the Channel Islands. Channel Islands group Jersey and Guernsey. Kosovo uses the Bank’s XKX code. Every economy is searchable.

All tiles for one economy use the same national rate. Tile area follows geography. Tile height and color follow the rate. The seven bins use the following inclusive lower bounds.

| View | Bounds |
| --- | --- |
| Total, million tonnes per year | 0, 1, 4, 12, 27, 50, 160 |
| Per resident, kg per day | 0, 0.35, 0.65, 0.9, 1.3, 1.8, 2.4 |

Keep [the globe renderer](../../public/src/globe.ts) separate from [the calculation](../../public/src/waste.ts). Each country’s color describes waste generated across that economy. The tile positions carry no information about where waste is disposed of.

Country data adapted from the World Bank under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The report is under [CC BY 3.0 IGO](https://creativecommons.org/licenses/by/3.0/igo/). Natural Earth is public domain. [Attribution and changes](../../NOTICE).
