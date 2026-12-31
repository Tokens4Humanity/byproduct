# Germany, 2014 to 2024: how much of a carton can the mills give back?

This is the detailed German study behind the [country ledger](README.md). The ledger later found a 2026 plant balance and uses it for the plastic and aluminum.

Germany reported that 70% of its liquid cartons went to material recycling in 2023. That is the weight handed to a recycler. We started at the other end and asked how much could come back out.

**At most 66% of the carton weight used in 2023 could have returned as material through the plants we could document.** That allows clean bales, no fiber loss, a full plastic-aluminum plant in Germany and complete recycling of every exported carton. It assumes German mills sent no plastic-aluminum rejects abroad. With losses found in published measurements the range is 21% to 60%. The central case is 38%. The range is wide because three plant figures are not public.

![Reported recycling against a mass balance for 2014 to 2023, and the countries that took German cartons in 2023 and 2024](ceiling.svg)

The reported rate follows German law. The register says so itself: its rates "do not reflect the quantity of recycled materials (output from recycling)". Nothing here suggests misreporting by any company or agency.

## Results

Percent of the weight of cartons used. [The method](PROTOCOL.md) was written before the script ran. The source figures had already been read.

| Year | Reported | No-loss ceiling | Low | Central | High |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2018 | 75.7 | 56.1 | 23.0 | 31.2 | 48.9 |
| 2019 | 76.6 | 58.5 | 23.3 | 31.6 | 51.1 |
| 2020 | 77.6 | 61.7 | 23.6 | 32.0 | 54.1 |
| 2021 | 74.8 | 65.7 | 22.7 | 38.6 | 59.1 |
| 2022 | 62.8 | 58.7 | 19.1 | 33.9 | 52.7 |
| 2023 | 70.4 | 66.4 | 21.4 | 37.6 | 59.6 |
| 2023 register | 71.3 | 67.9 | 21.7 | 38.6 | 60.6 |
| 2024 register | 69.5 | 69.5 | 21.1 | 39.4 | 59.0 |

The first six rows cover all liquid cartons. The register rows cover beverage cartons licensed with the dual systems, a smaller base. The two bases should not be joined into one series. [results.json](results.json) holds 2014 to 2017 and every variant.

1. **The gap held in all ten years from 2014 to 2023 and vanished in 2024.** A second plant for plastic and aluminum opened that year. Total nameplate then exceeded the rejects from every carton delivered, so the ceiling stops being informative. Only losses separate the two numbers after that.
2. **The 2023 gap is thin.** Some 6.7 kt of rejects had no documented plant. If German mills sent that much to a plant abroad, the ceiling would reach the reported rate. In 2018 the figure was 33 kt.
3. **Mill closures do not cap the reported rate.** We expected them to. The carton rate fell 11.4 points in 2022, more than any control material in any year. It fell only 1.8 points in 2024, when a mill that had taken over a third of German cartons shut. The rule needed both, so the idea failed. Cartons recycled in Germany dropped by 33.2 kt. Exports rose by 32.1 kt, of which 19.7 kt went outside the EU. The register names Türkiye.
4. **No single missing number settles it.** Fiber yield, plastic-aluminum throughput and bale impurity each move the 2023 result by 9 to 11 points. Throughput narrows the range most from 2022 to 2024. Fiber yield does in 2021. Our rule for naming one winner was not met.
5. **Perfect collection still leaves a quarter behind.** If every carton arrived clean, 80% of the fiber came back and German plants ran full at 80% yield, 67% of the weight would return with 2023 plants and 76% with 2024 plants.

The register describes a "29%" decline in the German share in 2024. The share fell by 29 percentage points, from 76.5% to 47.2%. The tonnage fell by 39%.

## Why the numbers can differ without anyone being wrong

- The law measures delivery. Moisture, leftover milk and stray packaging count in the delivered weight. The weight of cartons used is clean and dry.
- UBA states that residues and foreign material must be deducted from the delivered weight under the EU method. It counts only the fiber of cartons as paper recycling there.
- Mill rejects burned in a cement kiln replace fuel. This study counts them as energy, never as returned material.
- Stocks can move between years. The Dutch 2020 figure includes bales held over from 2019.
- Rejects from German mills may go to plants in other EU countries. We found no tonnage.

## The balance

A carton is fiber plus plastic, with aluminum in shelf-stable packs. Pulping returns the fiber. The remaining plastic and aluminum, called PolyAl, needs its own plant. German nameplate was 18 kt a year from 2021. Another plant of similar size opened in 2024.

For each year the ceiling is `(D·f + min(D·(1−f), K + X·(1−f))) / U`. `U` is cartons used, `D` delivered, `X` exported, `f` the fiber share and `K` the nameplate. The range multiplies in bale impurity, fiber yield and PolyAl yield.

| Input | Low | Central | High | Source |
| --- | ---: | ---: | ---: | --- |
| Part of a bale that is not carton | 15% | 29.1% | 38% | Wageningen, tables 3, 7 and 8. Small fresh milk packs, the average bale, and 1 − 21.2 / 34.17 |
| Fiber that becomes pulp | 70% | 80% | 100% | [Laboratory board yield](../../docs/SOURCES.md), Wageningen tables 8 and 9 (13.01 / 16.2), no loss |
| Fiber share of a carton | 70% | 72.0–72.8% | 74.6% | Deutsche Umwelthilfe, UBA for each year, Wageningen table 7 |
| PolyAl yield | 0% | 80% | 100% | Nobody publishes output. Wageningen also assumed 80% |

The range takes the worst corners, so it needs no assumption about how the inputs relate. It is not a confidence interval. Independent uniform draws give a 95% span of 27% to 51% for 2023. That is narrower only because it assumes independence.

## Checks

- **Placebo.** The closure rule stayed silent in 2020, 2021 and 2023. Controls are paper, glass, two plastics measures, aluminum and steel. Other paper composites are left out because they lost a mill too.
- **Measured case.** Inputs quoted by Deutsche Umwelthilfe for German cartons, applied to the Dutch 2020 tonnage, predict 23.8% of used weight as pulp fiber. Wageningen's estimate is 23.6%. This tests the balance and the impurity figure. It does not test any German plant.
- **Other base.** The dual-system register gives a 2023 ceiling of 67.9% against 71.3% reported.
- **No foreign PolyAl recycling.** The 2023 ceiling drops to 61.9%.
- **Highest fiber share.** The 2023 ceiling rises to 67.5%, still below 70.4%.
- **Residual waste.** This one decided nothing. Sorting of German household residual waste found about 100 kt of all composite packaging. The balance needs 41 kt of cartons outside recycling in 2018 if bales are clean and 79 kt if they are 29% other matter. Both fit, because cartons were not listed separately.

## Limits

- Bale impurity and fiber yield come from Dutch cartons. The Dutch buy more thick yogurt and custard in cartons, which leaves more residue. A German bale analysis could move the central case up.
- The mill yield rests on transfer figures measured at one German mill in 2013. The central inputs are shared with earlier work, so agreement with it is not independent support.
- Two closures are two events. High energy prices hit mills in 2022 as well.
- No mill publishes the capacity of its carton pulping line. Total paper output, such as the 210 kt a year reported for Raubling, says little about cartons. The planned comparison with mill nameplates was therefore impossible, and closures stand in for it.
- PolyAl nameplates cover rejects as delivered, which carry water and some fiber. We let them carry clean, dry plastic and aluminum only. The plants may also take foreign rejects. Both choices raise the ceiling.
- The fiber share for years before 2020 repeats 2020. For 2024 it repeats 2023.
- `TODO_VERIFY`: how much each PolyAl plant took in and sold, and where German mill rejects went before 2024.

Nameplates appear here only as an upper limit. They are never a recovery rate.

Three publishable numbers would replace most of this range: tonnes in and out of the PolyAl plants, one annual German bale analysis and pulp sold per tonne of cartons at the mill.

## Changes from the protocol

- The protocol did not say which plants the central PolyAl case fills. We used German plants only.
- The tonnage of rejects without a plant was added after seeing how close the 2023 numbers were.
- The figure leaves out 2024 because its base differs.

## Prior work

[Deutsche Umwelthilfe](https://www.duh.de/fileadmin/user_upload/download/Projektinformation/Kreislaufwirtschaft/Verpackungen/240418_Recyclingquote_Getraenkekarton_2021_final.pdf), an environmental group that campaigns for a deposit, published a mass balance for 2021 with a recycled share of 37.9%. It already used the 18 kt nameplate. [Eunomia for Zero Waste Europe](https://zerowasteeurope.eu/wp-content/uploads/2020/12/zero_waste_europe_report_-beverage-carton_en.pdf) recalculated German rates in 2020. Wageningen did the Dutch case. New here are the ceiling that needs no loss estimate, the ten-year series, ranges in place of points, the closure test and the ranking of missing numbers. A [Berlin case study](https://zenodo.org/records/17962647) from December 2025 covers the same chain. We read only its abstract.

## Sources

| Figure | Source and locator | Period |
| --- | --- | --- |
| Used, delivered, exported | [UBA Texte 66/2026](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/2026-05/66_2026_TEXTE.pdf), table 45, p. 164. Earlier years in [166/2020](https://www.umweltbundesamt.de/system/files/medien/479/publikationen/texte_166-2020_aufkommen_und_verwertung_von_verpackungsabfaellen_in_deutschland_im_jahr_2018.pdf), table 49 | 2014–2023 |
| Fiber share | UBA Texte 66/2026, p. 199. Same table in [109/2022](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/109_2022_texte_aufkommen_und_verwertung_von_verpackungsabfaellen.pdf), [162/2023](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/162_2023_texte_aufkommen_verpackungsabfaelle.pdf) and [156/2024](https://www.umweltbundesamt.de/system/files/medien/11850/publikationen/156_2024_texte_verpackungsabfaelle_2022.pdf) | 2020–2023 |
| Deductions under the EU method | UBA Texte 66/2026, pp. 226–227 | 2023 |
| PolyAl nameplates | UBA Texte 66/2026, p. 163 | 2021, 2024 |
| Destinations | [Destatis, disposal of packaging](https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Umwelt/Abfallwirtschaft/Tabellen/liste-systembeteiligungspflichtige-entsorgung-verpackungen.html) | 2023, 2024 |
| Licensed weight 2024 | [UBA workbook on dual systems](https://www.umweltbundesamt.de/system/files/medien/384/bilder/dateien/14_Tab_Verwertungsquoten-duale-Systeme_2026-03-05.xlsx) | 2024 |
| Register rates | Packaging register for [2019](https://www.verpackungsregister.org/fileadmin/Auswertungen/ZSVR_Recyclingquoten_2019.pdf), [2020](https://verpackungsregister.org/fileadmin/files/Presse/ZSVR_Auswertungen_Recyclingquoten_2018_-_2020.pdf), [2021](https://verpackungsregister.org/fileadmin/files/Presse/ZSVR_Auswertung_Recyclingquoten_2018-2021.pdf), [2022](https://www.verpackungsregister.org/fileadmin/Auswertungen/ZSVR_Auswertung_Recyclingquoten_2018_-_2022.pdf), [2023](https://www.verpackungsregister.org/fileadmin/files/Presse/ZSVR_Recycling-rates_2018-2023.pdf) and [2024](https://www.verpackungsregister.org/fileadmin/files/Presse/ZSVR_Recyclingquoten_2018-2024.pdf) | 2019–2024 |
| What the rate means | [Register notes for journalists](https://verpackungsregister.org/fileadmin/files/Presse/20250121_Further_Information_for_journalists.pdf), p. 2 | 2023 |
| Dutch bales and pulp | [Wageningen report 2275](https://edepot.wur.nl/567789), tables 3, 7, 8 and 9 | 2013–2020 |
| Residual waste | [UBA Texte 113/2020](https://www.umweltbundesamt.de/system/files/medien/479/publikationen/texte_113-2020_analyse_von_siedlungsrestabfaellen_abschlussbericht.pdf), table 16 | 2017–2019 |
| Mill closures | [EUWID on Raubling](https://www.euwid-recycling.de/news/wirtschaft/bei-aus-von-raubling-aenderungen-beim-getraenkekarton-recycling-180424/), [PaperAge on Raubling](https://www.paperage.com/2024news/07-15-2024heinzel-to-close-raubling-papier.html), [EUWID on Nortrup](https://www.euwid-paper.com/news/companies/delkeskamp-to-close-nortrup-paper-mill-after-all-030822/). Wageningen, section 3.2, names Nortrup as a main carton recycler | 2022, 2024 |

The 2023 licensed weight is not in a file we could open. We divided the 111.404 kt from Destatis by the register's 71.3%, which gives 156.2 kt.

## Reproduce

Python 3.11 or newer, no packages, no network. Run from the repository root.

```sh
python3 research/cartons/ceiling.py --svg research/cartons/ceiling.svg
python3 research/cartons/test_ceiling.py
```

[inputs.json](inputs.json) contains the copied figures. The source files stay with their publishers.
