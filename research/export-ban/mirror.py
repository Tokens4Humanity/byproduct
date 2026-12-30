"""What importers say they received from the EU, from UN Comtrade's free preview. No key needed.

python3 mirror.py [--fresh]     writes .cache/export-ban/mirror.csv and results/mirror.csv. The first run takes about 15 minutes.

Monthly for January 2025 onward, yearly for 2016 to 2025. One importer and one period for each call, slowly.
An empty answer means "not reported yet", never zero.
UN Comtrade does not allow its records to be passed on as they are. So the tonnes stay in the cache,
and results/ holds only the importer's figure as a percent of the exporter's.
"""
import argparse, csv, json, time, urllib.parse, urllib.request
from events import add, load
from fetch import CACHE, HERE

API = 'https://comtradeapi.un.org/public/v1/preview/C/{}/HS'
CODES = {'TR': 792, 'MY': 458, 'ID': 360, 'CH': 757, 'GB': 826, 'VN': 704, 'TH': 764, 'IN': 699}
MONTHLY = ['TR', 'MY', 'ID', 'CH', 'GB']
EU27 = {40, 56, 100, 191, 196, 203, 208, 233, 246, 251, 276, 300, 348, 372, 380, 428, 440, 442, 470, 528, 616, 620, 642, 703, 705, 724, 752}


def ask(importer, period, product='3915', fresh=False):
    """Rows for one importer and period ('2026-06' or '2024'), or None if the server never answered."""
    path = CACHE / 'comtrade' / f'{importer}_{product}_{period}.json'
    if fresh or not path.exists():
        query = urllib.parse.urlencode({'reporterCode': CODES[importer], 'period': period.replace('-', ''), 'cmdCode': product, 'flowCode': 'M',
                                        'partner2Code': 0, 'customsCode': 'C00', 'motCode': 0})
        request = urllib.request.Request(f"{API.format('M' if '-' in period else 'A')}?{query}", headers={'User-Agent': 'open-research-script'})
        for attempt in range(6):
            try:
                rows = json.loads(urllib.request.urlopen(request, timeout=60).read())['data']
                break
            except (OSError, KeyError, ValueError):
                time.sleep(4 * (attempt + 1))
        else:
            return None
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(rows))
        time.sleep(1)
    return json.loads(path.read_text())


def total(rows, partners):
    return sum(r['netWgt'] or 0 for r in rows if r['partnerCode'] in partners) / 1000


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--fresh', action='store_true')
    fresh = ap.parse_args().fresh
    s = load()['EU27_2020', '3915']
    jobs = [(i, add('2025-01', n)) for i in MONTHLY for n in range(23)] + [(i, str(y)) for i in CODES for y in range(2016, 2026)]
    (HERE / 'results').mkdir(exist_ok=True)
    with (CACHE / 'mirror.csv').open('w', newline='') as f, (HERE / 'results' / 'mirror.csv').open('w', newline='') as g:
        w, public = csv.writer(f, lineterminator='\n'), csv.writer(g, lineterminator='\n')
        public.writerow(['importer', 'period', 'eu_says_exported_t', 'importer_record_as_pct_of_that'])
        w.writerow(['importer', 'period', 'eu_says_exported_t', 'importer_says_from_eu_t', 'importer_says_from_world_t'])
        for importer, period in jobs:
            rows = ask(importer, period, fresh=fresh)
            if not rows:
                continue
            sent = sum(v for m, v in s[importer].items() if m.startswith(period))
            public.writerow([importer, period, round(sent), round(100 * total(rows, EU27) / sent) if sent else ''])
            w.writerow([importer, period, round(sent), round(total(rows, EU27)), round(total(rows, {0})) or ''])


if __name__ == '__main__':
    main()
