"""Score the frozen forecast against whatever Eurostat has published.

python3 fetch.py --fresh && python3 score.py

Targets with a missing month are skipped, never guessed. Extra-EU figures come about 46 days after a month ends,
trade between members about 77 days. So November 2026 can be scored in mid-January 2027 and calendar 2027 in
mid-February 2028 (mid-March for trade between members). Score again six months later, since members revise.
"""
import json
from events import EXT, INT, add, group, load, span
from fetch import HERE


def interval_score(t, actual):
    """Weighted interval score of a median, a 50% range and a 90% range."""
    total = abs(actual - t['median']) / 2
    for alpha, lo, hi in ((.5, t['q25'], t['q75']), (.1, t['q05'], t['q95'])):
        total += alpha / 2 * (hi - lo) + max(0, lo - actual) + max(0, actual - hi)
    return total / 2.5


def published(s, which):
    """Months for which the whole table exists. A country with no cell in such a month traded nothing under the code."""
    return {m for m, v in s[INT if which == 'INT' else EXT].items() if v}


def actual(data, product, which, first, n):
    s = data['EU27_2020', product]
    months = span(first, n)
    if not set(months) <= published(s, which):
        return None
    return sum(group(s, which).get(m, 0) for m in months)


def yes_no(data):
    get = lambda which, first, n: actual(data, '3915', which, first, n)
    y25, y27 = (lambda g: get(g, '2025-01', 12)), (lambda g: get(g, '2027-01', 12))
    out = {}
    if y27('EXT') is not None:
        out['turkiye_under_half_2025'] = y27(['TR']) < y25(['TR']) / 2
        out['non_oecd_under_5pct'] = y27('NON_OECD') < .05 * y25('NON_OECD')
        out['turkiye_any_month_back'] = any(get(['TR'], add('2027-01', i), 1) > y25(['TR']) / 12 for i in range(12))
    if get('EXT', '2027-03', 6) is not None:
        out['audit_drop'] = get('EXT', '2027-06', 3) <= .8 * get('EXT', '2027-03', 3)
    if y27('INT') is not None:
        out['inside_eu_up_5pct'] = y27('INT') > 1.05 * y25('INT')
    return out


def score(data, forecast):
    rows = {}
    for key, t in forecast['targets'].items():
        a = actual(data, t['product'], t['group'], t['first_month'], t['months'])
        if a is not None:
            rows[key] = dict(actual=round(a), median=t['median'], inside_50=t['q25'] <= a <= t['q75'], inside_90=t['q05'] <= a <= t['q95'],
                             score=round(interval_score(t, a)), rivals={n: round(abs(a - v)) for n, v in t['rivals'].items()})
    answers = yes_no(data)
    return rows, {k: dict(p=forecast['yes_no'][k]['p'], happened=v, brier=round((forecast['yes_no'][k]['p'] - v) ** 2, 3)) for k, v in answers.items()}


if __name__ == '__main__':
    forecast = json.loads((HERE / 'forecast.json').read_text())
    rows, answers = score(load(), forecast)
    for key, r in rows.items():
        print(key, r)
    for key, r in answers.items():
        print(key, r)
    print(f"{len(rows)} of {len(forecast['targets'])} number forecasts and {len(answers)} of {len(forecast['yes_no'])} yes/no forecasts can be scored now.")
