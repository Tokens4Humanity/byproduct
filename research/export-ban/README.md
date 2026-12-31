# Where does EU plastic waste go now that it cannot leave?

**The break came in June 2026, not in November.** From 21 May 2026 every load of plastic waste leaving the EU needed prior consent. Exports fell from 132,000 tonnes in May to 29,000 in June. By October they were back to 78,000. More than two thirds of that October trade (54,000 tonnes) went to countries that the November ban then closed. No other country took the missing material, and trade between EU members did not rise. Most of it simply left the trade record.

![Two charts. EU plastic waste exports by month fall sharply in June 2026. Trade between members stays level.](results/exports.svg)

A brief search found no earlier report of the June drop. The [plan](PLAN.md) was committed before the data were opened, apart from the Türkiye series, which an access test had shown. The [forecast](forecast.json) was frozen before Eurostat published any month after October. One importer's November figure (Switzerland) was seen minutes after the freeze. The forecast was not changed.

## What the law says

Read in the text of [Regulation (EU) 2024/1157](https://eur-lex.europa.eu/eli/reg/2024/1157/oj/eng). This is a reader's summary, not legal advice.

- **21 May 2026.** Clean plastic waste (entry B3011) needs prior written consent, both to OECD countries (Article 44(2)(c)) and to others (Article 40(3)(b)).
- **21 November 2026.** Export of B3011 to countries outside the OECD decision is prohibited (Articles 39(1)(d) and 86(3)(c)). The date in our question was right. Dirty and mixed plastic waste was already barred from 2021.
- **21 May 2027.** Exporters need an independent audit of the receiving plant (Article 46). Paper and metal scrap to non-OECD countries is also barred unless the country is on an approved list.
- **21 May 2029.** The first date on which a non-OECD country can ask to be let back in (Article 42(4)).
- **Exceptions.** Waste sent back under a take-back duty is exempt. Loads notified and acknowledged before 21 May 2026 stay under the old regulation (Article 85). We read this as allowing a small tail until 21 May 2027.
- **Not covered.** Clean plastic waste moving between members needs no consent.

## Where it was going

EU exports of heading 3915, thousand tonnes.

| | 2016 | 2019 | 2021 | 2025 | June to October 2026, change on 2025 |
| --- | ---: | ---: | ---: | ---: | ---: |
| All countries outside the EU | 2,609 | 1,522 | 1,137 | 1,474 | −59% |
| Non-OECD (closed on 21 November) | 2,352 | 1,005 | 490 | 749 | −44% |
| OECD (still open) | 257 | 516 | 647 | 725 | −72% |
| Trade between members | 2,083 | 2,302 | 2,612 | 2,545 | −1% (June to September) |

In 2025 the largest buyers were Türkiye (503), Malaysia (276), Indonesia (215), Viet Nam (136) and the United Kingdom (109).

The Netherlands sent 76% of its exports outside the EU to countries that are now closed. Spain sent 70%, Germany 49% and Belgium 46%.

**Who has to absorb it?** To replace the closed countries, OECD buyers would have to double what they took in 2025. In October they took 24,000 tonnes, 40% of their 2025 monthly average. Türkiye took 12,800 against 41,900. The alternative is 29% more trade between members, or treatment at home, which trade data cannot see.

## Is the June drop real?

Yes, as far as four checks can show.

- **Importers saw it too, later.** Türkiye recorded 58,000 tonnes from the EU in June, 14,000 in July and 1,700 in August. That is the time a load takes to arrive and clear. Loads from other countries kept coming. [mirror.csv](results/mirror.csv) gives each importer's record as a percent of the EU's. UN Comtrade does not let us pass on its tonnes, so [mirror.py](mirror.py) fetches them for you.
- **It is larger than ordinary noise.** We ran the same five-month sum on 81 start dates with no new rule. The worst was −32%. June to October 2026 was −59%.
- **Other scrap did not fall.** Over the same months paper rose 13%, iron and steel 23%, and aluminium was level.
- **It is not one exporter.** Leave out any of the eight largest and the first three months are still down 65% to 74%.

There was no rush beforehand. March to May 2026 was 8% above a year earlier, about 30,000 tonnes. The loss since is 348,000.

The consent rule and a new digital filing system began on the same day. Clean plastic moving between members did not fall, which points to the consent rule. The data cannot separate the two fully.

## What earlier restrictions did

Losses compare with the same calendar months of a year chosen in the plan. "Left the record" means neither sold elsewhere nor traded between members under this code. It does not mean dumped. It may be recycled, burned, buried or stored at home.

| | Lost in the restricted countries | Taken by other countries | Taken by trade between members | Left the record |
| --- | ---: | ---: | ---: | ---: |
| China and Hong Kong, 2018, first year | 1,642 | 40% | 6% | 54% |
| Non-OECD, dirty waste, 2021, first year | 363 | 2% | 116% | −18% |
| All countries, consent, June to September 2026 | 294 | 0% | −2% | about all |

**China, 2018.** Malaysia (+210), Türkiye (+149), Indonesia (+111) and Viet Nam (+49) took most of what moved. It was fast: the three-month average reached 80% of its peak within the first quarter. It did not last. Other countries took 58% of the loss in the first half-year and 25% in the second, as Asian buyers set their own limits. With another base year they took 49%, with a straight-line trend 31%.

**Basel rules, 2021.** Trade between members rose by a fifth. Brexit and the pandemic fall in the same window. The share taken by other countries runs from below zero to 25% depending on the baseline, so treat it as unknown.

**Türkiye, July 2021.** Türkiye barred ethylene scrap for eight days, then required licences. Its EU supply fell 70% over three months and was back after five. This overlaps with the 2021 rule, so we draw no rerouting figure from it.

**2026 differs.** In 2021 members absorbed the loss. In 2026 they have not. The test would have seen a rise above about 12%, or 100,000 tonnes over four months. That is a third of the loss. Measured against the falling trend of the two years before, trade between members took up to 19%.

## Other names, other places

- **Another customs code?** We looked for raw plastic (3901 to 3907) sold at under half its usual price to 11 destinations. It rose by 65,000 tonnes after China's ban, 4% of the loss at most. It rose by 72,000 after January 2021. After May 2026 it fell by 28,000. Heading 3825, residues and municipal waste, did not rise either ([codes.json](results/codes.json)).
- **Through EU ports?** Trade to the Netherlands and Belgium fell 13% in June to September 2026, while trade to other members rose 3%. That looks like fewer loads on the way out, not hidden transit.
- **Declared destination.** Türkiye and Indonesia record about what the EU says it sent. Viet Nam recorded between 8% and 54% of it in each year from 2016 to 2023. Malaysia recorded 33% in 2019, all of it in 2021 and 59% in 2024. Free zones, onward sale and different codes can all explain a gap. It does mean the EU's list of destinations is not proof of where material ended up.
- **New destinations.** Senegal went from nothing to 9,000 tonnes in October 2026. Serbia took twice as much in August as in May. Both closed in November.

## Forecast for 2027

Tonnes, thousands. Judgement, set from the numbers above. The reason for each line is in [forecast.json](forecast.json).

| Calendar 2027 | 2025 | Middle | Even chance | Nine in ten |
| --- | ---: | ---: | ---: | ---: |
| All countries outside the EU | 1,474 | 425 | 325 to 530 | 200 to 720 |
| OECD countries | 725 | 395 | 295 to 490 | 180 to 660 |
| Non-OECD countries | 749 | 25 | 10 to 55 | 3 to 140 |
| Türkiye | 503 | 240 | 160 to 330 | 70 to 480 |
| United Kingdom | 109 | 72 | 58 to 88 | 38 to 115 |
| Switzerland | 84 | 52 | 42 to 63 | 28 to 82 |
| Malaysia | 276 | 3 | 0.5 to 9 | 0 to 32 |
| Indonesia | 215 | 4 | 0.5 to 12 | 0 to 45 |
| Viet Nam | 136 | 2 | 0.3 to 6 | 0 to 22 |
| Trade between members | 2,545 | 2,600 | 2,480 to 2,740 | 2,280 to 2,980 |

Early checks cover November and December 2026 and the first quarter of 2027. Five yes-or-no forecasts carry a probability. One gives 55% to a second drop in June 2027, when audits start. Paper and iron scrap for January to April 2027 are frozen too. If they fall as well, blame freight or demand.

**How it is scored.** A weighted interval score against three simple rivals: the last 12 months repeated, everything moved to the OECD in proportion, and the last five months repeated without the closed countries. A forecast that loses to all three was not worth making.

**When.** For trade outside the EU, members have 40 days to send data and Eurostat publishes about 46 days after the month ends. Trade between members has 70 days, and was a month behind in the December release. So the ban's first ten days appear in mid-January 2027, its first full month in mid-February 2027, and calendar 2027 in February to March 2028. Importers vary: Switzerland took three weeks, Türkiye ten, and Viet Nam's latest month in UN Comtrade is December 2023.

## Where the plan was wrong

- It listed the May 2026 rule as OECD only. The law covers every country. Both versions are in [events.json](results/events.json).
- It said "material finds a new country" fails if under a quarter is rerouted in the first six months in most events. Material did move after China (58%) and, weakly, after 2021 (32%). It did not in 2026, and the Türkiye event cannot be read. Three usable events cannot settle a rule.
- It said "Türkiye absorbs it" fails if Türkiye is under half its 2025 level in the last month. It was at 31%. That claim fails so far.

## Limits

- Exporters classify and weigh the goods. Recent months are revised.
- No earlier rule is a clean copy of this one. There are four events, and they overlap.
- One customs code holds clean flakes and dirty bales. It says nothing about quality or treatment.
- Malaysia's record for August 2025 contains 124,000 tonnes from one member that the EU side does not show. We kept it in the file. It makes Malaysia's 2025 total unusable.
- The forecast ranges are judgement. Nobody has tested them on an earlier ban.
- We do not know where the missing 348,000 tonnes are. National storage, incineration and recycling records would answer that. That is the next question.

## Repeat it

Python 3.11 or later, no packages. From this folder:

```sh
python3 fetch.py      # two minutes, 160,000 cells, kept in .cache/
python3 events.py     # results/events.json
python3 codes.py      # results/codes.json, a few minutes
python3 mirror.py     # results/mirror.csv, about fifteen minutes, one slow request at a time
python3 chart.py      # results/exports.svg
python3 -m unittest test_export_ban.py
```

To score later, run `python3 fetch.py --fresh && python3 score.py`. It skips anything not yet published.

## Sources and earlier work

- Eurostat, [Comext DS-045409](https://ec.europa.eu/eurostat/web/international-trade-in-goods/database), release of 16 December 2026, and its [metadata](https://ec.europa.eu/eurostat/cache/metadata/en/ext_go_detail_sims.htm) for the publication delay.
- [UN Comtrade](https://comtradeplus.un.org/), free preview, read on 30 December 2026.
- European Commission, [news of the ban](https://environment.ec.europa.eu/news/eu-bans-plastic-waste-exports-non-oecd-countries-2026-11-20_en) and [rules on plastic waste shipments](https://environment.ec.europa.eu/topics/waste-and-recycling/waste-shipments/plastic-waste-shipments_en). Its 2025 totals are within 1,000 tonnes of ours for Malaysia, Indonesia, Viet Nam and the United Kingdom. For Türkiye it says 510,000 and we count 503,000.
- For plastic waste exports to Türkiye, see the European Commission’s [September 2026 assessment](https://data.consilium.europa.eu/doc/document/ST-12685-2026-INIT/en/pdf).
- Ošlovnik and others, [EU exports before and after China's ban](https://cetjournal.it/cet/24/114/087.pdf), 2024, for yearly flows to 2022.
- Atalar, Demir and Dhingra, [Plastic dumping grounds](https://cep.lse.ac.uk/pubs/download/dp2191.pdf), 2026, on what the diverted waste did in Türkiye.
- EUobserver, [who took the exports in 2025](https://euobserver.com/250119/infographic-plastics-export-ban-begins-how-much-more-of-eus-22-million-tonne-per-year-trash-mountain-will-go-into-landfills/), November 2026.
- Global Trade Alert, [Türkiye's 2021 ban](https://globaltradealert.org/intervention/85923-turkiye-the-government-bans-the-import-of-plastic-waste-following-a-greenpeace-report) and [its replacement](https://globaltradealert.org/intervention/86745-turkiye-the-government-replaces-an-import-ban-on-plastic-waste-with-an-import-licensing-requirement).
