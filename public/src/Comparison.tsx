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
import { batchChemicals, intensity, mass, plantMass, useUS } from './units'
import {
  axes,
  axisTitle,
  change,
  percent,
  itemMaterial,
  material,
  reportPath,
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
function AxisGraphic({ k, r }: { k: Axis; r: Report }) {
  const us = useUS()
  const obj = intensity(r, k, us),
    pair = obj?.values,
    Icon = icons[k]
  const observation = r.measurements?.[k]
  const trend = r.trend?.[k]
  const note = {
    energy: r.energyNote,
    cost: r.costNote,
    chemicals: r.chemicalInput,
    carbon: r.carbonNote,
  }[k]
  const higher = pair && pair[0] > pair[1]
  const price = k === 'cost'
  const metric = {
    energy: r.energyMetric,
    carbon: r.refs.includes('warm')
      ? 'Process'
      : pair && pair[0] < 0
        ? 'Net'
        : undefined,
    cost: 'Min. price',
    chemicals: r.chemicalMetric || 'Toxicity',
  }[k]
  const labels = r.comparison ?? ['Recycled', 'Virgin']
  const min = Math.min(0, ...(pair || []))
  const range = Math.max(...(pair || [1])) - min
  const zero = (-100 * min) / range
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
              ? 'Net credit'
              : Math.abs(percent(r[k]!)) + '% ' + (higher ? 'more' : 'less')}
          </b>
          <small>
            {metric && metric + ' · '}
            {obj.label}
          </small>
          <div className="compare-pair">
            {pair.map((v, i) => (
              <div key={i}>
                <div>
                  <span>{labels[i]}</span>
                  <strong>
                    {price ? '$' : ''}
                    {value(v).replace('-', '−')}
                  </strong>
                </div>
                <span className="axis-line" aria-hidden="true">
                  <i
                    style={{
                      width: (Math.abs(v) / range) * 100 + '%',
                      marginLeft: v < 0 ? 0 : zero + '%',
                    }}
                    className={i ? 'ref' : higher ? 'red' : 'blue'}
                  />
                  {min < 0 && <em style={{ left: zero + '%' }} />}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : trend ? (
        <>
          <b className={trend === 'Higher' ? 'worse' : 'better'}>
            {trend === 'Higher' ? <ArrowUpRight /> : <ArrowDownRight />}
            {trend}
          </b>
          <small>
            {k === 'carbon'
              ? 'Net emissions'
              : metric === 'Toxicity'
                ? 'Potential human toxicity'
                : metric}
          </small>
        </>
      ) : observation ? (
        <>
          <b>{(!us && observation.metricValue) || observation.value}</b>
          <small>{observation.caption}</small>
          {observation.kind === 'scrap' && <p>Production cost unknown.</p>}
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
  firstRouteOnly = false,
}: {
  id: MaterialId
  link?: boolean
  firstRouteOnly?: boolean
}) {
  const m = material(id)
  const us = useUS(),
    unit = mass(us)
  const [selection, choose] = useState(0)
  const choice = firstRouteOnly ? 0 : selection
  useEffect(() => {
    if (link) return
    const requested = new URLSearchParams(location.search).get('route')
    if (requested)
      choose(
        Math.max(
          0,
          m.reports.findIndex((x) => x.route.toLowerCase() === requested),
        ),
      )
  }, [m, link])
  function chooseRoute(i: number) {
    choose(i)
    if (link) return
    const url = new URL(location.href)
    if (i) url.searchParams.set('route', m.reports[i].route.toLowerCase())
    else url.searchParams.delete('route')
    history.replaceState(null, '', url)
  }
  const r = m.reports[choice] ?? m.reports[0]
  const hasMetrics = axes.some(
    (k) => r[k] || r.measurements?.[k] || r.trend?.[k],
  )
  const title = r.heading || 'Recycled vs. new'
  const color =
    r.ruling === 'Bad trade' ? 'bad' : r.ruling === 'Lower burden' ? 'good' : ''
  return (
    <section className="compare" aria-label="Material comparison">
      <div className="split compared">
        <h2>{title}</h2>
        {link && (
          <a href={reportPath(id, choice)}>
            {m.name}
            <ArrowUpRight size={17} />
          </a>
        )}
      </div>
      {!firstRouteOnly && m.reports.length > 1 && (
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
      {hasMetrics ? (
        <div className="axes">
          {axes.map((k) => (
            <AxisGraphic key={k} k={k} r={r} />
          ))}
        </div>
      ) : (
        <p className="axes-unknown">
          Energy, cost, chemicals and CO₂e remain unknown for this route.
        </p>
      )}
      {r.loss !== undefined && (
        <div className="loss-strip">
          <strong>
            Out of 100 {unit} {r.lossBasis || 'in'}
          </strong>
          <div className="lossbar" aria-hidden="true">
            <i style={{ width: 100 - r.loss + '%' }} />
          </div>
          <span>
            <b>
              {value(100 - r.loss)} {unit}
            </b>{' '}
            {r.output || 'retained'}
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
        {r.measurements?.cost?.kind === 'depot' && (
          <p>
            Oregon modeled depot operations separately using 2022 Canadian
            compensation rates. The full processing cost is unknown.
          </p>
        )}
        {r.refs.includes('depotFoil') && (
          <p>
            Switch foil from drop-off to curbside? Oregon modeled about{' '}
            {plantMass(50, us)} more metal reaching a suitable buyer per year.
            Both routes need a specialist smelter. The cost difference was
            smaller than the uncertainty in the model.
          </p>
        )}
        {r.refs.includes('orCupCost') && (
          <p>
            Oregon modeled about {plantMass(1500, us)} more paper sold per year
            with curbside collection of coated cartons and cups. Direct spending
            rose. The estimated benefits of replacing virgin fiber outweighed
            it, but the cost difference was within the model’s uncertainty.
          </p>
        )}
        {(!hasMetrics ||
          r.chemicals ||
          r.measurements?.chemicals ||
          r.trend?.chemicals) && <p>{batchChemicals(r.chemicalInput, us)}</p>}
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
  const us = useUS()
  const pair = intensity(r, k, us)?.values
  const trend = r.trend?.[k]
  const observation = r.measurements?.[k]
  if (trend)
    return (
      <>
        <strong className={trend === 'Higher' ? 'worse' : 'better'}>
          {trend}
        </strong>
        {k === 'chemicals' && <small>{r.chemicalMetric || 'Toxicity'}</small>}
      </>
    )
  if (observation?.kind === 'depot')
    return (
      <>
        <strong>{(!us && observation.metricValue) || observation.value}</strong>
        <small>Depot only</small>
      </>
    )
  if (!pair)
    return (
      <span className="unknown" aria-label="Unknown">
        —
      </span>
    )
  return (
    <>
      <strong className={pair[0] > pair[1] ? 'worse' : 'better'}>
        {pair[0] < 0 ? 'Net credit' : change(r[k]!)}
      </strong>
      {k === 'chemicals' && <small>{r.chemicalMetric || 'Toxicity'}</small>}
      {k === 'cost' && <small>Min. price</small>}
      {k === 'carbon' && r.refs.includes('warm') && <small>Fuel only</small>}
    </>
  )
}
