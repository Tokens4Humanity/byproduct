"""Checks for the country ledger. Run from the repository root."""

import json
import unittest

import ledger as L


class Ledger(unittest.TestCase):
    def test_every_layer_adds_up_in_every_draw(self):
        for code in L.DATA["countries"]:
            for kind in L.KINDS:
                for even in (False, True):
                    for layers, out in L.simulate(code, kind, n=300, even=even):
                        self.assertAlmostEqual(sum(layers.values()), 100, 9)
                        for layer, grams in layers.items():
                            self.assertAlmostEqual(sum(out[layer]), grams, 9)
                            self.assertGreaterEqual(min(out[layer]), -1e-9, (code, layer))

    def test_dutch_mill_balance_by_hand(self):
        # Wageningen 2020: 21.2 kt of clean carton in, 55.24 sold, 74.6% fiber, 13.01 / 16.2 yield.
        self.assertAlmostEqual(74.6 * 21.2 / 55.24 * 13.01 / 16.2, 13.01 / 55.24 * 100, delta=0.7)

    def test_middle_case_by_hand(self):
        # France: 42 / 66 delivered, 21.25% dirt, 80% yield, 47% of residue at 80%.
        arrived = 42 / 66 * (1 - 0.2125)
        want = arrived * (72 * 0.8 + 28 * 0.47 * 0.8)
        self.assertAlmostEqual(L.total(L.middle_case("FR", "long")), want, 9)

    def test_no_loss_returns_what_arrived(self):
        v = {"yield": 1.0, "dirt": 0.0, "residue": 1.0, "residue_yield": 1.0, "sorted": 1.0}
        out = L.split("CA", "long", v, {"fiber": 70, "plastic": 26, "aluminum": 4})
        self.assertAlmostEqual(L.total(out), 57, 9)

    def test_levers_never_hurt(self):
        for row in L.levers()["gain"].values():
            for k in ("delivery", "yield", "residue"):
                self.assertGreaterEqual(row[k], 0)

    def test_order_of_inputs_and_seed_do_not_drive_the_answer(self):
        for seed in (1, 2):
            L.SEED, keep = seed, L.SEED
            got = L.summary([L.total(s) for _, s in L.simulate("DE", "long", n=4_000)])
            L.SEED = keep
            base = self.saved["countries"]["DE"]["long"]["back"]
            for a, b in zip(got, base):
                self.assertAlmostEqual(a, b, delta=1)

    def test_mill_check_leaves_the_ledger_alone(self):
        before = list(L.SHARED["yield"])
        got = L.with_pilot_yield(n=2_000)
        self.assertEqual(before, L.SHARED["yield"])
        for code, r in self.saved["countries"].items():
            low, mid, high = r["long"]["back"]
            self.assertTrue(mid < got[code][1] < min(high, r["reported"]), code)

    def test_fiber_yield_holds_no_sorting_loss(self):
        # CE Delft's 43.8 of 74.0 is sorting times pulping. Sorting comes before delivery.
        y = L.DATA["shared"]["yield"]
        parts = y["components"]
        delft = parts["ce_delft_2021"]
        whole = delft["fiber_out"] / delft["fiber_in"]
        self.assertAlmostEqual(whole, delft["sorting"] * delft["pulping"], delta=0.005)
        mill = [v.get("value") or v["fiber_out"] / v["fiber_in"]
                for v in parts.values() if v["stage"] == "mill"]
        for end, want in zip(y["range"], sorted(mill)):
            self.assertAlmostEqual(end, want, delta=0.005)
        self.assertGreater(y["range"][0], whole)

    def test_belgian_deduction_comes_from_both_published_tonnages(self):
        be = L.DATA["countries"]["BE"]
        c = be["components"]
        kept = c["recycled_new_method"] / c["delivered_old_method"]
        self.assertAlmostEqual(1 - kept, 0.29, delta=0.001)
        self.assertAlmostEqual(be["extra_dirt"][0], (1 - c["worst_dirt"]) / kept, delta=0.001)
        self.assertAlmostEqual(be["fiber_recycled"] + be["polyal_recycled"], c["recycled_new_method"], delta=0.002)

    def test_tonnages_give_the_reported_rate(self):
        for code in ("DE", "BE"):
            c = L.DATA["countries"][code]
            got = c.get("delivered", c.get("fiber_recycled", 0) + c.get("polyal_recycled", 0)) / c["sold"]
            self.assertAlmostEqual(100 * got, c["reported"], delta=0.1)

    def test_us_period_names_the_years_of_the_studies(self):
        us = L.DATA["countries"]["US"]
        for year in us["data_years"]:
            self.assertIn(str(year), us["period"])

    def test_old_answer_is_kept_and_reproduced(self):
        got = {c: v[1] for c, v in L.before_correction(n=4_000).items()}
        for code, want in {"BE": 48.1, "DE": 36.2, "NL": 35.5, "FR": 33.4, "IT": 11.5, "US": 4.6}.items():
            self.assertAlmostEqual(got[code], want, delta=0.6)
            self.assertAlmostEqual(self.saved["before_correction"][code][1], want, delta=0.05)

    def test_saved_files_match_the_code(self):
        for code in ("BE", "IT", "JP"):
            got = L.summary([L.total(s) for _, s in L.simulate(code, "long")])
            self.assertEqual(got, self.saved["countries"][code]["long"]["back"])
        page = json.loads((L.ROOT / "public/data/cartons.json").read_text())
        self.assertEqual(page, json.loads(json.dumps(L.extract(self.saved))))

    @classmethod
    def setUpClass(cls):
        cls.saved = json.loads((L.HERE / "countries-results.json").read_text())


if __name__ == "__main__":
    unittest.main()
