"""Write the frozen 2027 forecast once. Kept for the record: run it again and it refuses.

Medians and ranges are judgement, set from the numbers in results/events.json. The reason sits beside each one.
"""
import json
from events import EXT, OECD, add, group, last, load, span
from fetch import HERE

T = {}


def target(key, group_name, first, n, q, why, product='3915'):
    T[key] = dict(product=product, group=group_name, first_month=first, months=n, q05=q[0], q25=q[1], median=q[2], q75=q[3], q95=q[4], why=why)


Y, k = '2027-01', 1000
# Early checks
target('non_oecd_2026_11', 'NON_OECD', '2026-11', 1, [10*k, 24*k, 32*k, 42*k, 58*k], 'Legal for 20 of 30 days. October was 54,000 t. A last rush could offset the lost days.')
target('non_oecd_2026_12', 'NON_OECD', '2026-12', 1, [500, 2*k, 5*k, 11*k, 30*k], 'First full month of the ban. China in January to March 2018 still showed 9% of its old volume with Hong Kong.')
target('extra_eu_2026_12', 'EXT', '2026-12', 1, [15*k, 22*k, 28*k, 35*k, 55*k], 'OECD countries took 24,000 t in October and were rising. The banned countries fall away.')
target('turkiye_2027_q1', ['TR'], Y, 3, [17*k, 33*k, 48*k, 66*k, 105*k], '12,800 t in October and doubling since September. January is a weak month in most years.')
# Calendar 2027
target('extra_eu_2027', 'EXT', Y, 12, [200*k, 325*k, 425*k, 530*k, 720*k], 'Sum of the OECD and non-OECD lines.')
target('oecd_2027', 'OECD', Y, 12, [180*k, 295*k, 395*k, 490*k, 660*k], '86,000 t in the five months to October. Consents build up; audits start on 21 May 2027.')
target('non_oecd_2027', 'NON_OECD', Y, 12, [3*k, 10*k, 25*k, 55*k, 140*k], 'Direct sales to mainland China were 4% of the 2016 level in the first year of its ban. Old consents may run to 21 May 2027.')
target('turkiye_2027', ['TR'], Y, 12, [70*k, 160*k, 240*k, 330*k, 480*k], 'Recovery from 1,000 to 12,800 t a month in five months. In 2021 it took five months to recover fully. Audits may cut it again from June.')
target('united_kingdom_2027', ['GB', 'XI'], Y, 12, [38*k, 58*k, 72*k, 88*k, 115*k], 'Settled near 5,500 t a month since June, against 9,000 t before.')
target('switzerland_2027', ['CH'], Y, 12, [28*k, 42*k, 52*k, 63*k, 82*k], 'Falling to about 4,000 t a month in September and October.')
target('malaysia_2027', ['MY'], Y, 12, [0, 500, 3*k, 9*k, 32*k], 'Banned. A small tail as in China after 2018.')
target('indonesia_2027', ['ID'], Y, 12, [0, 500, 4*k, 12*k, 45*k], 'Banned. The largest buyer in September and October, so the largest tail.')
target('viet_nam_2027', ['VN'], Y, 12, [0, 300, 2*k, 6*k, 22*k], 'Banned. A small tail.')
target('inside_eu_2027', 'INT', Y, 12, [2280*k, 2480*k, 2600*k, 2740*k, 2980*k], 'No response in June to September 2026. After January 2021 it rose by a fifth.')
# Placebos: scrap the November rule does not touch, up to April 2027, before the wider rule of 21 May 2027
target('placebo_paper_2027_01_04', 'EXT', Y, 4, [1560*k, 1950*k, 2200*k, 2480*k, 3300*k], 'January to April 2026 with the spread of ordinary years.', '4707')
target('placebo_iron_2027_01_04', 'EXT', Y, 4, [4600*k, 5350*k, 5950*k, 6700*k, 8400*k], 'January to April 2026 with the spread of ordinary years.', '7204')

YES_NO = {
    'turkiye_under_half_2025': dict(p=.53, claim='EU exports to Türkiye in calendar 2027 are under half of calendar 2025.'),
    'non_oecd_under_5pct': dict(p=.62, claim='EU exports to non-OECD countries in calendar 2027 are under 5% of calendar 2025.'),
    'audit_drop': dict(p=.55, claim='Total extra-EU exports in June to August 2027 are at least 20% below March to May 2027. Exports then need an independent audit of the receiving plant.'),
    'turkiye_any_month_back': dict(p=.25, claim='In at least one month of 2027 Türkiye receives more than its 2025 monthly average.'),
    'inside_eu_up_5pct': dict(p=.35, claim='Trade between EU members in calendar 2027 is more than 5% above calendar 2025.'),
}


def rivals(data, t):
    """Point forecasts from three simple rules, using months to October 2026 only."""
    s = data['EU27_2020', t['product']]
    window = {m[5:]: m for m in span('2025-11' if t['group'] != 'INT' else '2025-10', 12)}
    wanted = [m[5:] for m in span(t['first_month'], t['months'])]
    past = lambda g: sum(group(s, g).get(window[w], 0) for w in wanted)
    out = {'last_12_months': past(t['group'])}
    if t['product'] == '3915':
        banned = t['group'] == 'NON_OECD' or (isinstance(t['group'], list) and not set(t['group']) & set(OECD))
        total, oecd = past('EXT'), past('OECD')
        recent = span('2026-06', 5) if t['group'] != 'INT' else span('2026-05', 5)
        run = lambda g: sum(group(s, g).get(m, 0) for m in recent) / 5 * t['months']
        if t['group'] == 'EXT':
            out['all_moves_to_oecd'], out['last_5_months_without_banned'] = total, run('OECD')
        elif t['group'] == 'INT':
            out['all_moves_to_oecd'], out['last_5_months_without_banned'] = past('INT'), run('INT')
        else:
            out['all_moves_to_oecd'] = 0 if banned else past(t['group']) * total / oecd
            out['last_5_months_without_banned'] = 0 if banned else run(t['group'])
    return {name: round(v) for name, v in out.items()}


if __name__ == '__main__':
    path = HERE / 'forecast.json'
    if path.exists():
        raise SystemExit('forecast.json exists. It is frozen. Do not write it again.')
    data = load()
    assert last(data['EU27_2020', '3915'][EXT]) == '2026-10', 'the forecast must not see a month after October 2026'
    for t in T.values():
        t['rivals'] = rivals(data, t)
    body = dict(frozen_on='2026-12-30', last_month_seen='2026-10', last_month_seen_inside_eu='2026-09', unit='tonnes, Eurostat Comext DS-045409, exports, reporter EU27_2020',
                scoring='Weighted interval score with a median, a 50% and a 90% range. Lower is better. A rival is a single number, scored by its absolute error.',
                targets=T, yes_no=YES_NO)
    path.write_text(json.dumps(body, indent=1, ensure_ascii=False) + '\n')
    print(f'{len(T)} number forecasts and {len(YES_NO)} yes/no forecasts frozen')
