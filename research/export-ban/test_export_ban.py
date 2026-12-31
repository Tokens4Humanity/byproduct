"""Offline checks. python3 -m unittest discover -s research/export-ban -p 'test_*.py'"""
import hashlib, json, sys, unittest
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import events, fetch, score  # noqa: E402

FROZEN = '2e3ef01d21958ef0ad852a6eaac103f60ff0941c01f57015728ac2cd17f74a48'


def flat(value, first='2024-01', n=60):
    return defaultdict(float, {m: float(value) for m in events.span(first, n)})


class Methods(unittest.TestCase):
    def test_months(self):
        self.assertEqual(events.add('2025-11', 3), '2026-02')
        self.assertEqual(events.add('2026-01', -1), '2025-12')

    def test_json_stat_rows(self):
        body = {'id': ['partner', 'time'], 'size': [2, 3], 'value': {'0': 1, '5': 9},
                'dimension': {'partner': {'category': {'index': {'TR': 0, 'GB': 1}}}, 'time': {'category': {'index': {'a': 0, 'b': 1, 'c': 2}}}}}
        self.assertEqual(list(fetch.rows(body)), [{'partner': 'TR', 'time': 'a', 'value': 1}, {'partner': 'GB', 'time': 'c', 'value': 9}])

    def test_rerouting_sums(self):
        """100 t a month stops. 60 goes to another country, 10 to members, 30 leaves the record."""
        cut, other, inner = flat(100, '2016-01', 48), flat(50, '2016-01', 48), flat(200, '2016-01', 48)
        for m in events.span('2018-01', 24):
            cut[m], other[m], inner[m] = 0, 110, 210
        s = {'CN': cut, 'TR': other, events.EXT: defaultdict(float, {m: cut[m] + other[m] for m in cut}), events.INT: inner}
        row = events.study(s, dict(start='2018-01', base='2016-07', cut=['CN']))['1-3']
        self.assertEqual((row['lost'], row['gain_other_extra_eu'], row['gain_inside_eu'], row['left_recorded_trade']), (300, 180, 30, 90))

    def test_placebo_dates_skip_events(self):
        dates = events.placebo_dates(flat(10, '2015-01', 60), 0, 3, avoid=['2018-01'])
        self.assertNotIn('2017-11', dates)
        self.assertNotIn('2018-06', dates)
        self.assertTrue(all(v == 0 for v in dates.values()))


class Forecast(unittest.TestCase):
    def setUp(self):
        self.raw = (HERE / 'forecast.json').read_bytes()
        self.f = json.loads(self.raw)

    def test_frozen(self):
        self.assertEqual(hashlib.sha256(self.raw).hexdigest(), FROZEN, 'the forecast was edited after it was frozen')

    def test_ranges_are_ordered(self):
        for k, t in self.f['targets'].items():
            q = [t[x] for x in ('q05', 'q25', 'median', 'q75', 'q95')]
            self.assertEqual(q, sorted(q), k)

    def test_interval_score(self):
        t = dict(q05=0, q25=25, median=50, q75=75, q95=100)
        self.assertAlmostEqual(score.interval_score(t, 50), (.25 * 50 + .05 * 100) / 2.5)
        self.assertAlmostEqual(score.interval_score(t, 110), (30 + .25 * 50 + 35 + .05 * 100 + 10) / 2.5)

    def test_missing_month_is_not_scored(self):
        s = {events.EXT: flat(100, '2025-01', 22), events.INT: flat(100, '2025-01', 21), 'TR': flat(40, '2025-01', 22)}
        rows, answers = score.score({('EU27_2020', p): s for p in ('3915', '4707', '7204')}, self.f)
        self.assertEqual((rows, answers), ({}, {}))

    def test_full_year_is_scored(self):
        s = {events.EXT: flat(100, '2025-01', 48), events.INT: flat(100, '2025-01', 48), 'TR': flat(40, '2025-01', 48)}
        rows, answers = score.score({('EU27_2020', p): s for p in ('3915', '4707', '7204')}, self.f)
        self.assertEqual(len(rows), len(self.f['targets']))
        self.assertEqual(rows['turkiye_2027']['actual'], 480)
        self.assertFalse(answers['turkiye_under_half_2025']['happened'])


if __name__ == '__main__':
    unittest.main()
