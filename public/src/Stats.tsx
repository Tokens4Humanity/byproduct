import { ChevronDown, ArrowRight, ArrowUpRight } from 'lucide-react'
import { items, type Id, type Source } from './catalog'
import { type Place } from './rules'
import { plantMass, number, useUS } from './units'
import { Receipts } from './common'
import { CartonLedger } from './CartonLedger'
import eu from '../data/europe.json'
import homes from '../data/households.json'
import { materialFor } from './symbol'

type National = [string, number, number | null, number, number, number?]
const packaging: National = [
  'Paper packaging except corrugated boxes',
  8640,
  1800,
  1340,
  5500,
]
const rigidContainer: National = [
  'Other plastic containers, all resins',
  1990,
  310,
  330,
  1350,
]
const allFood: National = ['All food waste', 63130, 2590, 7550, 35280, 17710]
const isFood = (id: Id) => ['peel', 'grounds', 'tea'].includes(id)
const isTextile = (id: Id) => ['shirt', 'jeans', 'shoe'].includes(id)
const isPaper = (id: Id) => ['paper', 'news', 'envelope'].includes(id)
const isDevice = (id: Id) => ['cable', 'earbuds'].includes(id)
export const usa: Partial<Record<Id, National>> = {
  news: ['Newspapers and mechanical papers', 5050, 3270, 350, 1430],
  envelope: [
    'Paper goods except news and mechanical papers',
    20440,
    8810,
    2280,
    9350,
  ],
  cereal: packaging,
  eggs: packaging,
  paperbag: packaging,
  jar: ['Glass packaging', 9790, 3060, 1310, 5420],
  pump: rigidContainer,
  spray: rigidContainer,
  deodorant: rigidContainer,
  clamshell: ['Other plastic packaging, including trays', 4460, 120, 850, 3490],
  foil: ['Aluminum foil and closures', 510, null, 100, 410],
  foilpan: ['Aluminum foil and closures', 510, null, 100, 410],
  jeans: ['Clothing and footwear', 12970, 1690, 2210, 9070],
  shoe: ['Clothing and footwear', 12970, 1690, 2210, 9070],
  tea: allFood,
  grounds: allFood,
  bottle: ['PET bottles and jars', 3130, 910, 440, 1780],
  jug: ['Natural HDPE bottles', 750, 220, 100, 430],
  bag: ['Plastic bags, sacks and wraps', 4200, 420, 740, 3040],
  yogurt: ['Other plastic containers, all resins', 1990, 310, 330, 1350],
  tray: ['Other plastic packaging, including trays', 4460, 120, 850, 3490],
  foam: ['All plastic packaging', 14530, 1980, 2460, 10090],
  can: ['Aluminum beer and soft drink cans', 1330, 670, 130, 530],
  lid: ['Aluminum foil and closures', 510, null, 100, 410],
  steel: ['Steel cans', 1580, 1120, 90, 370],
  glass: ['Glass packaging', 9790, 3060, 1310, 5420],
  box: ['Corrugated boxes', 33260, 32090, 230, 940],
  shirt: ['All textiles', 17030, 2510, 3220, 11300],
  peel: allFood,
}
type Stream = [string, number, number]
const stream = (label: string, key: keyof typeof homes): Stream => [
  label,
  homes[key].generated,
  homes[key].sold,
]
const householdFilm = stream('Film and flexible packaging', 'film')
export const households: Partial<Record<Id, Stream>> = {
  jar: stream('Glass containers', 'glass'),
  box: stream('Cardboard', 'cardboard'),
  pizza: stream('Cardboard', 'cardboard'),
  paper: stream('Mixed paper', 'paper'),
  carton: stream('Liquid cartons', 'carton'),
  glass: stream('Glass containers', 'glass'),
  steel: stream('Steel cans', 'steel'),
  can: stream('Aluminum cans', 'can'),
  bottle: stream('PET bottles', 'pet'),
  jug: stream('Natural HDPE bottles', 'jug'),
  yogurt: stream('PP containers', 'tub'),
  cling: householdFilm,
  pouch: householdFilm,
  bag: householdFilm,
}
export function pct(n: number) {
  if (n > 0 && n < 1) return '<1%'
  if (n < 100 && n > 99) return '>99%'
  // Match the symbol's tenths for small shares, including cartons and tubs.
  return number(n, n < 10 ? 1 : 0) + '%'
}
const observed = (cell: (string | number | null)[]) =>
  typeof cell[0] === 'number' ? cell[0] : null
const amount = (n: number | null) =>
  n == null ? 'Unknown' : n.toLocaleString('en-US')
function Outcome({
  title,
  scope,
  value,
  detail,
  refs,
  context,
  quantity,
  symbol,
  math,
  unfavorable = false,
  thousand = false,
}: {
  title: string
  scope: string
  value: number | null
  detail: string
  refs: Source[]
  context?: string
  quantity?: string
  symbol?: string
  math?: React.ReactNode
  unfavorable?: boolean
  thousand?: boolean
}) {
  const flag = value != null && value > 100
  return (
    <div className="outcome">
      <div className="stat-line">
        <strong className={flag ? 'worse' : ''}>
          {quantity ||
            (value == null ? '?' : flag ? number(value, 1) + '%' : pct(value))}
        </strong>
        <div>
          <h3>{title}</h3>
          <span>{scope}</span>
        </div>
      </div>
      {thousand && <div className="film-grid" aria-hidden="true" />}
      {value != null && !flag && !quantity && (
        <div
          className={'waffle' + (unfavorable ? ' disposal' : '')}
          aria-hidden="true"
        >
          {Array.from({ length: 100 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  '--n': Math.min(1, Math.max(0, value - i)) * 100 + '%',
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}
      {context && <p className="stat-context">{context}</p>}
      {symbol && (
        <a className="link see-symbol" href={symbol}>
          See all three arrows <ArrowRight size={16} />
        </a>
      )}
      <details>
        <summary>
          {value == null && !math ? 'What’s counted?' : 'Show the math'}{' '}
          <ChevronDown size={16} />
        </summary>
        <p>{detail}</p>
        {math}
        <Receipts ids={refs} />
      </details>
    </div>
  )
}
const meaning: Record<string, string> = {
  p: 'provisional',
  e: 'estimated',
  b: 'break in series',
  i: 'see Eurostat metadata',
  d: 'definition differs',
  u: 'low reliability',
  C: 'confidential',
}
export const statusText = (flags: unknown) =>
  String(flags || '')
    .replaceAll('|', '')
    .split('')
    .map((code) => meaning[code] || 'see metadata')
    .join(', ')
const euNames: Record<string, string> = {
  W150102: 'Plastic',
  W150101: 'Paper and cardboard',
  W15010401: 'Aluminum',
  W15010402: 'Steel',
  W150107: 'Glass',
}
export function Stats({
  id,
  place,
  plasticPod = false,
  fresh = false,
}: {
  id: Id
  place: Place
  plasticPod?: boolean
  fresh?: boolean
}) {
  const group = materialFor(id)
  const symbol =
    group &&
    '/materials/symbol?material=' +
      group.key +
      (place.region === 'EU' ? '&place=' + place.key : '')
  const cartonMath =
    id === 'carton' ? (
      <CartonLedger key={place.key} place={place} fresh={fresh} />
    ) : null
  if (id === 'pod' && plasticPod && place.region === 'US')
    return (
      <Outcome
        title="Facilities willing to take K-Cups"
        scope="US survey · 2025"
        value={null}
        quantity="4/17"
        context="Only after cleaning and separation."
        detail="SCS Engineers surveyed 15 sorting plants and two transfer stations for Truth in Advertising. This measures acceptance in that sample. The national recycling rate is unknown."
        refs={['podStudy']}
      />
    )
  if (id === 'pod' && !plasticPod) {
    const france = place.country === 'FR'
    return (
      <Outcome
        title="Nespresso capsules recycled"
        scope={(france ? 'France' : 'Worldwide') + ' · 2025 company estimate'}
        value={france ? 25 : 33}
        context={place.name + ' · No separate rate for all brands.'}
        detail="Nespresso includes dedicated returns and shared collection systems. This figure covers one brand. It cannot tell us where the remaining capsules went."
        refs={['podReturns', 'capsule']}
      />
    )
  }
  if (place.region === 'US') {
    const us = usa[id],
      h = households[id]
    if (h) {
      const [label, g, r] = h
      const x = (100 * r) / g
      if (h === householdFilm)
        return (
          <Outcome
            symbol={symbol}
            quantity={'≈' + Math.round((1000 * r) / g) + ' lb'}
            title="sold per 1,000 lb of film and flexible packaging discarded"
            scope="US households · 2024 estimate"
            value={x}
            thousand
            context="A sale is where the study stops. The recycler can still reject it."
            detail={
              number(r * 2000) +
              ' of ' +
              plantMass(g, true) +
              ' per year, or ' +
              number(x, 3) +
              '%. Each dot represents one pound. This estimate covers household film and flexible packaging together. It does not isolate this item or track separate store returns.'
            }
            refs={['usres', 'usresMethod']}
          />
        )
      const note =
        id === 'yogurt'
          ? 'This covers all polypropylene tubs and other PP containers. The foil seal is separate.'
          : id === 'pizza'
            ? 'All household cardboard. There is no separate pizza-box rate.'
            : ''
      return (
        <Outcome
          symbol={symbol}
          math={cartonMath}
          title={
            id === 'pizza'
              ? 'of household cardboard reached a recycling buyer'
              : id === 'carton'
                ? 'of carton weight reached a recycling buyer'
                : label + ' recovered'
          }
          scope="US households · 2024 estimate"
          context={id === 'pizza' ? 'Pizza boxes alone? Unknown.' : undefined}
          value={x}
          detail={
            id === 'carton'
              ? number(r / 500, 1) +
                ' million lb sold to recyclers ÷ ' +
                number(g / 500, 1) +
                ' million lb discarded. The study stops at the sale.'
              : number(r * 2000) +
                ' of ' +
                plantMass(g, true) +
                ' per year. The study counts sales to buyers and eligible deposit returns. Further losses at the next plant are outside the count. ' +
                note
          }
          refs={['usres', 'usresMethod']}
        />
      )
    }
    if (id === 'foil')
      return (
        <Outcome
          title="of foil went straight to rejects or residue"
          scope="Florida sorting model · 2018 · By weight"
          value={21.29 + 12.82 + 29.23}
          unfavorable
          context="Only 26% made it into the can pile. It still had to survive melting."
          detail="In the University of Miami model, pre-sort rejects took 21.29%, fiber rejects took 12.82% and residue took 29.23%. The can pile took 25.59%. This study groups foil products. National sheet recovery is unknown."
          refs={['flfoil', 'orFurnace']}
        />
      )
    if (id === 'lid')
      return (
        <Outcome
          title="US foil recycling rate"
          scope="EPA · Foil and closures, 2018"
          value={null}
          detail="The EPA reports 1.02 billion lb generated and leaves recycling unavailable. A missing figure cannot prove every lid got trashed."
          refs={['epa']}
        />
      )
    if (id === 'cup')
      return (
        <Outcome
          title="People with cup recycling access"
          scope="US population · 2026, FPI"
          value={20}
          context="Access to a bin. Actual recycling rate unknown."
          detail="The industry survey counted access to collection for both hot and cold paper cups. The share turned into pulp is unknown."
          refs={['cupnew']}
        />
      )
    if (id === 'phone')
      return (
        <Outcome
          title="Mobile devices collected for recycling"
          scope="US · EPA, 2009 · Historical estimate"
          value={8}
          context="Newer phones alone? Unknown."
          detail="Share by weight of discarded phones, pagers and PDAs. The EPA tracked collection. It did not measure the weight recovered from phones."
          refs={['usMobile']}
        />
      )
    if (us)
      return (
        <Outcome
          symbol={symbol}
          title={us[0] + ' landfilled'}
          scope="US · EPA, 2018"
          value={(100 * us[4]) / us[1]}
          unfavorable
          detail={
            number(us[4] * 2000000) +
            ' out of ' +
            plantMass(us[1] * 1000, true) +
            ' in the full category. The EPA does not report this item separately.'
          }
          refs={['epa']}
        />
      )
    return (
      <Outcome
        title="US recovery rate"
        scope={items[id].name + ' · No separate count'}
        value={null}
        detail="The available US data don’t track this product from discard through reprocessing."
        refs={['epa']}
      />
    )
  }
  const data = eu[place.country as keyof typeof eu]
  const country = place.country === 'EU27_2020' ? 'EU-27' : data.name
  const key =
    items[id].eu ??
    (id === 'pizza' ? 'W150101' : id === 'pouch' ? 'W150102' : undefined)
  const row = key ? data[key as 'W150102'] : null
  if (id === 'battery') {
    const [percent, status] = data.portable.PC
    const tonnes = observed(data.portable.T)
    return (
      <Outcome
        title="Portable batteries collected"
        value={typeof percent === 'number' ? percent : null}
        scope={country + ' · 2024' + (status ? ' · ' + status : '')}
        context={
          percent == null
            ? '2024 collection rate unavailable.'
            : 'Measured against three years of average sales. Metal yield unknown.'
        }
        detail={
          (tonnes == null
            ? 'No collection tonnage reported.'
            : number(tonnes) + ' tonnes collected.') +
          ' Eurostat divides collection by average sales weight in 2022–24. All portable chemistries count.'
        }
        refs={['batteryRates', 'batteryEU']}
      />
    )
  }
  if (id === 'carton') {
    const audit: Record<string, [number, number]> = {
      DE: [75, 47.8],
      ES: [80, 21.4],
      SE: [33, 21.9],
    }
    const numbers = audit[place.key]
    if (numbers)
      return (
        <Outcome
          math={cartonMath}
          title="Carton recycling estimate"
          scope={country + ' · Eunomia, 2020'}
          value={numbers[1]}
          context={
            'Industry claimed ' +
            numbers[0] +
            '%. Eunomia calculated ' +
            numbers[1] +
            '% after adjusting for losses.'
          }
          detail="Eunomia for Zero Waste Europe applied a new accounting method to estimate material reaching recycling. Pulping losses can reduce final output further. The industry figure comes from ACE."
          refs={['cartonRate']}
        />
      )
    if (place.key === 'NL')
      return (
        <Outcome
          math={cartonMath}
          title="Carton fiber sent to a recycler"
          scope="Netherlands · 2020 estimate"
          value={31}
          detail="Wageningen estimated the wood fiber delivered in sorted cartons, divided by total carton weight put on the market. Its range was 24–36%. The mill can still lose fiber."
          refs={['cartonNL']}
        />
      )
    if (place.key === 'PL')
      return (
        <Outcome
          math={cartonMath}
          title="All composite packaging recycled"
          scope="Poland · 2025, reported by ProKarton"
          value={65}
          context="Coffee bags and blister packs count too. Cartons alone? Unknown."
          detail="ProKarton’s president says Poland has no confirmed carton-only rate. The Ostrołęka line handles domestic and imported cartons. It separates fiber and sends the plastic and aluminum mix to Szczuczyn."
          refs={['reportedPL', 'cartonPL']}
        />
      )
  }
  if (row && key) {
    const n = observed(row.rate)
    const status = statusText(row.rate[1])
    return (
      <Outcome
        symbol={symbol}
        title={euNames[key] + ' packaging recycled'}
        scope={
          country + ' · All formats, 2024' + (status ? ' · ' + status : '')
        }
        value={n}
        context={
          id === 'pizza'
            ? 'All paper packaging. Pizza boxes alone? Unknown.'
            : id === 'foil' || id === 'lid' || id === 'foilpan'
              ? 'Includes cans. The rate for thin foil alone is unknown.'
              : id === 'cling'
                ? 'Includes bottles. The rate for used cling wrap alone is unknown.'
                : undefined
        }
        detail={
          'National statistics group all formats. They do not measure this item alone. ' +
          (status ? 'Eurostat ' + row.rate[1] + ' (' + status + '). ' : '') +
          'Recycling can include treatment abroad.'
        }
        refs={['euroRate', 'euroMass']}
      />
    )
  }
  if (id === 'phone') {
    const ee = data.smallIT
    const n = observed(ee.rate)
    const input = amount(observed(ee.RCY_PRP_REU))
    const collected = amount(observed(ee.COL))
    return (
      <Outcome
        title={
          n != null && n > 100
            ? 'The weights don’t add up'
            : 'Sent for recycling or reuse'
        }
        scope={country + ' · Small IT and telecom equipment, 2024'}
        value={n}
        context={
          n != null && n > 100
            ? input +
              ' tonnes credited. Only ' +
              collected +
              ' collected. This cannot be a material yield.'
            : 'Based on separately collected devices. Phones alone unknown.'
        }
        detail={
          'Eurostat compares inputs to recycling and reuse preparation with separate collection. Both include other small electronics. ' +
          (n == null
            ? 'No published ratio here.'
            : input +
              ' tonnes divided by ' +
              collected +
              ' tonnes. The two annual totals do not track the same individual devices.')
        }
        refs={['euroEE', 'euroITrate']}
      />
    )
  }
  if (isDevice(id)) {
    const ee = data.electronic
    return (
      <Outcome
        title="Item recovery rate"
        scope={country + ' · All electronics, 2024'}
        value={null}
        detail={
          amount(observed(ee.RCY)) +
          ' tonnes reported recycled across electronics. This item’s share is unknown.'
        }
        refs={['euroEE']}
      />
    )
  }
  if (isFood(id)) {
    const [food, status] = data.food
    return (
      <Outcome
        title="Food waste per person"
        scope={country + ' · Households, 2024' + (status ? ' · ' + status : '')}
        value={null}
        quantity={food == null ? undefined : food + ' kg'}
        context="How much became compost? Unknown."
        detail="Household food waste includes edible food and inedible parts such as peels. The national generation estimate does not separate composting from landfill."
        refs={['euroFood', 'euroFoodYear']}
      />
    )
  }
  if (isTextile(id) || isPaper(id)) {
    const textile = isTextile(id)
    const t = textile ? data.W076 : data.W072
    const total = observed(t.TRT),
      recovered = observed(t.RCV_R)
    const n = total && recovered != null ? (recovered / total) * 100 : null
    return (
      <Outcome
        value={n}
        title={
          (textile ? 'Textile' : 'Paper and board') + ' waste sent to recycling'
        }
        scope={country + ' · Of waste treated, 2024'}
        context={
          textile && place.key === 'EU27_2020'
            ? 'Only 15% of discarded household textiles and shoes were collected separately in 2022.'
            : 'Only the sorted stream. Items in mixed trash are missing.'
        }
        detail={
          'Recycling divided by total treatment of this waste category in the country. Includes imports and excludes exports. This is a treatment share, not the share of all discarded ' +
          (textile ? 'textiles' : 'paper products') +
          '.'
        }
        refs={
          textile
            ? ['euroTreatment', 'euroBoundary', 'eeaTextile', 'eeaTreatment']
            : ['euroTreatment', 'euroBoundary']
        }
      />
    )
  }
  return (
    <Outcome
      math={cartonMath}
      title="Item recovery rate"
      scope={country + ' · No separate figure'}
      value={null}
      detail="We have no verified national rate for this item. Municipal waste totals combine unrelated products."
      refs={['euroMSW']}
    />
  )
}
export function Endpoints({ id, place }: { id: Id; place: Place }) {
  const us = usa[id]
  if (place.region === 'US') {
    if (!us) return null
    const [label, g, r, b, l, o] = us
    const entries: [string, number | null][] = [
      [isFood(id) ? 'Composted' : 'Recycled', r],
      ['Burned for energy', b],
      ['Landfilled', l],
    ]
    if (o) entries.push(['Other', o])
    return (
      <details className="endpoints">
        <summary>
          Burned, buried or recovered? <ChevronDown size={16} />
        </summary>
        <p>
          {label} · US, 2018 · {plantMass(g * 1000, true)} generated
        </p>
        {entries.map(([key, n]) => (
          <div className="meter" key={key}>
            <span>{key}</span>
            <div>
              <i style={{ width: (100 * (n ?? 0)) / g + '%' }} />
            </div>
            <b>{n === null ? 'Unknown' : ((100 * n) / g).toFixed(1) + '%'}</b>
          </div>
        ))}
        <Receipts ids={['epa']} />
      </details>
    )
  }
  const data = eu[place.country as keyof typeof eu]
  const key = items[id].eu ?? (id === 'pouch' ? 'W150102' : undefined)
  const row = key ? data[key as 'W150102'] : null
  if (id === 'battery') return null
  const city = data.cityWaste,
    ee = id === 'phone' ? data.smallIT : data.electronic
  const stream = isTextile(id) ? data.W076 : isPaper(id) ? data.W072 : undefined
  const residual = ['carton', 'cup'].includes(id)
  const treated = stream || (residual ? data.W103 : undefined)
  type V = (string | number | null)[]
  const list: [string, V][] = treated
    ? [
        ['Treated', treated.TRT],
        ['Sent to recycling', treated.RCV_R],
        ['Energy recovery', treated.RCV_E],
        ['Incinerated without recovery', treated.DSP_I],
        ['Landfilled', treated.DSP_L],
        ['Other disposal', treated.DSP_OTH],
        ['Backfill', treated.RCV_B],
      ]
    : row
      ? [
          ['Generated', row.GEN],
          ['Recycled', row.RCY],
          ['At home', row.RCY_NAT],
          ['Elsewhere in EU', row.RCY_EU_FOR],
          ['Outside the EU', row.RCY_NEU],
          ['Energy recovery', row.RCV_E_PAC],
        ]
      : id === 'phone' || isDevice(id)
        ? [
            ['Collected', ee.COL],
            ['Recycled', ee.RCY],
            ['Prepared for reuse', ee.PRP_REU],
            ['Treated outside EU', ee.TRT_NEU],
          ]
        : [
            ['Generated', city.GEN],
            ['Composted or digested', city.RCY_C_D],
            ['Incinerated', city.DSP_I_RCV_E],
            ['Landfill and other disposal', city.DSP_L_OTH],
          ]
  const flags = [
    ...new Set(
      list.flatMap(([, a]) =>
        String(a[1] || '')
          .replaceAll('|', '')
          .split(''),
      ),
    ),
  ]
  const group =
    id === 'phone'
      ? 'Small IT and telecom equipment'
      : isDevice(id)
        ? 'All electronics'
        : isTextile(id)
          ? 'Textile waste treated'
          : isPaper(id)
            ? 'Paper and cardboard treated'
            : residual
              ? 'All sorting residues treated'
              : key
                ? euNames[key] + ' packaging'
                : ''
  return (
    <details className="endpoints">
      <summary>
        {residual
          ? 'Where do sorting residues go?'
          : isFood(id)
            ? 'All municipal waste'
            : 'Where did it go?'}{' '}
        <ChevronDown size={16} />
      </summary>
      <p>
        {place.name} · 2024 ·{' '}
        {group
          ? group + ', tonnes'
          : 'All household and similar waste, kg per person'}
      </p>
      <dl className="amounts">
        {list.map(([name, v]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {amount(observed(v))}{' '}
              <sup>{String(v[1] || '').replaceAll('|', '')}</sup>
            </dd>
          </div>
        ))}
      </dl>
      {flags.length > 0 && (
        <small>
          {flags
            .map((x) => x + ' = ' + (meaning[x] || 'see metadata'))
            .join(' · ')}
        </small>
      )}
      {key && (
        <small>
          Locations break down total recycling. Missing cells and rounding can
          leave gaps.
        </small>
      )}
      {treated && (
        <small>
          {residual &&
            'Residues from many sorting plants and materials. The share from this item is unknown. '}
          Includes imports. Rounding can affect totals.
        </small>
      )}
      <Receipts
        ids={
          treated
            ? ['euroTreatment', 'euroBoundary']
            : key
              ? ['euroRate', 'euroMass']
              : id === 'phone' || isDevice(id)
                ? ['euroEE']
                : ['euroMSW']
        }
      />
    </details>
  )
}
export function CartonParts({
  fresh,
  set,
}: {
  fresh: boolean
  set: (fresh: boolean) => void
}) {
  const layers = fresh
    ? ([
        ['Paperboard', 80],
        ['Plastic', 20],
      ] as const)
    : ([
        ['Paperboard', 74],
        ['Plastic', 22],
        ['Aluminum', 4],
      ] as const)
  return (
    <section className="carton-parts">
      <div className="split">
        <h2>Under the paper</h2>
        <div className="toggle">
          <button aria-pressed={!fresh} onClick={() => set(false)}>
            Shelf-stable
          </button>
          <button aria-pressed={fresh} onClick={() => set(true)}>
            Chilled
          </button>
        </div>
      </div>
      <div className="layer-chart">
        {layers.map(([k, n]) => (
          <i style={{ width: n + '%' }} key={k} />
        ))}
      </div>
      <div className="carton-key">
        {layers.map(([k, n]) => (
          <span key={k}>
            <i />
            {n}% {k}
          </span>
        ))}
      </div>
      <p>
        {fresh
          ? 'Plastic coats both sides.'
          : 'A typical Tetra Pak has foil sandwiched between plastic layers.'}
      </p>
      <details>
        <summary>
          Where do the other layers go? <ChevronDown size={16} />
        </summary>
        <p>
          The pulper frees paper fibers.{' '}
          {fresh
            ? 'It screens out the lining.'
            : 'It leaves a mix of polyethylene and aluminum called PolyAl.'}{' '}
          The cap and spout are separate plastic parts. Some processors make
          boards or separate the materials. Others use the rejects as fuel or
          discard them.
        </p>
        <p>
          These are average construction shares by weight. Designs vary. They do
          not predict recovered output.
        </p>
        <Receipts ids={['cartonSpec', 'drink', 'cartonFAQ', 'cartonPL']} />
      </details>
    </section>
  )
}
export function IncineratorYield() {
  return (
    <section className="foil-split ash-test">
      <h2>What survives the fire?</h2>
      <p>Aluminum recoverable from ash · One 2012 incinerator study</p>
      {(
        [
          ['Cans', 80],
          ['Trays', 51],
          ['Foil mix', 27],
        ] as const
      ).map(([label, percent]) => (
        <div className="meter" key={label}>
          <span>{label}</span>
          <div>
            <i style={{ width: percent + '%' }} />
          </div>
          <b>{percent}%</b>
        </div>
      ))}
      <details>
        <summary>
          Where did the rest go? <ChevronDown size={16} />
        </summary>
        <p>
          About 59% of the aluminum in foil residues had oxidized. Tiny
          fragments also escape metal separators.{' '}
        </p>
        <p>
          Researchers tested advanced ash treatment and remelting after burning
          waste. The foil sample mixed plain and plastic-coated foil. These
          percentages show what they could recover by weight in that test.
        </p>
        <Receipts ids={['ashMetal', 'ashMix']} />
      </details>
      <a className="link" href="/check/can">
        Compare a drink can <ArrowUpRight size={16} />
      </a>
    </section>
  )
}

export function FoilSplit() {
  const us = useUS()
  return (
    <section className="foil-split">
      <h2>Same metal. Different odds.</h2>
      <p>Sent to the can pile · Florida sorting study</p>
      {(
        [
          ['Cans', 75.2],
          ['Foil', 25.59],
        ] as const
      ).map(([label, n]) => (
        <div className="meter" key={label}>
          <span>{label}</span>
          <div>
            <i style={{ width: n + '%' }} />
          </div>
          <b>{n.toFixed(1)}%</b>
        </div>
      ))}
      <details>
        <summary>
          What happened to the foil? <ChevronDown size={16} />
        </summary>
        <p>
          By weight, 21.29% went to pre-sort rejects, 12.82% to fiber rejects
          and 29.23% to residue. That’s 63.34% lost to those streams. Foil in
          the can stream still has to survive melting.
        </p>
        <p>
          Table 11 models one Florida sorting system using audit data. It groups
          foil products. It cannot give a national lid rate.
        </p>
        <p>
          There are exceptions. Citeo reports{' '}
          {us ? '15 million lb' : '6.8 million kg'} of small aluminum packaging
          recycled in France in 2023, including a stream for seals and capsules.
        </p>
        <Receipts ids={['flfoil', 'orFurnace', 'frSmall']} />
      </details>
      <a className="link" href="/check/can">
        Check an aluminum can <ArrowUpRight size={16} />
      </a>
    </section>
  )
}
