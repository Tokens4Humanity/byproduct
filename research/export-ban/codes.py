"""Did plastic waste start leaving under another customs code?

python3 codes.py     writes results/codes.json

Waste declared as raw plastic (3901 to 3907) should show up as raw plastic sold far below its usual price.
For each exporting member, destination, six-digit code and month we compare euros per tonne with the median
of all members' exports outside the EU under that code and month. "Cheap" means under half.
"""
import json
from collections import defaultdict
from statistics import median
from events import add, change
from fetch import HERE, MEMBERS, get, rows

HS6 = ('390110 390120 390130 390140 390190 390210 390220 390230 390290 390311 390319 390320 390330 390390 390410 390421 390422 390430 390440 390450 390461 390469 '
       '390490 390610 390690 390710 390740 390750 390761 390769 390770 390791 390799').split()
WATCH = ['TR', 'MY', 'ID', 'VN', 'CN', 'HK', 'GB', 'CH', 'EG', 'XS', 'SN']


def main():
    cheap, every = defaultdict(lambda: defaultdict(float)), defaultdict(lambda: defaultdict(float))
    for code in HS6:
        cell = defaultdict(dict)
        body = get(f'p_{code}', reporter=MEMBERS, partner=WATCH + ['EXT_EU27_2020'], product=code, flow='2', indicators=['QUANTITY_IN_100KG', 'VALUE_IN_EUROS'], sinceTimePeriod='2016-07')
        for r in rows(body):
            cell[r['reporter'], r['partner'], r['time']][r['indicators']] = r['value']
        prices = defaultdict(list)
        for (_, partner, month), c in cell.items():
            if partner == 'EXT_EU27_2020' and c.get('QUANTITY_IN_100KG') and c.get('VALUE_IN_EUROS'):
                prices[month].append(c['VALUE_IN_EUROS'] / c['QUANTITY_IN_100KG'])
        for (_, partner, month), c in cell.items():
            q, v = c.get('QUANTITY_IN_100KG', 0) / 10, c.get('VALUE_IN_EUROS')
            if partner in WATCH and q and v is not None:
                every[partner][month] += q
                if v / (q * 10) < median(prices[month]) / 2:
                    cheap[partner][month] += q
    out = {}
    for name, start, base, hi in (('china_2018', '2018-01', '2016-07', 12), ('basel_2021', '2021-01', '2019-10', 12), ('consent_2026', '2026-06', '2025-05', 5)):
        out[name] = {}
        for partner in WATCH:
            a, b = change(cheap[partner], start, base, 0, hi)
            A, B = change(every[partner], start, base, 0, hi)
            out[name][partner] = dict(cheap_before_t=round(b), cheap_after_t=round(a), all_before_t=round(B), all_after_t=round(A))
        out[name]['ALL_WATCHED'] = {k: sum(v[k] for v in out[name].values()) for k in ('cheap_before_t', 'cheap_after_t', 'all_before_t', 'all_after_t')}
    out['cheap_monthly_all_watched_t'] = {m: round(sum(cheap[p][m] for p in WATCH)) for m in (add('2025-01', i) for i in range(22))}
    (HERE / 'results' / 'codes.json').write_text(json.dumps(out, indent=1) + '\n')
    for name in ('china_2018', 'basel_2021', 'consent_2026'):
        print(name, out[name]['ALL_WATCHED'])


if __name__ == '__main__':
    main()
