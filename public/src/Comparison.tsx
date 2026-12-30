import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  ChevronDown,
  FlaskConical,
  Cloud,
  Coins,
  Zap,
} from 'lucide-react'
import { ids, items } from './catalog'
import { Receipts, Pic } from './common'
import { batchChemicals, intensity, mass, useUS } from './units'
import {
  axes,
  axisTitle,
  change,
  percent,
  itemMaterial,
  material,
  type Report,
  type Axis,
  type MaterialId,
} from './impact'

const icons = {
  energy: Zap,
  cost: Coins,
  chemicals: FlaskConical,
  carbon: Cloud,
}
const value = (n: number) =>
  n.toLocaleString('en-US', { maximumFractionDigits: 3 })
function AxisGraphic({
  k,
  r,
  alternative,
}: {
  k: Axis
  r: Report
  alternative: string
}) {
  const obj = intensity(r, k, useUS()),
    pair = obj?.values,
    Icon = icons[k]
  const note = {
    energy: r.energyNote,
    cost: r.costNote,
    chemicals: r.chemicalInput,
    carbon: r.carbonNote,
  }[k]
  const higher = pair && pair[0] > pair[1]
  const price = k === 'cost',
    chemical = k === 'chemicals'
  const suffix = obj?.label
  return (
    <div className="axis">
      <h4>
        <Icon size={18} />
        {axisTitle[k]}
      </h4>
      {pair ? (
        <>
          <b className={higher ? 'worse' : 'better'}>
            {higher ? <ArrowUpRight /> : <ArrowDownRight />}
            {pair[0] < 0
              ? value(pair[0])
              : Math.abs(percent(r[k]!)) + '% ' + (higher ? 'more' : 'less')}
          </b>
          <small>
            {chemical
              ? 'Toxicity · '
              : price
                ? 'Min. price · '
                : k === 'carbon' && r.refs.includes('warm')
                  ? 'Process · '
                  : ''}
            {suffix}
          </small>
          <div className="compare-pair">
            {pair.map((v, i) => (
              <div key={i}>
                <div>
                  <span>
                    {i === 0
                      ? alternative === 'Landfill'
                        ? 'Compost'
                        : 'Recycled'
                      : alternative}
                  </span>
                  <strong>
                    {price ? '$' : ''}
                    {value(v)}
                  </strong>
                </div>
                <i
                  style={{
                    width:
                      (Math.abs(v) / Math.max(...pair.map(Math.abs))) * 100 +
                      '%',
                  }}
                  className={i ? 'ref' : higher ? 'red' : 'blue'}
                />
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <b className="unknown">Unknown</b>
          {note && <p>{note}</p>}
        </>
      )}
    </div>
  )
}
export function Comparison({
  id,
  link = false,
}: {
  id: MaterialId
  link?: boolean
}) {
  const m = material(id)
  const us = useUS(),
    unit = mass(us)
  const [choice, choose] = useState(0)
  useEffect(() => {
    const requested = new URLSearchParams(location.search).get('route')
    if (requested)
      choose(
        Math.max(
          0,
          m.reports.findIndex((x) => x.route.toLowerCase() === requested),
        ),
      )
  }, [m])
  function chooseRoute(i: number) {
    choose(i)
    if (link) return
    const url = new URL(location.href)
    if (i) url.searchParams.set('route', m.reports[i].route.toLowerCase())
    else url.searchParams.delete('route')
    history.replaceState(null, '', url)
  }
  const r = m.reports[choice] ?? m.reports[0]
  const alt = id === 'food' ? 'Landfill' : 'Virgin'
  const title = id === 'food' ? 'Compost vs. landfill' : 'Recycled vs. new'
  const color =
    r.ruling === 'Bad trade' ? 'bad' : r.ruling === 'Lower burden' ? 'good' : ''
  return (
    <section className="compare" aria-label="Material comparison">
      <div className="split compared">
        <h2>{title}</h2>
        {link && (
          <a href={'/materials/' + id}>
            {m.name}
            <ArrowUpRight size={17} />
          </a>
        )}
      </div>
      {m.reports.length > 1 && (
        <div className="chips routes" aria-label="Process">
          {m.reports.map((o, i) => (
            <button
              key={o.route}
              onClick={() => chooseRoute(i)}
              aria-pressed={i === choice}
            >
              {o.route}
              {o.ruling === 'Bad trade' && (
                <span className="risk-dot" aria-label="Bad trade" />
              )}
            </button>
          ))}
        </div>
      )}
      <div className="finding" aria-live="polite">
        <b className={color}>
          {r.ruling === 'Unknown' ? 'No clear winner' : r.ruling}
        </b>
        <span>{r.reason}</span>
      </div>
      <div className="axes">
        {axes.map((k) => (
          <AxisGraphic key={k} k={k} r={r} alternative={alt} />
        ))}
      </div>
      {r.loss !== undefined && (
        <div className="loss-strip">
          <strong>Out of 100 {unit}</strong>
          <div className="lossbar" aria-hidden="true">
            <i style={{ width: 100 - r.loss + '%' }} />
          </div>
          <span>
            <b>
              {value(100 - r.loss)} {unit}
            </b>{' '}
            retained
          </span>
          <span className="worse">
            <b>
              {value(r.loss)} {unit}
            </b>{' '}
            lost
          </span>
        </div>
      )}
      <details>
        <summary>
          <Info size={16} />
          Basis and sources <ChevronDown size={16} />
        </summary>
        <p>{r.basis}</p>
        {r.quality && <p>{r.quality}</p>}
        {r.chemicals && <p>{batchChemicals(r.chemicalInput, us)}</p>}
        <Receipts ids={r.refs} />
      </details>
    </section>
  )
}
export function MaterialPage({ id }: { id: MaterialId }) {
  const m = material(id)
  return (
    <main className="wrap sub single-mat">
      <a href="/materials" className="return">
        <ArrowLeft size={17} />
        All materials
      </a>
      <h1>{m.name}</h1>
      <Comparison id={id} />
      <div className="mini-list">
        {ids
          .filter((x) => itemMaterial[x] === id)
          .map((x) => (
            <a href={'/check/' + x} key={x}>
              <Pic id={x} />
              {items[x].name}
              <ArrowUpRight size={16} />
            </a>
          ))}
      </div>
    </main>
  )
}
export function Relative({ r, k }: { r: Report; k: Axis }) {
  const pair = intensity(r, k, useUS())?.values
  if (!pair) return <span className="unknown">Unknown</span>
  return (
    <strong className={pair[0] > pair[1] ? 'worse' : 'better'}>
      {pair[0] < 0 ? value(pair[0]) + ' vs ' + value(pair[1]) : change(r[k]!)}
    </strong>
  )
}
