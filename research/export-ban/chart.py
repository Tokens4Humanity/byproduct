"""Draw results/exports.svg from .cache/export-ban/trade.csv. Standard library only."""
from events import add, group, load, span
from fetch import HERE

W, LEFT, RIGHT = 720, 58, 20
INK, SOFT, GRID = '#191919', '#666666', '#e4e4e4'
BLUE, ORANGE, AQUA, VIOLET = '#257de0', '#f47230', '#00b894', '#6a4ce2'
out = []


def text(x, y, s, size=17, fill=SOFT, anchor='start', weight=400):
    out.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" font-weight="{weight}">{s}</text>')


def line(x1, y1, x2, y2, stroke=GRID, width=1, dash=''):
    out.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{stroke}" stroke-width="{width}"{f" stroke-dasharray={chr(34)}{dash}{chr(34)}" if dash else ""}/>')


def key(x, y, colour, label):
    out.append(f'<rect x="{x}" y="{y - 12}" width="14" height="14" rx="3" fill="{colour}"/>')
    text(x + 20, y, label, 17, INK)


def main():
    data = load()
    s = data['EU27_2020', '3915']
    china, oecd, ext, inner = group(s, ['CN', 'HK']), group(s, 'OECD'), group(s, 'EXT'), group(s, 'INT')
    months = span('2016-01', 130)
    # Panel 1: stacked monthly tonnes
    text(LEFT - 38, 34, 'EU plastic waste exports collapsed in June 2026,', 24, INK, weight=700)
    text(LEFT - 38, 63, 'five months before the ban', 24, INK, weight=700)
    text(LEFT - 38, 92, 'Exports to countries outside the EU, thousand tonnes a month')
    key(LEFT - 38, 122, BLUE, 'OECD'), key(LEFT + 60, 122, ORANGE, 'Other non-OECD'), key(LEFT + 235, 122, AQUA, 'China and Hong Kong')
    top, bottom, high = 185, 460, 260
    x = lambda i: LEFT + (W - LEFT - RIGHT) * i / (len(months) - 1)
    y = lambda v: bottom - (bottom - top) * v / high
    for v in (0, 100, 200):
        line(LEFT, y(v), W - RIGHT, y(v))
        text(LEFT - 8, y(v) + 6, v, anchor='end')
    base = [0] * len(months)
    for series, colour in ((lambda m: oecd[m], BLUE), (lambda m: ext[m] - oecd[m] - china.get(m, 0), ORANGE), (lambda m: china.get(m, 0), AQUA)):
        new = [b + max(0, series(m)) / 1000 for b, m in zip(base, months)]
        pts = [f'{x(i):.1f},{y(v):.1f}' for i, v in enumerate(new)] + [f'{x(i):.1f},{y(v):.1f}' for i, v in reversed(list(enumerate(base)))]
        out.append(f'<polygon points="{" ".join(pts)}" fill="{colour}" stroke="#ffffff" stroke-width="1.5" stroke-linejoin="round"/>')
        base = new
    for m, label, anchor, dx in (('2018-01', 'China stops', 'start', 5), ('2021-01', 'Dirty waste rule', 'start', 5), ('2026-06', 'Consent rule', 'end', -5)):
        i = months.index(m)
        line(x(i), top - 22, x(i), bottom, INK, 1.5, '5 4')
        text(x(i) + dx, top - 10, label, 17, INK, anchor)
    for year in range(2016, 2027, 2):
        text(x(months.index(f'{year}-01')), bottom + 24, year, anchor='middle' if year > 2016 else 'start')
    # Panel 2: percent of the same month a year before
    text(LEFT - 38, 530, 'Trade between members did not fill the gap', 22, INK, weight=700)
    text(LEFT - 38, 558, '2026 as a percent of the same month in 2025')
    top, bottom = 590, 850
    recent, right = span('2026-01', 10), 190
    x2 = lambda i: LEFT + (W - LEFT - right) * i / 9
    y2 = lambda v: bottom - (bottom - top) * v / 175
    for v in (0, 50, 100, 150):
        line(LEFT, y2(v), W - right, y2(v), SOFT if v == 100 else GRID, 1)
        text(LEFT - 8, y2(v) + 6, v, anchor='end')
    line(x2(5), top - 6, x2(5), bottom, INK, 1.5, '5 4')
    text(x2(5) + 6, bottom - 10, 'Consent rule', 17, INK)
    paper, iron = group(data['EU27_2020', '4707'], 'EXT'), group(data['EU27_2020', '7204'], 'EXT')
    for series, colour, width, label, shift in ((paper, '#a6a6a6', 2, 'Waste paper out', -6), (iron, '#a6a6a6', 2, 'Iron scrap out', 4), (inner, VIOLET, 3, 'Plastic, inside EU', 17), (ext, INK, 3.5, 'Plastic, leaving EU', 6)):
        v = [(i, 100 * series[m] / series[add(m, -12)]) for i, m in enumerate(recent) if series.get(m)]
        out.append(f'<polyline points="{" ".join(f"{x2(i):.1f},{y2(p):.1f}" for i, p in v)}" fill="none" stroke="{colour}" stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round"/>')
        i, p = v[-1]
        out.append(f'<circle cx="{x2(i):.1f}" cy="{y2(p):.1f}" r="4.5" fill="{colour}" stroke="#ffffff" stroke-width="2"/>')
        text(W - right + 10, y2(p) + shift, label, 17, INK if colour != '#a6a6a6' else SOFT)
    for i, name in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct'.split()):
        if i % 2 == 0 or i == 9:
            text(x2(i), bottom + 24, name, anchor='middle')
    text(LEFT - 38, 910, 'Source: Eurostat Comext DS-045409, heading 3915, 27 members, December 2026 release.', 15)
    body = '\n'.join(out)
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 930" role="img" font-family="Inter, Helvetica, Arial, sans-serif">\n<title>EU plastic waste exports by month, 2016 to October 2026</title>\n'
           f'<desc>Exports outside the EU fell from 132 thousand tonnes in May 2026 to 29 thousand in June. Trade between members stayed level.</desc>\n<rect width="{W}" height="930" fill="#ffffff"/>\n{body}\n</svg>\n')
    (HERE / 'results' / 'exports.svg').write_text(svg)


if __name__ == '__main__':
    main()
