# Paper fiber at the carton mill

The question here is what a mill gets out of cartons it already has. The [country estimates](README.md) start with all cartons sold. A mill yield cannot establish a national recycling rate.

## What the mill recovered

Wageningen UR and RWTH Aachen, [Pilot beverage cartons, Table 125, pp. 140–141](https://kidv.nl/media/engelse_kidv_publicaties/wur-aachen-pilot-beverage-cartons-extended-technical-report.pdf?1.2.23=#page=140), December 2013. The recycling facility row for fiber gives 85.7%, 99.5%, 77.3%, 84.5% and 87.0% at REPA in Germany. The page shows the minimum and maximum of those five runs. The sixth entry is an approximation, excluded here. The authors report substantial measurement uncertainty in two cases. [Table 73, p. 117](https://kidv.nl/media/engelse_kidv_publicaties/wur-aachen-pilot-beverage-cartons-extended-technical-report.pdf?1.2.23=#page=117) records water and energy and describes pulping without added chemicals or heating. This says nothing about chemical use in later paper production.

## What it took to separate the fiber

[CE Delft for NVRD, March 2021, Tables 9–10](https://ce.nl/wp-content/uploads/2021/03/CE_Delft_190400_Klimaatimpact_afvalverwerkroutes_Nederland_Maart2021_DEF.pdf#page=29) models mixed chilled and shelf-stable cartons. Of 1,000 kg of discarded carton, 740 kg is paper, 302 kg of paper is lost and 438 kg displaces virgin pulp. We use 438 kg as modeled pulp output. The inventory assigns 370 kWh to the pulper and 61 kWh to sorting. Only the 370 kWh enters this calculation. No fuel credit, disposal burden or virgin-pulp credit enters these cards.

The [Dutch grid factor](https://ce.nl/wp-content/uploads/2021/03/CE_Delft_190400_Klimaatimpact_afvalverwerkroutes_Nederland_Maart2021_DEF.pdf#page=15) is 0.480 kg CO₂e per kWh, including supply chain emissions. The power price is an illustrative benchmark for the same country and year. [Eurostat nrg_pc_205](https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/nrg_pc_205?lang=EN&geo=NL&unit=KWH&currency=EUR&tax=X_VAT&nrg_cons=TOT_KWH&sinceTimePeriod=2018-S1&untilTimePeriod=2018-S2) gives €0.0871 and €0.0895 per kWh for the two halves of 2018. Use the simple mean of €0.0883 per kWh. This covers Dutch non-household users across all consumption bands, excluding VAT and recoverable taxes and levies. A specific mill’s tariff can differ.

| Per 100 units of modeled pulp | US display | Metric display |
| --- | ---: | ---: |
| Pulper electricity | 38.3 kWh per 100 lb | 84.5 kWh per 100 kg |
| Estimated power cost | €3.38 | €7.46 |
| Electricity emissions | 40.5 lb CO₂e | 40.5 kg CO₂e |

For a mass unit equal to `k` kilograms, use `k = 0.45359237` for pounds and `k = 1` for kilograms. Electricity is `100 × k × 370 / 438` kWh. Multiply by 0.0883 for euros and by `0.480 / k` for CO₂e in the chosen mass unit. Round only for display. The identical numbers for emissions result from converting both masses.

These figures cannot establish a full production cost, a life-cycle total or an advantage over virgin pulp. Keep the 2013 water-only observation separate from these estimates. The whole-carton comparison uses a different boundary, including sorting and the treatment of rejects.

The [inputs](../../public/data/carton-fiber.json) feed [the paper tab](../../public/src/CartonFiber.tsx). Run `npm test` from the repository root to reproduce the conversion and check both sets of display units.
