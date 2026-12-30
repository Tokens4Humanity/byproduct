import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import data from '../data/cartons.json'
import type { Source } from './catalog'
import type { Place } from './rules'
import { Receipts } from './common'
import { mass, number, useUS } from './units'

type Layer = Record<'back' | 'unknown' | 'mill' | 'after' | 'never', number> & {
  range: number[]
}
type Pack = { back: number[]; layers: Record<string, Layer> }
type Country = {
  name: string
  period: string
  reported: number
  counts: string
  ask: string
  lever: [string, number]
  refs: Source[]
  fresh: Pack
  long: Pack
  milltest: number
  note: string
}
export const cartonCountries = data.countries as unknown as Record<
  string,
  Country
>
const missing: Record<string, string> = data.noFigure
const parts = [
  ['back', 'Comes back'],
  ['unknown', 'Unknown'],
  ['mill', 'Lost at the mill'],
  ['after', 'Burned or buried after'],
  ['never', 'Never arrived'],
] as const
const gains: Record<string, string> = {
  delivery: 'getting more cartons to a mill',
  yield: 'losing less fiber at the mill',
  residue: 'recycling the plastic and aluminum left at the mill',
}
const span = (r: number[]) => {
  const [lo, hi] = [r[0], r[2]].map((n) => number(n, n < 10 ? 1 : 0))
  if (hi === '0') return 'under 0.1'
  return lo === hi ? lo : lo + '–' + hi
}
export function CartonLedger({
  place,
  fresh,
  set,
}: {
  place: Place
  fresh: boolean
  set: (fresh: boolean) => void
}) {
  const home = cartonCountries[place.key.toUpperCase()] !== undefined
  const [code, setCode] = useState(home ? place.key.toUpperCase() : 'DE')
  const unit = mass(useUS())
  const c = cartonCountries[code]
  const pack = fresh ? c.fresh : c.long
  const foilJapan = code === 'JP' && !fresh
  return (
    <section className="carton-ledger">
      <div className="split">
        <h2>What comes back from 100 {unit}?</h2>
        <div className="ledger-controls">
          <label className="picker">
            <select
              aria-label="Country"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            >
              {Object.entries(cartonCountries).map(([k, v]) => (
                <option value={k} key={k}>
                  {v.name}
                </option>
              ))}
            </select>
            <ChevronDown size={15} />
          </label>
          <div className="toggle">
            <button aria-pressed={!fresh} onClick={() => set(false)}>
              Shelf-stable
            </button>
            <button aria-pressed={fresh} onClick={() => set(true)}>
              Chilled
            </button>
          </div>
        </div>
      </div>
      <p className="ledger-note">
        {code === 'JP'
          ? 'Only Japan reports packs with foil apart from packs without.'
          : c.name +
            ' reports one rate for both types, so we can’t tell which does better.'}
      </p>
      {!home && (
        <p className="ledger-note">
          We found no usable figure for {place.name}. {missing[place.name]} Here
          is {c.name} instead.
        </p>
      )}
      <div className="stat-line" aria-live="polite">
        <strong>
          {span(pack.back)} {unit}
        </strong>
        <div>
          <h3>
            {c.name} reports {number(c.reported, 0)}%
          </h3>
          <span>
            {foilJapan
              ? 'That covers packs without foil. For foil packs it was 3.4%.'
              : 'It counts ' + c.counts + '.'}{' '}
            {c.period}.
          </span>
        </div>
      </div>
      <div className="ledger-rows">
        {Object.entries(pack.layers).map(([name, l]) => {
          const whole = parts.reduce((s, [k]) => s + l[k], 0)
          return (
            <div key={name}>
              <div className="ledger-label">
                <b>{name[0].toUpperCase() + name.slice(1)}</b>
                <span>
                  {span(l.range)} of {number(whole, 0)} {unit} back
                </span>
              </div>
              <div
                className="ledger-bar"
                role="img"
                aria-label={
                  name +
                  ': ' +
                  parts
                    .map(([k, t]) => `${t.toLowerCase()} ${number(l[k], 1)}`)
                    .join(', ')
                }
              >
                {parts.map(([k]) => (
                  <i
                    key={k}
                    className={k}
                    style={{ width: (l[k] / whole) * 100 + '%' }}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <div className="ledger-key">
        {parts.map(([k, t]) => (
          <span key={k}>
            <i className={k} />
            {t}
          </span>
        ))}
      </div>
      <details>
        <summary>
          How sure is this? <ChevronDown size={16} />
        </summary>
        <p>
          The striped part is what the published numbers can’t settle. Here the
          biggest missing number is {c.ask}. {c.name} would gain most from{' '}
          {gains[c.lever[0]]}: about {number(c.lever[1], 0)} {unit} more at the
          best level we found documented anywhere.
        </p>
        <p>
          We start from dry, empty cartons sold. Dirt and moisture come off the
          delivered weight. Several inputs are borrowed from other countries.
          Burning never counts as coming back. A register that counts deliveries
          is following its own rules. {c.note}{' '}
          {!fresh &&
            c.milltest >= 0.5 &&
            'A 2013 mill test lost less fiber than we assume. It would add about ' +
              number(c.milltest, 0) +
              ' ' +
              unit +
              '.'}
        </p>
        <Receipts
          ids={[...c.refs, 'cartonNL', 'nlClimate', 'cartonLab', 'cartonPilot']}
        />
      </details>
    </section>
  )
}
