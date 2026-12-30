"""Download monthly EU scrap trade from Eurostat Comext and keep a small tidy copy.

python3 fetch.py            use the cache in .cache/export-ban where it exists
python3 fetch.py --fresh    ask Eurostat again (do this when scoring a later month)

Standard library only. Source: Eurostat, dataset DS-045409, reuse allowed with credit (CC BY 4.0).
"""
import argparse, csv, json, time, urllib.parse, urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
CACHE = HERE.parents[1] / '.cache' / 'export-ban'
API = 'https://ec.europa.eu/eurostat/api/comext/dissemination/statistics/1.0/data/DS-045409'
MEMBERS = 'AT BE BG CY CZ DE DK EE ES FI FR GR HR HU IE IT LT LU LV MT NL PL PT RO SE SI SK'.split()
# 3915 plastic waste, 3825 residues and municipal waste, 4707 paper, 7204 iron and steel, 7602 aluminium
PRODUCTS = ['3915', '391510', '391520', '391530', '391590', '3825', '4707', '7204', '7602']
AGGREGATES = {'WORLD', 'EXT_EU27_2020', 'INT_EU27_2020'}


def get(name, fresh=False, **query):
    """One API answer, cached as JSON."""
    path = CACHE / f'{name}.json'
    if fresh or not path.exists():
        pairs = [('format', 'JSON'), ('lang', 'en'), ('freq', 'M')]
        for key, value in query.items():
            pairs += [(key, v) for v in (value if isinstance(value, list) else [value])]
        request = urllib.request.Request(f'{API}?{urllib.parse.urlencode(pairs)}', headers={'User-Agent': 'open-research-script'})
        body = None
        for attempt in range(4):
            try:
                body = json.loads(urllib.request.urlopen(request, timeout=180).read())
                break
            except OSError:
                time.sleep(5 * (attempt + 1))
        if body is None or 'value' not in body:
            raise SystemExit(f'Eurostat gave no usable answer for {name}: {str(body)[:200]}')
        CACHE.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(body))
        time.sleep(0.5)
    return json.loads(path.read_text())


def rows(body):
    """Turn a JSON-stat answer into dicts, one for each reported cell."""
    ids, sizes = body['id'], body['size']
    names = [sorted(body['dimension'][i]['category']['index'], key=body['dimension'][i]['category']['index'].get) for i in ids]
    for key, value in body['value'].items():
        n, out = int(key), {}
        for dim, size, labels in zip(reversed(ids), reversed(sizes), reversed(names)):
            out[dim] = labels[n % size]
            n //= size
        out['value'] = value
        yield out


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--fresh', action='store_true')
    fresh = ap.parse_args().fresh
    table, updated = {}, ''
    both = ['QUANTITY_IN_100KG', 'VALUE_IN_EUROS']
    for product in PRODUCTS:
        body = get(f'eu_{product}', fresh, reporter='EU27_2020', product=product, flow='2', indicators=both, sinceTimePeriod='2015-01')
        updated = body['updated']
        for r in rows(body):
            if len(r['partner']) > 2 and r['partner'] not in AGGREGATES:
                continue
            cell = table.setdefault(('EU27_2020', r['partner'], product, r['time']), {})
            cell[r['indicators']] = r['value']
    for member in MEMBERS:
        body = get(f'm_{member}', fresh, reporter=member, product='3915', flow='2', indicators='QUANTITY_IN_100KG', sinceTimePeriod='2015-01')
        for r in rows(body):
            if len(r['partner']) > 2 and r['partner'] not in AGGREGATES:
                continue
            table.setdefault((member, r['partner'], '3915', r['time']), {})[r['indicators']] = r['value']
    out = CACHE / 'trade.csv'
    with out.open('w', newline='') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(['reporter', 'partner', 'product', 'month', 'tonnes', 'euros'])
        for key in sorted(table):
            q, v = table[key].get('QUANTITY_IN_100KG'), table[key].get('VALUE_IN_EUROS')
            w.writerow([*key, '' if q is None else round(q / 10, 3), '' if v is None else v])
    (CACHE / 'updated.txt').write_text(updated)
    months = [k[3] for k in table if k[0] == 'EU27_2020' and k[2] == '3915']
    print(f'{len(table)} cells, Eurostat table updated {updated}, last month {max(months)}, written to {out}')


if __name__ == '__main__':
    main()
