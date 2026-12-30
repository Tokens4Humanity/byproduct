import json
import random
import re
import unittest

import ceiling as c
from figure import draw

DATA = json.loads((c.HERE / "inputs.json").read_text())
OUT = c.analyze(DATA)


class Ceiling(unittest.TestCase):
    def test_no_loss_and_no_plants_returns_only_fiber(self):
        row = {"used": 100, "delivered": 100, "abroad": 0}
        self.assertAlmostEqual(c.no_loss(row, 0, 0.75), 0.75)
        self.assertAlmostEqual(c.no_loss(row, 10, 0.75), 0.85)

    def test_enough_plants_and_no_loss_give_the_reported_rate(self):
        row = {"used": 100, "delivered": 70, "abroad": 0}
        self.assertAlmostEqual(c.no_loss(row, 1000, 0.75), 0.70)

    def test_2023_by_hand(self):
        # 117.6 × 0.726 fiber, plus 18 at Palurec and 27.3 × 0.274 abroad
        hand = (117.6 * 0.726 + 18 + 27.3 * 0.274) / 167
        self.assertAlmostEqual(OUT["years"]["2023"]["no-loss ceiling"], hand)

    def test_range_contains_every_combination(self):
        rng = random.Random(7)
        for group in ("uba", "register"):
            for year, row in DATA[group].items():
                plants = DATA["polyal_nameplate"].get(year, 0)
                ranges = c.bounds(DATA, year)
                low, high = c.interval(row, plants, ranges)
                for _ in range(3000):
                    x = [rng.uniform(ranges[k][0], ranges[k][2]) for k in c.KEYS]
                    v = c.returned(row, plants, *x)
                    self.assertTrue(low - 1e-9 <= v <= high + 1e-9, (year, x, v))

    def test_inputs_agree_with_published_rates(self):
        published = {"2018": 75.7, "2019": 76.6, "2020": 77.5, "2021": 74.9,
                     "2022": 62.8, "2023": 70.4}
        for year, rate in published.items():
            self.assertAlmostEqual(100 * OUT["years"][year]["reported"], rate, delta=0.11)
        rates = DATA["register_rates_percent"]
        for year, row in DATA["register"].items():
            i = rates["years"].index(int(year))
            self.assertAlmostEqual(
                100 * row["delivered"] / row["used"], rates[c.CARTON][i], delta=0.06)
            self.assertAlmostEqual(
                sum(DATA["destinations"][year].values()), row["delivered"], delta=0.01)

    def test_closure_rule_can_fail_and_pass(self):
        verdict = {y: r["passes"] for y, r in OUT["closures"].items()}
        self.assertEqual(
            verdict, {2020: False, 2021: False, 2022: True, 2023: False, 2024: False})

    def test_saved_results_and_figure_are_current(self):
        saved = json.loads((c.HERE / "results.json").read_text())
        self.assertEqual(saved, json.loads(json.dumps(OUT)))
        self.assertEqual((c.HERE / "ceiling.svg").read_text(), draw(OUT))

    def test_readme_numbers(self):
        text = (c.HERE / "GERMANY.md").read_text()
        for group, mark in (("years", ""), ("register", " register")):
            for year, r in OUT[group].items():
                if int(year) < 2018:
                    continue
                cells = [f"{100 * r[k]:.1f}" for k in
                         ("reported", "no-loss ceiling", "low", "central", "high")]
                self.assertIn(f"| {year}{mark} | " + " | ".join(cells) + " |", text)


if __name__ == "__main__":
    unittest.main()
