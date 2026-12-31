import { Select } from './Select'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import data from '../data/cartons.json'
import type { Source } from './catalog'
import type { Place } from './rules'
import { Receipts } from './common'
import { REPO } from './routes'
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
  refs: Source[]
  fresh: Pack
  long: Pack
  note: string
}
export const cartonCountries = data.countries as unknown as Record<
  string,
  Country
>
const missing: Record<string, string> = data.noFigure
const countries = Object.entries(cartonCountries).sort(([, a], [, b]) =>
  a.name.localeCompare(b.name, 'en'),
)
const names: Record<string, string> = {
  fiber: 'Paper fiber',
  plastic: 'Plastic',
  aluminum: 'Aluminum',
}
const span = ([lo, , hi]: number[]) =>
  hi === 0
    ? '<0.1'
    : lo === hi
      ? number(lo, 1)
      : number(lo, 1) + '–' + number(hi, 1)

// These are independently modeled output ranges. The distance between two
// percentiles is uncertainty, not a mass of waste with a known destination.
export function CartonLedger({
  place,
  fresh,
}: {
  place: Place
  fresh: boolean
}) {
  const home = cartonCountries[place.country] ? place.country : ''
  const [code, setCode] = useState(home)
  const unit = mass(useUS())
  const c = cartonCountries[code]
  const pack = c && (fresh ? c.fresh : c.long)
  const foilJapan = code === 'JP' && !fresh
  return (
    <section
      className="carton-ledger"
      aria-label="Estimated material recovered"
    >
      <div className="split">
        <h4>Estimated output</h4>
        <Select
          label="Country for the output estimate"
          value={code}
          onChange={setCode}
          options={[
            ...(!home ? [{ id: '', label: place.name }] : []),
            ...countries.map(([id, c]) => ({ id, label: c.name })),
          ]}
        />
      </div>
      {!c ? (
        <p role="status">
          No estimate for {place.name}. {missing[place.name]}
        </p>
      ) : (
        <>
          <div aria-live="polite" aria-atomic="true">
            <p className="ledger-total">
              <strong>
                {span(pack.back)} {unit}
              </strong>{' '}
              of usable material per 100 {unit} of{' '}
              {fresh ? 'chilled' : 'shelf-stable'} cartons sold.
            </p>
            <dl className="ledger-rows">
              {Object.entries(pack.layers).map(([name, layer]) => {
                const [lo, , hi] = layer.range
                // One scale for all materials within this estimate.
                const scale = 100 / pack.back[2]
                return (
                  <div key={name}>
                    <dt>{names[name]}</dt>
                    <dd>
                      <span className="ledger-bar" aria-hidden="true">
                        {hi > 0 && (
                          <i
                            style={{
                              left: lo * scale + '%',
                              width: (hi - lo) * scale + '%',
                            }}
                          />
                        )}
                      </span>
                      <span>
                        {span(layer.range)} {unit}
                      </span>
                    </dd>
                  </div>
                )
              })}
            </dl>
          </div>
          <details>
            <summary>
              How we estimated it <ChevronDown size={16} />
            </summary>
            <p>
              {foilJapan
                ? 'Japan collected 3.4% of cartons with foil in FY2022.'
                : code === 'JP'
                  ? 'Japan collected 30.1% of cartons without foil in FY2024.'
                  : code === 'US'
                    ? 'The US study estimated ' +
                      number(c.reported, 2) +
                      '% reached buyers (2017–2022 data). We use discarded weight as a proxy for cartons sold. Collection access is separate. In 2025, 63% of households had it.'
                    : c.name +
                      ' · ' +
                      c.period +
                      '. The ' +
                      number(c.reported, 2) +
                      '% figure counts ' +
                      c.counts +
                      '. Both carton types share that figure.'}
            </p>
            <p>
              We vary the layers, moisture, sorting and mill losses. The ranges
              cover the middle 90% of simulations. Some inputs come from other
              countries. Burning earns no credit.{' '}
              {!fresh && 'Aluminum can stay in a plastic product. '}
              {c.note}
            </p>
            <p>
              <a href={REPO + '/pull/8'} target="_blank" rel="noreferrer">
                Carton model by luciahrmees
              </a>
            </p>
            <Receipts
              ids={[
                ...(home === 'US' && code === 'US' ? [] : c.refs),
                ...(code === 'US' ? ['cartonAccess' as const] : []),
                'cartonNL',
                'nlClimate',
                'cartonLab',
                'cartonPilot',
              ]}
            />
          </details>
        </>
      )}
    </section>
  )
}
