# How much of a milk carton actually gets recycled?

**In the nine countries we could work out, between 4 and 64 g of every 100 g of used long-life carton comes back as usable material. Japan returns about 2 g of its foil-lined packs. The middle estimate is about half to three quarters of the reported rate, and a quarter of it in Italy.**

Two inputs were corrected after a second check. [The old and new figures](#corrected-after-a-second-check) are below.

Who can use this:

- **Someone at the bin.** Empty the carton and use the local carton route. Collection is where most is lost in most countries.
- **A maker choosing a package.** Only Japan reports packs with foil apart: 2 g back, against 19 g without. Elsewhere one rate covers both types, so we cannot tell which does better.
- **A regulator.** Getting more cartons to a mill has the most to give in eight of nine countries. Italy is the closest, at 15 g against 12 g for losing less fiber. In Belgium fiber yield comes first. A plant for the leftover plastic and aluminum never comes first. In five of the nine countries the number to ask for before setting a target is what a delivered bale really contains.

![Reported recycling rate against the grams that come back from 100 g of carton in nine countries](countries.svg)

The rates and the grams answer different questions. Most registers say openly what they count. No gap here means that anyone misreported.

The [carton page](https://byproduct.io/check/carton) puts these estimates under **Show the math**. The **Paper fiber** tab covers [what happens at the mill](PULP.md) once cartons arrive.

See the [desktop](page-desktop.png) and [phone](page-phone.png) views of the estimates. The [layer verdicts](layers-phone.png) apply to the paper mill. Its screens remove the plastic and foil, which a [separate processor](https://www.palurec.com/en/palurec-en/) can recover.

## Results

Grams back from 100 g of clean, dry carton sold. Middle, with the 5th to 95th percentile.

| Country | Reported | Chilled | Long-life | Fiber | Plastic | Aluminum | Number worth asking for |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Belgium | 80% | 57 (50–66) | 56 (49–64) | 43 (37–51) | 10 (8–13) | 2.2 (1.7–2.7) | A tie: fiber lost at the mill, or cartons sold outside the scheme |
| Germany | 70% | 39 (33–45) | 38 (32–44) | 30 (26–35) | 6.5 (3.5–10.2) | 1.4 (0.7–2.2) | Plastic and aluminum recycled |
| Netherlands | 51% | 39 (34–45) | 37 (32–43) | 31 (26–38) | 5.0 (0.5–9.1) | 1.0 (0.1–1.9) | Dirt in the bales |
| France | 57% | 36 (29–45) | 35 (28–43) | 30 (23–37) | 4.5 (3.3–5.9) | 0.9 (0.7–1.3) | Dirt in the bales |
| Canada | 57% | 31 (24–40) | 30 (22–39) | 25 (20–31) | 3.9 (0.4–8.3) | 0.8 (0.1–1.8) | Dirt in the bales |
| Brazil | 39% | 22 (17–29) | 22 (16–28) | 18 (14–23) | 2.9 (0.3–6.0) | 0.6 (0.1–1.3) | Dirt in the bales |
| Italy | 44% | 12 (5–21) | 12 (5–20) | 11 (4–19) | 0.6 (0.1–1.2) | 0.1 (0.0–0.2) | Fiber lost in ordinary mills |
| United States | 8% | 5.0 (3.8–6.5) | 4.8 (3.6–6.3) | 4.0 (3.1–5.1) | 0.6 (0.1–1.3) | 0.1 (0.0–0.3) | Dirt in the bales |
| Japan | 30% | 19 (17–21) | 2.0 (1.8–2.2) | 1.9 (1.7–2.2) | 0.1 (0.0–0.1) | 0.0 (0.0–0.0) | Fiber lost at the mill |

Fiber, plastic and aluminum are for the long-life carton. The Japanese rate covers packs without foil only. For foil packs it was 3.4% in FY2022.

The last column holds one input at its middle and asks how much narrower the range gets. Bale dirt wins in five countries. Fiber loss at the mill wins in Japan and Italy, and in Italy that means ordinary paper mills. In Germany it is the plastic and aluminum left after the mill. In Belgium two inputs tie at about 20%: fiber yield, and the share of cartons sold outside the packaging scheme.

[countries-results.json](countries-results.json) holds every segment.

### What the numbers show

1. **Italy counts two different trips.** About 6.8 kt went to two mills with a carton line. Almost 30 kt stayed inside mixed paper and went to ordinary mills. Nobody publishes how much fiber those mills get out. That one gap explains two thirds of the Italian range.
2. **A standard dirt deduction hides a lot.** France takes off 10% and the Dutch rate builds in 10%. Dutch bales measured near 29% and Vienna cartons 23%. Belgium's own correction is 29%. The Dutch operator says its 10% may be too low and plans a study.
3. **Plastic and aluminum remain the weak spot.** At best about 12 of 28 g come back, in Belgium. We found a national figure for how much is recycled only in Belgium and France.
4. **The United States loses it before the mill.** About 93 g of 100 g never arrive.

## What raises the answer most

Grams gained per 100 g of long-life carton if one step reached the best level documented anywhere in this set.

| Country | Now | More delivered | Less fiber lost | More plastic and aluminum recycled | All three |
| --- | ---: | ---: | ---: | ---: | ---: |
| Belgium | 54.4 | 0.0 | 9.0 | 0.0 | 63.4 |
| Netherlands | 35.4 | 15.2 | 6.3 | 2.7 | 63.4 |
| Germany | 34.5 | 17.0 | 6.0 | 1.9 | 63.4 |
| France | 34.1 | 15.9 | 6.1 | 2.9 | 63.4 |
| Canada | 29.2 | 21.4 | 5.2 | 2.2 | 63.4 |
| Brazil | 21.2 | 29.4 | 3.8 | 1.6 | 63.4 |
| Italy | 11.8 | 14.8 | 11.6 | 4.7 | 63.4 |
| United States | 4.7 | 45.9 | 0.8 | 0.4 | 63.4 |
| Japan | 1.9 | 42.1 | 0.4 | 0.5 | 63.4 |

Best levels: 73% of clean carton weight arriving (Belgium, our middle), 97% fiber yield (a laboratory estimate) and 73% of the leftover plastic and aluminum recycled (Belgium). These are grams, not costs. Even with all three, 37 g of every 100 g are still lost.

## Tests against sources we had not opened

We wrote [predictions](PREDICTIONS.md) before opening each source.

| Source | Quantity | Predicted | Published | Verdict |
| --- | --- | ---: | ---: | --- |
| Citeo, 37 French bale checks, 2025 | Items that are not drink cartons | 10% (5–15) | 13.1% | Hit |
| TU Wien, Vienna, 2025 | Moisture and dirt in separately collected cartons | 28% (19–35) | 23.0% and 22.7% | Hit |
| Citeo | Moisture, food and stray items together | 21% (6–36) | Not reported | No test |
| Wageningen and Aachen, five batches at one German mill, 2013 | Fiber out per fiber in | 79% (65–91) | 77, 85, 86, 87 and 99.5% | **Miss** |
| TU Wien | Fiber share by carton type | 72% and 78% | Not reported | No test |
| Berlin case study, 2025 | Material returned in Germany | 37% (30–44) | Not opened | No test |

Both hits test the dirt. **Together they suggest France is lower than we say.** Stray items of 13.1% and dirt of 23% on the cartons make 33% of a bale. Our French middle is 21%. With 33% France returns about 30 g (28–33), not 35 g. This mixes a French bale with Viennese cartons, so we report it and keep the input as first set.

**The mill test is a miss.** We asked for nine in ten batches inside our range and got four of five. Four of the five also beat our middle. Our middle was low partly through an error of our own, corrected below. With the corrected range the 5–95% span is 76 to 92% and the score is still four of five, so it stays a miss.

With the mill test's yields instead of ours, the middle rises from 38 to 39 g in Germany, 37 to 39 g in the Netherlands, 56 to 58 g in Belgium and 35 to 37 g in France. It rises by less than 1.5 g elsewhere. Every new middle stays inside the published range and below the reported rate. The code keeps this as `with_pilot_yield`.

The test has limits. It is one mill, in 2013, with batches of 3 to 5 t. Its authors say the values show a magnitude only, because the water measurements were uncertain. Our own 80% goes back to work by the same institute, and this website already cited the report for its water and power use. We had not opened its yields. No source we found tests the final grams for a whole country. The host of the Berlin paper blocks our network. The Vienna study replaced it. Anyone who can open the paper can finish that test with the numbers above.

We did not tune the headline to any of these tests. With Vienna's dirt, the German middle would move from 34.5 to 37 g.

## Corrected after a second check

The first version misread two sources. A second check found both, and we confirmed them in the originals. **The corrections came after we had opened all three tests above, the mill test included.** They do not come from its numbers, but we knew them.

1. **Fiber yield, low end.** We used 59% from CE Delft (table 10, p. 28). That figure is a 73.5% sorting yield times an 81% pulping yield. Our ledger starts from delivered cartons, so it counted the sorting loss twice in every country. The low end is now 72.6%, untreated board in the 2026 laboratory study. The middle and high end did not change.
2. **Belgian deduction.** We called it unknown. The same page gives 16,793 t before corrections and 11,924 t after, so 29% was taken off. We had allowed up to 31% more to come off. We now allow up to 13%, which brings the total to 38%, the worst Dutch figure. This also raises the best delivery level in the table of gains from 66 to 73%.

Grams back from 100 g of long-life carton, middle and range:

| Country | Before | Now |
| --- | ---: | ---: |
| Belgium | 48.1 (37.7–60.3) | 55.9 (48.8–64.1) |
| Germany | 36.2 (29.6–43.5) | 37.8 (32.2–44.4) |
| Netherlands | 35.5 (29.1–42.3) | 37.1 (32.1–43.1) |
| France | 33.4 (25.8–42.2) | 35.1 (27.8–43.1) |
| Canada | 28.4 (20.7–37.9) | 29.8 (22.3–39.0) |
| Brazil | 20.6 (15.0–27.4) | 21.6 (16.2–28.2) |
| Italy | 11.5 (4.7–19.5) | 11.7 (4.9–19.7) |
| United States | 4.6 (3.3–6.2) | 4.8 (3.6–6.3) |
| Japan | 1.9 (1.6–2.2) | 2.0 (1.8–2.2) |

The United States figure was also dated wrongly. It was published in January 2024 and modeled from studies of 2017 to 2022. The tonnage did not change. The tests now hold each source's own components, so either misreading would fail.

## Robustness

- **No middle values.** Drawing every input evenly between its ends moves the middle by 1.5 g at most. The German range widens from 32–44 to 31–49 g.
- **Bales as clean as the standard says.** With 10% dirt the Dutch middle rises from 35 to 45 g, against 51% reported. Germany rises from 35 to 42 g and France from 34 to 39 g. The gap narrows and stays.
- **The older German study.** A different calculation gave 39% for 2024 with a 21–59% range. It took the worst corners. This one draws inputs independently.
- **Our own off switch.** The plan said the idea fails if reported and middle values agree within 5 points in most countries. That happened only in the United States.

Single middle cases in this section and the lever table differ slightly from the medians above.

## How it works

Each country runs through one chain: sold, delivered, dirt removed, pulped, leftovers treated. Every layer splits into what comes back, what the mill loses, what is burned or buried afterwards and what never arrived. The four parts sum to the layer in all 20,000 draws. On the page the solid part is the 5th percentile. The striped part runs to the 95th. The losses share the rest in proportion to their averages.

Burning never counts as coming back. Plant capacity only caps a figure.

[The plan](PLAN-COUNTRIES.md) came first. [countries.json](countries.json) gives every input, its reason and its source key in [sources.json](../../public/data/sources.json).

| Input | Range | From |
| --- | --- | --- |
| Fiber in a chilled carton | 75–80% | Wageningen, table 4. Carton Council design guide |
| Fiber in a long-life carton | 67–75%, aluminum 4–6% | Same |
| Dirt and moisture, measured | 15 / 29 / 38% | Wageningen, tables 3, 7 and 8. Used for Germany and the Netherlands |
| Dirt and moisture, no local measurement | 4.5–38%, even | UK buyer guidance quoted by Eunomia, p. 48, to the Dutch balance |
| Fiber yield, carton line | 73 / 80 / 97% | Low and high: Cellulose 2026. Middle: Wageningen, tables 8 and 9. CE Delft, table 10, quotes 81% for pulping |
| Fiber yield, ordinary mill | 0–80%, even | Unknown. Eunomia, p. 2, says 2 to 4 minutes of pulping is too short |
| Plastic and aluminum plant yield | 63 / 80 / 100% | Palurec slides, 2026, pp. 2 and 9 |
| Leftovers recycled | Country figure, or 0–100% | See below |

| Country | What we used | Where |
| --- | --- | --- |
| Germany, 2024 | 158.8 kt licensed, 110.3 kt delivered, 15 kt into one residue plant | UBA workbook, Destatis, Palurec |
| Netherlands, 2025 | 51% net rate with a 38% deduction. We solve for the delivered weight, which is not printed | Verpact, pp. 21–22 and 33 |
| Belgium, 2024 | 11,924 of 14,982 t. Fiber 9,588 of 11,237 t and plastic with aluminum 2,336 of 3,746 t, from the rows with and without cartons. 16,793 t before corrections | Interregional Packaging Commission, section 4.1 |
| France, 2023 | 66 kt sold, 42 kt delivered. 47% of leftovers recycled in 2024 | Alliance Carton Nature, pp. 7 and 10 |
| Italy, 2024 | 6.8 kt to carton mills, almost 30 kt in mixed paper. 89 kt sold in 2023, called stable | Comieco, pp. 39–42, and 2023 report, p. 6 |
| Japan, FY2024 | 30.1% of used packs without foil. Foil packs 3.4% in FY2022 | Yokankyo, Kyoto Prefecture |
| Canada, 2025 | 57%, part collected and part baled | Carton Council of Canada, home page and method, table 1 |
| United States, published January 2024 | 35,762 of 422,553 short tons, households. Modeled from 2017 to 2022 studies, with an assumed 70% sorting success | The Recycling Partnership, pp. 24 and 55–59 |
| Brazil, 2023 | 104 kt, 39.1% | Tetra Pak Brasil |

The French, Canadian and Brazilian figures come from industry groups or a carton maker. We found nothing independent to check them.

**No usable figure.** For the United Kingdom, a 2020 study assumed a 48% collection rate from a Welsh survey, and the only mill pulping cartons [stopped in 2026](https://www.euwid-paper.com/news/companies/uk-loses-domestic-liquid-carton-recycling-capacity-as-sonoco-stainland-halts-reprocessing-130826/). For Spain, the delivered weight in that study dates from 2012. We tried trade press and a search for government tonnages for the first, and the national packaging scheme for the second.

## Limits

- **The mill is borrowed.** Fiber yield comes from Dutch studies and a laboratory for every country. This is the biggest weakness. The one mill test we found suggests it is too low by a few points. We found no mill that publishes pulp out per tonne of cartons in.
- Most countries publish one rate for all cartons. We apply it to chilled and long-life alike. Only Japan reports them apart.
- Germany is divided by licensed sales only. Cartons sold without a license would lower its figure. Belgium gets a range for such sellers and Germany does not. For 2023 the environment agency's count of all liquid cartons gives 70.4%, against 71.3% for licensed ones, so the effect may be small.
- The United States figure is a model, not a count. Its 70% sorting success is an assumption by its authors.
- Inputs are drawn independently. If dirty bales also give less fiber, the low end is too high.
- Aluminum is counted as back when it leaves inside a plastic product. Very little returns as metal.
- "Usable" means sold as pulp or plastic. It does not mean a new milk carton.
- The years differ by country, so this is not a league table.
- The top of the Japanese film range (20%) is our judgment.
- Industrial scrap is left out of Italy and Japan.
- `TODO_VERIFY`: how much carton fiber an ordinary paper mill recovers, and how much foreign residue the German plants take.

A yearly bale analysis, pulp out per tonne of cartons, and residue sent to a recycler would replace most of this range.

## Prior work

[Eunomia for Zero Waste Europe](https://zerowasteeurope.eu/wp-content/uploads/2020/12/zero_waste_europe_report_-beverage-carton_en.pdf) recalculated four European rates in 2020. [Wageningen](https://edepot.wur.nl/567789) did the Dutch balance. [Deutsche Umwelthilfe](https://www.duh.de/fileadmin/user_upload/download/Projektinformation/Kreislaufwirtschaft/Verpackungen/240418_Recyclingquote_Getraenkekarton_2021_final.pdf) did Germany for 2021. A brief search found no ledger that puts these countries on one basis by layer with ranges.

[The German study](GERMANY.md) covers 2014 to 2024. It finds a ceiling that needs no loss estimate and shows that mill closures do not cap the reported rate.

## Reproduce

Python 3.11 or newer, no packages, no network. Run from the repository root.

```sh
python3 research/cartons/ledger.py
python3 research/cartons/test_ledger.py
python3 research/cartons/ceiling.py --svg research/cartons/ceiling.svg
python3 research/cartons/test_ceiling.py
```

The first command writes the results, the chart and the [extract](../../public/data/cartons.json) for the website. The source files stay with their publishers.
