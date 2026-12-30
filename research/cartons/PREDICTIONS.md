# Predictions, written before opening the held-out sources

Written 30 December 2026, 15:08 UTC. The [model](ledger.py) and [inputs](countries.json) are in the same commit.

| Held out | Quantity | Our middle | Our 5–95% range |
| --- | --- | ---: | ---: |
| [Berlin case study](https://zenodo.org/records/17962647), December 2025 | Share of carton weight sold in Germany that returns as material | 37% | 30–44% |
| Same | Fiber returned per 100 g of carton | 28 g | 23–34 g |
| Same | Fiber out per 100 g of fiber into the carton mill | 80% | 65–91% |
| [Citeo bale quality report 2025](https://www.citeo.com/wp-content/uploads/2026/04/OBQ-2025-VDEF.pdf) | Moisture, food and stray items in a French carton bale | 21% | 6–36% |
| Same | Stray items only, if moisture is reported apart | 10% | 5–15% |

If the Berlin study starts from another year or city, we put its own delivery rate into our model and compare again. We report both.

The stray items row has no model behind it. It takes the 10% that Dutch bales held in 2016 (Wageningen, table 6) and the 5% Eunomia used for Germany.

An earlier study in this folder read the abstract of the Berlin paper. That makes the first test weaker than a blind one.

The Citeo report was picked by its title from a list of search results.

A hit lies inside the range and within 10 points of the middle. Inside but further away is a weak hit. The rest are misses. The 21% row is a weak test because the range is wide.

## Second round, 15:09 UTC

The French report was opened. The Berlin paper was not. Its host blocks our network, and we did not work around that. We replace it with [Gritsch et al. 2025](https://repositum.tuwien.at/bitstream/20.500.12708/216711/1/Gritsch-2025-Waste%20Management-vor.pdf), a study that washed and weighed cartons from Vienna's waste. We have read its title and the first half of each abstract line. Those lines held no result.

| Held out | Quantity | Our middle | Our 5–95% range |
| --- | --- | ---: | ---: |
| Vienna, separately collected cartons | Moisture and dirt as a share of delivered weight | 28% | 19–35% |
| Vienna, long-life cartons | Fiber share, clean and dry | 72% | 68–74% |
| Vienna, chilled cartons | Fiber share, clean and dry | 78% | 76–80% |

## Third round, 15:21 UTC

Rounds one and two only test the dirt. The [technical report on the 2013 Dutch pilot](https://research.wur.nl/en/publications/pilot-beverage-cartons-extended-technical-report/) may hold measured pulping yields. We know its title, authors and abstract, not its yields. The website already cites one of its tables for water and power use.

This is a weaker test. Our middle of 80% goes back to one mill measurement from 2013, which may come from the same pilot. Agreement with the middle would prove little. The spread between trials is the part we have not seen.

| Held out | Quantity | Our middle | Our 5–95% range |
| --- | --- | ---: | ---: |
| 2013 pilot, each pulping trial | Fiber out per 100 g of fiber in, clean and dry | 79% | 65–91% |

A hit needs at least nine in ten trials inside the range. If the report gives only pulp per tonne of delivered cartons, we convert it with the fiber and dirt shares it reports, or call it no test.

The outcomes are in the [README](README.md#tests-against-sources-we-had-not-opened). The Berlin rows were never tested. The third round is a miss.

The ranges above are as first written. Two inputs were corrected later, and the README shows the effect. The times are those of the commits.
