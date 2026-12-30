import { useState, useEffect, type CSSProperties } from 'react'
import {
  ChevronDown,
  ChevronsLeftRight,
  ArrowUpRight,
  ArrowDownRight,
  MoveRight,
} from 'lucide-react'
import { WorldWaste } from './WorldWaste'
import observations from '../data/observations.json'
import { area, useUS, plantMass } from './units'
import { Receipts, TextLink } from './common'
import { type Source } from './catalog'
import {
  reviewed,
  control as isControl,
  revealedCells,
  revealedGround,
} from './observation'

const evidence: Record<string, Source[]> = {
  apex: ['nv', 'lmop'],
  freshkills: ['fresh'],
  radiowo: ['radiowo'],
  chisholm: ['txSite', 'txPoint'],
  sloan: ['sloan'],
  stadium: ['stadium'],
  snow: ['optical'],
  cloud: ['optical'],
}
const notes: Record<string, string> = {
  fairless: 'Fresh cover or grading can expose more soil.',
  freshkills: 'This closed dump is becoming a park.',
  radiowo: 'Trees and factories edge this former dump.',
  chisholm:
    'Texas records describe soil mining here. Excavation alone can trigger both sensors.',
  apex: 'Desert rock also looks bare.',
  sloan: 'A working quarry fooled the detector.',
  stadium: 'That yellow patch is a stadium under construction.',
  cloud: 'Clouds hid the ground.',
  snow: 'Snow hid the ground.',
}
const pretty = (date: string) =>
  new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
const groups = ['Landfills', 'Candidate sites', 'False positive tests']
const changes = ['Expansion', 'Dumping', 'Capping', 'Closure', 'Remediation']
const targets = observations.filter((o) => !isControl(o))
export function Landfills() {
  const us = useUS(),
    size = (cells: number) => area(cells, us)
  const [key, setKey] = useState('fairless'),
    [radar, sensor] = useState(false),
    [split, move] = useState(48),
    [overlay, show] = useState<'change' | 'surface' | 'off'>('surface')
  useEffect(() => {
    const id = new URLSearchParams(location.search).get('site')
    if (id && observations.some((x) => x.id === id)) {
      setKey(id)
      const frame = requestAnimationFrame(() =>
        document
          .querySelector('#satellites')
          ?.scrollIntoView({ behavior: 'instant' }),
      )
      return () => cancelAnimationFrame(frame)
    }
  }, [])
  const site = observations.find((s) => s.id === key)!
  const s = site.stats,
    control = isControl(site),
    a = site.surface,
    review = reviewed(site)
  const switchSite = (k: string, scroll = false) => {
    setKey(k)
    move(48)
    const url = new URL(location.href)
    url.searchParams.set('site', k)
    history.replaceState(null, '', url)
    if (scroll)
      document.querySelector('#satellites')?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
          ? 'instant'
          : 'smooth',
      })
  }
  const path = '/watch/' + key + '-'
  const photo = (i: number) => path + i + (radar ? '-radar' : '') + '.png'
  const label = (idx: number) =>
    pretty(radar ? site.dates[idx].radarDate : site.dates[idx].date)
  const status = !a
    ? 'No clear view'
    : control
      ? site.status === 'control-triggered'
        ? 'False positive'
        : 'Control'
      : review
        ? 'Confirmed · ' + review.type
        : site.status === 'candidate'
          ? 'Unverified change'
          : 'No joint signal'
  const delta = a ? a.after - a.before : 0
  const bigger = a?.direction === 'bigger',
    smaller = a?.direction === 'smaller'
  const direction = bigger
    ? 'More exposed ground'
    : smaller
      ? 'Less exposed ground'
      : 'No clear trend'
  const visible = a ? revealedCells(a, split) : 0
  const desc =
    overlay === 'change' && a
      ? size(visible) + ' of ' + size(s.cells || 0) + ' visible'
      : overlay === 'surface' && a
        ? size(revealedGround(a, split)) + ' exposed in view'
        : split + '% before · ' + (100 - split) + '% after'
  const explanation = !a
    ? 'No reliable comparison. Too little clear ground.'
    : overlay === 'surface'
      ? 'Blue marks exposed ground on each date.'
      : overlay === 'change'
        ? 'Yellow marks change seen by both satellites.'
        : 'Original views with change overlays off.'
  return (
    <main className="wrap sub watch">
      <WorldWaste />
      <h2 id="satellites">What changed on the ground?</h2>
      <p className="lead">Drag to compare. {explanation}</p>
      <div className="watch-grid">
        <div>
          <div className="split watch-controls">
            <div className="picker">
              <select
                aria-label="Watch site"
                value={key}
                onChange={(e) => switchSite(e.target.value)}
              >
                {groups.map((name, i) => {
                  const group = observations.filter((o) =>
                    i === 2
                      ? isControl(o)
                      : o.type === (i === 0 ? 'landfill' : 'candidate-site'),
                  )
                  return (
                    group.length > 0 && (
                      <optgroup key={i} label={name}>
                        {group.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </optgroup>
                    )
                  )
                })}
              </select>
              <ChevronDown size={16} />
            </div>
            <div className="toggle">
              <button aria-pressed={!radar} onClick={() => sensor(false)}>
                Optical
              </button>
              <button aria-pressed={radar} onClick={() => sensor(true)}>
                Radar
              </button>
            </div>
          </div>
          <div
            className="viewer"
            style={{ '--split': split + '%' } as CSSProperties}
          >
            <img src={photo(1)} alt={site.name + ' on ' + label(1)} />
            {overlay === 'change' && a && (
              <img
                className="mask after"
                alt="Matching optical and radar changes on the later image"
                src={path + 'change.png'}
              />
            )}
            {overlay === 'surface' && a && (
              <img
                className="after"
                alt="Later exposed ground"
                src={path + '1-surface.png'}
              />
            )}
            <img
              className="before"
              src={photo(0)}
              alt={site.name + ' on ' + label(0)}
            />
            {overlay === 'surface' && a && (
              <img
                className="before"
                alt="Earlier exposed ground"
                src={path + '0-surface.png'}
              />
            )}
            <svg
              className="extent"
              viewBox={'0 0 ' + site.width + ' ' + (site.width * 2) / 3}
              aria-hidden="true"
            >
              {site.window ? (
                <polygon
                  points={site.window.map((point) => point.join(',')).join(' ')}
                />
              ) : (
                <circle
                  cx={site.width / 2}
                  cy={site.width / 3}
                  r={(site.radius || 0) / 10}
                />
              )}
            </svg>
            {split >= 25 && <span className="date first">{label(0)}</span>}
            {split <= 75 && <span className="date last">{label(1)}</span>}
            <div className="swipe">
              <span>
                <ChevronsLeftRight size={21} />
              </span>
            </div>
            <input
              aria-label="Before and after comparison"
              aria-valuetext={split + '% earlier image, ' + desc}
              type="range"
              min={0}
              max={100}
              value={split}
              onChange={(e) => move(Number(e.target.value))}
            />
          </div>
          <div className="map-options">
            {a && (
              <div className="layers">
                {(['surface', 'change', 'off'] as const).map((id, i) => (
                  <button
                    key={id}
                    onClick={() => show(id)}
                    aria-pressed={overlay === id}
                  >
                    {i !== 2 && <i className={id} />}
                    {['Exposed ground', 'Joint change', 'Off'][i]}
                  </button>
                ))}
              </div>
            )}
            <output>{desc}</output>
          </div>
          <div className="jump">
            <button onClick={() => move(100)}>Before</button>
            <button onClick={() => move(50)}>Compare</button>
            <button onClick={() => move(0)}>After</button>
          </div>
          <div className="mobile-finding">
            {a && (
              <strong className={bigger ? 'up' : smaller ? 'down' : ''}>
                {delta > 0 ? '+' : ''}
                {size(delta)}
              </strong>
            )}
            <span>{a ? direction : status}</span>
          </div>
          <small>
            Contains modified Copernicus Sentinel data (
            {site.dates[0].date.slice(0, 4)}, {site.dates[1].date.slice(0, 4)})
            · North up ·{' '}
            {us
              ? ((site.width * 10) / 1609.344).toFixed(1) + ' mi'
              : (site.width / 100).toFixed(1) + ' km'}{' '}
            across
          </small>
        </div>
        <aside>
          <h2>{site.name}</h2>
          <p>
            {site.location}
            {site.type === 'candidate-site' && ' · Proposed site'}
          </p>
          <span className={'status ' + (control ? 'control' : '')}>
            {status}
          </span>
          {a ? (
            <>
              <div
                className={
                  'delta ' + (bigger ? 'up' : smaller ? 'down' : 'flat')
                }
              >
                {bigger ? (
                  <ArrowUpRight />
                ) : smaller ? (
                  <ArrowDownRight />
                ) : (
                  <MoveRight />
                )}
                {delta > 0 ? '+' : ''}
                {size(delta)}
              </div>
              <h3>{direction}</h3>
              <div className="sizecompare">
                {[a.before, a.after].map((x, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      move(i === 0 ? 100 : 0)
                      show('surface')
                    }}
                  >
                    <b>{site.dates[i].date.slice(0, 4)}</b>
                    <span>
                      <i
                        style={{
                          width:
                            (100 * x) / Math.max(a.before, a.after, 1) + '%',
                        }}
                      />
                    </span>
                    <strong>{size(x)}</strong>
                  </button>
                ))}
              </div>
              <p>{notes[key] || 'New grass can hide old trash.'}</p>
              {!control && !review && (
                <p>
                  <b>
                    {site.type === 'candidate-site'
                      ? 'No dumping confirmed.'
                      : 'Landfill expansion unconfirmed.'}
                  </b>
                </p>
              )}
            </>
          ) : (
            <p>
              {notes[key]} Only {s.valid}% of the study area was clear.
            </p>
          )}
          {review && (
            <>
              <p>{review.finding}</p>
              <TextLink to={review.source}>
                Review by {review.reviewedBy} · {review.date}
              </TextLink>
            </>
          )}
          <details>
            <summary>
              Site sources <ChevronDown size={16} />
            </summary>
            <Receipts
              ids={
                evidence[key] ||
                (site.brooklynTons ? ['nyResidue', 'lmop', 'pa'] : [])
              }
            />
          </details>
        </aside>
      </div>
      <div className="watch-below">
        <section>
          <h2>Which sites changed?</h2>
          <p>Exposed ground, 2023–26.</p>
          {targets.map((o) => {
            const area = o.surface
            const d = area ? area.after - area.before : 0
            return (
              <button
                className="site-row"
                key={o.id}
                aria-pressed={o.id === key}
                onClick={() => switchSite(o.id, true)}
              >
                <img src={'/watch/' + o.id + '-1.png'} alt="" loading="lazy" />
                <span>
                  {o.name}
                  {o.type === 'candidate-site' && <small>Proposed site</small>}
                </span>
                <b>
                  {!area
                    ? 'No reading'
                    : area.direction === 'unclear'
                      ? 'Unclear'
                      : (d > 0 ? '+' : '') + size(d)}
                </b>
                <ArrowUpRight size={16} />
              </button>
            )
          })}
        </section>
        <div>
          <section>
            <h2>What fools a satellite?</h2>
            <p>Try a quarry or a stadium.</p>
            <div className="controls-list">
              {observations.filter(isControl).map((o) => (
                <button
                  key={o.id}
                  aria-pressed={key === o.id}
                  onClick={() => switchSite(o.id, true)}
                >
                  <img
                    src={'/watch/' + o.id + '-1.png'}
                    alt=""
                    loading="lazy"
                  />
                  <span>
                    {o.name}
                    <small>
                      {o.status === 'insufficient'
                        ? 'Masked out'
                        : o.stats.joint + '% joint change'}
                    </small>
                  </span>
                  <ArrowUpRight size={17} />
                </button>
              ))}
            </div>
          </section>
          {site.brooklynTons && (
            <section>
              <h3>How did the trash get here?</h3>
              <p>
                A Brooklyn sorting plant reported sending{' '}
                <b>{plantMass(site.brooklynTons, us)}</b> of rejects here in
                2022. These later images can’t track that shipment.
              </p>
              <Receipts ids={['nyResidue']} />
            </section>
          )}
          <details>
            <summary>How we measured this site</summary>
            <p>
              The dashed line marks a study window near{' '}
              {site.point[1].toFixed(4)}°, {site.point[0].toFixed(4)}°. We use
              the same usable pixels on both dates. {s.valid}% passed both
              masks.
            </p>
            <p>
              Blue shows land with little vegetation. We exclude water. A
              direction must hold at three vegetation thresholds. A difference
              smaller than 1% of usable area or nine cells is inconclusive.
            </p>
            {a && (
              <p>
                Newly exposed land covered {size(a.gained)}. Another{' '}
                {size(a.lost)} left that class. The difference is the net
                change. The three thresholds give changes from{' '}
                {size(Math.min(...a.sensitivity))} to{' '}
                {size(Math.max(...a.sensitivity))}.
              </p>
            )}
            {a ? (
              <p>
                Both sensors flagged <b>{size(s.cells!)}</b> of change (
                {s.joint}% of the study area). Yellow counts the changes
                revealed on the right. Blue counts exposed ground visible on
                both sides. The full comparison stays fixed.
              </p>
            ) : (
              <p>
                Less than 80% of the study area passed both masks. We withhold
                change and area estimates.
              </p>
            )}
            <p>
              {changes.join(', ')} all require independent evidence and human
              review. <a href="/methods">Methods</a>
            </p>
            <Receipts ids={['veg', 'optical', 'radar']} />
          </details>
          <details>
            <summary>Satellite images and orbit records</summary>
            {site.dates.map((o) => (
              <div key={o.date} className="records">
                <TextLink
                  to={
                    'https://planetarycomputer.microsoft.com/api/stac/v1/collections/sentinel-2-l2a/items/' +
                    o.s2
                  }
                >
                  Optical · {pretty(o.date)}
                </TextLink>
                <code>{o.s2}</code>
                <TextLink
                  to={
                    'https://planetarycomputer.microsoft.com/api/stac/v1/collections/sentinel-1-rtc/items/' +
                    o.s1
                  }
                >
                  Radar · {pretty(o.radarDate)} · orbit {site.orbit}
                </TextLink>
                <code>{o.s1}</code>
              </div>
            ))}
          </details>
        </div>
      </div>
    </main>
  )
}
