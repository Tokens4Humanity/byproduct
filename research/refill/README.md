# How many times must a glass water bottle be filled to beat plastic?

Shops and bottlers present refillable glass as the greener choice. Glass is heavy, and a used bottle has to travel back and be washed. Whether it pays off depends on how often it is filled and how far it goes.

The smallest useful result: for the same water sent to the same market, the number of fills at which a 1 litre glass bottle matches a 1 litre PET (plastic) bottle used once.

"Fills" counts every use, including the first. A bottle filled 7 times was refilled 6 times.

## Short answer

One bottler in Campania, Italy, fills its glass bottles about 7 times. It replaces about 14 in 100 bottles each round. The paper was published in 2021 and does not say which year the plant data come from.

- **Still water, CO2e (all warming gases counted as CO2): about even.** Glass gives 190.6 g per litre and plastic 188.6 g. A study of this kind cannot tell 1% apart, and we call any gap of 3% or less about even. Glass needs 8 whole fills to get ahead.
- **Sparkling water, CO2e: glass is ahead.** It gives 166.1 g per litre against 191.9 g. It needs 6 fills at most. It also travels a shorter way.
- **Fossil fuel: close to even for still water.** Glass needs 7 fills at most and gets about 7. Sparkling glass needs 5 at most.
- **Fine particles and acid-forming gases: glass is far behind.** Still water needs at least 27 and 22 fills. Sparkling needs at least 18 and 15. Glass may never catch up.

Grams per litre are the same number as kilograms per 1,000 litres.

The page: [desktop, metric units](page-desktop.png) and [phone, US units](page-phone.png).

## What would prove it wrong

- A count at this bottler showing fewer than 6 fills could undo the sparkling CO2e result. It needs 5.13 at most.
- A split of the figures by part showing that the glass bottle is less than about 23% of the packaging and end-of-life amount. Still water would then need more than 8 fills on CO2e.
- A run at a third delivery distance that falls far from our straight line could undo the distance estimate.
- A stage value misread from the figure. Compare the numbers in [breakeven.py](breakeven.py) with page 10 of the paper.

## Method

The main source is [Ferrara, De Feo and Picone, Recycling 6(3), 50](https://doi.org/10.3390/recycling6030050), 2021. It uses the bottler's own data for 1 litre bottles. A glass bottle weighs 450 g. A PET bottle weighs 22.8 g for still water and 25.7 g for sparkling, all new plastic. The licence is CC BY 4.0. The authors report no outside funding and no conflict of interest.

| What | Where in the paper |
| --- | --- |
| Glass replaced each round, 7 fills | p. 6 |
| Delivery distances, 213 km and 186 km, plus 30 km to shops | p. 5 |
| Weights of bottles, caps, labels and crates | Tables 1 and 2, p. 5 |
| Weight times distance carried | Table 4, p. 6 |
| Results by stage: packaging, plant, transport, end of life | Figure 4, p. 10 |

The Figure 4 numbers are part of a picture. We read them by eye and checked that they add up to the totals printed above each bar, within 0.2. The fossil figure has no label on the plant part. We worked it out as the total minus the other three, which gives the same value for both waters.

Only the glass bottle's own share of packaging and end of life shrinks when it is filled more often. Caps, labels and glue are new every time. With `B` for packaging plus end of life at 7 fills, and `f` for the bottle's share of it:

```text
glass(fills) = (1 - f) × B + f × B × 7 / fills + plant + transport
break-even   = 7 × f × B / (plastic - (1 - f) × B - plant - transport)
```

We add up the unrounded stages, so a total can differ from the printed one by 0.1.

### The share we don't know

The paper does not give `f`. We show `f = 1` and test down to 0.35. The distance table shows 1 and 0.5. The words "at most" and "at least" assume that cap, label and glue together add an impact of zero or more, after any recycling credit. If their net impact were below zero, a count could move the other way.

A rough check for the cap: it holds 2 g of aluminium (Table 1). New aluminium gave 6.6 to 10.1 kg CO2e per kg in 2023, for metal made in Europe and metal used in Europe ([European Aluminium, Environmental Profile Report 2024, p. 5](https://european-aluminium.eu/wp-content/uploads/2025/07/Environmental-Profile-Report_2024-V20.pdf#page=5), a trade body). That is about 13 to 20 g per litre, out of 70.7 g for packaging and end of life at 7 fills. So the bottle would be very roughly 0.7 to 0.8 of it. This leaves out the recycling credit for the cap, the shaping of the cap, and the label and glue. The authors' results split by part would settle it.

## Break-even fills

| Result | Water | All bottle (f = 1) | f = 0.35 | Whole fills |
| --- | --- | ---: | ---: | --- |
| CO2e | Still | 7.20 | 7.62 | 8 |
| CO2e | Sparkling | 5.13 | 3.43 | 6 at most |
| Fossil fuel | Still | 6.54 | 5.83 | 7 at most |
| Fossil fuel | Sparkling | 4.59 | 2.80 | 5 at most |
| Fine particles | Still | 26.62 | never | at least 27 |
| Fine particles | Sparkling | 17.23 | never | at least 18 |
| Acid-forming gases | Still | 21.46 | never | at least 22 |
| Acid-forming gases | Sparkling | 14.94 | never | at least 15 |

Fossil fuel is measured as grams of oil equivalent. It is not a count of all the energy used.

## Distance

![Fills needed against delivery distance](distance.svg)

The study has transport results at two distances. We drew a straight line through them for still water, for CO2e and for fossil fuel. Values outside 150 to 213 km are our estimate. The 30 km to shops stays the same. Fossil fuel is not all the energy used.

| Delivery distance | CO2e, f = 1 | CO2e, f = 0.5 | Fossil fuel, f = 1 | Fossil fuel, f = 0.5 |
| ---: | ---: | ---: | ---: | ---: |
| 0 km | 4.5 | 3.3 | 4.0 | 2.8 |
| 100 km | 5.5 | 4.5 | 4.9 | 3.8 |
| 213 km | 7.2 | 7.4 | 6.5 | 6.1 |
| 300 km | 9.6 | 15.1 | 8.9 | 12.1 |
| 400 km | 15.3 | never | 15.0 | never |

## The two distances in the paper disagree

The text says sparkling water travels about 186 km. Table 4 points to about 150 km. Dividing its sparkling figures by the still ones, times 213 km, gives 150.3 for full glass bottles, 150.3 for empties coming back and 150.8 for plastic (whose sparkling bottle and cap are a little heavier). We use 150.3.

There is a second reason. A straight line through the glass transport figures (109.2 g at 213 km and 84.7 g at the sparkling distance) should not fall below zero near the plant. With 186 km it would: about -84 g at 0 km. With 150.3 km it gives about 26 g, which fits the 30 km to shops that every case includes.

## Against throwaway glass

A second study compares refillable glass with glass used once, not with plastic: [Tua, Grosso and Rigamonti, Procedia CIRP 90, 192-197](https://re.public.polimi.it/handle/11311/1153457), 2020, [DOI](https://doi.org/10.1016/j.procir.2020.01.094). It covers four bottlers in northern Italy in 2017, 1 litre bottles of 452 g and 200 km to the local distributor, then 15 km to the home for refillable bottles. CONAI, Italy's packaging consortium, paid for it. Its licence is CC BY-NC-ND 4.0. We quote numbers and copy no figure.

Its methods and measures differ from the first study, so don't put the two on one scale.

- **CO2e at 200 km (Figure 5, p. 196).** One fill gives 103% of throwaway glass, 2 fills give 65%, 7 give 38% and 30 give 30%.
- **Farther away (Figure 6, p. 197).** Only the refilled bottle goes farther in this test. The throwaway bottle stays at 200 km. At 400 km refilling needs at least 4 fills to do better. At 800 km it does not, even at 30. The figure shows harm to freshwater life, the measure that changes most with distance, not CO2e.
- **Fills reached (loss rates, p. 193).** Each round 1.31 in 100 bottles are lost on delivery and 1.82 more are thrown out at washing. If 3.13 in 100 keep going each round, a bottle averages about 32 fills. That is our calculation. The authors stop at 30.

## Limits

- One bottler, one region, 1 litre water bottles. It says nothing about beer, milk, soft drinks or other countries.
- The trip from shop to home is left out of the Campania study.
- In the northern Italian study the last stretch differs too. A small truck takes refillable bottles 15 km to the home. Throwaway bottles come home from the shop by car, a 4 km round trip shared among 20 items (Tua, section 3.2, p. 196).
- The paper gives a share of bottles replaced. It gives no separate share that come back.
- Neither study gives prices, so cost is unknown.
- We did not compare chemicals. The Campania plant uses about 8 ml of a 50% caustic soda solution to wash each bottle (Ferrara, Table 3).
- Recycling and burning credits use Italian national rates for 2019.
- The plastic bottle has no recycled content. A bottle with some would change the comparison.
- The 7 fills comes from the bottler and has no independent count.

## Still unknown

- The year of the plant data. `TODO_VERIFY`
- How much of each stage is cap, label and glue. `TODO_VERIFY`
- Why the text and Table 4 disagree on the sparkling distance. `TODO_VERIFY`
- How many times a glass water bottle is filled in other markets today. `TODO_VERIFY`

## Reproduce

With Python 3, from the repository root:

```sh
python3 research/refill/breakeven.py
```

It downloads the paper, checks its SHA-256, checks the stage numbers against the printed totals, prints the results and writes [refill.json](../../public/data/refill.json) and [distance.svg](distance.svg). If the publisher refuses the download, save the PDF in a browser and pass its path as the first argument. `npx tsx --test tests/refill.test.ts` checks the site's own calculation.
