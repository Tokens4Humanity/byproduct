import { useEffect, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, ChevronDown, Minus, Plus } from 'lucide-react'
import data from '../data/refill.json'
import { Receipts } from './common'
import { country, places, type Place } from './rules'
import {
  breakEven,
  breakEvenAtKm,
  fillsAtKm,
  glassAt,
  LOWEST_SHARE,
  lossFills,
  petAt,
  wholeFills,
  type Impact,
  type Water,
} from './refill'
import { distance, number, perBatch, weight } from './units'

const path = '/materials/refill'
const most = 30
// A study like this cannot tell gaps of a few percent apart.
const even = 0.03
const kinds: [Water, string][] = [
  ['still', 'Still water'],
  ['sparkling', 'Sparkling water'],
]

export function RefillLink() {
  return (
    <a className="refill-link" href={path}>
      Glass or plastic: how many fills?
      <ArrowRight size={18} />
    </a>
  )
}

const gap = (glass: number, plastic: number) => glass / plastic - 1
const percent = (n: number) => Math.round(Math.abs(n) * 100) + '%'
const times = (n: number) => (n === 1 ? 'once' : n + ' times')

// -1 is less CO₂ than plastic, 1 is more, 0 is about even.
const side = (n: number) => (Math.abs(n) <= even ? 0 : Math.sign(n))
const word = (n: number) => (n > 0 ? 'more' : 'less')
const amount = (n: number) => `${percent(n)} ${word(n)}`

// The lowest and highest gap to plastic. The two are the same at the study's
// own fill count. Elsewhere they depend on how much of the packaging figure is
// the bottle, and the gap moves in a straight line between the two shares.
function gaps(water: Water, fills: number) {
  const plastic = petAt('co2', water)
  const ends = [1, LOWEST_SHARE].map((share) =>
    gap(glassAt('co2', water, fills, share), plastic),
  )
  return [Math.min(...ends), Math.max(...ends)] as const
}

export function verdictText(water: Water, fills: number) {
  const [low, high] = gaps(water, fills)
  const start = `Filled ${times(fills)}, glass `
  const end = ' CO₂ than plastic.'
  if (!side(low) && !side(high))
    return start + 'and plastic are about even on CO₂.'
  if (fills === data.fills) return start + `puts out ${amount(low)}` + end
  const range = (from: string, to: string) =>
    start + `puts out anywhere from ${from} to ${to}` + end
  if (!side(low)) return range('about the same', amount(high))
  if (!side(high)) return range('about the same', amount(low))
  if (side(low) !== side(high)) return range(amount(low), amount(high))
  const [near, far] = [low, high].sort((a, b) => Math.abs(a) - Math.abs(b))
  return start + `puts out between ${percent(near)} and ${amount(far)}` + end
}

// Color only when every share gives the same answer.
export function verdictTone(water: Water, fills: number) {
  const [low, high] = gaps(water, fills).map(side)
  return low !== high || !low ? '' : low > 0 ? 'worse' : 'better'
}

function Answer({ water }: { water: Water }) {
  const need = wholeFills('co2', water)
  const change = gap(glassAt('co2', water, data.fills), petAt('co2', water))
  return (
    <div className="refill-answer">
      <p className="refill-big">
        {need.bound !== 'exact' && (
          <small>{need.bound === 'atMost' ? 'At most' : 'At least'}</small>
        )}
        <b>{need.fills}</b>
        <small>fills</small>
      </p>
      <p>
        <b>
          For {water} water from one company in Campania, Italy, a glass bottle
          needs {need.bound === 'atMost' && 'at most '}
          {need.fills} fills to beat plastic on CO₂.
        </b>{' '}
        The company gets {data.fills},{' '}
        {Math.abs(change) <= even
          ? 'where the two are about even.'
          : change < 0
            ? `where glass already puts out ${percent(change)} less.`
            : `where glass still puts out ${percent(change)} more.`}{' '}
        Plastic here means a new 1-liter bottle for every fill. The study was
        published in 2021. It does not give the year of the data.
      </p>
    </div>
  )
}

function Bars({
  water,
  fills,
  us,
}: {
  water: Water
  fills: number
  us: boolean
}) {
  // One scale for every choice, so a bar only moves when its amount does.
  const top = Math.max(...kinds.map(([w]) => glassAt('co2', w, 1)))
  const plastic = petAt('co2', water)
  const rows = [
    {
      key: 'glass',
      name: `Glass bottle, filled ${times(fills)}`,
      value: glassAt('co2', water, fills),
    },
    { key: 'pet', name: 'New plastic bottle every time', value: plastic },
  ]
  const { unit, batch } = perBatch(us)
  return (
    <figure className="refill-bars">
      <figcaption>
        <b>
          CO₂ to deliver {batch} of {water} water, in {unit}
        </b>
        <small>
          Making the bottles, washing and filling, trucking both ways and
          disposal. Other warming gases are counted as CO₂.
        </small>
      </figcaption>
      {rows.map((row) => (
        <div className={'refill-bar ' + row.key} key={row.key}>
          <span>{row.name}</span>
          <b data-testid={row.key + '-co2'}>
            {number(perBatch(us).of(row.value), 0)} <small>{unit}</small>
          </b>
          <i
            aria-hidden="true"
            style={
              {
                '--w': (100 * row.value) / top + '%',
                '--mark': (100 * plastic) / top + '%',
              } as CSSProperties
            }
          >
            <em />
          </i>
        </div>
      ))}
    </figure>
  )
}

const measures = [
  ['fossil', 'Fossil fuel', 'Oil, gas and coal used up.'],
  ['particles', 'Fine particles', 'Soot and dust small enough to breathe in.'],
  ['acid', 'Acid rain', 'Fumes that turn rain sour.'],
] as const

function Others({ water }: { water: Water }) {
  return (
    <section className="refill-others">
      <h2>CO₂ is not the whole story.</h2>
      <p>
        On fine particles and acid rain, glass is far behind at the company’s{' '}
        {data.fills} fills. It may never catch up. These are for {water} water
        from the same company.
      </p>
      <ul>
        {measures.map(([impact, name, plain]) => {
          const need = wholeFills(impact, water)
          const change = gap(
            glassAt(impact, water, data.fills),
            petAt(impact, water),
          )
          return (
            <li key={impact}>
              <h3>{name}</h3>
              <span>{plain}</span>
              <p>
                <small>
                  {need.bound === 'atMost'
                    ? 'At most'
                    : need.bound === 'atLeast'
                      ? 'At least'
                      : 'About'}
                </small>
                <b>{need.fills}</b> <small>fills to beat plastic</small>
              </p>
              <em
                className={
                  change > even ? 'worse' : change < -even ? 'better' : ''
                }
              >
                At {data.fills} fills:{' '}
                {Math.abs(change) <= even
                  ? 'about even'
                  : `glass ${percent(change)} ${change > 0 ? 'worse' : 'better'}`}
              </em>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

// The chart's frame: kilometers across, fills up.
const far = 400
const high = 16
const x = (km: number) => (100 * km) / far
const y = (fills: number) => 100 - (100 * fills) / high
const steps = (from: number, to: number) => {
  const out: number[] = []
  // Close points keep the curve smooth where it turns up.
  for (let km = from; km < to; km += 2) out.push(km)
  return [...out, to]
}
// The test of the unknown cap and label share drawn behind the line.
const lowShare = 0.5
const points = (impact: Impact, kms: number[], share = 1) =>
  kms.map((km) => {
    const fills = breakEvenAtKm(impact, km, share)
    // Off the top of the chart, or never.
    const shown = Math.min(fills ?? high, high)
    return `${+x(km).toFixed(2)},${+y(shown).toFixed(2)}`
  })

const charted = [
  ['co2', 'CO₂'],
  ['fossil', 'Fossil fuel'],
] as const
const words = { exact: '', atMost: 'at most', atLeast: 'at least' }

function Distance({ us }: { us: boolean }) {
  const [impact, setImpact] = useState<'co2' | 'fossil'>('co2')
  const { still, sparkling } = data.km
  const name = impact === 'co2' ? 'CO₂' : 'fossil fuel'
  const unit = us ? 'miles' : 'km'
  const ticks = us ? [0, 50, 100, 150, 200] : [0, 100, 200, 300, 400]
  const toKm = (n: number) => (us ? n * 1.609344 : n)
  const all = steps(0, far)
  const at = [100, still, 300, 400].map((km) => {
    const need = fillsAtKm(impact, km)
    return { km, fills: need.fills, word: words[need.bound] }
  })
  return (
    <section className="refill-distance">
      <h2>The farther it travels, the more fills it takes.</h2>
      <p>
        Still water. Distance from the bottling plant to the warehouse. The
        company’s run is {distance(still, us)}.
      </p>
      <div className="toggle" role="group" aria-label="Chart shows">
        {charted.map(([key, label]) => (
          <button
            key={key}
            aria-pressed={impact === key}
            onClick={() => setImpact(key)}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="refill-note">
        Fossil fuel means oil, gas and coal. It is not all the energy used.
      </p>
      <figure>
        <div className="refill-key">
          <span className="solid">Between the study’s two distances</span>
          <span className="dashed">Beyond them: our estimate</span>
          <span className="today">The company’s {data.fills} fills</span>
        </div>
        <div className="refill-plot">
          <b className="axis-title">Fills needed to beat plastic on {name}</b>
          {[0, 4, 8, 12, 16].map((n) => (
            <span className="ylabel" key={n} style={{ top: y(n) + '%' }}>
              {n}
            </span>
          ))}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            role="img"
            aria-label={
              `Fills a glass bottle needs to beat plastic on ${name}, by distance: ` +
              at
                .map(
                  ({ km, fills, word }) =>
                    `${word ? word + ' ' : ''}${fills} at ${distance(km, us)}`,
                )
                .join(', ') +
              '.'
            }
          >
            {[4, 8, 12, 16].map((n) => (
              <line
                className="grid"
                key={n}
                x1="0"
                x2="100"
                y1={y(n)}
                y2={y(n)}
              />
            ))}
            <line className="base" x1="0" x2="100" y1="100" y2="100" />
            <polygon
              className="band"
              points={[
                ...points(impact, all),
                ...points(impact, all, lowShare).reverse(),
              ].join(' ')}
            />
            <line
              className="today"
              x1="0"
              x2="100"
              y1={y(data.fills)}
              y2={y(data.fills)}
            />
            <polyline
              className="estimate"
              points={points(impact, steps(0, sparkling)).join(' ')}
            />
            <polyline
              className="estimate"
              points={points(impact, steps(still, far)).join(' ')}
            />
            <polyline
              className="measured"
              points={points(impact, steps(sparkling, still)).join(' ')}
            />
          </svg>
          {at.map(({ km, fills, word }) => (
            <span
              // The first label hangs below, clear of the 7-fill line.
              className={
                'dot' + (km === still ? ' study' : km === 100 ? ' low' : '')
              }
              key={km}
              style={{
                left: x(km) + '%',
                top: y(breakEvenAtKm(impact, km)!) + '%',
              }}
            >
              <b>
                {word && <i>{word}</i>} {fills}
              </b>
            </span>
          ))}
          {ticks.map((n) => (
            <span className="xlabel" key={n} style={{ left: x(toKm(n)) + '%' }}>
              {n}
            </span>
          ))}
          <span className="x-title">{unit} to the warehouse</span>
        </div>
        <figcaption>
          Numbers are the first whole fill that beats plastic. Shading shows
          what changes if only half of the packaging figure is the bottle
          itself, and the rest is cap and label. Where it runs off the top,
          glass may need far more fills or never catch up.
        </figcaption>
      </figure>
    </section>
  )
}

const shown = [1, 2, 5, 10, 30]
function Throwaway({ us }: { us: boolean }) {
  const { km, year, ratio } = data.throwaway
  const top = Math.max(...ratio.map(([, r]) => r))
  return (
    <section className="refill-throwaway">
      <h2>Against glass you throw away, reuse wins from the second fill.</h2>
      <p>
        A separate study: four bottlers in northern Italy, {year}, 1-liter
        bottles, {distance(km, us)} to the local distributor. Refillable bottles
        then go {distance(15, us)} to the home. A new glass bottle every time =
        100 on CO₂.
      </p>
      <figure>
        <div
          className="refill-columns"
          role="img"
          aria-label={
            'CO₂ of a returned glass bottle, where a new glass bottle each time is 100: ' +
            ratio
              .filter(([n]) => shown.includes(n))
              .map(([n, r]) => `${r} at ${n} ${n === 1 ? 'fill' : 'fills'}`)
              .join(', ') +
            '.'
          }
        >
          <span className="hundred">Thrown away = 100</span>
          {ratio.map(([n, r]) => (
            <div key={n} className={r >= 100 ? 'over' : ''}>
              <em>
                <i style={{ height: (100 * r) / top + '%' }}>
                  {shown.includes(n) && <b>{r}</b>}
                </i>
              </em>
              <span className={shown.includes(n) ? '' : 'minor'}>{n}</span>
            </div>
          ))}
          <u style={{ bottom: `calc(24px + (100% - 48px) * ${100 / top})` }} />
        </div>
        <figcaption>
          Fills per bottle. The steps get bigger after 10. At their loss rate a
          bottle would last about {Math.round(lossFills())} fills on average.
          That is our calculation; the study stops at {data.throwaway.cap}.
        </figcaption>
      </figure>
    </section>
  )
}

const stageNames = [
  'Bottle and packaging',
  'Washing and filling',
  'Trucks, with empties back',
  'Disposal',
]
function Workings({ us }: { us: boolean }) {
  const batch = perBatch(us)
  const co2 = data.impacts.co2
  const signed = (n: number) => number(batch.of(n), 0).replace('-', '−')
  return (
    <details className="refill-math">
      <summary>
        Show the math, limits and sources <ChevronDown size={16} />
      </summary>
      <h3>How we got the fill counts</h3>
      <p>
        The company replaces about {Math.round(data.replaced * 100)}% of its
        glass bottles on each round, so a bottle is filled about {data.fills}{' '}
        times. The study’s glass results are at that count. We spread the impact
        of making and disposing of the bottle over more or fewer fills, keep the
        plant and trucks the same for every fill, and find where glass meets
        plastic. A whole fill above that point beats it.
      </p>
      <div className="refill-scroll">
        <table>
          <caption>
            {batch.unit} of CO₂e per {batch.batch}, glass at {data.fills} fills.
            A minus is a credit for recycling.
          </caption>
          <thead>
            <tr>
              <th scope="col">Stage</th>
              {kinds.map(([w]) => (
                <th scope="col" key={w + 'g'}>
                  Glass, {w}
                </th>
              ))}
              {kinds.map(([w]) => (
                <th scope="col" key={w + 'p'}>
                  Plastic, {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stageNames.map((name, i) => (
              <tr key={name}>
                <th scope="row">{name}</th>
                {kinds.map(([w]) => (
                  <td key={w + 'g'}>{signed(co2[w].glass[i])}</td>
                ))}
                {kinds.map(([w]) => (
                  <td key={w + 'p'}>{signed(co2[w].pet[i])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>What we assumed</h3>
      <p>
        The study does not say how much of the packaging figure is the bottle
        and how much is the cap, label and glue, which are new on every fill.
        The headline counts treat it all as bottle. We also tried as little as
        35%. The still water CO₂ answer stays at{' '}
        {wholeFills('co2', 'still').fills}. Where a count can fall, we say “at
        most”. For fine particles and acid rain it can only rise, so we say “at
        least”.
      </p>
      <p>
        Before rounding, the CO₂ answers are{' '}
        {number(breakEven('co2', 'still')!, 1)} fills for still water and{' '}
        {number(breakEven('co2', 'sparkling')!, 1)} for sparkling. The distance
        chart draws a straight line through the study’s two truck distances,{' '}
        {distance(data.km.sparkling, us)} and {distance(data.km.still, us)}.
        Outside those two distances it is our estimate. Every case also adds{' '}
        {distance(data.local, us)} from the warehouse to shops.
      </p>
      <h3>Limits</h3>
      <ul>
        <li>
          One company in Campania, Italy, using its own figures. The study came
          out in 2021 and does not say which year the plant data are from.
        </li>
        <li>
          The glass bottle weighs {weight(data.glass, us)}. The plastic one
          weighs {weight(data.pet.still, us)} for still water and{' '}
          {weight(data.pet.sparkling, us)} for sparkling, and is made of new
          plastic. Lighter, heavier or recycled bottles would change the answer.
        </li>
        <li>
          The study’s text gives {distance(data.kmText.sparkling, us)} for the
          sparkling water run. Its tables work out to{' '}
          {distance(data.km.sparkling, us)}, which we use. With{' '}
          {distance(data.kmText.sparkling, us)}, the line through the two truck
          figures for glass would fall below zero near the plant, which cannot
          happen.
        </li>
        <li>The trip from the shop to your home is left out.</li>
        <li>
          The Campania study gives the share of bottles replaced. It does not
          give a separate share that come back.
        </li>
        <li>
          Neither study gives prices, so the cost of either choice is unknown.
        </li>
        <li>
          We did not compare chemicals. The Campania plant uses about 8 ml of a
          50% caustic soda solution to wash each glass bottle.
        </li>
        <li>
          The study’s chart gives no number for fossil fuel used at the filling
          plant. We took the total minus the other stages.
        </li>
        <li>
          A gap of a few percent is too close for a study of this kind to call.
          We say about even within 3%.
        </li>
        <li>
          The northern Italian study uses other methods. Do not set its numbers
          against the ones above. It was paid for by CONAI, Italy’s packaging
          consortium. The Campania authors report no outside funding.
        </li>
        <li>
          Its bottles lose {data.throwaway.lost} in 100 on delivery and{' '}
          {data.throwaway.rejected} in 100 at washing. 100 ÷{' '}
          {number(data.throwaway.lost + data.throwaway.rejected, 2)} gives about{' '}
          {Math.round(lossFills())} fills (loss rates, p. 193). Reuse wins from
          2 fills at {distance(data.throwaway.km, us)}. In a distance test (Fig.
          6, p. 197), only the refilled bottle goes farther. The thrown-away one
          stays at {distance(data.throwaway.km, us)}. Refilling then needs at
          least 4 fills at {distance(400, us)} and does not win at{' '}
          {distance(800, us)} even at 30. That test measures harm to freshwater
          life, the result most sensitive to distance, not CO₂.
        </li>
        <li>
          The last stretch differs too. A small truck takes refillable bottles{' '}
          {distance(15, us)} to the home. Throwaway bottles come home from the
          shop by car, a round trip of {distance(4, us)} shared among 20 items.
        </li>
        <li>
          Both studies are Italian. They are shown in{' '}
          {us ? 'US units here' : 'metric units here'}, not as{' '}
          {us ? 'US' : 'your country’s'} results.
        </li>
      </ul>
      <Receipts ids={['refillCase', 'refillFigure', 'refillGlass']} />
    </details>
  )
}

export function RefillPage({
  place,
  setPlace,
}: {
  place: Place
  setPlace: (p: Place) => void
}) {
  const us = place.region === 'US'
  const [water, setWater] = useState<Water>('still')
  const [fills, setFills] = useState(data.fills)

  useEffect(() => {
    const query = new URLSearchParams(location.search)
    if (query.get('water') === 'sparkling') setWater('sparkling')
    const asked = Number(query.get('fills'))
    if (Number.isInteger(asked) && asked >= 1 && asked <= most) setFills(asked)
  }, [])
  function share(next: Water, count: number) {
    setWater(next)
    setFills(count)
    const url = new URL(location.href)
    url.searchParams.set('water', next)
    url.searchParams.set('fills', String(count))
    history.replaceState(null, '', url)
  }
  const set = (n: number) => share(water, Math.min(most, Math.max(1, n)))

  return (
    <main className="wrap sub refill-page">
      <a href="/materials" className="return">
        <ArrowLeft size={17} />
        All materials
      </a>
      <h1>How many times must you fill a glass bottle to beat plastic?</h1>
      <div className="refill-choices">
        <div className="toggle" role="group" aria-label="Drink">
          {kinds.map(([key, name]) => (
            <button
              key={key}
              aria-pressed={water === key}
              onClick={() => share(key, fills)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="toggle" role="group" aria-label="Units">
          <button aria-pressed={us} onClick={() => setPlace(places[0])}>
            US units
          </button>
          <button
            aria-pressed={!us}
            onClick={() => us && setPlace(country('EU27_2020'))}
          >
            EU units
          </button>
        </div>
      </div>
      <Answer water={water} />
      <section className="refill-try" aria-labelledby="refill-try">
        <div className="refill-control">
          <h2 id="refill-try">Try another count.</h2>
          <label htmlFor="refill-fills">
            Glass bottle filled <b>{times(fills)}</b>
          </label>
          <div className="refill-slider">
            <button
              aria-label="One fill fewer"
              disabled={fills <= 1}
              onClick={() => set(fills - 1)}
            >
              <Minus size={20} />
            </button>
            <span
              style={{ '--at': (data.fills - 1) / (most - 1) } as CSSProperties}
            >
              <input
                id="refill-fills"
                type="range"
                min={1}
                max={most}
                step={1}
                value={fills}
                aria-valuetext={`Filled ${times(fills)}`}
                onChange={(e) => set(Number(e.target.value))}
              />
              <i aria-hidden="true">{data.fills}</i>
            </span>
            <button
              aria-label="One fill more"
              disabled={fills >= most}
              onClick={() => set(fills + 1)}
            >
              <Plus size={20} />
            </button>
          </div>
          <small>The mark at {data.fills} is what the company gets.</small>
          <p className="refill-extreme">
            Only the {data.fills}-fill figures come from the study. It does not
            say how much of the packaging figure is the bottle and how much is
            cap and label. At other counts, the glass bar treats it all as
            bottle, which is the biggest change possible. The sentence below
            also allows for the bottle being as little as {LOWEST_SHARE * 100}%
            of it.
          </p>
          <p
            className={'refill-verdict ' + verdictTone(water, fills)}
            aria-live="polite"
          >
            {verdictText(water, fills)}
          </p>
        </div>
        <Bars water={water} fills={fills} us={us} />
      </section>
      <Others water={water} />
      <Distance us={us} />
      <Throwaway us={us} />
      <p className="refill-scope">
        {us
          ? 'Italian data, shown in US units. There is no US result here.'
          : 'Italian data. It is not a result for every EU country.'}
      </p>
      <Workings us={us} />
    </main>
  )
}
