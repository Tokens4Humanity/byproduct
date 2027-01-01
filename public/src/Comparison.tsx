import { useEffect, useState, type ReactNode } from 'react'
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
  Settings2,
  TestTubeDiagonal,
  Factory,
  Flame,
  FileText,
  House,
  ScrollText,
  Droplets,
  Leaf,
  Combine,
  Layers,
  Recycle,
} from 'lucide-react'
import { ids, items, type Id } from './catalog'
import { TableLink } from './PeriodicTable'
import { RefillLink } from './RefillPage'
import { verdict, landfillBasis, isReject } from './verdict'
import type { PartRoute } from './partRoutes'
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
  reportMaterial,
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
const cartonIcons = {
  'Paper pulp': FileText,
  'Roofing board': House,
  'Tissue paper': ScrollText,
}
function ProcessIcon({ report }: { report: Report }) {
  if (report.cartonOutput) {
    const Icon = cartonIcons[report.cartonOutput]
    return <Icon size={16} aria-hidden="true" />
  }
  const name = report.route
  const Icon = /mechanical|shred/i.test(name)
    ? Settings2
    : /glycol|methanol|chem|enzym/i.test(name)
      ? TestTubeDiagonal
      : /burn|fuel|steam/i.test(name)
        ? Flame
        : /dissolution|wash/i.test(name)
          ? Droplets
          : /compost|cotton|digestion/i.test(name)
            ? Leaf
            : /roof|film|tissue/i.test(name)
              ? Layers
              : /split|shared/i.test(name)
                ? Combine
                : Factory
  return <Icon size={16} aria-hidden="true" />
}
export function MissingAxes() {
  return (
    <div className="axes-unknown" aria-label="No matched data">
      {axes.map((k) => {
        const Icon = icons[k]
        return (
          <div key={k}>
            <Icon size={18} />
            <span>{axisTitle[k]}</span>
            <b>Unknown</b>
          </div>
        )
      })}
    </div>
  )
}
const value = (n: number) =>
  n.toLocaleString('en-US', { maximumFractionDigits: 3 })
export function AxisHeading({ axis }: { axis: Axis }) {
  const Icon = icons[axis]
  return (
    <h4>
      <span className={'measure-icon measure-' + axis}>
        <Icon size={20} aria-hidden="true" />
      </span>
      {axisTitle[axis]}
    </h4>
  )
}
function AxisGraphic({ k, r }: { k: Axis; r: Report }) {
  const us = useUS()
  const obj = intensity(r, k, us),
    pair = obj?.values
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
      ? 'Fuel only'
      : pair && pair[0] < 0
        ? 'Net'
        : undefined,
    cost: 'Min. price',
    chemicals: r.chemicalMetric || 'Toxicity',
  }[k]
  const labels = r.comparison ?? ['Recycled', 'New']
  const min = Math.min(0, ...(pair || []))
  const range = Math.max(...(pair || [1])) - min
  const zero = (-100 * min) / range
  return (
    <div className="axis">
      <AxisHeading axis={k} />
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
                  <span>
                    {labels[i] === 'New' ? (
                      <Factory size={13} aria-hidden="true" />
                    ) : labels[i] === 'Recycled' ? (
                      <Recycle size={14} aria-hidden="true" />
                    ) : null}
                    {labels[i]}
                  </span>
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
export function Finding({
  call,
  color,
}: {
  call: { label: string; reason: ReactNode }
  color?: string
}) {
  return (
    <div className="finding" aria-live="polite" aria-atomic="true">
      <span className="finding-label">
        <strong>Verdict</strong>{' '}
        <b className={isReject(call) ? 'bad' : color}>{call.label}</b>
      </span>{' '}
      <span>{call.reason}</span>
    </div>
  )
}
function SourcesTitle() {
  return (
    <summary>
      <Info size={16} />
      Basis and sources <ChevronDown size={16} />
    </summary>
  )
}
export type PartStudy = { title: string; contents: ReactNode }
export function Comparison({
  id,
  product,
  link = false,
  fixedRoute,
  controls,
  study,
  context,
  route,
  comparisonKey = id,
}: {
  id: MaterialId
  product?: Id
  link?: boolean
  fixedRoute?: number
  comparisonKey?: string
  controls?: ReactNode
  study?: PartStudy
  context?: string
  route?: PartRoute
}) {
  const m = material(id)
  const us = useUS(),
    unit = mass(us)
  const [active, setActive] = useState({ key: comparisonKey, index: 0 })
  const choice = fixedRoute ?? (active.key !== comparisonKey ? 0 : active.index)
  const choose = (index: number) => setActive({ key: comparisonKey, index })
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
  const routes = m.reports
    .map((report, i) => ({ report, i }))
    .filter(
      ({ report }) => !product || !report.format || report.format === product,
    )
  const hasMetrics = axes.some(
    (k) => r[k] || r.measurements?.[k] || r.trend?.[k],
  )
  const title =
    !hasMetrics && !r.heading
      ? 'What happens to it?'
      : r.cartonOutput
        ? 'Is recycling worth it?'
        : r.heading || 'Recycled vs. new'
  const call = verdict(id, r, product)
  const color =
    r.ruling === 'Bad trade' ? 'bad' : r.ruling === 'Lower burden' ? 'good' : ''
  const extraNote = !hasMetrics || isReject(call)
  if (study || route)
    return (
      <section
        className="compare"
        id="comparison"
        aria-label="Material comparison"
      >
        <div className="split compared">
          <h2>{study?.title ?? 'What happens to it?'}</h2>
        </div>
        {controls}
        {study
          ? study.contents
          : route && (
              <>
                <Finding call={route} />
                <details key={comparisonKey}>
                  <SourcesTitle />
                  {route.detail && <p>{route.detail}</p>}
                  {context && <p>{context}</p>}
                  <MissingAxes />
                  <Receipts ids={route.refs} />
                </details>
              </>
            )}
      </section>
    )
  return (
    <section
      className="compare"
      id="comparison"
      aria-label="Material comparison"
    >
      <div className="split compared">
        <h2>{title}</h2>
        {link && (
          <a href={reportPath(id, choice)}>
            {reportMaterial(id, r)}
            <ArrowUpRight size={17} />
          </a>
        )}
      </div>
      {controls}
      {context && !extraNote && <p className="part-note">{context}</p>}
      {fixedRoute === undefined && routes.length > 1 && (
        <div className="route-control">
          <h3>
            {r.cartonOutput
              ? 'What could this carton become?'
              : r.heading
                ? 'Compare routes'
                : 'Recycling process'}
          </h3>
          <div
            className={
              'chips routes' + (r.cartonOutput ? ' carton-routes' : '')
            }
            role="group"
            aria-label={r.cartonOutput ? 'Carton output' : 'Process'}
          >
            {routes.map(({ report: o, i }) => (
              <button
                key={o.route}
                onClick={() => chooseRoute(i)}
                aria-pressed={i === choice}
              >
                <ProcessIcon report={o} />
                {id === 'ldpe' && !o.format ? 'LDPE · ' : ''}
                {o.cartonOutput ?? o.route}
                {o.ruling === 'Bad trade' && (
                  <span className="risk-dot" aria-label="Bad trade" />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
      {r.baseline && (
        <p className="part-note comparison-baseline" aria-live="polite">
          {fixedRoute !== undefined && <strong>{r.cartonOutput} · </strong>}
          {r.baseline}
        </p>
      )}
      {call.scope && <p className="part-note call-scope">{call.scope}</p>}
      <Finding call={call} color={color} />
      {hasMetrics && (
        <div className="axes">
          {axes.map((k) => (
            <AxisGraphic key={k} k={k} r={r} />
          ))}
        </div>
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
      <details key={comparisonKey + ':' + choice}>
        <SourcesTitle />
        {extraNote && context && <p>{context}</p>}
        {call.label === 'Landfill' && <p>{landfillBasis}</p>}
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
        {!hasMetrics && <MissingAxes />}
        <Receipts ids={r.refs} />
      </details>
    </section>
  )
}
export function MaterialPage({ id }: { id: MaterialId }) {
  const m = material(id)
  return (
    <main className="wrap sub single-mat">
      <div className="split">
        <a href="/materials" className="return">
          <ArrowLeft size={17} />
          All materials
        </a>
        <TableLink compact />
      </div>
      <h1>{m.name}</h1>
      {id === 'glass' && <RefillLink />}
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
