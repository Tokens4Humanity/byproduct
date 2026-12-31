"""Measure what happened after each earlier restriction. Reads .cache/export-ban/trade.csv, writes results/events.json.

python3 fetch.py && python3 events.py

L is what the restricted group lost against the same calendar months of a baseline year.
Gains are measured the same way for every other country outside the EU and for trade between members.
"""
import csv, json
from collections import defaultdict
from pathlib import Path
from fetch import CACHE, MEMBERS

HERE = Path(__file__).resolve().parent
OECD = 'AU CA CH CL CO CR GB IL IS JP KR MX NO NZ TR US XI'.split()  # OECD members outside the EU. XI is Northern Ireland.
EXT, INT = 'EXT_EU27_2020', 'INT_EU27_2020'
EVENTS = {
    'china_2018': dict(start='2018-01', base='2016-07', cut=['CN', 'HK'], law='China stops importing most plastic waste'),
    'basel_2021': dict(start='2021-01', base='2019-10', cut='NON_OECD', law='EU bans hard-to-recycle plastic waste to non-OECD countries'),
    'turkiye_2021': dict(start='2021-07', base='2020-07', cut=['TR'], law='Türkiye bans ethylene polymer scrap for a few days'),
    'consent_2026_as_planned': dict(start='2026-06', base='2025-05', cut='OECD', law='Prior consent, OECD countries only (the plan)'),
    'consent_2026': dict(start='2026-06', base='2025-05', cut='EXT', law='Prior consent for every country outside the EU (the law)'),
}
WINDOWS = {'1-3': (0, 3), '1-5': (0, 5), '4-6': (3, 6), '7-12': (6, 12), '13-24': (12, 24)}
STARTS = ['2018-01', '2021-01', '2021-07', '2026-06']


def add(month, n):
    y, m = map(int, month.split('-'))
    k = y * 12 + m - 1 + n
    return f'{k // 12}-{k % 12 + 1:02d}'


def span(first, n):
    return [add(first, i) for i in range(n)]


def load(path=CACHE / 'trade.csv'):
    """series[(reporter, product)][partner][month] = tonnes"""
    series = defaultdict(lambda: defaultdict(lambda: defaultdict(float)))
    with open(path) as f:
        for r in csv.DictReader(f):
            if r['tonnes']:
                series[r['reporter'], r['product']][r['partner']][r['month']] = float(r['tonnes'])
    return series


def group(s, which):
    """Monthly tonnes for a list of partners, or for EXT, INT, OECD, NON_OECD."""
    out = defaultdict(float)
    if which == 'NON_OECD':
        for m, v in s[EXT].items():
            out[m] = v - sum(s[p].get(m, 0) for p in OECD if p in s)
        return out
    names = which if isinstance(which, list) else {'EXT': [EXT], 'INT': [INT], 'OECD': OECD}[which]
    for p in names:
        for m, v in s.get(p, {}).items():
            out[m] += v
    return out


def change(series, start, base, lo, hi):
    """Tonnes in months lo..hi after start, minus the same calendar months of the baseline year."""
    year = {m[5:]: series.get(m, 0) for m in span(base, 12)}
    now = span(add(start, lo), hi - lo)
    return sum(series.get(m, 0) for m in now), sum(year[m[5:]] for m in now)


def last(series):
    return max(m for m, v in series.items() if v)


def study(s, ev, base=None):
    cut, ext, inner = group(s, ev['cut']), group(s, 'EXT'), group(s, 'INT')
    base = base or ev['base']
    out = {}
    for name, (lo, hi) in WINDOWS.items():
        end = add(ev['start'], hi - 1)
        if end > last(ext):
            continue
        after, before = change(cut, ev['start'], base, lo, hi)
        ea, eb = change(ext, ev['start'], base, lo, hi)
        lost = before - after
        other = (ea - after) - (eb - before)
        row = dict(before=round(before), after=round(after), lost=round(lost), change_pct=round(100 * (after / before - 1), 1) if before else None, gain_other_extra_eu=round(other))
        if end <= last(inner):
            ia, ib = change(inner, ev['start'], base, lo, hi)
            row['gain_inside_eu'] = round(ia - ib)
            row['left_recorded_trade'] = round(lost - other - (ia - ib))
            if lost > 0:
                row['share_inside_eu_pct'] = round(100 * (ia - ib) / lost)
        if lost > 0:
            row['share_other_extra_eu_pct'] = round(100 * other / lost)
        out[name] = row
    return out


def trend_study(s, ev, n=12):
    """Rerouted shares over n months if each group had kept its straight-line trend from the 24 months before the baseline ended."""
    fit = span(add(ev['base'], -12), 24)
    first = 24 + next(i for i in range(48) if add(add(ev['base'], 12), i) == ev['start'])
    def gap(series):
        y = [series.get(m, 0) for m in fit]
        mx, my = 11.5, sum(y) / 24
        slope = sum((i - mx) * (v - my) for i, v in enumerate(y)) / sum((i - mx) ** 2 for i in range(24))
        return sum(series.get(add(fit[0], i), 0) - max(0, my + slope * (i - mx)) for i in range(first, first + n))
    cut, ext, inner = group(s, ev['cut']), group(s, 'EXT'), group(s, 'INT')
    other = {m: v - cut.get(m, 0) for m, v in ext.items()}
    lost = -gap(cut)
    return dict(lost=round(lost), share_other_extra_eu_pct=round(100 * gap(other) / lost), share_inside_eu_pct=round(100 * gap(inner) / lost))


def placebo_dates(series, lo, hi, avoid=STARTS):
    """The same ratio at every start month whose baseline year and window contain no restriction."""
    months, ratios = sorted(m for m in series if series[m]), {}
    bad = set(avoid)
    for start in months[12:]:
        if add(start, hi - 1) > months[-1]:
            break
        if bad & set(span(add(start, -12), 12 + hi)):
            continue
        a, b = change(series, start, add(start, -12), lo, hi)
        ratios[start] = a / b - 1
    return ratios


def band(ratios):
    v = sorted(ratios.values())
    q = lambda p: v[min(len(v) - 1, max(0, round(p * (len(v) - 1))))]
    return dict(n=len(v), low5=round(100 * q(.05), 1), median=round(100 * q(.5), 1), high95=round(100 * q(.95), 1), lowest=round(100 * v[0], 1)) if v else {}


def takers(s, ev, lo, hi, n=8):
    """Which countries gained most."""
    cut = set(ev['cut']) if isinstance(ev['cut'], list) else set(OECD) if ev['cut'] == 'OECD' else set()
    gains = {}
    for p in s:
        if p in (EXT, INT, 'WORLD') or p in MEMBERS or p in cut:
            continue
        a, b = change(s[p], ev['start'], ev['base'], lo, hi)
        gains[p] = round(a - b)
    return dict(sorted(gains.items(), key=lambda x: -x[1])[:n])


def speed(s, ev):
    """Months until the 3-month mean gain of other extra-EU countries first reaches 50% and 80% of its peak in 24 months."""
    other = {m: v - group(s, ev['cut']).get(m, 0) for m, v in group(s, 'EXT').items()}
    year = {m[5:]: other.get(m, 0) for m in span(ev['base'], 12)}
    gain = [other.get(m, 0) - year[m[5:]] for m in span(ev['start'], 24)]
    mean3 = [sum(gain[i - 2:i + 1]) / 3 for i in range(2, 24)]
    peak = max(mean3)
    if peak <= 0:
        return None
    # The first 3-month mean covers months 1-3, so a value of 3 means "already there in the first quarter".
    return dict(peak_tonnes_per_month=round(peak), peak_month=mean3.index(peak) + 3,
                half=next(i for i, v in enumerate(mean3) if v >= .5 * peak) + 3, four_fifths=next(i for i, v in enumerate(mean3) if v >= .8 * peak) + 3)


def main():
    data = load()
    s = data['EU27_2020', '3915']
    out = dict(last_month_extra_eu=last(s[EXT]), last_month_inside_eu=last(s[INT]), eurostat_updated=(CACHE / 'updated.txt').read_text().strip())
    year = lambda g, y: round(sum(v for m, v in group(s, g).items() if m.startswith(y)))
    out['totals_tonnes'] = {g: {y: year(g, y) for y in map(str, range(2015, 2026))} for g in ('EXT', 'OECD', 'NON_OECD', 'INT')}
    out['events'] = {k: dict(law=e['law'], windows=study(s, e), speed=speed(s, e) if e['start'] < '2024' else None,
                             takers_1_12=takers(s, e, 0, 12) if e['start'] < '2024' else takers(s, e, 0, 5)) for k, e in EVENTS.items()}
    out['placebo_dates'] = {f'{g}_{w}': band(placebo_dates(group(s, g), *WINDOWS[w])) for g in ('EXT', 'OECD', 'NON_OECD', 'INT') for w in ('1-3', '1-5', '7-12')}
    out['placebo_products'] = {}
    for product in ('4707', '7204', '7602', '3825'):
        p = data['EU27_2020', product]
        out['placebo_products'][product] = {k: {w: r['change_pct'] for w, r in study(p, EVENTS[k]).items()} for k in EVENTS}
        out['placebo_products'][product]['inside_eu_2026_months_1_4_pct'] = pct(group(p, 'INT'), '2026-06', '2025-05', 0, 4)
        out['placebo_products'][product]['extra_eu_noise_1_5'] = band(placebo_dates(group(p, 'EXT'), 0, 5))
    out['inside_eu_2026_months_1_4_pct'] = pct(group(s, 'INT'), '2026-06', '2025-05', 0, 4)
    out['polymers_2026_change_pct_months_1_5'] = {c: pct(group(data['EU27_2020', c], 'EXT'), '2026-06', '2025-05', 0, 5) for c in ('391510', '391520', '391530', '391590')}
    out['other_baseline'] = {k: study(s, EVENTS[k], b) for k, b in (('china_2018', '2015-07'), ('basel_2021', '2019-01'), ('turkiye_2021', '2019-07'), ('consent_2026', '2024-05'))}
    out['straight_line_trend'] = {k: trend_study(s, EVENTS[k], n) for k, n in (('china_2018', 12), ('basel_2021', 12), ('consent_2026', 4))}
    out['first_12_months'] = {}
    for k in ('china_2018', 'basel_2021'):
        for label, study_ in (('plan', out['events'][k]['windows']), ('other_baseline', out['other_baseline'][k])):
            w = [study_[x] for x in ('1-3', '4-6', '7-12')]
            add_up = lambda f: sum(x[f] for x in w)
            out['first_12_months'][f'{k}_{label}'] = dict(lost=add_up('lost'), other_extra_eu_pct=round(100 * add_up('gain_other_extra_eu') / add_up('lost')),
                                                          inside_eu_pct=round(100 * add_up('gain_inside_eu') / add_up('lost')), left_pct=round(100 * add_up('left_recorded_trade') / add_up('lost')))
    # Second count: adding up the 27 members should give the EU row
    out['members_vs_eu_row_largest_gap_pct'] = max(round(100 * abs(sum(data[r, '3915'][EXT].get(m, 0) for r in MEMBERS) / s[EXT][m] - 1), 2) for m in s[EXT] if s[EXT][m])
    # Ports: does trade to the Netherlands and Belgium, the big container ports, move differently from trade to other members?
    out['ports_pct_months_1_4'] = {}
    for k in ('china_2018', 'basel_2021', 'consent_2026'):
        e = EVENTS[k]
        out['ports_pct_months_1_4'][k] = dict(to_NL_and_BE=pct(group(s, ['NL', 'BE']), e['start'], e['base'], 0, 4),
                                              to_other_members=pct(group(s, [m for m in MEMBERS if m not in ('NL', 'BE')]), e['start'], e['base'], 0, 4))
    # Who shipped to the banned countries in 2025, and who still did in October 2026
    out['exposure'] = {}
    for r in MEMBERS:
        d = data[r, '3915']
        y25 = [sum(v for m, v in group(d, g).items() if m.startswith('2025')) for g in ('EXT', 'NON_OECD')]
        if y25[0] > 20000:
            out['exposure'][r] = dict(extra_eu_2025_t=round(y25[0]), non_oecd_2025_t=round(y25[1]), non_oecd_share_pct=round(100 * y25[1] / y25[0]),
                                      non_oecd_oct_2026_t=round(group(d, 'NON_OECD').get('2026-10', 0)))
    out['monthly_2026_t'] = {g: {m: round(group(s, g).get(m, 0)) for m in span('2026-01', 10) if m <= last(group(s, g))} for g in ('EXT', 'OECD', 'NON_OECD', 'INT')}
    out['monthly_2026_t'].update({p: {m: round(s[p].get(m, 0)) for m in span('2026-01', 10)} for p in ('TR', 'GB', 'CH', 'MY', 'ID', 'VN', 'SN', 'XS')})
    out['leave_one_reporter_out'] = {}
    for k, w in (('china_2018', '7-12'), ('basel_2021', '7-12'), ('consent_2026', '1-3')):
        row = {}
        for r in ('DE', 'NL', 'BE', 'ES', 'IT', 'FR', 'PL', 'IE'):
            rest = {p: defaultdict(float, {m: v - data[r, '3915'][p].get(m, 0) for m, v in s[p].items()}) for p in s}
            got = study(rest, EVENTS[k])[w]
            row[r] = {x: got.get(x) for x in ('change_pct', 'share_other_extra_eu_pct', 'share_inside_eu_pct')}
        out['leave_one_reporter_out'][k] = row
    (HERE / 'results').mkdir(exist_ok=True)
    (HERE / 'results' / 'events.json').write_text(json.dumps(out, indent=1, ensure_ascii=False) + '\n')
    return out


def pct(series, start, base, lo, hi):
    a, b = change(series, start, base, lo, hi)
    return round(100 * (a / b - 1), 1)


if __name__ == '__main__':
    result = main()
    print(f"events.json written. Extra-EU data to {result['last_month_extra_eu']}, trade between members to {result['last_month_inside_eu']}.")
