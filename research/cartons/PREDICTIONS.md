# Predictions, written before opening the held-out sources

Written 30 December 2026, 15:10 UTC. The [model](ledger.py) and [inputs](countries.json) are in the same commit.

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
