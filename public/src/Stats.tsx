import { ChevronDown, ArrowUpRight } from 'lucide-react'
import { items, type Id, type Source } from './catalog'
import { type Place } from './rules'
import { plantMass, number, useUS } from './units'
import { Receipts } from './common'
import eu from '../data/europe.json'

type National = [string, number, number | null, number, number, number?]
export const usa: Partial<Record<Id, National>> = {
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
  peel: ['All food waste', 63130, 2590, 7550, 35280, 17710],
}
type Stream = [string, number, number]
export const households: Partial<Record<Id, Stream>> = {
  box: ['Cardboard', 7509483, 2371572],
  pizza: ['Cardboard', 7509483, 2371572],
  paper: ['Mixed paper', 14814158, 3401524],
  carton: ['Liquid cartons', 422553, 35762],
  glass: ['Glass containers', 8000677, 2152303],
  steel: ['Steel cans', 1198282, 231156],
  can: ['Aluminum cans', 1308956, 393488],
  bottle: ['PET bottles', 3412310, 971215],
  jug: ['Natural HDPE bottles', 739178, 188704],
  yogurt: ['PP containers', 1225325, 94881],
  pouch: ['Film and flexible packaging', 4787126, 4569],
  bag: ['Film and flexible packaging', 4787126, 4569],
}
export const pct = (n: number) =>
  n > 0 && n < 1 ? '<1%' : n < 100 && n > 99 ? '>99%' : Math.round(n) + '%'
const amount = (n: number | null) =>
  n == null ? 'Unknown' : n.toLocaleString('en-US')
function Outcome({
  title,
  scope,
  value,
  detail,
  refs,
}: {
  title: string
  scope: string
  value: number | null
  detail: string
  refs: Source[]
}) {
  return (
    <div className="outcome">
      <div className="stat-line">
        <strong>{value == null ? '?' : pct(value)}</strong>
        <div>
          <h3>{title}</h3>
          <span>{scope}</span>
        </div>
      </div>
      {value != null && (
        <div className="waffle" aria-hidden="true">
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
      <details>
        <summary>
          Show the math <ChevronDown size={16} />
        </summary>
        <p>{detail}</p>
        <Receipts ids={refs} />
      </details>
    </div>
  )
}
const euNames: Record<string, string> = {
  W150102: 'Plastic',
  W150101: 'Paper and cardboard',
  W15010401: 'Aluminum',
  W15010402: 'Steel',
  W150107: 'Glass',
}
export function Stats({ id, place }: { id: Id; place: Place }) {
  if (place.region === 'US') {
    const us = usa[id],
      h = households[id]
    if (h) {
      const [label, g, r] = h
      const x = (100 * r) / g
      const note =
        id === 'yogurt'
          ? 'This covers all polypropylene tubs and other PP containers. The foil seal is separate.'
          : id === 'pizza'
            ? 'All household cardboard. There is no separate pizza-box rate.'
            : id === 'pouch' || id === 'bag'
              ? 'The estimate groups flexible formats. It does not isolate a brand or measure store take-back.'
              : ''
      return (
        <Outcome
          title={label + ' recovered'}
          scope="US households · 2024 estimate"
          value={x}
          detail={
            number(r * 2000) +
            ' of ' +
            plantMass(g, true) +
            ' per year. The study counts sales to buyers and eligible deposit returns. Further losses at the next plant are outside the count. ' +
            note
          }
          refs={['usres', 'usresMethod']}
        />
      )
    }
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
          detail="The industry survey counted access to collection for both hot and cold paper cups. The share turned into pulp is unknown."
          refs={['cupnew']}
        />
      )
    if (us)
      return (
        <Outcome
          title={us[0] + ' landfilled'}
          scope="US · EPA, 2018"
          value={(100 * us[4]) / us[1]}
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
        detail="Collection weights for mixed electronics cannot tell us how much of this product was used again."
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
  if (id === 'carton' && ['DE', 'ES', 'SE'].includes(place.key)) {
    const rate = ({ DE: 47.8, ES: 21.4, SE: 21.9 } as Record<string, number>)[
      place.key
    ]
    return (
      <Outcome
        title="Carton recycling estimate"
        scope={country + ' · Eunomia, 2020'}
        value={rate}
        detail="Eunomia estimated material reaching recycling under a different accounting method from the industry. Pulping losses can reduce final output further."
        refs={['cartonRate']}
      />
    )
  }
  if (row && key) {
    const n = row.rate[0] as number | null
    return (
      <Outcome
        title={euNames[key] + ' packaging recycled'}
        scope={
          country +
          ' · All formats, 2024' +
          (row.rate[1] ? ' · ' + row.rate[1] : '')
        }
        value={n}
        detail={
          'National statistics group all formats. They do not measure this item alone. ' +
          (row.rate[1] ? 'Eurostat status ' + row.rate[1] + ' applies. ' : '') +
          'Recycling can include treatment abroad.'
        }
        refs={['euroRate', 'euroMass']}
      />
    )
  }
  if (id === 'phone' || id === 'cable') {
    const ee = data.electronic
    return (
      <Outcome
        title="Item recovery rate"
        scope={country + ' · All electronics, 2024'}
        value={null}
        detail={
          amount(ee.RCY[0] as number | null) +
          ' tonnes reported recycled across electronics. This item’s share is unknown.'
        }
        refs={['euroEE']}
      />
    )
  }
  return (
    <Outcome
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
      [id === 'peel' ? 'Composted' : 'Recycled', r],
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
  const city = data.cityWaste,
    ee = data.electronic
  type V = (string | number | null)[]
  const list: [string, V][] = row
    ? [
        ['Generated', row.GEN],
        ['Recycled', row.RCY],
        ['At home', row.RCY_NAT],
        ['Elsewhere in EU', row.RCY_EU_FOR],
        ['Outside the EU', row.RCY_NEU],
        ['Energy recovery', row.RCV_E_PAC],
      ]
    : id === 'phone' || id === 'cable'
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
    ...new Set(list.flatMap(([, a]) => String(a[1] || '').split(''))),
  ]
  const meaning: Record<string, string> = {
    p: 'provisional',
    e: 'estimated',
    b: 'break in series',
    i: 'see Eurostat metadata',
    d: 'definition differs',
    u: 'low reliability',
  }
  return (
    <details className="endpoints">
      <summary>
        Where did it go? <ChevronDown size={16} />
      </summary>
      <p>
        {place.name} · 2024 ·{' '}
        {key
          ? euNames[key] + ' packaging, tonnes'
          : id === 'phone' || id === 'cable'
            ? 'All electronics, tonnes'
            : 'All household and similar waste, kg per person'}
      </p>
      <dl className="amounts">
        {list.map(([name, v]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {amount(v[0] as number | null)} <sup>{v[1]}</sup>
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
      <Receipts
        ids={
          key
            ? ['euroRate', 'euroMass']
            : id === 'phone' || id === 'cable'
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
